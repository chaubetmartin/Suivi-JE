import { supabase } from "./supabase";

const MISSING = ["42P01", "42883", "PGRST205", "PGRST202", "42703"];

// Projets les plus proches d'un texte (recherche par mots-clés dans Supabase, rien n'est envoyé ailleurs).
export async function findSimilar(nom, description, excludeId = null) {
  const text = `${nom || ""} ${description || ""}`.trim();
  if (text.length < 3) return { items: [] };
  const { data, error } = await supabase.rpc("projets_similaires", { p_texte: text, p_exclure: excludeId, p_limite: 5 });
  if (error) return { items: [], missing: MISSING.includes(error.code), error: error.message };
  return { items: data || [] };
}

// Deux projets associés : on range le plus petit identifiant en premier.
export function linkRow(idA, idB) {
  return idA < idB ? { projet_a: idA, projet_b: idB } : { projet_a: idB, projet_b: idA };
}

export function linkedIds(links, projetId) {
  return links
    .filter((l) => l.projet_a === projetId || l.projet_b === projetId)
    .map((l) => (l.projet_a === projetId ? l.projet_b : l.projet_a));
}

export const MIGRATION_HINT = "Lancez supabase/migrations/015_projets_similaires.sql dans le SQL Editor de Supabase pour activer cette aide.";
