-- Aligne la table des pôles sur le site : RH, DSI, Présidence, Qualité, Acti'Co, Marketing,
-- plus la ligne technique « Mon profil » (dernier onglet, ce n'est pas un pôle).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- ATTENTION : supprime les anciens pôles (Trésorerie, pôles de test…), leurs adhésions
-- et les fichiers déposés. Les projets déjà publiés restent, mais perdent leur pôle si
-- celui-ci est supprimé.

-- 1) Anciens pôles (clés inconnues du site) : on supprime
delete from public.poles
where cle not in ('panel-rh', 'panel-dsi', 'panel-presidences', 'panel-qualite',
                  'panel-commercial', 'panel-marketing', 'panel-profil');

-- 2) Les 6 pôles + « Mon profil » avec les bons noms
insert into public.poles (cle, nom) values
  ('panel-rh',         'RH'),
  ('panel-dsi',        'DSI'),
  ('panel-presidences','Présidence'),
  ('panel-qualite',    'Qualité'),
  ('panel-commercial', 'Acti''Co'),
  ('panel-marketing',  'Marketing'),
  ('panel-profil',     'Mon profil')
on conflict (cle) do update set nom = excluded.nom;

-- 3) Anciens titres modifiés à la main : on les efface pour repartir des nouveaux noms
delete from public.textes
where cle in ('commercial-titre', 'commercial-description',
              'presidences-titre', 'presidences-description',
              'profil-titre', 'tresorerie-titre', 'tresorerie-description');

-- 4) Facultatif : vider la liste des fichiers déposés (les fichiers eux-mêmes
--    se suppriment dans Supabase > Storage > documents)
-- delete from public.fichiers;

notify pgrst, 'reload schema';
