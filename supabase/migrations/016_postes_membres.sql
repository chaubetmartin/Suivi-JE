-- Postes des membres : chaque membre choisit son ou ses postes dans un pôle.
-- Les postes eux-mêmes (libellés, résumés, missions) sont décrits dans src/poleContent.js ;
-- ici on ne stocke que le choix de chaque membre (identifiant du poste = texte).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- On peut le relancer sans risque.

create table if not exists public.membre_postes (
  user_id  uuid not null references auth.users (id) on delete cascade,
  pole_cle text not null,
  poste_id text not null,
  cree_le  timestamptz not null default now(),
  primary key (user_id, pole_cle, poste_id)
);

alter table public.membre_postes enable row level security;

drop policy if exists "postes : lecture" on public.membre_postes;
create policy "postes : lecture" on public.membre_postes
  for select to authenticated using (true);

drop policy if exists "postes : ajout par le membre" on public.membre_postes;
create policy "postes : ajout par le membre" on public.membre_postes
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "postes : retrait par le membre" on public.membre_postes;
create policy "postes : retrait par le membre" on public.membre_postes
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, delete on public.membre_postes to authenticated;
