import { projectProgress } from "./progress";
import { polesOfProject } from "./projectPoles";

// Nombre de médailles de projet nécessaires pour gagner un trophée.
export const MEDALS_PER_TROPHY = 5;

// Récompenses calculées à la volée à partir des projets (rien n'est stocké en base) :
// - 1 médaille par projet terminé (avancement à 100 %) ;
// - 1 trophée tous les 5 médailles ;
// - 1 médaille « équipe » par projet terminé fait en groupe (avec collaborateurs) ;
// - 1 médaille « multi-pôles » par projet terminé utile à plusieurs pôles.
// Renvoie { [auteur_id]: { medals, trophies, team, multi, doneIds } }.
export function computeRewards({ projets, sousMissions = [], collabRows = [], extraRows = [], adhesionRows = [] }) {
  const rewards = {};
  projets.forEach((projet) => {
    const missions = sousMissions.filter((m) => m.projet_id === projet.id);
    if (projectProgress(projet, missions) !== 100) return;
    const r = (rewards[projet.auteur_id] ||= { medals: 0, trophies: 0, team: 0, multi: 0, doneIds: [] });
    r.medals += 1;
    r.doneIds.push(projet.id);
    if (collabRows.some((c) => c.projet_id === projet.id)) r.team += 1;
    if (polesOfProject(projet, extraRows, collabRows, adhesionRows).size > 1) r.multi += 1;
  });
  Object.values(rewards).forEach((r) => { r.trophies = Math.floor(r.medals / MEDALS_PER_TROPHY); });
  return rewards;
}

export const NO_REWARDS = { medals: 0, trophies: 0, team: 0, multi: 0, doneIds: [] };
