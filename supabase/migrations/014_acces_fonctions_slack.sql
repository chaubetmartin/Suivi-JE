-- Les fonctions Slack (rappel et interactions) lisent et écrivent les projets avec la clé « service_role ».
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- On peut le relancer sans risque.

grant select, update on public.projets to service_role;
grant select, insert, update, delete on public.projet_sous_missions to service_role;

notify pgrst, 'reload schema';
