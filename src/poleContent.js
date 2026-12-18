// Contenu éditorial des pôles, à compléter à partir des fiches PDF.
// Clé = id du service (voir services.js).
//   presentation : texte affiché en tout premier quand on ouvre le pôle (liste de paragraphes)
//   postes       : [{ id, label, resume, missions: ["…"] }]
// Tant que "postes" est vide, le module de choix de poste n'apparaît pas.
// L'id d'un poste est enregistré en base : ne pas le changer une fois publié.
export const POLE_CONTENT = {
  "panel-rh": { presentation: [], postes: [] },
  "panel-dsi": { presentation: [], postes: [] },
  "panel-presidences": { presentation: [], postes: [] },
  "panel-qualite": { presentation: [], postes: [] },
  "panel-commercial": { presentation: [], postes: [] },
  "panel-marketing": { presentation: [], postes: [] },
};

export function contentOf(serviceId) {
  return POLE_CONTENT[serviceId] || { presentation: [], postes: [] };
}
