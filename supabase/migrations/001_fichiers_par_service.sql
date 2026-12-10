-- Range chaque fichier dans un service (pôle).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Les fichiers déjà déposés gardent pole_id = NULL et restent visibles
-- dans tous les services jusqu'à ce qu'on les range ou les supprime.

do $$
declare
  pole_id_type text;
begin
  -- Reprend le type de poles.id (uuid, bigint…) pour la nouvelle colonne.
  select format_type(a.atttypid, a.atttypmod) into pole_id_type
  from pg_attribute a
  where a.attrelid = 'public.poles'::regclass and a.attname = 'id';

  execute format(
    'alter table public.fichiers add column if not exists pole_id %s references public.poles (id) on delete cascade',
    pole_id_type
  );
end $$;

create index if not exists fichiers_pole_id_idx on public.fichiers (pole_id);
