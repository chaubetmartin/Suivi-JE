-- La fonction Slack des missions cherche les membres des pôles visés (table adhesions) pour les prévenir.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run. On peut le relancer sans risque.
grant select on public.adhesions to service_role;
grant select on public.mission_poles, public.mission_personnes to service_role;

notify pgrst, 'reload schema';
