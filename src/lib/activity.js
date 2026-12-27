import { POLES } from "../data/poles";

// Types d'événements du fil d'actualité. Pour en ajouter un : insérer une ligne dans la table
// « activite » avec ce type, puis (facultatif) le décrire ici. Un type inconnu s'affiche quand même
// grâce à donnees.texte et donnees.icone.
// Chaque entrée : icon + text(donnees) -> phrase qui suit le nom de l'auteur.
export const ACTIVITY_TYPES = {
  projet_publie: { icon: "🚀", text: (d) => `a publié le projet « ${d.nom} »` },
  projet_termine: { icon: "🎉", text: (d) => `a terminé le projet « ${d.nom} »`, highlight: true },
  commentaire: { icon: "💬", text: (d) => `a commenté « ${d.nom} »${d.extrait ? ` : « ${d.extrait} »` : ""}` },
};

export function describeActivity(event) {
  const data = event.donnees || {};
  const known = ACTIVITY_TYPES[event.type];
  if (known) return { icon: known.icon, text: known.text(data), highlight: Boolean(known.highlight) };
  return { icon: data.icone || "✨", text: data.texte || "a fait quelque chose", highlight: false };
}

// pôle (ligne de la table « poles ») -> nom affiché
export function poleLabelOf(pole) {
  return POLES.find((service) => service.id === pole?.cle)?.label || "";
}

// « il y a 5 min », « il y a 3 h », « hier », sinon la date
export function timeAgo(dateString, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - new Date(dateString).getTime()) / 60000));
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "hier";
  if (days < 7) return `il y a ${days} jours`;
  return new Date(dateString).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}
