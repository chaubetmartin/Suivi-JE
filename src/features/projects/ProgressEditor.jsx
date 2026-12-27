import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { isMissingTable } from "../../lib/supabaseHelpers";
import { projectProgress } from "../../lib/progress";
import { celebrate } from "../../lib/confetti";
import ProgressDonut from "./ProgressDonut";

// Éditeur d'avancement (réservé à l'auteur) : sous-missions facultatives,
// un curseur par sous-mission, et le camembert de la moyenne en direct.
export default function ProgressEditor({ projet, sousMissions, onSaved, onCancel }) {
  const [rows, setRows] = useState(() => sousMissions.map((m) => ({
    id: m.id, titre: m.titre, avancement: m.avancement,
  })));
  const [global, setGlobal] = useState(projet.avancement ?? 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const preview = rows.length
    ? projectProgress(projet, rows)
    : global;

  function change(index, patch) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  async function save(event) {
    event.preventDefault();
    const cleaned = rows.map((row) => ({ ...row, titre: row.titre.trim() })).filter((row) => row.titre);
    setBusy(true);
    setError("");

    const keptIds = cleaned.filter((row) => row.id).map((row) => row.id);
    const removedIds = sousMissions.map((m) => m.id).filter((id) => !keptIds.includes(id));
    if (removedIds.length) {
      const { error: deleteError } = await supabase.from("projet_sous_missions").delete().in("id", removedIds);
      if (deleteError) return fail(deleteError);
    }
    for (const [position, row] of cleaned.entries()) {
      const values = { titre: row.titre, avancement: row.avancement, position, modifie_le: new Date().toISOString() };
      const { error: saveError } = row.id
        ? await supabase.from("projet_sous_missions").update(values).eq("id", row.id)
        : await supabase.from("projet_sous_missions").insert({ ...values, projet_id: projet.id });
      if (saveError) return fail(saveError);
    }

    const total = cleaned.length ? projectProgress(projet, cleaned) : global;
    const { error: projectError } = await supabase.from("projets").update({ avancement: total }).eq("id", projet.id);
    if (projectError) return fail(projectError);

    setBusy(false);
    // Le projet vient d'atteindre 100 % : confettis, et annonce Slack (une seule fois, côté serveur).
    if (total === 100 && (projet.avancement ?? 0) < 100) {
      celebrate();
      supabase.functions.invoke("slack-annonce", { body: { projet_id: projet.id } })
        .catch((announceError) => console.error("Annonce Slack :", announceError));
    }
    onSaved();
  }

  function fail(saveError) {
    setError(
      isMissingTable(saveError)
        ? "La table des sous-missions n'existe pas encore : lancez supabase/migrations/009_sous_missions.sql dans Supabase."
        : "Enregistrement impossible : " + saveError.message
    );
    setBusy(false);
  }

  return (
    <form className="progress-editor" onSubmit={save}>
      <div className="progress-editor-top">
        <ProgressDonut value={preview} size={96} />
        <div>
          <h4>Avancement du projet</h4>
          <p>
            {rows.length
              ? "La moyenne des sous-missions donne l'avancement total."
              : "Réglez l'avancement global, ou ajoutez des sous-missions pour le détailler."}
          </p>
        </div>
      </div>

      {rows.length === 0 && (
        <label className="slider-row">
          <span>Avancement global</span>
          <input type="range" min="0" max="100" step="1" value={global}
            onChange={(e) => setGlobal(Number(e.target.value))} aria-label="Avancement global" />
          <output>{global}%</output>
        </label>
      )}

      <ul className="mission-list">
        {rows.map((row, index) => (
          <li key={row.id || `new-${index}`}>
            <div className="mission-head">
              <input value={row.titre} maxLength="120" placeholder="Nom de la sous-mission"
                aria-label={`Sous-mission ${index + 1}`}
                onChange={(e) => change(index, { titre: e.target.value })} />
              <button type="button" className="x-btn" aria-label="Retirer la sous-mission" title="Retirer"
                onClick={() => setRows((current) => current.filter((_, i) => i !== index))}>×</button>
            </div>
            <label className="slider-row">
              <input type="range" min="0" max="100" step="1" value={row.avancement}
                onChange={(e) => change(index, { avancement: Number(e.target.value) })}
                aria-label={`Avancement de ${row.titre || "la sous-mission"}`} />
              <output>{row.avancement}%</output>
            </label>
          </li>
        ))}
      </ul>

      <button type="button" className="action-btn"
        onClick={() => setRows((current) => [...current, { titre: "", avancement: 0 }])}>
        + Ajouter une sous-mission
      </button>

      <div className="project-edit-actions">
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? "Enregistrement…" : "Enregistrer l'avancement"}
        </button>
        <button type="button" className="text-button" onClick={onCancel} disabled={busy}>Annuler</button>
      </div>
      {error && <p className="message erreur" role="status">{error}</p>}
    </form>
  );
}
