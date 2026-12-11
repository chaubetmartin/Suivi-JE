-- Projets publiés par les membres et commentaires façon réseau social.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.

-- 1) Projets ------------------------------------------------------------
create table if not exists public.projets (
  id          uuid primary key default gen_random_uuid(),
  auteur_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom_affaire text not null check (char_length(nom_affaire) between 1 and 120),
  description text,                         -- commentaire de celui qui publie
  avancement  smallint check (avancement between 0 and 100), -- utilisé plus tard
  image_path  text,                         -- image facultative (bucket "projets")
  cree_le     timestamptz not null default now(),
  modifie_le  timestamptz not null default now()
);
create index if not exists projets_cree_le_idx on public.projets (cree_le desc);

alter table public.projets enable row level security;

drop policy if exists "projets lisibles par les membres" on public.projets;
create policy "projets lisibles par les membres" on public.projets
  for select to authenticated using (true);

drop policy if exists "publier son projet" on public.projets;
create policy "publier son projet" on public.projets
  for insert to authenticated with check (auteur_id = auth.uid());

drop policy if exists "modifier son projet" on public.projets;
create policy "modifier son projet" on public.projets
  for update to authenticated using (auteur_id = auth.uid()) with check (auteur_id = auth.uid());

drop policy if exists "supprimer son projet" on public.projets;
create policy "supprimer son projet" on public.projets
  for delete to authenticated using (auteur_id = auth.uid());

-- 2) Commentaires -------------------------------------------------------
create table if not exists public.projet_commentaires (
  id        uuid primary key default gen_random_uuid(),
  projet_id uuid not null references public.projets (id) on delete cascade,
  auteur_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contenu   text not null check (char_length(contenu) between 1 and 1000),
  cree_le   timestamptz not null default now()
);
create index if not exists projet_commentaires_projet_idx
  on public.projet_commentaires (projet_id, cree_le);

alter table public.projet_commentaires enable row level security;

drop policy if exists "commentaires lisibles par les membres" on public.projet_commentaires;
create policy "commentaires lisibles par les membres" on public.projet_commentaires
  for select to authenticated using (true);

drop policy if exists "commenter" on public.projet_commentaires;
create policy "commenter" on public.projet_commentaires
  for insert to authenticated with check (auteur_id = auth.uid());

drop policy if exists "supprimer son commentaire" on public.projet_commentaires;
create policy "supprimer son commentaire" on public.projet_commentaires
  for delete to authenticated using (auteur_id = auth.uid());

-- 3) Images des projets -------------------------------------------------
-- Bucket public en lecture : chaque membre écrit seulement dans son dossier (<son id>/...).
insert into storage.buckets (id, name, public)
values ('projets', 'projets', true)
on conflict (id) do nothing;

drop policy if exists "images projets : ajouter dans son dossier" on storage.objects;
create policy "images projets : ajouter dans son dossier" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'projets' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "images projets : supprimer les siennes" on storage.objects;
create policy "images projets : supprimer les siennes" on storage.objects
  for delete to authenticated
  using (bucket_id = 'projets' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4) Droits d'accès ------------------------------------------------------
-- Sans ces droits, Supabase répond « permission denied for table ... »
-- (les règles RLS ci-dessus ne s'appliquent qu'une fois le droit de base accordé).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.projets to authenticated;
grant select, insert, delete on public.projet_commentaires to authenticated;
