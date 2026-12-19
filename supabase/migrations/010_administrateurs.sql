-- Administrateurs : seuls eux peuvent modifier les titres et textes du portail.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- On peut le relancer sans risque.

-- 1) Liste des administrateurs ----------------------------------------------
create table if not exists public.administrateurs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now()
);

alter table public.administrateurs enable row level security;

-- Chacun peut voir s'il est administrateur (le site en a besoin) ;
-- personne ne peut modifier la liste depuis le site.
drop policy if exists "voir son statut d'administrateur" on public.administrateurs;
create policy "voir son statut d'administrateur" on public.administrateurs
  for select to authenticated using (user_id = auth.uid());

grant select on public.administrateurs to authenticated;

-- 2) Textes : lecture pour tous, écriture réservée aux administrateurs -------
drop policy if exists "textes: tous les connectés" on public.textes;
drop policy if exists "textes: lecture" on public.textes;
drop policy if exists "textes: écriture par les administrateurs" on public.textes;

create policy "textes: lecture" on public.textes
  for select to authenticated using (true);

create policy "textes: écriture par les administrateurs" on public.textes
  for all to authenticated
  using (exists (select 1 from public.administrateurs a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.administrateurs a where a.user_id = auth.uid()));

grant select, insert, update, delete on public.textes to authenticated;

-- 3) Remettre les titres et descriptions d'origine (efface les fautes de frappe) --
delete from public.textes
where cle in ('rh-titre', 'rh-description',
              'dsi-titre', 'dsi-description',
              'presidences-titre', 'presidences-description',
              'qualite-titre', 'qualite-description',
              'commercial-titre', 'commercial-description',
              'marketing-titre', 'marketing-description');

-- 4) Désigner les administrateurs (change ou ajoute des adresses dans la liste) --
insert into public.administrateurs (user_id)
select id from auth.users
where email in ('prenom.nom@exemple.fr') -- remplacer par l'adresse de l'administrateur
on conflict do nothing;

notify pgrst, 'reload schema';

-- Pour retirer un administrateur :
-- delete from public.administrateurs
-- where user_id = (select id from auth.users where email = 'prenom.nom@exemple.fr');

-- Vérification : doit afficher ton adresse.
select u.email from public.administrateurs a join auth.users u on u.id = a.user_id;
