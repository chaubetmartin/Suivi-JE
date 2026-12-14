// Liste des onglets du portail.
// "id" sert de clé dans la table "poles", "key" préfixe les textes modifiables.
// Les 6 pôles viennent d'abord ; "Mon profil" est le dernier onglet et n'est pas un pôle
// (on ne peut pas y rattacher un projet).
export const SERVICES = [
  { id: "panel-rh", key: "rh", label: "RH", pole: true, description: "Retrouvez ici les informations et ressources des ressources humaines." },
  { id: "panel-dsi", key: "dsi", label: "DSI", pole: true, description: "Retrouvez ici les informations et ressources de la direction des systèmes d’information." },
  { id: "panel-presidences", key: "presidences", label: "Présidence", pole: true, description: "Retrouvez ici les informations et ressources de la présidence." },
  { id: "panel-qualite", key: "qualite", label: "Qualité", pole: true, description: "Retrouvez ici les informations et ressources du pôle Qualité." },
  { id: "panel-commercial", key: "commercial", label: "Acti'Co", pole: true, description: "Retrouvez ici les informations et ressources des activités commerciales." },
  { id: "panel-marketing", key: "marketing", label: "Marketing", pole: true, description: "Retrouvez ici les informations et ressources du pôle Marketing." },
  { id: "panel-profil", key: "profil", label: "Mon profil", pole: false, description: "Retrouvez ici les informations et ressources de votre profil." },
];
