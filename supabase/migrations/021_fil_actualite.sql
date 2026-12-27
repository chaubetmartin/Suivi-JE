-- Fil d'actualité, date de fin des projets et annonce Slack à 100 %.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts 002 (projets, commentaires) et 008. On peut le relancer sans risque.
--
-- Le fil est ouvert à de nouveaux types d'événements : il suffit d'insérer une ligne
-- dans "activite" avec un nouveau "type" et des "donnees" (texte, icone, ...).

-- 1) Le fil ---------------------------------------------------------------
create table if not exists public.activite (
  id        uuid primary key default gen_random_uuid(),
  type      text not null check (char_length(type) between 1 and 40),
  auteur_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  projet_id uuid references public.projets (id) on delete cascade,
  pole_id   bigint references public.poles (id) on delete set null,
  donnees   jsonb not null default '{}'::jsonb,
  cree_le   timestamptz not null default now()
);
create index if not exists activite_cree_le_idx on public.activite (cree_le desc);

alter table public.activite enable row level security;

drop policy if exists "activité lisible par les membres" on public.activite;
create policy "activité lisible par les membres" on public.activite
  for select to authenticated using (true);

drop policy if exists "activité : ajouter la sienne" on public.activite;
create policy "activité : ajouter la sienne" on public.activite
  for insert to authenticated with check (auteur_id = auth.uid());

grant select, insert on public.activite to authenticated;
grant select, insert on public.activite to service_role;

-- 2) Date de fin et annonce Slack sur les projets ------------------------
alter table public.projets
  add column if not exists termine_le timestamptz,
  add column if not exists annonce_slack_le timestamptz;

-- Projets déjà terminés : on prend la dernière modification comme date de fin.
update public.projets set termine_le = modifie_le where avancement = 100 and termine_le is null;
-- Ils ne seront pas annoncés sur Slack après coup.
update public.projets set annonce_slack_le = now() where avancement = 100 and annonce_slack_le is null;

grant select, update on public.projets to service_role;

-- 3) Événements automatiques ---------------------------------------------
-- Avant l'écriture : on remplit la date de fin (ou on l'efface si le projet repasse sous 100 %).
create or replace function public.activite_projet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.avancement, 0) = 100 and (tg_op = 'INSERT' or coalesce(old.avancement, 0) < 100) then
    new.termine_le := now();
  elsif tg_op = 'UPDATE' and coalesce(new.avancement, 0) < 100 then
    new.termine_le := null;
    new.annonce_slack_le := null;
  end if;
  return new;
end;
$$;

-- Le nom commence par « zz » pour passer après "projets_avant_modification" (script 008).
drop trigger if exists projets_zz_activite on public.projets;
create trigger projets_zz_activite
  before insert or update of avancement on public.projets
  for each row execute function public.activite_projet();

-- Après l'écriture : le projet existe, on peut référencer son identifiant dans le fil.
create or replace function public.activite_projet_apres()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activite (type, auteur_id, projet_id, pole_id, donnees)
    values ('projet_publie', new.auteur_id, new.id, new.pole_id, jsonb_build_object('nom', new.nom_affaire));
  end if;
  if coalesce(new.avancement, 0) = 100 and (tg_op = 'INSERT' or coalesce(old.avancement, 0) < 100) then
    insert into public.activite (type, auteur_id, projet_id, pole_id, donnees)
    values ('projet_termine', new.auteur_id, new.id, new.pole_id, jsonb_build_object('nom', new.nom_affaire));
  end if;
  return new;
end;
$$;

drop trigger if exists projets_activite_apres on public.projets;
create trigger projets_activite_apres
  after insert or update of avancement on public.projets
  for each row execute function public.activite_projet_apres();

create or replace function public.activite_commentaire()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  projet public.projets;
begin
  select * into projet from public.projets where id = new.projet_id;
  insert into public.activite (type, auteur_id, projet_id, pole_id, donnees)
  values ('commentaire', new.auteur_id, new.projet_id, projet.pole_id,
          jsonb_build_object('nom', projet.nom_affaire, 'extrait', left(new.contenu, 100)));
  return new;
end;
$$;

drop trigger if exists commentaires_activite on public.projet_commentaires;
create trigger commentaires_activite
  after insert on public.projet_commentaires
  for each row execute function public.activite_commentaire();

notify pgrst, 'reload schema';
