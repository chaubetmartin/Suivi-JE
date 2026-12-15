export function initials(text) {
  return (text || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

// Pastille d'un membre : sa photo (reprise de Slack) si elle existe, sinon ses initiales.
export default function Avatar({ name, url, size = "" }) {
  const className = ("avatar " + size).trim();
  return url
    ? <img className={className} src={url} alt="" loading="lazy" referrerPolicy="no-referrer" />
    : <span className={className} aria-hidden="true">{initials(name)}</span>;
}
