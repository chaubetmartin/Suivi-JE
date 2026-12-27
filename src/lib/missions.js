// Règles des missions, partagées par le formulaire, les cartes et les récompenses.
// Les mêmes règles sont appliquées côté base (supabase/migrations/020_missions.sql).

export const RESERVE_HOURS = 12; // un pôle visé garde la mission 12 h avant qu'elle s'ouvre à tous

export const DIFFICULTIES = [
  { id: "simple", label: "Simple", icon: "🟢", points: 1 },
  { id: "moyenne", label: "Moyenne", icon: "🟡", points: 2 },
  { id: "difficile", label: "Difficile", icon: "🟠", points: 4 },
  { id: "expert", label: "Expert", icon: "🔴", points: 6 },
];
export const difficultyOf = (id) => DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[0];

export const DELAYS = [1, 2, 3, 5, 7, 14, 30]; // jours laissés à celui qui accepte

export const TARGETS = [
  { id: "tous", label: "Tout le monde" },
  { id: "poles", label: "Des pôles" },
  { id: "personnes", label: "Des personnes" },
];

// Une mission « ouverte » dont la date limite d'acceptation est passée revient à son auteur.
export const isTakenBack = (mission, now = Date.now()) =>
  mission.statut === "ouverte" && new Date(mission.echeance_proposition).getTime() <= now;

export const isLate = (mission, now = Date.now()) =>
  mission.statut === "acceptee" && mission.date_limite && new Date(mission.date_limite).getTime() < now;

// Ce membre peut-il accepter la mission ? `memberPoleIds` : pôles (id en base) dont il est membre.
export function canAccept(mission, userId, { poleIds = [], personIds = [] }, memberPoleIds, now = Date.now()) {
  if (mission.statut !== "ouverte" || isTakenBack(mission, now)) return false;
  if (mission.auteur_id === userId) return true;
  if (mission.cible === "tous") return true;
  if (mission.cible === "personnes") return personIds.includes(userId);
  const reserved = now < new Date(mission.reserve_jusqu_a).getTime();
  return !reserved || poleIds.some((id) => memberPoleIds.includes(id));
}

export function describeDelay(days) {
  return `${days} jour${days > 1 ? "s" : ""}`;
}
