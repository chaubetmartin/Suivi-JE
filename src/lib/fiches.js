import { supabase } from "./supabase";

// Textes modifiés par les membres, enregistrés dans Supabase (script 019).
// Retourne { "pole:<pôle>": contenu, "poste:<pôle>/<poste>": contenu }.
export async function fetchFiches() {
  const { data } = await supabase.from("fiches_contenu").select("type, cle, contenu");
  return Object.fromEntries((data || []).map((row) => [`${row.type}:${row.cle}`, row.contenu]));
}

export async function saveFiche(type, cle, contenu, userId) {
  return supabase.from("fiches_contenu")
    .upsert({ type, cle, contenu, modifie_par: userId, modifie_le: new Date().toISOString() });
}

export const resetFiche = (type, cle) => supabase.from("fiches_contenu").delete().eq("type", type).eq("cle", cle);
