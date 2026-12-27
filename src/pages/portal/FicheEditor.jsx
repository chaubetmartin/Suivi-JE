import { useState } from "react";

// Formulaire de modification d'une fiche : un champ texte par rubrique.
// fields : [{ key, label, hint, rows, value }] ; onSave reçoit { clé: texte }.
export default function FicheEditor({ fields, onSave, onReset, onCancel }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.key, f.value])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action) {
    setBusy(true);
    setError("");
    const message = await action();
    if (message) { setError(message); setBusy(false); }
  }

  return (
    <form className="fiche-editor" onSubmit={(e) => { e.preventDefault(); run(() => onSave(values)); }}>
      {fields.map((f) => (
        <label key={f.key}>
          <span>{f.label}</span>
          {f.hint && <small>{f.hint}</small>}
          <textarea rows={f.rows || 4} value={values[f.key]}
            onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
        </label>
      ))}
      {error && <p className="message erreur" role="alert">{error}</p>}
      <div className="project-edit-actions">
        <button type="submit" className="primary-button" disabled={busy}>Enregistrer</button>
        <button type="button" className="action-btn" disabled={busy} onClick={onCancel}>Annuler</button>
        {onReset && (
          <button type="button" className="action-btn" disabled={busy}
            onClick={() => { if (window.confirm("Revenir au texte d'origine du site ?")) run(onReset); }}>
            Texte d'origine
          </button>
        )}
      </div>
    </form>
  );
}
