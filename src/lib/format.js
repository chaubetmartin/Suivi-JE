// Petits utilitaires d'affichage partagés par tout le site.

export const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
export const dateTimeFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });

// « Camille Dupont » -> « CD »
export function initials(text) {
  return (text || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

// plural(2, "projet") -> « 2 projets »
export const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

// Ajoute l'élément à la liste, ou le retire s'il y est déjà.
export const toggleInList = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
