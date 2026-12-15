-- Publier un même projet dans plusieurs pôles.
-- Le pôle principal reste dans projets.pole_id ; les pôles supplémentaires sont listés ici.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts 002, 004 et 006. On peut le relancer sans risque.

do $$
declare
  pole_id_type text;
begin
  select format_type(a.atttypid, a.atttypmod) into pole_id_type
  from pg_attribute a
  where a.attrelid = 'public.poles'::regclass and a.attname = 'id';

  execute format($f$
    create table if not exists public.projet_poles (
      projet_id uuid not null references public.projets (id) on delete cascade,
      pole_id %s not null references public.poles (id) on delete cascade,
      cree_le timestamptz not null default now(),
      primary key (projet_id, pole_id)
    )$f$, pole_id_type);
end $$;

alter table public.projet_poles enable row level security;

-- Tous les membres connectés voient dans quels pôles se trouve un projet.
drop policy if exists "projet_poles : lecture" on public.projet_poles;
create policy "projet_poles : lecture" on public.projet_poles
  for select to authenticated using (true);

-- Seul l'auteur du projet peut l'ajouter à un pôle, et uniquement un pôle qui lui est accessible.
drop policy if exists "projet_poles : ajout par l'auteur" on public.projet_poles;
create policy "projet_poles : ajout par l'auteur" on public.projet_poles
  for insert to authenticated
  with check (
    exists (select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid())
    and pole_id in (select a.pole_id from public.acces_poles a where a.user_id = auth.uid())
  );

drop policy if exists "projet_poles : suppression par l'auteur" on public.projet_poles;
create policy "projet_poles : suppression par l'auteur" on public.projet_poles
  for delete to authenticated
  using (exists (select 1 from public.projets p where p.id = projet_id and p.auteur_id = auth.uid()));

grant select, insert, delete on public.projet_poles to authenticated;
