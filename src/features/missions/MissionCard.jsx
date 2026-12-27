import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { dateTimeFormat } from "../../lib/format";
import { canAccept, describeDelay, difficultyOf, isLate, isTakenBack, RESERVE_HOURS } from "../../lib/missions";
import Avatar from "../../ui/Avatar";
import { notifySlack } from "./missionSlack";

const fmt = (iso) => dateTimeFormat.format(new Date(iso));

export default function MissionCard({ mission, userId, names, photos, targets, poleLabels, memberPoleIds, suivis, now, onChange }) {
  const [progress, setProgress] = useState(mission.avancement);
  const [note, setNote] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const difficulty = difficultyOf(mission.difficulte);
  const isAuthor = mission.auteur_id === userId;
  const isExecutor = mission.executant_id === userId;
  const takenBack = isTakenBack(mission, now);
  const open = mission.statut === "ouverte" && !takenBack;
  const acceptable = canAccept(mission, userId, targets, memberPoleIds, now);
  const reserved = mission.cible === "poles" && mission.reserve_jusqu_a && new Date(mission.reserve_jusqu_a).getTime() > now;
  const name = (id) => names[id] || "Membre";

  async function run(action) {
    setBusy(true);
    setError("");
    const message = await action();
    setBusy(false);
    if (message) setError(message); else onChange();
  }

  const accept = () => run(async () => {
    const { error: rpcError } = await supabase.rpc("accepter_mission", { p_mission: mission.id });
    if (rpcError) return rpcError.message;
    notifySlack({ action: "acceptee", mission_id: mission.id });
  });

  const sendNews = (event) => {
    event.preventDefault();
    return run(async () => {
      const { data: suiviId, error: rpcError } = await supabase.rpc("suivre_mission",
        { p_mission: mission.id, p_avancement: progress, p_note: note.trim() || null });
      if (rpcError) return rpcError.message;
      setNote("");
      notifySlack({ action: "suivi", suivi_id: suiviId });
    });
  };

  const remove = () => run(async () => {
    if (!window.confirm("Retirer cette mission ?")) return null;
    const { error: deleteError } = await supabase.from("missions").delete().eq("id", mission.id);
    return deleteError ? deleteError.message : null;
  });

  const forWhom =
    mission.cible === "tous" ? "Ouverte à tout le monde"
    : mission.cible === "personnes" ? "Pour : " + targets.personIds.map(name).join(", ")
    : "Pôles : " + targets.poleIds.map((id) => poleLabels[id]).filter(Boolean).join(", ");

  return (
    <article className={`mission-card mission-${mission.statut}`}>
      <header>
        <span className="mission-difficulty-chip" title={`Difficulté : ${difficulty.label}`}>{difficulty.icon} {difficulty.label}</span>
        <h3>{mission.titre}</h3>
      </header>
      <p className="mission-description">{mission.description}</p>
      <p className="mission-by">
        <Avatar name={name(mission.auteur_id)} url={photos[mission.auteur_id]} />
        Proposée par {isAuthor ? "vous" : name(mission.auteur_id)} · {forWhom} · {describeDelay(mission.delai_jours)} pour la finir
      </p>

      {open && (
        <p className="mission-status">
          {reserved
            ? `Réservée à ces pôles jusqu'au ${fmt(mission.reserve_jusqu_a)} (${RESERVE_HOURS} h), puis ouverte à tous. `
            : "Ouverte. "}
          Sans preneur le {fmt(mission.echeance_proposition)}, {isAuthor ? "vous la réalisez" : `${name(mission.auteur_id)} la réalise`}.
        </p>
      )}
      {takenBack && <p className="mission-status">Date dépassée : l'auteur doit réaliser la mission (mise à jour en cours).</p>}

      {mission.statut !== "ouverte" && (
        <>
          <p className="mission-status">
            {mission.statut === "terminee" ? "✅ Terminée" : "En cours"} par {isExecutor ? "vous" : name(mission.executant_id)}
            {mission.auteur_repris && " (faute de preneur)"}
            {mission.statut === "acceptee" && mission.date_limite && (
              <span className={isLate(mission, now) ? "mission-late" : ""}> · à finir avant le {fmt(mission.date_limite)}{isLate(mission, now) ? " (en retard)" : ""}</span>
            )}
            {mission.statut === "terminee" && mission.termine_le && ` le ${fmt(mission.termine_le)}`}
          </p>
          <div className="mission-gauge" role="progressbar" aria-valuenow={mission.avancement} aria-valuemin="0" aria-valuemax="100">
            <span style={{ width: `${mission.avancement}%` }} />
            <small>{mission.avancement} %</small>
          </div>
        </>
      )}

      {acceptable && (
        <button type="button" className="action-btn" disabled={busy} onClick={accept}>
          {isAuthor ? "Je la fais moi-même" : "J'accepte la mission"}
        </button>
      )}
      {isAuthor && open && (
        <button type="button" className="link-button" disabled={busy} onClick={remove}>Retirer la mission</button>
      )}

      {isExecutor && mission.statut === "acceptee" && (
        <form className="mission-news" onSubmit={sendNews}>
          <label htmlFor={`avancement-${mission.id}`}>Où en êtes-vous ? <strong>{progress} %</strong></label>
          <input id={`avancement-${mission.id}`} type="range" min="0" max="100" step="5" value={progress}
            onChange={(e) => setProgress(Number(e.target.value))} />
          <input type="text" maxLength="500" value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="Un mot sur l'avancement (facultatif)" aria-label="Commentaire sur l'avancement" />
          <button type="submit" className="action-btn" disabled={busy}>
            {progress >= 100 ? "Terminer la mission" : "Donner des nouvelles"}
          </button>
          <small className="page-intro">{isAuthor ? "" : `${name(mission.auteur_id)} est prévenu(e) à chaque nouvelle. `}Des rappels vous sont envoyés sur Slack.</small>
        </form>
      )}

      {suivis.length > 0 && (
        <>
          <button type="button" className="link-button" onClick={() => setShowHistory((v) => !v)}>
            {showHistory ? "Masquer" : "Voir"} les nouvelles ({suivis.length})
          </button>
          {showHistory && (
            <ul className="mission-history">
              {suivis.map((s) => (
                <li key={s.id}><strong>{s.avancement} %</strong> · {fmt(s.cree_le)}{s.note ? ` — ${s.note}` : ""}</li>
              ))}
            </ul>
          )}
        </>
      )}
      {error && <p className="message erreur" role="status">{error}</p>}
    </article>
  );
}

