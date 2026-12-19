import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { findSimilar, linkRow, linkedIds, MIGRATION_HINT } from "../../lib/similarProjects";
import "./SimilarProjects.css";

// Bloc « Projets similaires », autonome (charge lui-même ce dont il a besoin).
// - Avec `projet` : projet publié, boutons « Associer » / « Retirer ».
// - Sans `projet` (formulaire de publication) : suggestions seulement, à titre d'information.
export default function SimilarProjects({ projet = null, userId, nom, description }) {
  const [state, setState] = useState({ items: [] });
  const [links, setLinks] = useState([]);
  const [info, setInfo] = useState({ names: {}, authors: {} });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const nomText = projet ? projet.nom_affaire : nom;
  const descText = projet ? projet.description : description;
  const projetId = projet?.id ?? null;

  const loadLinks = useCallback(async () => {
    if (!projetId) return;
    const [l, p] = await Promise.all([
      supabase.from("projet_liens").select("projet_a, projet_b"),
      supabase.from("projets").select("id, nom_affaire, auteur_id"),
    ]);
    setLinks(l.data || []);
    setInfo({
      names: Object.fromEntries((p.data || []).map((x) => [x.id, x.nom_affaire])),
      authors: Object.fromEntries((p.data || []).map((x) => [x.id, x.auteur_id])),
    });
  }, [projetId]);

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const result = await findSimilar(nomText, descText, projetId);
      if (alive) setState(result);
      if (alive) loadLinks();
    }, projetId ? 0 : 600);
    return () => { alive = false; clearTimeout(timer); };
  }, [nomText, descText, projetId, loadLinks]);

  const already = projet ? linkedIds(links, projet.id) : [];
  const canLink = (otherId) => projet && (projet.auteur_id === userId || info.authors[otherId] === userId);
  const suggestions = state.items.filter((item) => !already.includes(item.id));

  async function change(action) {
    setBusy(true);
    setError("");
    const { error: failure } = await action();
    setBusy(false);
    if (failure) setError("Action impossible : " + failure.message);
    loadLinks();
  }
  const link = (id) => change(() => supabase.from("projet_liens").insert(linkRow(projet.id, id)));
  const unlink = (id) => change(() => {
    const row = linkRow(projet.id, id);
    return supabase.from("projet_liens").delete().eq("projet_a", row.projet_a).eq("projet_b", row.projet_b);
  });

  if (!projet && !suggestions.length && !state.missing) return null;

  return (
    <section className="similar-projects" aria-label="Projets similaires">
      {projet && already.length > 0 && (
        <>
          <h4>Projets associés</h4>
          <ul>
            {already.map((id) => (
              <li key={id}>
                <span>{info.names[id] || "Projet"}</span>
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
              <span>{item.nom_affaire}</span>
              {canLink(item.id) && <button type="button" className="join-button" disabled={busy} onClick={() => link(item.id)}>Associer</button>}
            </li>
          ))}
        </ul>
      )}
      {!projet && suggestions.length > 0 && <p className="page-intro">Vous pourrez les associer en ouvrant votre projet après publication.</p>}
      {state.error && !state.missing && <p className="message erreur" role="status">{state.error}</p>}
      {error && <p className="message erreur" role="status">{error}</p>}
    </section>
  );
}
