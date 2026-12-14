-- Permet à chaque membre de modifier à tout moment SES projets (onglet « Mon profil »).
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts projets (002), pôle des projets (004) et accès par pôle (006).
--
-- Règles :
--  - on ne peut modifier que ses propres projets ;
--  - on peut changer le pôle d'un projet seulement vers un pôle auquel on a accès
--    (modifier le nom, le commentaire ou l'image reste possible même si l'accès
--    au pôle actuel a été retiré).

grant select, insert, update, delete on public.projets to authenticated;

drop policy if exists "modifier son projet" on public.projets;
create policy "modifier son projet" on public.projets
  for update to authenticated
  using (auteur_id = auth.uid())
  with check (auteur_id = auth.uid());

create or replace function public.projets_avant_modification()
returns trigger
language plpgsql
as $$
begin
  new.modifie_le := now();
  new.auteur_id := old.auteur_id;
  if new.pole_id is not null
     and new.pole_id is distinct from old.pole_id
     and not exists (
       select 1 from public.acces_poles a
       where a.user_id = auth.uid() and a.pole_id = new.pole_id
     ) then
    raise exception 'Accès refusé à ce pôle' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists projets_avant_modification on public.projets;
create trigger projets_avant_modification
  before update on public.projets
  for each row execute function public.projets_avant_modification();

-- La ligne technique « Mon profil » n'est plus un pôle : on la retire.
delete from public.poles where cle = 'panel-profil';

notify pgrst, 'reload schema';
