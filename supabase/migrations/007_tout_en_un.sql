-- ============================================================================
-- Script tout-en-un : pôles des projets + 6 pôles + accès par pôle.
-- À coller EN ENTIER dans Supabase (SQL Editor > New query), puis Run.
-- On peut le relancer sans risque.
-- Prérequis : les scripts « base » (profils, fichiers, textes, poles, adhesions)
-- et « projets » (projets, projet_commentaires) ont déjà été exécutés.
-- ============================================================================

-- 1) Rattacher chaque projet à un pôle -------------------------------------
alter table public.projets
  add column if not exists pole_id bigint references public.poles (id) on delete set null;

create index if not exists projets_pole_id_idx on public.projets (pole_id);

grant select on public.poles to authenticated;

-- 2) Garder exactement les 6 pôles (+ « Mon profil », dernier onglet) -------
-- ATTENTION : supprime les anciens pôles (Trésorerie, pôles de test…), leurs
-- adhésions et les fichiers qui y étaient rangés.
delete from public.poles
where cle not in ('panel-rh', 'panel-dsi', 'panel-presidences', 'panel-qualite',
                  'panel-commercial', 'panel-marketing', 'panel-profil');

insert into public.poles (cle, nom) values
  ('panel-rh',          'RH'),
  ('panel-dsi',         'DSI'),
  ('panel-presidences', 'Présidence'),
  ('panel-qualite',     'Qualité'),
  ('panel-commercial',  'Acti''Co'),
  ('panel-marketing',   'Marketing'),
  ('panel-profil',      'Mon profil')
on conflict (cle) do update set nom = excluded.nom;

delete from public.textes
where cle in ('commercial-titre', 'commercial-description',
              'presidences-titre', 'presidences-description',
              'profil-titre', 'tresorerie-titre', 'tresorerie-description');

-- 3) Accès par pôle ----------------------------------------------------------
create table if not exists public.acces_poles (
  user_id uuid   not null references auth.users (id) on delete cascade,
  pole_id bigint not null references public.poles (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (user_id, pole_id)
);

alter table public.acces_poles enable row level security;

-- Chacun voit ses propres accès ; personne ne peut les modifier depuis le site.
drop policy if exists "voir ses accès" on public.acces_poles;
create policy "voir ses accès" on public.acces_poles
  for select to authenticated using (user_id = auth.uid());

grant select on public.acces_poles to authenticated;

-- La base refuse de publier un projet dans un pôle non autorisé.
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

-- 4) Donner à chaque administrateur l'accès aux 6 pôles ----------------------
-- Ajoute ou change les adresses dans la liste ci-dessous.
insert into public.acces_poles (user_id, pole_id)
select u.id, p.id
from auth.users u, public.poles p
where u.email in ('chaubetmart@orange.fr')
  and p.cle in ('panel-rh', 'panel-dsi', 'panel-presidences',
                'panel-qualite', 'panel-commercial', 'panel-marketing')
on conflict do nothing;

-- 5) Prévenir Supabase que la structure a changé -----------------------------
notify pgrst, 'reload schema';

-- Vérification : doit afficher 6 lignes à ton adresse.
select u.email, p.nom as pole
from public.acces_poles a
join auth.users u on u.id = a.user_id
join public.poles p on p.id = a.pole_id
order by u.email, p.nom;
