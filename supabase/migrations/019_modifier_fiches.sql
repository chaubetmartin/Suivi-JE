-- Modification des fiches : les membres d'un pôle modifient la fiche du pôle,
-- les titulaires d'un poste modifient la fiche de ce poste. Les administrateurs modifient tout.
-- Le texte enregistré ici remplace celui de src/data/poleContent.js ; sans ligne, le texte du site s'affiche.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts 010 et 016. On peut le relancer sans risque.

create table if not exists public.fiches_contenu (
  type       text not null check (type in ('pole', 'poste')),
  cle        text not null,   -- pôle : « panel-commercial » ; poste : « panel-commercial/directeur-technique »
  contenu    jsonb not null,
  modifie_par uuid references auth.users (id) on delete set null,
  modifie_le timestamptz not null default now(),
  primary key (type, cle)
);

alter table public.fiches_contenu enable row level security;

-- Droit de modifier une fiche.
create or replace function public.peut_modifier_fiche(p_type text, p_cle text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.administrateurs a where a.user_id = auth.uid())
    or (p_type = 'pole' and exists (
          select 1 from public.adhesions h join public.poles p on p.id = h.pole_id
          where h.user_id = auth.uid() and p.cle = p_cle))
    or (p_type = 'poste' and exists (
          select 1 from public.membre_postes m
          where m.user_id = auth.uid() and m.pole_cle || '/' || m.poste_id = p_cle));
$$;

grant execute on function public.peut_modifier_fiche(text, text) to authenticated;

drop policy if exists "fiches : lecture" on public.fiches_contenu;
create policy "fiches : lecture" on public.fiches_contenu
  for select to authenticated using (true);

drop policy if exists "fiches : ajout" on public.fiches_contenu;
create policy "fiches : ajout" on public.fiches_contenu
  for insert to authenticated with check (public.peut_modifier_fiche(type, cle));

drop policy if exists "fiches : modification" on public.fiches_contenu;
create policy "fiches : modification" on public.fiches_contenu
  for update to authenticated
  using (public.peut_modifier_fiche(type, cle))
  with check (public.peut_modifier_fiche(type, cle));

drop policy if exists "fiches : retour au texte d'origine" on public.fiches_contenu;
create policy "fiches : retour au texte d'origine" on public.fiches_contenu
  for delete to authenticated using (public.peut_modifier_fiche(type, cle));

grant select, insert, update, delete on public.fiches_contenu to authenticated;

notify pgrst, 'reload schema';
