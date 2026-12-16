-- Projets en groupe : l'auteur indique avec quels membres il a travaillé.
-- Le projet apparaît alors aussi dans le(s) pôle(s) de ces membres (une seule fois par pôle).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : script 002. On peut le relancer sans risque.

create table if not exists public.projet_collaborateurs (
  projet_id uuid not null references public.projets (id) on delete cascade,
  user_id   uuid not null references auth.users (id) on delete cascade,
  cree_le   timestamptz not null default now(),
  primary key (projet_id, user_id)
);

alter table public.projet_collaborateurs enable row level security;

-- Tous les membres connectés voient qui a travaillé sur un projet.
drop policy if exists "collaborateurs : lecture" on public.projet_collaborateurs;
create policy "collaborateurs : lecture" on public.projet_collaborateurs
  for select to authenticated using (true);

-- Seul l'auteur du projet désigne ses collaborateurs (et pas lui-même).
drop policy if exists "collaborateurs : ajout par l'auteur" on public.projet_collaborateurs;
create policy "collaborateurs : ajout par l'auteur" on public.projet_collaborateurs
  for insert to authenticated
  with check (
    user_id <> auth.uid()
    and exists (select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid())
  );

drop policy if exists "collaborateurs : retrait par l'auteur" on public.projet_collaborateurs;
create policy "collaborateurs : retrait par l'auteur" on public.projet_collaborateurs
  for delete to authenticated
  using (exists (select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid()));

grant select, insert, delete on public.projet_collaborateurs to authenticated;
