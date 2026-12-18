-- Les postes sont attribués par l'administrateur, plus par les membres.
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Prérequis : scripts 016 et 017. On peut le relancer sans risque.

-- 1) Les membres ne peuvent plus choisir ni retirer eux-mêmes leur poste.
drop policy if exists "postes : ajout par le membre" on public.membre_postes;
drop policy if exists "postes : retrait par le membre" on public.membre_postes;
revoke insert, delete on public.membre_postes from authenticated;

-- 2) Fonction pour attribuer un poste à un membre (par son adresse e-mail).
--    Elle le rattache aussi au pôle. À lancer depuis le SQL Editor.
drop function if exists public.attribuer_poste(text, text, text);

create function public.attribuer_poste(p_email text, p_pole text, p_poste text)
returns text
language plpgsql
as $$
declare
  v_user uuid;
begin
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then return 'Adresse inconnue : ' || p_email; end if;
  if not exists (select 1 from public.poles where cle = p_pole) then
    return 'Pôle inconnu : ' || p_pole;
  end if;

  insert into public.membre_postes (user_id, pole_cle, poste_id)
  values (v_user, p_pole, p_poste)
  on conflict do nothing;

  insert into public.adhesions (user_id, pole_id)
  select v_user, p.id from public.poles p
  where p.cle = p_pole
    and not exists (select 1 from public.adhesions a where a.user_id = v_user and a.pole_id = p.id);

  return 'OK : ' || p_email || ' -> ' || p_pole || ' / ' || p_poste;
end;
$$;

revoke all on function public.attribuer_poste(text, text, text) from public, anon, authenticated;

-- 3) Exemple (à adapter, une ligne par poste) :
-- select public.attribuer_poste('prenom.nom@n7consulting.fr', 'panel-tresorerie', 'tresorier');
-- select public.attribuer_poste('prenom.nom@n7consulting.fr', 'panel-dsi', 'dsi');

notify pgrst, 'reload schema';
