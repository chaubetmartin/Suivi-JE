-- Missions : chaque membre peut proposer une petite mission (carte « Proposer une mission »),
-- distincte du dépôt d'un projet. Elle est proposée à tout le monde, à des pôles ou à des personnes.
-- Règles :
--  * « poles » : réservée aux membres de ces pôles pendant 12 h, puis ouverte à tout le monde ;
--  * « personnes » : réservée aux personnes choisies ;
--  * « tous » : ouverte à tout le monde tout de suite ;
--  * si personne n'a accepté à la date fixée par l'auteur, c'est lui qui doit la faire ;
--  * celui qui accepte doit la finir dans le délai (en jours) annoncé, en donnant des nouvelles
--    régulières (suivis) que l'auteur reçoit ; l'auteur peut aussi l'accepter lui-même à tout moment.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts 002, 006 et 007. On peut le relancer sans risque.
-- Le fil d'actualité (script 021) est alimenté si sa table « activite » existe, sinon on l'ignore.

-- 1) Missions -----------------------------------------------------------------
create table if not exists public.missions (
  id                    uuid primary key default gen_random_uuid(),
  auteur_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titre                 text not null check (char_length(titre) between 1 and 120),
  description           text not null check (char_length(description) between 1 and 400),
  difficulte            text not null default 'simple' check (difficulte in ('simple', 'moyenne', 'difficile', 'expert')),
  cible                 text not null default 'tous' check (cible in ('tous', 'poles', 'personnes')),
  reserve_jusqu_a       timestamptz,                       -- fin de la réservation aux pôles (cible « poles »)
  echeance_proposition  timestamptz not null,              -- sans preneur à cette date, l'auteur la fait
  delai_jours           smallint not null default 7 check (delai_jours between 1 and 90),
  statut                text not null default 'ouverte' check (statut in ('ouverte', 'acceptee', 'terminee')),
  executant_id          uuid references auth.users (id) on delete set null,
  auteur_repris         boolean not null default false,    -- vrai si l'auteur la fait faute de preneur
  accepte_le            timestamptz,
  date_limite           timestamptz,                       -- accepte_le + delai_jours
  avancement            smallint not null default 0 check (avancement between 0 and 100),
  termine_le            timestamptz,
  slack_propose_envoye  boolean not null default false,
  slack_accepte_envoye  boolean not null default false,
  rappel_le             timestamptz,                       -- dernier rappel Slack à l'exécutant
  cree_le               timestamptz not null default now()
);
create index if not exists missions_statut_idx on public.missions (statut, cree_le desc);
create index if not exists missions_executant_idx on public.missions (executant_id);

-- Pôles et personnes visés (selon la cible).
do $$
declare
  pole_id_type text;
begin
  select format_type(a.atttypid, a.atttypmod) into pole_id_type
  from pg_attribute a
  where a.attrelid = 'public.poles'::regclass and a.attname = 'id';

  execute format($f$
    create table if not exists public.mission_poles (
      mission_id uuid not null references public.missions (id) on delete cascade,
      pole_id %s not null references public.poles (id) on delete cascade,
      primary key (mission_id, pole_id)
    )$f$, pole_id_type);
end $$;

create table if not exists public.mission_personnes (
  mission_id uuid not null references public.missions (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  primary key (mission_id, user_id)
);

-- Nouvelles de l'exécutant (jusqu'à 100 % = mission terminée).
create table if not exists public.mission_suivis (
  id            uuid primary key default gen_random_uuid(),
  mission_id    uuid not null references public.missions (id) on delete cascade,
  auteur_id     uuid not null references auth.users (id) on delete cascade,
  avancement    smallint not null check (avancement between 0 and 100),
  note          text check (note is null or char_length(note) <= 500),
  slack_envoye  boolean not null default false,
  cree_le       timestamptz not null default now()
);
create index if not exists mission_suivis_mission_idx on public.mission_suivis (mission_id, cree_le);

-- 2) Droits (RLS) -------------------------------------------------------------
alter table public.missions enable row level security;
alter table public.mission_poles enable row level security;
alter table public.mission_personnes enable row level security;
alter table public.mission_suivis enable row level security;

drop policy if exists "missions : lecture" on public.missions;
create policy "missions : lecture" on public.missions
  for select to authenticated using (true);

drop policy if exists "missions : proposition" on public.missions;
create policy "missions : proposition" on public.missions
  for insert to authenticated with check (auteur_id = auth.uid());

-- L'auteur peut retirer sa mission tant que personne ne l'a acceptée.
drop policy if exists "missions : retrait par l'auteur" on public.missions;
create policy "missions : retrait par l'auteur" on public.missions
  for delete to authenticated using (auteur_id = auth.uid() and statut = 'ouverte');

-- Aucune modification directe : l'acceptation et les suivis passent par les fonctions plus bas.

