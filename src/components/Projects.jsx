import { groupCollaborators } from "../projectPoles";
import Avatar from "./Avatar";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import AddProjectButton from "./AddProjectButton";
import Coverflow from "./Coverflow";
import ProgressDonut from "./ProgressDonut";
import { projectProgress } from "../progress";
import { computeRewards } from "../trophies";
import { RewardChips } from "./Rewards";
import { SERVICES } from "../services";
import SimilarProjects from "./SimilarProjects";

const MAX_PER_CAROUSEL = 10;

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

export function imageUrl(path) {
  return path ? supabase.storage.from("projets").getPublicUrl(path).data.publicUrl : null;
}

export function Comments({ projet, comments, names, photos, userId, onChange }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    const { error: insertError } = await supabase.from("projet_commentaires")
      .insert({ projet_id: projet.id, contenu: text.trim() });
    setBusy(false);
    if (insertError) {
      setError("Commentaire impossible : " + insertError.message);
      return;
    }
    setText("");
    onChange();
  }

  async function remove(id) {
    if (!window.confirm("Supprimer ce commentaire ?")) return;
    const { error: deleteError } = await supabase.from("projet_commentaires").delete().eq("id", id);
    if (deleteError) setError("Suppression impossible : " + deleteError.message);
    onChange();
  }

  return (
    <div className="project-comments">
      <p className="comments-count">
        {comments.length} commentaire{comments.length > 1 ? "s" : ""}
      </p>
      {comments.length > 0 && (
        <ul>
          {comments.map((c) => (
            <li key={c.id}>
              <Avatar size="small" name={names[c.auteur_id]} url={photos[c.auteur_id]} />
              <div>
                <p className="comment-meta">
                  <strong>{names[c.auteur_id] || "Membre"}</strong>
                  <span>{dateFormat.format(new Date(c.cree_le))}</span>
                  {c.auteur_id === userId && (
                    <button type="button" className="x-btn" aria-label="Supprimer le commentaire" title="Supprimer" onClick={() => remove(c.id)}>×</button>
                  )}
                </p>
                <p className="comment-text">{c.contenu}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className="comment-form" onSubmit={send}>
        <input aria-label={`Commenter ${projet.nom_affaire}`} placeholder="Écrire un commentaire…"
          maxLength="1000" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" disabled={busy || !text.trim()}>Envoyer</button>
      </form>
      {error && <p className="message erreur" role="status">{error}</p>}
    </div>
  );
}

export function ProjectCard({ projet, rewards, poleLabel, comments, sousMissions = [], names, photos = {}, collaborators = [], links = [], projectNames = {}, authors = {}, userId, onChange }) {
  const author = names[projet.auteur_id] || "Membre";
  const cover = imageUrl(projet.image_path);
  const progress = projectProgress(projet, sousMissions);

  async function remove() {
    if (!window.confirm("Supprimer ce projet et ses commentaires ?")) return;
    const { error } = await supabase.from("projets").delete().eq("id", projet.id);
    if (error) {
      window.alert("Suppression impossible : " + error.message);
      return;
    }
    if (projet.image_path) await supabase.storage.from("projets").remove([projet.image_path]);
    onChange();
  }

  return (
    <article className="project-card">
      {cover
        ? <img className="project-cover" src={cover} alt="" loading="lazy" />
        : <div className="project-cover placeholder" aria-hidden="true">{initials(projet.nom_affaire)}</div>}
      <div className="project-body">
        <header className="project-author">
          <Avatar name={author} url={photos[projet.auteur_id]} />
          <div>
            <strong>{author}</strong>
            <RewardChips rewards={rewards} />
            {collaborators.length > 0 && (
              <span>avec {collaborators.map((id) => names[id] || "Membre").join(", ")}</span>
            )}
            <span>{dateFormat.format(new Date(projet.cree_le))}</span>
          </div>
          {projet.auteur_id === userId && (
            <button type="button" className="x-btn" aria-label="Supprimer le projet" title="Supprimer" onClick={remove}>×</button>
          )}
        </header>
        {poleLabel && <span className="pole-badge">{poleLabel}</span>}
        <h3>{projet.nom_affaire}</h3>
        {progress != null && (
          <div className="progress-block">
            <ProgressDonut value={progress} size={92} />
            {sousMissions.length > 0 && (
              <ul className="mission-readonly" aria-label="Sous-missions">
                {sousMissions.map((mission) => (
                  <li key={mission.id}>
                    <span>{mission.titre}</span>
                    <span className="mission-bar" role="progressbar" aria-valuenow={mission.avancement}
                      aria-valuemin="0" aria-valuemax="100" aria-label={mission.titre}>
                      <i style={{ width: `${mission.avancement}%` }} />
                    </span>
                    <b>{mission.avancement}%</b>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {projet.description && <p className="project-description">{projet.description}</p>}
        <SimilarProjects projet={projet} userId={userId} links={links} projectNames={projectNames} authors={authors} onChange={onChange} />
        <Comments projet={projet} comments={comments} names={names} photos={photos} userId={userId} onChange={onChange} />
      </div>
    </article>
  );
}

// Fenêtre qui s'ouvre au clic sur un projet ; se ferme avec la croix, Échap ou un clic à côté.
function ProjectModal({ onClose, children }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="add-project-overlay" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="project-modal" role="dialog" aria-modal="true" aria-label="Détail du projet">
        <button type="button" className="close-project" aria-label="Fermer" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
}

export default function Projects({ session, allowedPoleIds = [], initialProjectId = null }) {
  const userId = session.user.id;
  const [projets, setProjets] = useState([]);
  const [comments, setComments] = useState([]);
  const [sousMissions, setSousMissions] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [collaborators, setCollaborators] = useState({});
  const [poles, setPoles] = useState([]);
  const [links, setLinks] = useState([]);
  const [rewardData, setRewardData] = useState({ collabRows: [], extraRows: [], adhesionRows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [p, c, n, poleRows, missions, collabs, extras, adhesions, linkRows] = await Promise.all([
      supabase.from("projets").select("*").order("cree_le", { ascending: false }),
      supabase.from("projet_commentaires").select("*").order("cree_le"),
      supabase.from("profils").select("id, nom_prenom, avatar_url"),
      supabase.from("poles").select("id, cle"),
      supabase.from("projet_sous_missions").select("*").order("position"),
      supabase.from("projet_collaborateurs").select("projet_id, user_id"),
      supabase.from("projet_poles").select("projet_id, pole_id"),
      supabase.from("adhesions").select("pole_id, user_id"),
      supabase.from("projet_liens").select("projet_a, projet_b"),
    ]);
    setLinks(linkRows.data || []);
    setRewardData({ collabRows: collabs.data || [], extraRows: extras.data || [], adhesionRows: adhesions.data || [] });
    setCollaborators(groupCollaborators(collabs.data || []));
    setPoles(poleRows.data || []);
    setSousMissions(missions.data || []);
    if (p.error) {
      setError(p.error.code === "42P01" || p.error.code === "PGRST205"
        ? "La table des projets n'existe pas encore : lancez supabase/migrations/002_projets_et_commentaires.sql dans Supabase."
        : "Chargement des projets impossible : " + p.error.message);
    } else {
      setError("");
    }
    setProjets(p.data || []);
    setComments(c.data || []);
    setNames(Object.fromEntries((n.data || []).map((x) => [x.id, x.nom_prenom || "Membre"])));
    setPhotos(Object.fromEntries((n.data || []).filter((x) => x.avatar_url).map((x) => [x.id, x.avatar_url])));
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    // Premier chargement, puis rafraîchissement toutes les 30 s pour voir les nouveautés.
    const run = () => { if (alive) load(); };
    run();
    const timer = setInterval(run, 30000);
    return () => { alive = false; clearInterval(timer); };
  }, [load]);

  // Un carrousel pour les projets en cours, un pour les projets terminés (100 %).
  const [selectedActive, setSelectedActive] = useState(initialProjectId);
  const [selectedDone, setSelectedDone] = useState(initialProjectId);
  const [openId, setOpenId] = useState(initialProjectId);
  // pôle (identifiant en base) -> service du portail, et l'inverse
  const poleIds = Object.fromEntries(poles.map((pole) => [pole.cle, pole.id]));
  // Pôles dans lesquels ce membre a le droit de publier
  const publishPoleIds = Object.fromEntries(Object.entries(poleIds).filter(([, id]) => allowedPoleIds.includes(id)));
  const poleLabels = Object.fromEntries(
    poles.map((pole) => [pole.id, SERVICES.find((service) => service.id === pole.cle)?.label])
  );
  const progressOf = (projet) => projectProgress(projet, sousMissions.filter((m) => m.projet_id === projet.id));
  // « À la une » : les 10 derniers projets en cours et les 10 derniers terminés (les plus récents d'abord).
  // Les autres ne sont pas supprimés : ils restent dans les pôles (onglet « Tous les projets »).
  const activeProjects = projets.filter((projet) => (progressOf(projet) ?? 0) < 100).slice(0, MAX_PER_CAROUSEL);
  const doneProjects = projets.filter((projet) => progressOf(projet) === 100).slice(0, MAX_PER_CAROUSEL);
  const indexIn = (list, id) => Math.max(0, list.findIndex((projet) => projet.id === id));
  const rewards = computeRewards({ projets, sousMissions, ...rewardData });
  const opened = projets.find((projet) => projet.id === openId);

  function published() {
    setSelectedActive(null);
    setSelectedDone(null);
    load();
  }

  function renderSlide(projet) {
    const cover = imageUrl(projet.image_path);
    return (
      <>
        {cover
          ? <img src={cover} alt="" draggable={false} />
          : <span className="slide-placeholder" aria-hidden="true">{initials(projet.nom_affaire)}</span>}
        <span className="slide-author">
          <Avatar name={names[projet.auteur_id]} url={photos[projet.auteur_id]} />
        </span>
        <span className="slide-progress">
          <ProgressDonut value={progressOf(projet) ?? 0} size={50} />
        </span>
        <span className="slide-caption">
          <strong>{projet.nom_affaire}</strong>
          <span>
            {names[projet.auteur_id] || "Membre"}
            {poleLabels[projet.pole_id] ? " · " + poleLabels[projet.pole_id] : ""}
          </span>
        </span>
      </>
    );
  }

  const carousels = [
    { key: "active", title: "Projets en cours", empty: "Aucun projet en cours.", list: activeProjects,
      selected: selectedActive, select: setSelectedActive },
    { key: "done", title: "Projets terminés", empty: "Aucun projet terminé pour l'instant.", list: doneProjects,
      selected: selectedDone, select: setSelectedDone },
  ];

  return (
    <div className="projects">
      {error && <p className="message erreur" role="status">{error}</p>}
      {loading && <p className="loading">Chargement des projets…</p>}
      {carousels.map((carousel) => (
        <section key={carousel.key} className="carousel-section" aria-label={carousel.title}>
          <h2 className="carousel-title">
            {carousel.title} <span>{carousel.list.length}</span>
          </h2>
          {carousel.list.length ? (
            <Coverflow
              label={carousel.title}
              items={carousel.list}
              selected={indexIn(carousel.list, carousel.selected)}
              onSelect={(index) => carousel.select(carousel.list[index]?.id ?? null)}
              onOpen={(projet) => setOpenId(projet.id)}
              getKey={(projet) => projet.id}
              renderItem={renderSlide}
            />
          ) : (
            !loading && !error && <p className="empty-files">{carousel.empty}</p>
          )}
        </section>
      ))}

      <AddProjectButton userId={userId} poleIds={publishPoleIds} onPublished={published} />

      {opened && (
        <ProjectModal onClose={() => setOpenId(null)}>
          <ProjectCard projet={opened} rewards={rewards[opened.auteur_id]} poleLabel={poleLabels[opened.pole_id]} names={names} photos={photos} collaborators={collaborators[opened.id]} links={links}
            projectNames={Object.fromEntries(projets.map((x) => [x.id, x.nom_affaire]))}
            authors={Object.fromEntries(projets.map((x) => [x.id, x.auteur_id]))} userId={userId}
            onChange={() => { load(); }}
            comments={comments.filter((c) => c.projet_id === opened.id)}
            sousMissions={sousMissions.filter((m) => m.projet_id === opened.id)} />
        </ProjectModal>
      )}
    </div>
  );
}
