// Pôles dans lesquels un projet apparaît (chaque pôle une seule fois) :
// son pôle principal, les pôles ajoutés à la publication, et les pôles des membres
// avec qui l'auteur a travaillé.
export function polesOfProject(projet, extraRows, collabRows, adhesionRows) {
  const poles = new Set();
  if (projet.pole_id != null) poles.add(projet.pole_id);
  extraRows.filter((r) => r.projet_id === projet.id).forEach((r) => poles.add(r.pole_id));
  const collaborators = new Set(collabRows.filter((r) => r.projet_id === projet.id).map((r) => r.user_id));
  adhesionRows.filter((r) => collaborators.has(r.user_id)).forEach((r) => poles.add(r.pole_id));
  return poles;
}

// { projet_id: [user_id, …] }
export function groupCollaborators(rows) {
  const map = {};
  rows.forEach((r) => { (map[r.projet_id] = map[r.projet_id] || []).push(r.user_id); });
  return map;
}
