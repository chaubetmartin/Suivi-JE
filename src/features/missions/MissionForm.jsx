import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { toggleInList } from "../../lib/format";
import { isMissingTable } from "../../lib/supabaseHelpers";
import { DELAYS, DIFFICULTIES, RESERVE_HOURS, TARGETS, describeDelay } from "../../lib/missions";
import { POLES } from "../../data/poles";
import { notifySlack } from "./missionSlack";

// Valeur d'un <input type="datetime-local"> (heure locale) pour « dans N jours ».
function inDays(days) {
  const date = new Date(Date.now() + days * 86400000 - new Date().getTimezoneOffset() * 60000);
  return date.toISOString().slice(0, 16);
}

// Carte « Proposer une mission » : volontairement courte (titre, définition, pour qui, difficulté, dates).
export default function MissionForm({ userId, members, poleIds, onProposed }) {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [difficulte, setDifficulte] = useState("simple");
  const [cible, setCible] = useState("tous");
  const [polesChoisis, setPolesChoisis] = useState([]);
  const [personnes, setPersonnes] = useState([]);
  const [echeance, setEcheance] = useState(() => inDays(3));
  const [delai, setDelai] = useState(7);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const targetOk = cible === "tous" || (cible === "poles" ? polesChoisis.length : personnes.length) > 0;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { data: mission, error: insertError } = await supabase.from("missions").insert({
      titre: titre.trim(),
      description: description.trim(),
      difficulte,
      cible,
      echeance_proposition: new Date(echeance).toISOString(),
      delai_jours: delai,
    }).select("id").single();
    if (insertError) {
      setBusy(false);
      setError(isMissingTable(insertError)
        ? "Les missions ne sont pas encore gérées par la base : lancez supabase/migrations/020_missions.sql dans Supabase."
        : insertError.message.startsWith("La date limite")
        ? insertError.message
        : "Proposition impossible : " + insertError.message);
      return;
    }
    let targetError = null;
    if (cible === "poles") {
      const { error: e } = await supabase.from("mission_poles")
        .insert(polesChoisis.map((id) => ({ mission_id: mission.id, pole_id: poleIds[id] })));
      targetError = e;
    } else if (cible === "personnes") {
      const { error: e } = await supabase.from("mission_personnes")
        .insert(personnes.map((id) => ({ mission_id: mission.id, user_id: id })));
      targetError = e;
    }
    if (targetError) {
      // Sans destinataires, la mission serait invisible pour eux : on la retire plutôt que de la laisser à moitié créée.
      await supabase.from("missions").delete().eq("id", mission.id);
      setBusy(false);
      setError("Proposition impossible : " + targetError.message);
      return;
    }
    notifySlack({ action: "proposee", mission_id: mission.id }); // sans attendre : Slack ne bloque pas la proposition
    setBusy(false);
    onProposed();
  }

  return (
    <form className="project-form content-card mission-form" onSubmit={submit}>
      <h2>Proposer une mission</h2>
      <p className="page-intro">Une petite tâche à confier à un ou plusieurs membres. Les membres ciblés sont prévenus sur Slack.</p>

      <label htmlFor="mission-titre">Titre</label>
      <input id="mission-titre" required maxLength="120" value={titre}
        onChange={(e) => setTitre(e.target.value)} placeholder="Relire la plaquette commerciale" />

      <label htmlFor="mission-description">Définition en quelques mots</label>
      <textarea id="mission-description" required rows="3" maxLength="400" value={description}
        onChange={(e) => setDescription(e.target.value)} placeholder="Ce qu'il faut faire, et ce qui est attendu à la fin." />

      <fieldset className="pole-choices">
        <legend>Difficulté</legend>
        <div className="mission-difficulty">
          {DIFFICULTIES.map((d) => (
            <label key={d.id} className="pole-choice">
              <input type="radio" name="difficulte" checked={difficulte === d.id} onChange={() => setDifficulte(d.id)} />
              {d.icon} {d.label} <small>({d.points} ⭐)</small>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="pole-choices">
        <legend>À qui la proposer ?</legend>
        {TARGETS.map((t) => (
          <label key={t.id} className="pole-choice">
            <input type="radio" name="cible" checked={cible === t.id} onChange={() => setCible(t.id)} />
            {t.label}
          </label>
        ))}
        {cible === "poles" && (
          <>
            <p className="page-intro">Les membres de ces pôles ont la mission pendant {RESERVE_HOURS} h, puis tout le monde peut l'accepter.</p>
            {POLES.filter((p) => poleIds[p.id] != null).map((p) => (
              <label key={p.id} className="pole-choice">
                <input type="checkbox" checked={polesChoisis.includes(p.id)}
                  onChange={() => setPolesChoisis((ids) => toggleInList(ids, p.id))} />
                {p.label}
              </label>
            ))}
          </>
        )}
        {cible === "personnes" && (
          <>
            <p className="page-intro">Seules ces personnes peuvent accepter la mission.</p>
            {members.filter((m) => m.id !== userId).map((m) => (
              <label key={m.id} className="pole-choice">
                <input type="checkbox" checked={personnes.includes(m.id)}
                  onChange={() => setPersonnes((ids) => toggleInList(ids, m.id))} />
                {m.nom_prenom}
              </label>
            ))}
          </>
        )}
      </fieldset>

      <label htmlFor="mission-echeance">Si personne ne l'accepte avant le…</label>
      <input id="mission-echeance" type="datetime-local" required value={echeance} min={inDays(0)}
        onChange={(e) => setEcheance(e.target.value)} />
      <small className="page-intro">… c'est vous qui devrez la réaliser.</small>

      <label htmlFor="mission-delai">Temps laissé pour la finir une fois acceptée</label>
      <select id="mission-delai" value={delai} onChange={(e) => setDelai(Number(e.target.value))}>
        {DELAYS.map((d) => <option key={d} value={d}>{describeDelay(d)}</option>)}
      </select>

      <button type="submit" className="primary-button"
        disabled={busy || !titre.trim() || !description.trim() || !targetOk}>
        {busy ? "Envoi…" : "Proposer la mission"}
      </button>
      {error && <p className="message erreur" role="status">{error}</p>}
    </form>
  );
}
