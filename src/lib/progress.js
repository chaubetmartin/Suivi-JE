// Avancement d'un projet : moyenne des sous-missions s'il y en a,
// sinon la valeur « avancement » enregistrée sur le projet (ou null si aucune).
export function projectProgress(projet, sousMissions = []) {
  if (sousMissions.length) {
    const total = sousMissions.reduce((sum, mission) => sum + (mission.avancement || 0), 0);
    return Math.round(total / sousMissions.length);
  }
  return projet.avancement ?? null;
}
