import { difficultyOf } from "./missions";

// Récompenses des missions, calculées à la volée (rien n'est stocké), comme lib/rewards.js.
// Un membre gagne pour une mission terminée qu'il a acceptée :
//  - des ⭐ selon la difficulté (simple 1, moyenne 2, difficile 4, expert 6), +1 ⭐ si elle est finie dans les temps ;
//  - 1 🏅 « médaille de mission » toutes les 10 ⭐.
// Et 1 🎁 pour chaque mission qu'il a proposée et qu'un AUTRE membre a terminée.
// Une mission qu'on se fait à soi-même (proposée puis reprise faute de preneur) ne rapporte rien :
// elle n'aide personne de plus et on ne peut pas gagner en s'auto-proposant des missions.
export const STARS_PER_MISSION_MEDAL = 10;

export const NO_MISSION_REWARDS = { done: 0, stars: 0, medals: 0, onTime: 0, gifts: 0 };

// Renvoie { [user_id]: { done, stars, medals, onTime, gifts } }.
export function computeMissionRewards(missions) {
  const rewards = {};
  const of = (id) => (rewards[id] ||= { ...NO_MISSION_REWARDS });
  missions.filter((m) => m.statut === "terminee" && m.executant_id && m.executant_id !== m.auteur_id).forEach((m) => {
    const r = of(m.executant_id);
    const onTime = Boolean(m.termine_le && m.date_limite && new Date(m.termine_le) <= new Date(m.date_limite));
    r.done += 1;
    r.stars += difficultyOf(m.difficulte).points + (onTime ? 1 : 0);
    if (onTime) r.onTime += 1;
    of(m.auteur_id).gifts += 1;
  });
  Object.values(rewards).forEach((r) => { r.medals = Math.floor(r.stars / STARS_PER_MISSION_MEDAL); });
  return rewards;
}