drop policy if exists "mission_poles : lecture" on public.mission_poles;
create policy "mission_poles : lecture" on public.mission_poles
  for select to authenticated using (true);
drop policy if exists "mission_poles : ajout par l'auteur" on public.mission_poles;
create policy "mission_poles : ajout par l'auteur" on public.mission_poles
  for insert to authenticated
  with check (exists (select 1 from public.missions m where m.id = mission_id and m.auteur_id = auth.uid()));

drop policy if exists "mission_personnes : lecture" on public.mission_personnes;
create policy "mission_personnes : lecture" on public.mission_personnes
  for select to authenticated using (true);
drop policy if exists "mission_personnes : ajout par l'auteur" on public.mission_personnes;
create policy "mission_personnes : ajout par l'auteur" on public.mission_personnes
  for insert to authenticated
  with check (exists (select 1 from public.missions m where m.id = mission_id and m.auteur_id = auth.uid()));

drop policy if exists "mission_suivis : lecture" on public.mission_suivis;
create policy "mission_suivis : lecture" on public.mission_suivis
  for select to authenticated using (true);

grant select, insert, delete on public.missions to authenticated;
grant select, insert on public.mission_poles to authenticated;
grant select, insert on public.mission_personnes to authenticated;
grant select on public.mission_suivis to authenticated;

-- Les fonctions Slack (clé « service_role ») lisent et mettent à jour les missions.
grant select, update on public.missions to service_role;
grant select on public.mission_poles, public.mission_personnes to service_role;
-- Le rappel Slack cherche les membres des pôles visés pour les prévenir.
grant select on public.adhesions to service_role;
grant select, update on public.mission_suivis to service_role;

-- 3) Contrôles à la création --------------------------------------------------
create or replace function public.missions_avant_ajout()
returns trigger
language plpgsql
as $$
begin
  new.auteur_id := coalesce(new.auteur_id, auth.uid());
  new.statut := 'ouverte';
  new.executant_id := null;
  new.auteur_repris := false;
  new.accepte_le := null;
  new.date_limite := null;
  new.avancement := 0;
  new.termine_le := null;
  new.slack_propose_envoye := false;
  new.slack_accepte_envoye := false;
  new.rappel_le := null;
  new.cree_le := now();
  new.reserve_jusqu_a := case when new.cible = 'poles' then now() + interval '12 hours' else null end;
  if new.echeance_proposition < now() + interval '1 hour' then
    raise exception 'La date limite pour accepter la mission doit être dans plus d''une heure.';
  end if;
  if new.cible = 'poles' and new.echeance_proposition < new.reserve_jusqu_a then
    raise exception 'La date limite doit être après les 12 h réservées aux pôles.';
  end if;
  return new;
end;
$$;

drop trigger if exists missions_avant_ajout on public.missions;
create trigger missions_avant_ajout before insert on public.missions
  for each row execute function public.missions_avant_ajout();

-- 4) Fil d'actualité (facultatif : seulement si la table « activite » existe) --
create or replace function public.mission_activite(p_type text, p_user uuid, p_mission uuid, p_texte text, p_icone text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nom text;
  v_titre text;
begin
  if to_regclass('public.activite') is null then return; end if;
  select coalesce(nullif(nom_prenom, ''), 'Un membre') into v_nom from public.profils where id = p_user;
  select titre into v_titre from public.missions where id = p_mission;
  begin
    execute 'insert into public.activite (type, auteur_id, donnees) values ($1, $2, $3)'
    using p_type, p_user, jsonb_build_object(
      'mission_id', p_mission,
      'titre', v_titre,
      'icone', p_icone,
      'texte', coalesce(v_nom, 'Un membre') || ' ' || p_texte || ' « ' || v_titre || ' »'
    );
  exception when others then
    null; -- le fil ne doit jamais bloquer une mission
  end;
end;
$$;
revoke all on function public.mission_activite(text, uuid, uuid, text, text) from public, anon, authenticated;

create or replace function public.missions_apres_ajout()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.mission_activite('mission_proposee', new.auteur_id, new.id, 'a proposé la mission', '🎯');
  return new;
end;
$$;

drop trigger if exists missions_apres_ajout on public.missions;
create trigger missions_apres_ajout after insert on public.missions
  for each row execute function public.missions_apres_ajout();

-- 5) Qui peut accepter ? ------------------------------------------------------
-- L'auteur : toujours. « personnes » : les personnes choisies. « poles » : les membres de ces pôles,
-- puis tout le monde après la réservation de 12 h. « tous » : tout le monde.
create or replace function public.mission_peut_accepter(p_mission uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.missions m
    where m.id = p_mission and m.statut = 'ouverte'
      and (
        m.auteur_id = p_user
        or m.cible = 'tous'
        or (m.cible = 'personnes'
            and exists (select 1 from public.mission_personnes mp where mp.mission_id = m.id and mp.user_id = p_user))
        or (m.cible = 'poles'
            and (now() >= m.reserve_jusqu_a
                 or exists (select 1 from public.mission_poles mp
                            join public.adhesions a on a.pole_id = mp.pole_id
                            where mp.mission_id = m.id and a.user_id = p_user)))
      )
  );
