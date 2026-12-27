import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { fetchProfiles, isMissingTable } from "../../lib/supabaseHelpers";
import { describeActivity, poleLabelOf, timeAgo } from "../../lib/activity";
import Avatar from "../../ui/Avatar";

const PAGE_SIZE = 40;

// Fil d'actualité : ce que les membres viennent de faire (projets, fins de projet, commentaires, ...).
// Un clic sur un événement lié à un projet ouvre ce projet.
export default function ActivityFeed({ onOpenProject }) {
  const [events, setEvents] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [poles, setPoles] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const load = useCallback(async () => {
    const [activity, profiles, poleRows] = await Promise.all([
      supabase.from("activite").select("*").order("cree_le", { ascending: false }).limit(limit),
      fetchProfiles(),
      supabase.from("poles").select("id, cle"),
    ]);
    if (activity.error) {
      setError(isMissingTable(activity.error)
        ? "Le fil d'actualité n'existe pas encore : lancez supabase/migrations/021_fil_actualite.sql dans Supabase."
        : "Chargement du fil impossible : " + activity.error.message);
    } else {
      setError("");
      setEvents(activity.data || []);
    }
    setNames(profiles.names);
    setPhotos(profiles.photos);
    setPoles(Object.fromEntries((poleRows.data || []).map((pole) => [pole.id, pole])));
    setLoading(false);
  }, [limit]);

  useEffect(() => {
    let alive = true;
    const run = () => { if (alive) load(); };
    run();
    const timer = setInterval(run, 30000);
    return () => { alive = false; clearInterval(timer); };
  }, [load]);

  if (loading) return <p className="loading">Chargement du fil…</p>;
  if (error) return <p className="message erreur" role="status">{error}</p>;
  if (!events.length) return <p className="empty-files">Rien pour l'instant : publiez un projet pour lancer le fil !</p>;

  return (
    <section className="activity-feed" aria-label="Fil d'actualité">
      <ul>
        {events.map((event) => {
          const { icon, text, highlight } = describeActivity(event);
          const poleLabel = poleLabelOf(poles[event.pole_id]);
          const name = names[event.auteur_id] || "Un membre";
          return (
            <li key={event.id} className={"activity-item" + (highlight ? " activity-highlight" : "")}>
              <Avatar name={name} url={photos[event.auteur_id]} />
              <div className="activity-body">
                <p>
                  <span className="activity-icon" aria-hidden="true">{icon}</span>{" "}
                  <strong>{name}</strong> {text}
                </p>
                <small>
                  {timeAgo(event.cree_le)}{poleLabel && ` · ${poleLabel}`}
                  {event.projet_id && onOpenProject && (
                    <> · <button type="button" className="text-button" onClick={() => onOpenProject(event.projet_id)}>Voir le projet</button></>
                  )}
                </small>
              </div>
            </li>
          );
        })}
      </ul>
      {events.length >= limit && (
        <button type="button" className="text-button" onClick={() => setLimit(limit + PAGE_SIZE)}>Voir plus</button>
      )}
    </section>
  );
}
