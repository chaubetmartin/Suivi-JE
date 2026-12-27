import { projectProgress } from "./progress";
import { polesOfProject } from "./projectPoles";

// Nombre de médailles de projet nécessaires pour gagner un trophée.
export const MEDALS_PER_TROPHY = 5;
// Seuils des médailles surprises.
export const FLASH_DAYS = 7;
export const MARATHON_DAYS = 90;
export const CHATTY_COMMENTS = 20;
const DAY = 24 * 3600 * 1000;

// Récompenses calculées à la volée à partir des projets (rien n'est stocké en base) :
// - 1 médaille par projet terminé (avancement à 100 %) ;
// - 1 trophée tous les 5 médailles ;
// - 1 médaille « équipe » par projet terminé fait en groupe (avec collaborateurs) ;
// - 1 médaille « multi-pôles » par projet terminé utile à plusieurs pôles.
// - médailles surprises : « Éclair » (projet terminé en 7 jours ou moins), « Marathonien »
//   (projet terminé après 90 jours ou plus) et « Bavard » (20 commentaires écrits).
// Renvoie { [auteur_id]: { medals, trophies, team, multi, flash, marathon, chatty, doneIds } }.
export function computeRewards({ projets, sousMissions = [], collabRows = [], extraRows = [], adhesionRows = [], commentRows = [] }) {
  const rewards = {};
  projets.forEach((projet) => {
    const missions = sousMissions.filter((m) => m.projet_id === projet.id);
    if (projectProgress(projet, missions) !== 100) return;
    const r = (rewards[projet.auteur_id] ||= { ...NO_REWARDS, doneIds: [] });
    r.medals += 1;
    r.doneIds.push(projet.id);
    if (collabRows.some((c) => c.projet_id === projet.id)) r.team += 1;
    if (polesOfProject(projet, extraRows, collabRows, adhesionRows).size > 1) r.multi += 1;
    if (projet.termine_le) {
      const days = (new Date(projet.termine_le) - new Date(projet.cree_le)) / DAY;
      if (days <= FLASH_DAYS) r.flash += 1;
      if (days >= MARATHON_DAYS) r.marathon += 1;
    }
  });
  const written = {};
  commentRows.forEach((c) => { written[c.auteur_id] = (written[c.auteur_id] || 0) + 1; });
  Object.entries(written).forEach(([userId, count]) => {
    if (count < CHATTY_COMMENTS) return;
    (rewards[userId] ||= { ...NO_REWARDS, doneIds: [] }).chatty = 1;
  });
  Object.values(rewards).forEach((r) => { r.trophies = Math.floor(r.medals / MEDALS_PER_TROPHY); });
  return rewards;
}

export const NO_REWARDS = { medals: 0, trophies: 0, team: 0, multi: 0, flash: 0, marathon: 0, chatty: 0, doneIds: [] };
