import { useState } from "react";
import { canAccept } from "../../lib/missions";
import { plural } from "../../lib/format";
import Modal from "../../ui/Modal";
import MissionCard from "./MissionCard";
import MissionForm from "./MissionForm";
import useMissions from "./useMissions";

const FILTERS = [
  ["aprendre", "À prendre"],
  ["miennes", "Mes missions"],
  ["propositions", "Mes propositions"],
  ["encours", "En cours"],
  ["terminees", "Terminées"],
];

// Les récompenses de mission sont dans « Mes stats ». Une mission acceptée apparaît aussi
// dans les carrousels de projets (en cours / terminés) de « Projet à la une ».
export default function MissionsPage({ session }) {
  const userId = session.user.id;
  const { missions, people, poleIds, poleLabels, members, memberPoleIds, now, loading, error, load, targetsOf, suivisOf } = useMissions(userId);
  const [filter, setFilter] = useState("aprendre");
  const [proposing, setProposing] = useState(false);

  const takeable = (m) => m.statut === "ouverte" && canAccept(m, userId, targetsOf(m.id), memberPoleIds, now);
  const visible = missions.filter((m) => {
    if (filter === "aprendre") return takeable(m);
    if (filter === "miennes") return m.executant_id === userId && m.statut === "acceptee";
    if (filter === "propositions") return m.auteur_id === userId;
    if (filter === "encours") return m.statut === "acceptee";
    return m.statut === "terminee";
  });
  const count = (key) => key === "aprendre" ? missions.filter(takeable).length
    : key === "miennes" ? missions.filter((m) => m.executant_id === userId && m.statut === "acceptee").length : 0;

  if (loading) return <p className="loading">Chargement des missions…</p>;

  return (
    <section className="missions-page">
      <div className="mission-propose content-card">
        <div>
          <h2>Une mission à confier ?</h2>
          <p>Une petite tâche, un niveau de difficulté, et les membres ciblés sont prévenus sur Slack.</p>
        </div>
        <button type="button" className="action-btn" onClick={() => setProposing(true)}>➕ Proposer une mission</button>
      </div>
      {proposing && (
        <Modal onClose={() => setProposing(false)} className="add-project-dialog" label="Proposer une mission">
          <MissionForm userId={userId} members={members} poleIds={poleIds}
            onProposed={() => { setProposing(false); setFilter("propositions"); load(); }} />
        </Modal>
      )}

      <nav className="view-nav mission-filters" aria-label="Filtrer les missions">
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" aria-current={filter === key ? "page" : undefined}
            onClick={() => setFilter(key)}>
            {label}{count(key) ? ` (${count(key)})` : ""}
          </button>
        ))}
      </nav>

      {error && <p className="message erreur" role="status">{error}</p>}
      {!error && visible.length === 0 && <p className="page-intro">Aucune mission ici pour le moment.</p>}
      <div className="mission-list">
        {visible.map((mission) => (
          <MissionCard key={mission.id} mission={mission} userId={userId}
            names={people.names} photos={people.photos} targets={targetsOf(mission.id)}
            poleLabels={poleLabels} memberPoleIds={memberPoleIds} now={now}
            suivis={suivisOf(mission.id)} onChange={load} />
        ))}
      </div>
      <p className="page-intro">{plural(missions.length, "mission")} au total.</p>
    </section>
  );
}
