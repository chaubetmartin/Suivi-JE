-- Aide « Projets similaires » : recherche plein texte (français) dans Postgres, sans service externe.
-- Compare le titre et la description d'un projet à ceux des autres projets, et permet d'associer deux projets.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : script 002. On peut le relancer sans risque.

-- 1) Index sur le texte (titre + description). Aucune colonne ajoutée à la table projets.
create index if not exists projets_recherche_idx on public.projets using gin (
  (setweight(to_tsvector('french'::regconfig, coalesce(nom_affaire, '')), 'A') ||
   setweight(to_tsvector('french'::regconfig, coalesce(description, '')), 'B'))
);

-- 2) Projets les plus proches d'un texte (titre + description d'un projet, même pas encore publié).
-- « security invoker » : les règles de lecture de la table projets s'appliquent,
-- chacun ne voit donc que ce qu'il a déjà le droit de voir.
create or replace function public.projets_similaires(
  p_texte text,
  p_exclure uuid default null,
  p_limite int default 5
)
returns table (id uuid, nom_affaire text, score real)
language sql
stable
security invoker
set search_path = public
as $$
  with requete as (
    -- tous les mots significatifs du texte, reliés par « ou »
    select nullif(replace(plainto_tsquery('french'::regconfig, coalesce(p_texte, ''))::text, ' & ', ' | '), '')::text as t
  )
  select p.id, p.nom_affaire, ts_rank(doc.v, to_tsquery('french'::regconfig, r.t)) as score
  from public.projets p
  cross join requete r
  cross join lateral (select setweight(to_tsvector('french'::regconfig, coalesce(p.nom_affaire, '')), 'A') ||
                             setweight(to_tsvector('french'::regconfig, coalesce(p.description, '')), 'B') as v) doc
  where r.t is not null
    and (p_exclure is null or p.id <> p_exclure)
    and doc.v @@ to_tsquery('french'::regconfig, r.t)
  order by score desc, p.cree_le desc
  limit greatest(1, least(coalesce(p_limite, 5), 20));
$$;

grant execute on function public.projets_similaires(text, uuid, int) to authenticated;

-- 3) Projets associés (lien entre deux projets). On range toujours le plus petit identifiant en premier.
create table if not exists public.projet_liens (
  projet_a uuid not null references public.projets (id) on delete cascade,
  projet_b uuid not null references public.projets (id) on delete cascade,
  cree_par uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cree_le  timestamptz not null default now(),
  primary key (projet_a, projet_b),
  check (projet_a < projet_b)
);

alter table public.projet_liens enable row level security;

drop policy if exists "liens : lecture" on public.projet_liens;
create policy "liens : lecture" on public.projet_liens
  for select to authenticated using (true);

-- L'auteur de l'un des deux projets peut les associer (et défaire le lien).
drop policy if exists "liens : ajout par un auteur" on public.projet_liens;
create policy "liens : ajout par un auteur" on public.projet_liens
  for insert to authenticated
  with check (
    cree_par = auth.uid()
    and exists (select 1 from public.projets p where p.id in (projet_a, projet_b) and p.auteur_id = auth.uid())
  );

drop policy if exists "liens : retrait par un auteur" on public.projet_liens;
create policy "liens : retrait par un auteur" on public.projet_liens
  for delete to authenticated
  using (exists (select 1 from public.projets p where p.id in (projet_a, projet_b) and p.auteur_id = auth.uid()));

grant select, insert, delete on public.projet_liens to authenticated;
