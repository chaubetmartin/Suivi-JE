import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { findSimilar, linkRow, linkedIds, MIGRATION_HINT } from "../similar";

// Bloc « Projets similaires » : suggestions par mots-clés (titre + description) et association.
// - Sur un projet publié (projet fourni) : bouton « Associer » / « Retirer ».
// - Dans le formulaire de publication (pas de projet) : cases à cocher, l'association se fait à la publication.
export default function SimilarProjects({ projet = null, userId, nom, description, links = [], projectNames = {}, authors = {}, onChange, picked, onPick }) {
  const [state, setState] = useState({ items: [] });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const nomText = projet ? projet.nom_affaire : nom;
  const descText = projet ? projet.description : description;
  const projetId = projet?.id ?? null;

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const result = await findSimilar(nomText, descText, projetId);
      if (alive) setState(result);
    }, projet ? 0 : 600);
    return () => { alive = false; clearTimeout(timer); };
  }, [nomText, descText, projetId, projet]);

  const already = projet ? linkedIds(links, projet.id) : [];

  async function link(otherId) {
    setBusy(true);
    setError("");
    const { error: insertError } = await supabase.from("projet_liens").insert(linkRow(projet.id, otherId));
    setBusy(false);
    if (insertError) setError("Association impossible : " + insertError.message);
    onChange?.();
  }

  async function unlink(otherId) {
    setBusy(true);
    setError("");
    const row = linkRow(projet.id, otherId);
    const { error: deleteError } = await supabase.from("projet_liens").delete()
      .eq("projet_a", row.projet_a).eq("projet_b", row.projet_b);
    setBusy(false);
    if (deleteError) setError("Retrait impossible : " + deleteError.message);
    onChange?.();
  }

  const canLink = (otherId) => projet && (projet.auteur_id === userId || authors[otherId] === userId);
  const suggestions = state.items.filter((item) => !already.includes(item.id));

  if (!projet && !suggestions.length && !state.missing) return null;

  return (
    <section className="similar-projects" aria-label="Projets similaires">
      {projet && already.length > 0 && (
        <>
          <h4>Projets associés</h4>
          <ul>
            {already.map((id) => (
              <li key={id}>
                <span>{projectNames[id] || "Projet"}</span>
                {canLink(id) && <button type="button" className="x-btn" aria-label="Retirer l'association" title="Retirer" disabled={busy} onClick={() => unlink(id)}>×</button>}
              </li>
            ))}
          </ul>
        </>
      )}
      <h4>Projets similaires</h4>
      {state.missing && <p className="message">{MIGRATION_HINT}</p>}
      {!state.missing && !suggestions.length && <p className="page-intro">Aucun projet proche trouvé.</p>}
      {suggestions.length > 0 && (
        <ul>
          {suggestions.map((item) => (
            <li key={item.id}>
              {projet ? (
                <>
                  <span>{item.nom_affaire}</span>
                  {canLink(item.id) && <button type="button" className="join-button" disabled={busy} onClick={() => link(item.id)}>Associer</button>}
                </>
              ) : (
                <label className="pole-choice">
                  <input type="checkbox" checked={picked.includes(item.id)}
                    onChange={() => onPick(picked.includes(item.id) ? picked.filter((x) => x !== item.id) : [...picked, item.id])} />
                  {item.nom_affaire}
                </label>
              )}
            </li>
          ))}
        </ul>
      )}
      {state.error && !state.missing && <p className="message erreur" role="status">{state.error}</p>}
      {error && <p className="message erreur" role="status">{error}</p>}
    </section>
  );
}
