-- Photo de profil : ajoute une colonne pour l'adresse de la photo (reprise de Slack).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- On peut le relancer sans risque.

alter table public.profils
  add column if not exists avatar_url text;
