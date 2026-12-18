-- Ajoute le pôle Trésorerie et donne aux administrateurs l'accès à ce pôle.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- On peut le relancer sans risque.

insert into public.poles (cle, nom) values ('panel-tresorerie', 'Trésorerie')
on conflict (cle) do update set nom = excluded.nom;

-- Mêmes accès que les autres pôles pour les administrateurs.
insert into public.acces_poles (user_id, pole_id)
select a.user_id, p.id
from public.administrateurs a, public.poles p
where p.cle = 'panel-tresorerie'
on conflict do nothing;

notify pgrst, 'reload schema';
