-- À lancer si la page Projets affiche « permission denied for table projets »
-- alors que 002 a déjà été exécuté. Sans danger si on le lance plusieurs fois.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.projets to authenticated;
grant select, insert, delete on public.projet_commentaires to authenticated;
