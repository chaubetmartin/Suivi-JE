-- Accès aux pôles : chaque membre ne peut publier un projet que dans les pôles
-- qui lui sont attribués À LA MAIN dans la table acces_poles.
-- Tout le monde peut toujours lire et commenter les projets de tous les pôles.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts 002 et 004 (colonne projets.pole_id).

do $$
declare
  pole_id_type text;
begin
  -- Reprend le type de poles.id (bigint, uuid…) pour la colonne pole_id.
  select format_type(a.atttypid, a.atttypmod) into pole_id_type
  from pg_attribute a
  where a.attrelid = 'public.poles'::regclass and a.attname = 'id';

  execute format($f$
    create table if not exists public.acces_poles (
      user_id uuid not null references auth.users (id) on delete cascade,
      pole_id %s not null references public.poles (id) on delete cascade,
      cree_le timestamptz not null default now(),
      primary key (user_id, pole_id)
    )$f$, pole_id_type);
end $$;

alter table public.acces_poles enable row level security;

-- Chacun voit ses propres accès (le site s'en sert pour le formulaire).
-- Aucun droit d'écriture pour les membres : les accès se gèrent uniquement
-- depuis le SQL Editor de Supabase.
drop policy if exists "voir ses accès" on public.acces_poles;
create policy "voir ses accès" on public.acces_poles
  for select to authenticated using (user_id = auth.uid());

grant select on public.acces_poles to authenticated;

-- La base refuse de publier un projet dans un pôle non autorisé,
-- même si quelqu'un contourne le formulaire du site.
drop policy if exists "publier son projet" on public.projets;
create policy "publier son projet" on public.projets
  for insert to authenticated
  with check (
    auteur_id = auth.uid()
    and pole_id in (select a.pole_id from public.acces_poles a where a.user_id = auth.uid())
  );

drop policy if exists "modifier son projet" on public.projets;
create policy "modifier son projet" on public.projets
  for update to authenticated
  using (auteur_id = auth.uid())
  with check (
    auteur_id = auth.uid()
    and (pole_id is null
         or pole_id in (select a.pole_id from public.acces_poles a where a.user_id = auth.uid()))
  );

notify pgrst, 'reload schema';

-- ============================================================================
-- Gérer les accès (à lancer séparément, en changeant l'email et les pôles)
-- Clés des pôles : panel-rh, panel-dsi, panel-presidences, panel-qualite,
--                  panel-commercial, panel-marketing
-- ============================================================================

-- Donner l'accès à un ou plusieurs pôles :
-- insert into public.acces_poles (user_id, pole_id)
-- select u.id, p.id
-- from auth.users u, public.poles p
-- where u.email = 'prenom.nom@exemple.fr'
--   and p.cle in ('panel-rh', 'panel-dsi')
-- on conflict do nothing;

-- Retirer l'accès à un pôle :
-- delete from public.acces_poles
-- where user_id = (select id from auth.users where email = 'prenom.nom@exemple.fr')
--   and pole_id = (select id from public.poles where cle = 'panel-rh');

-- Retirer tous les accès d'un membre :
-- delete from public.acces_poles
-- where user_id = (select id from auth.users where email = 'prenom.nom@exemple.fr');

-- Voir qui a accès à quoi :
-- select u.email, p.nom as pole
-- from public.acces_poles a
-- join auth.users u on u.id = a.user_id
-- join public.poles p on p.id = a.pole_id
-- order by u.email, p.nom;
