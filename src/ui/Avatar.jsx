import { initials } from "../lib/format";

// Pastille d'un membre : sa photo (reprise de Slack) si elle existe, sinon ses initiales.
export default function Avatar({ name, url, size = "" }) {
  const className = ("avatar " + size).trim();
  return url
    ? <img className={className} src={url} alt="" loading="lazy" referrerPolicy="no-referrer" />
    : <span className={className} aria-hidden="true">{initials(name)}</span>;
}
