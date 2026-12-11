-- Rattache chaque projet à un pôle (service).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Les projets déjà publiés gardent pole_id = NULL (aucun pôle) et restent visibles
-- dans l'onglet « Projets des membres ».

do $$
declare
  pole_id_type text;
begin
  -- Reprend le type de poles.id (uuid, bigint…) pour la nouvelle colonne.
  select format_type(a.atttypid, a.atttypmod) into pole_id_type
  from pg_attribute a
  where a.attrelid = 'public.poles'::regclass and a.attname = 'id';

  execute format(
    'alter table public.projets add column if not exists pole_id %s references public.poles (id) on delete set null',
    pole_id_type
  );
end $$;

create index if not exists projets_pole_id_idx on public.projets (pole_id);

-- Le droit de lecture sur la table des pôles est nécessaire pour choisir un pôle.
grant select on public.poles to authenticated;
