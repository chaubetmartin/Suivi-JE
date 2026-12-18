// Liste des onglets du portail.
// "id" sert de clé dans la table "poles", "key" préfixe les textes modifiables.
// Les 7 pôles du portail. « Mon profil » n'est plus ici : c'est un onglet à part, personnel.
export const SERVICES = [
  { id: "panel-rh", key: "rh", label: "RH", pole: true, description: "Retrouvez ici les informations et ressources des ressources humaines." },
  { id: "panel-dsi", key: "dsi", label: "DSI", pole: true, description: "Retrouvez ici les informations et ressources de la direction des systèmes d’information." },
  { id: "panel-presidences", key: "presidences", label: "Présidence", pole: true, description: "Retrouvez ici les informations et ressources de la présidence." },
  { id: "panel-qualite", key: "qualite", label: "Qualité", pole: true, description: "Retrouvez ici les informations et ressources du pôle Qualité." },
  { id: "panel-commercial", key: "commercial", label: "Acti'Co", pole: true, description: "Retrouvez ici les informations et ressources des activités commerciales." },
  { id: "panel-tresorerie", key: "tresorerie", label: "Trésorerie", pole: true, description: "Retrouvez ici les informations et ressources du pôle Trésorerie." },
  { id: "panel-marketing", key: "marketing", label: "Marketing", pole: true, description: "Retrouvez ici les informations et ressources du pôle Marketing." },
];
