-- Sous-missions d'un projet, chacune avec son pourcentage d'avancement.
-- L'avancement total d'un projet = la moyenne de ses sous-missions
-- (sans sous-mission, on garde la valeur « avancement » du projet).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : script des projets (002). On peut le relancer sans risque.

create table if not exists public.projet_sous_missions (
  id          uuid primary key default gen_random_uuid(),
  projet_id   uuid not null references public.projets (id) on delete cascade,
  titre       text not null check (char_length(titre) between 1 and 120),
  avancement  smallint not null default 0 check (avancement between 0 and 100),
  position    integer not null default 0,
  cree_le     timestamptz not null default now(),
  modifie_le  timestamptz not null default now()
);

create index if not exists projet_sous_missions_projet_idx
  on public.projet_sous_missions (projet_id, position);

alter table public.projet_sous_missions enable row level security;

-- Tous les membres connectés voient les sous-missions.
drop policy if exists "sous-missions lisibles par les membres" on public.projet_sous_missions;
create policy "sous-missions lisibles par les membres" on public.projet_sous_missions
  for select to authenticated using (true);

-- Seul l'auteur du projet peut les créer, modifier ou supprimer.
drop policy if exists "sous-missions : ajout par l'auteur" on public.projet_sous_missions;
create policy "sous-missions : ajout par l'auteur" on public.projet_sous_missions
  for insert to authenticated
  with check (exists (
    select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid()
  ));

drop policy if exists "sous-missions : modification par l'auteur" on public.projet_sous_missions;
create policy "sous-missions : modification par l'auteur" on public.projet_sous_missions
  for update to authenticated
  using (exists (
    select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid()
  ));

drop policy if exists "sous-missions : suppression par l'auteur" on public.projet_sous_missions;
create policy "sous-missions : suppression par l'auteur" on public.projet_sous_missions
  for delete to authenticated
  using (exists (
    select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid()
  ));

grant select, insert, update, delete on public.projet_sous_missions to authenticated;
grant select, insert, update, delete on public.projets to authenticated;

notify pgrst, 'reload schema';
