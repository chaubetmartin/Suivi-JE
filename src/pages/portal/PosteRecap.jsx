// Affichage du poste et des missions d'un membre (les postes sont attribués dans Supabase).
function Mission({ mission }) {
  if (typeof mission === "string") return <li>{mission}</li>;
  if (mission.titre) {
    return (
      <li><strong>{mission.titre}</strong>
        <ul>{mission.missions.map((m) => <Mission key={m.t || m.titre || m} mission={m} />)}</ul>
      </li>
    );
  }
  return (
    <li>{mission.t}
      {mission.sous && <ul>{mission.sous.map((x) => <li key={x}>{x}</li>)}</ul>}
    </li>
  );
}

import { useState } from "react";
import FicheEditor from "./FicheEditor";
import { listToText, textToList, paragraphsToText, textToParagraphs, missionsToText, textToMissions } from "../../lib/ficheText";

// Formulaire de modification d'un poste (réservé aux titulaires du poste et aux administrateurs).
function PosteEditor({ poste, onSave, onReset, onCancel }) {
  const fields = [
    { key: "resume", label: "Présentation du poste", hint: "Un paragraphe, puis une ligne vide entre deux paragraphes.", rows: 8, value: paragraphsToText(poste.resume) },
    { key: "objectifs", label: "Objectifs", hint: "Un objectif par ligne.", rows: 5, value: listToText(poste.objectifs) },
    { key: "missions", label: "Missions", hint: "Une mission par ligne. « - » devant une sous-mission, « # » devant un titre de groupe (une ligne « # » seule referme le groupe).", rows: 12, value: missionsToText(poste.missions) },
    { key: "disponibilite", label: "Disponibilité", rows: 2, value: poste.disponibilite || "" },
  ];
  return (
    <FicheEditor fields={fields} onCancel={onCancel} onReset={onReset}
      onSave={(v) => onSave({ ...poste, resume: textToParagraphs(v.resume), objectifs: textToList(v.objectifs),
        missions: textToMissions(v.missions), disponibilite: v.disponibilite.trim() })} />
  );
}

export default function PosteRecap({ name, postes, canEditPoste, onSavePoste, onResetPoste }) {
  const [editingId, setEditingId] = useState(null);
  if (!postes.length) return null;
  return (
    <div className="poste-recap">
      <h4>{name} : {postes.length > 1 ? "postes" : "poste"}</h4>
      {postes.map((poste) => (
        <details key={poste.id} className="poste-recap-item" open={postes.length === 1}>
          <summary><strong>{poste.label}</strong></summary>
          {editingId === poste.id ? (
            <PosteEditor poste={poste} onCancel={() => setEditingId(null)}
              onSave={async (content) => { const message = await onSavePoste(poste.id, content); if (!message) setEditingId(null); return message; }}
              onReset={async () => { const message = await onResetPoste(poste.id); if (!message) setEditingId(null); return message; }} />
          ) : (<>
          {canEditPoste?.(poste.id) && <button type="button" className="action-btn" onClick={() => setEditingId(poste.id)}>Modifier cette fiche</button>}
          {poste.resume?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {poste.objectifs?.length > 0 && (<><h5>Objectifs</h5><ul>{poste.objectifs.map((o) => <li key={o}>{o}</li>)}</ul></>)}
          {poste.missions?.length > 0 && (<><h5>Missions</h5><ul>{poste.missions.map((m, i) => <Mission key={i} mission={m} />)}</ul></>)}
          {poste.disponibilite && <p><em>Disponibilité : {poste.disponibilite}</em></p>}
          </>)}
        </details>
      ))}
    </div>
  );
}
