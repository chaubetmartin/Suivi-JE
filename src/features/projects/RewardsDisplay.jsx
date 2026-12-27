import { MEDALS_PER_TROPHY } from "../../lib/rewards";
import { plural } from "../../lib/format";

// Petite ligne de récompenses sur les cartes : 🏆 trophées, 🏅 médailles, 🤝 équipe, 🌐 multi-pôles.
export function RewardChips({ rewards }) {
  if (!rewards || (!rewards.medals && !rewards.team && !rewards.multi)) return null;
  const items = [
    rewards.trophies > 0 && ["🏆", rewards.trophies, plural(rewards.trophies, "trophée")],
    rewards.medals > 0 && ["🏅", rewards.medals, plural(rewards.medals, "médaille")],
    rewards.team > 0 && ["🤝", rewards.team, "Médaille équipe : " + plural(rewards.team, "projet") + " en groupe"],
    rewards.multi > 0 && ["🌐", rewards.multi, "Médaille multi-pôles : " + plural(rewards.multi, "projet") + (rewards.multi > 1 ? " utiles" : " utile") + " à plusieurs pôles"],
  ].filter(Boolean);
  return (
    <span className="reward-chips">
      {items.map(([icon, count, title]) => (
        <span key={icon} className="reward-chip" title={title}>{icon} {count}</span>
      ))}
    </span>
  );
}

// Grand panneau de récompenses du profil.
export function RewardsPanel({ rewards }) {
  const toNext = MEDALS_PER_TROPHY - (rewards.medals % MEDALS_PER_TROPHY);
  const tiles = [
    ["🏆", rewards.trophies, "Trophées", `1 tous les ${MEDALS_PER_TROPHY} médailles`],
    ["🏅", rewards.medals, "Médailles", "1 par projet terminé (100 %)"],
    ["🤝", rewards.team, "Équipe", "projet terminé en groupe"],
    ["🌐", rewards.multi, "Multi-pôles", "projet terminé utile à plusieurs pôles"],
  ];
  return (
    <section className="rewards-panel" aria-label="Mes récompenses">
      <h3>Mes récompenses</h3>
      <ul>
        {tiles.map(([icon, count, label, hint]) => (
          <li key={label} className={count ? "earned" : ""}>
            <span className="reward-icon" aria-hidden="true">{icon}</span>
            <strong>{count}</strong>
            <span>{label}</span>
            <small>{hint}</small>
          </li>
        ))}
      </ul>
      <p className="rewards-next">
        Encore {plural(toNext, "projet")} terminé{toNext > 1 ? "s" : ""} pour gagner un trophée.
      </p>
    </section>
  );
}
