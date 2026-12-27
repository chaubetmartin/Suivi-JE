import { STARS_PER_MISSION_MEDAL } from "../../lib/missionRewards";
import { plural } from "../../lib/format";

// Récompenses de mission du membre connecté (même style que « Mes récompenses » des projets).
export default function MissionRewardsPanel({ rewards }) {
  const toNext = STARS_PER_MISSION_MEDAL - (rewards.stars % STARS_PER_MISSION_MEDAL);
  const tiles = [
    ["⭐", rewards.stars, "Étoiles", "selon la difficulté, +1 si dans les temps"],
    ["🏅", rewards.medals, "Médailles de mission", `1 toutes les ${STARS_PER_MISSION_MEDAL} étoiles`],
    ["🎯", rewards.done, "Missions réussies", "acceptées puis terminées"],
    ["⚡", rewards.onTime, "Dans les temps", "terminées avant la date limite"],
    ["🎁", rewards.gifts, "Missions offertes", "proposées et terminées par un autre membre"],
  ];
  return (
    <section className="rewards-panel" aria-label="Mes récompenses de mission">
      <h3>Mes récompenses de mission</h3>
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
      <p className="rewards-next">Encore {plural(toNext, "étoile")} pour la prochaine médaille de mission.</p>
    </section>
  );
}
