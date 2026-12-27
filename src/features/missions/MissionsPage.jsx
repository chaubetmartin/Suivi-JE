import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { fetchProfiles, isMissingTable } from "../../lib/supabaseHelpers";
import { canAccept } from "../../lib/missions";
import { computeMissionRewards, NO_MISSION_REWARDS } from "../../lib/missionRewards";
import { plural } from "../../lib/format";
import { POLES } from "../../data/poles";
import Modal from "../../ui/Modal";
import MissionCard from "./MissionCard";
import MissionForm from "./MissionForm";
import MissionRewardsPanel from "./MissionRewardsPanel";

const FILTERS = [
  ["aprendre", "À prendre"],
  ["miennes", "Mes missions"],
  ["propositions", "Mes propositions"],
  ["encours", "En cours"],
  ["terminees", "Terminées"],
];

export default function MissionsPage({ session }) {
  const userId = session.user.id;
  const [missions, setMissions] = useState([]);
  const [poleLinks, setPoleLinks] = useState([]);
  const [personLinks, setPersonLinks] = useState([]);
  const [suivis, setSuivis] = useState([]);
  const [people, setPeople] = useState({ names: {}, photos: {} });
  const [poles, setPoles] = useState([]);
  const [memberPoleIds, setMemberPoleIds] = useState([]);
  const [filter, setFilter] = useState("aprendre");
  const [proposing, setProposing] = useState(false);
  const [now, setNow] = useState(() => Date.now()); // rafraîchi à chaque chargement
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    // Les missions sans preneur à la date limite reviennent à leur auteur (règle appliquée en base).
    await supabase.rpc("appliquer_echeances");
    const [m, mp, mpe, s, profiles, poleRows, adhesions] = await Promise.all([
      supabase.from("missions").select("*").order("cree_le", { ascending: false }),
      supabase.from("mission_poles").select("mission_id, pole_id"),
      supabase.from("mission_personnes").select("mission_id, user_id"),
      supabase.from("mission_suivis").select("id, mission_id, avancement, note, cree_le").order("cree_le", { ascending: false }),
      fetchProfiles(),
      supabase.from("poles").select("id, cle"),
      supabase.from("adhesions").select("pole_id").eq("user_id", userId),
    ]);
    if (m.error) {
      setError(isMissingTable(m.error)
        ? "Les missions ne sont pas encore gérées par la base : lancez supabase/migrations/020_missions.sql dans Supabase."
        : "Chargement des missions impossible : " + m.error.message);
    } else {
      setError("");
    }
    setMissions(m.data || []);
    setPoleLinks(mp.data || []);
    setPersonLinks(mpe.data || []);
    setSuivis(s.data || []);
    setPeople(profiles);
    setPoles(poleRows.data || []);
    setNow(Date.now());
    setMemberPoleIds((adhesions.data || []).map((row) => row.pole_id));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let alive = true;
    const run = () => { if (alive) load(); };
    run();
    const timer = setInterval(run, 30000);
    return () => { alive = false; clearInterval(timer); };
  }, [load]);

  const poleIds = useMemo(() => Object.fromEntries(poles.map((p) => [p.cle, p.id])), [poles]);
  const poleLabels = useMemo(
    () => Object.fromEntries(poles.map((p) => [p.id, POLES.find((s) => s.id === p.cle)?.label])), [poles]);
  const members = useMemo(
    () => Object.entries(people.names).map(([id, nom_prenom]) => ({ id, nom_prenom }))
      .sort((a, b) => a.nom_prenom.localeCompare(b.nom_prenom, "fr")), [people]);
  const rewards = useMemo(() => computeMissionRewards(missions)[userId] || NO_MISSION_REWARDS, [missions, userId]);

  const targetsOf = (id) => ({
    poleIds: poleLinks.filter((r) => r.mission_id === id).map((r) => r.pole_id),
    personIds: personLinks.filter((r) => r.mission_id === id).map((r) => r.user_id),
  });

  const visible = missions.filter((m) => {
    if (filter === "aprendre") return m.statut === "ouverte" && canAccept(m, userId, targetsOf(m.id), memberPoleIds, now);
    if (filter === "miennes") return m.executant_id === userId && m.statut === "acceptee";
    if (filter === "propositions") return m.auteur_id === userId;
    if (filter === "encours") return m.statut === "acceptee";
    return m.statut === "terminee";
  });
  const count = (key) => missions.filter((m) => {
    if (key === "aprendre") return m.statut === "ouverte" && canAccept(m, userId, targetsOf(m.id), memberPoleIds, now);
    if (key === "miennes") return m.executant_id === userId && m.statut === "acceptee";
    return false;
  }).length;

  if (loading) return <p className="loading">Chargement des missions…</p>;

  return (
    <section className="missions-page">
      <div className="mission-propose content-card">
        <div>
          <h2>Une mission à confier ?</h2>
          <p>Une petite tâche, un niveau de difficulté, et les membres concernés sont prévenus sur Slack.</p>
        </div>
        <button type="button" className="action-btn" onClick={() => setProposing(true)}>➕ Proposer une mission</button>
      </div>
      {proposing && (
        <Modal onClose={() => setProposing(false)} className="add-project-dialog" label="Proposer une mission">
          <MissionForm userId={userId} members={members} poleIds={poleIds}
            onProposed={() => { setProposing(false); setFilter("propositions"); load(); }} />
        </Modal>
      )}

      <MissionRewardsPanel rewards={rewards} />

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
            suivis={suivis.filter((s) => s.mission_id === mission.id)} onChange={load} />
        ))}
      </div>
      <p className="page-intro">{plural(missions.length, "mission")} au total.</p>
    </section>
  );
}
