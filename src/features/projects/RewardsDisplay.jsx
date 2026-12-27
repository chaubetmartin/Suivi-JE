import { MEDALS_PER_TROPHY, FLASH_DAYS, MARATHON_DAYS, CHATTY_COMMENTS } from "../../lib/rewards";
import { plural } from "../../lib/format";

// Petite ligne de récompenses sur les cartes : 🏆 trophées, 🏅 médailles, 🤝 équipe, 🌐 multi-pôles.
export function RewardChips({ rewards }) {
  if (!rewards || (!rewards.medals && !rewards.team && !rewards.multi && !rewards.flash && !rewards.marathon && !rewards.chatty)) return null;
  const items = [
    rewards.trophies > 0 && ["🏆", rewards.trophies, plural(rewards.trophies, "trophée")],
    rewards.medals > 0 && ["🏅", rewards.medals, plural(rewards.medals, "médaille")],
    rewards.team > 0 && ["🤝", rewards.team, "Médaille équipe : " + plural(rewards.team, "projet") + " en groupe"],
    rewards.multi > 0 && ["🌐", rewards.multi, "Médaille multi-pôles : " + plural(rewards.multi, "projet") + (rewards.multi > 1 ? " utiles" : " utile") + " à plusieurs pôles"],
    rewards.flash > 0 && ["⚡", rewards.flash, `Médaille Éclair : ${plural(rewards.flash, "projet")} terminé en ${FLASH_DAYS} jours ou moins`],
    rewards.marathon > 0 && ["🏃", rewards.marathon, `Médaille Marathonien : ${plural(rewards.marathon, "projet")} mené jusqu'au bout après ${MARATHON_DAYS} jours`],
    rewards.chatty > 0 && ["💬", "", `Médaille Bavard : ${CHATTY_COMMENTS} commentaires écrits`],
  ].filter(Boolean);
  return (
    <span className="reward-chips">
      {items.map(([icon, count, title]) => (
        <span key={icon} className="reward-chip" title={title}>{icon}{count !== "" && ` ${count}`}</span>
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
  // Médailles surprises : on ne les affiche en grand que lorsqu'elles sont gagnées,
  // sinon une ligne mystère donne envie de les découvrir.
  const surprises = [
    ["⚡", rewards.flash, "Éclair", `projet terminé en ${FLASH_DAYS} jours ou moins`],
    ["🏃", rewards.marathon, "Marathonien", `projet mené jusqu'au bout après ${MARATHON_DAYS} jours`],
    ["💬", rewards.chatty, "Bavard", `${CHATTY_COMMENTS} commentaires écrits`],
  ];
  const found = surprises.filter(([, count]) => count > 0);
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
      <h4>Médailles surprises</h4>
      <ul>
        {surprises.map(([icon, count, label, hint]) => count > 0 ? (
          <li key={label} className="earned">
            <span className="reward-icon" aria-hidden="true">{icon}</span>
            <strong>{count}</strong>
            <span>{label}</span>
            <small>{hint}</small>
          </li>
        ) : (
          <li key={label}>
            <span className="reward-icon" aria-hidden="true">❓</span>
            <span>Surprise</span>
            <small>à découvrir</small>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="rewards-next">Trois médailles cachées sont à découvrir !</p>}
      <p className="rewards-next">
        Encore {plural(toNext, "projet")} terminé{toNext > 1 ? "s" : ""} pour gagner un trophée.
      </p>
    </section>
  );
}