$$;
grant execute on function public.mission_peut_accepter(uuid, uuid) to authenticated, service_role;

-- 6) Accepter une mission -----------------------------------------------------
create or replace function public.accepter_mission_pour(p_mission uuid, p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions%rowtype;
begin
  select * into v_mission from public.missions where id = p_mission for update;
  if not found then raise exception 'Mission introuvable.'; end if;
  if v_mission.statut <> 'ouverte' then raise exception 'Cette mission a déjà été acceptée.'; end if;
  if not public.mission_peut_accepter(p_mission, p_user) then
    raise exception 'Cette mission n''est pas encore ouverte à toi.';
  end if;
  update public.missions
  set statut = 'acceptee', executant_id = p_user, accepte_le = now(),
      date_limite = now() + make_interval(days => delai_jours)
  where id = p_mission;
  perform public.mission_activite('mission_acceptee', p_user, p_mission, 'a accepté la mission', '🤝');
end;
$$;
revoke all on function public.accepter_mission_pour(uuid, uuid) from public, anon, authenticated;
grant execute on function public.accepter_mission_pour(uuid, uuid) to service_role;

create or replace function public.accepter_mission(p_mission uuid)
returns void
language sql
security definer
set search_path = public
as $$
  select public.accepter_mission_pour(p_mission, auth.uid());
$$;
revoke all on function public.accepter_mission(uuid) from public, anon;
grant execute on function public.accepter_mission(uuid) to authenticated;

-- 7) Donner des nouvelles (100 % = terminée) ----------------------------------
create or replace function public.suivre_mission_pour(p_mission uuid, p_user uuid, p_avancement integer, p_note text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions%rowtype;
  v_suivi uuid;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  select * into v_mission from public.missions where id = p_mission for update;
  if not found then raise exception 'Mission introuvable.'; end if;
  if v_mission.executant_id is distinct from p_user then
    raise exception 'Seul celui qui a accepté la mission peut donner des nouvelles.';
  end if;
  if v_mission.statut <> 'acceptee' then raise exception 'Cette mission n''est plus en cours.'; end if;
  if p_avancement < 0 or p_avancement > 100 then raise exception 'L''avancement va de 0 à 100 %%.'; end if;

  insert into public.mission_suivis (mission_id, auteur_id, avancement, note)
  values (p_mission, p_user, p_avancement, left(v_note, 500))
  returning id into v_suivi;

  update public.missions
  set avancement = p_avancement,
      statut = case when p_avancement >= 100 then 'terminee' else 'acceptee' end,
      termine_le = case when p_avancement >= 100 then now() else null end
  where id = p_mission;

  if p_avancement >= 100 then
    perform public.mission_activite('mission_terminee', p_user, p_mission, 'a terminé la mission', '🏅');
  end if;
  return v_suivi;
end;
$$;
revoke all on function public.suivre_mission_pour(uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.suivre_mission_pour(uuid, uuid, integer, text) to service_role;

create or replace function public.suivre_mission(p_mission uuid, p_avancement integer, p_note text default null)
returns uuid
language sql
security definer
set search_path = public
as $$
  select public.suivre_mission_pour(p_mission, auth.uid(), p_avancement, p_note);
$$;
revoke all on function public.suivre_mission(uuid, integer, text) from public, anon;
grant execute on function public.suivre_mission(uuid, integer, text) to authenticated;

-- 8) Sans preneur à la date fixée, l'auteur fait la mission --------------------
-- Appelée par le site à chaque chargement et par le rappel Slack quotidien.
-- Renvoie les missions reprises (pour prévenir leur auteur).
create or replace function public.appliquer_echeances()
returns setof uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_auteur uuid;
begin
  for v_id, v_auteur in
    with repris as (
      update public.missions
      set statut = 'acceptee', executant_id = auteur_id, auteur_repris = true,
          accepte_le = now(), date_limite = now() + make_interval(days => delai_jours)
      where statut = 'ouverte' and echeance_proposition <= now()
      returning id, auteur_id
    )
    select id, auteur_id from repris
  loop
    perform public.mission_activite('mission_reprise', v_auteur, v_id, 'doit réaliser la mission faute de preneur', '⏰');
    return next v_id;
  end loop;
end;
$$;
revoke all on function public.appliquer_echeances() from public, anon;
grant execute on function public.appliquer_echeances() to authenticated, service_role;

notify pgrst, 'reload schema';
