import { supabase } from "./supabase";

// Codes d'erreur renvoyés quand une table n'existe pas encore (script SQL pas encore exécuté).
const MISSING_TABLE_CODES = ["42P01", "PGRST205"];
export const isMissingTable = (error) => MISSING_TABLE_CODES.includes(error?.code);

// Membres : { names: { id: nom }, photos: { id: url } }
export async function fetchProfiles() {
  const { data } = await supabase.from("profils").select("id, nom_prenom, avatar_url");
  const rows = data || [];
  return {
    names: Object.fromEntries(rows.map((p) => [p.id, p.nom_prenom || "Membre"])),
    photos: Object.fromEntries(rows.filter((p) => p.avatar_url).map((p) => [p.id, p.avatar_url])),
  };
}

// Tables nécessaires au calcul des pôles d'un projet et des récompenses.
export async function fetchProjectLinks() {
  const [collabs, extras, adhesions, comments] = await Promise.all([
    supabase.from("projet_collaborateurs").select("projet_id, user_id"),
    supabase.from("projet_poles").select("projet_id, pole_id"),
    supabase.from("adhesions").select("pole_id, user_id"),
    supabase.from("projet_commentaires").select("auteur_id"),
  ]);
  return {
    collabRows: collabs.data || [], extraRows: extras.data || [], adhesionRows: adhesions.data || [],
    commentRows: comments.data || [],
  };
}

// Images des projets (bucket public « projets »).
export function imageUrl(path) {
  return path ? supabase.storage.from("projets").getPublicUrl(path).data.publicUrl : null;
}

export async function uploadProjectImage(userId, file) {
  const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
  const { error } = await supabase.storage.from("projets").upload(path, file);
  return { path: error ? null : path, error };
}

export const removeProjectImage = (path) => supabase.storage.from("projets").remove([path]);
