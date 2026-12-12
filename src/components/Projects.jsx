import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import Coverflow from "./Coverflow";
import { SERVICES } from "../services";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

export function imageUrl(path) {
  return path ? supabase.storage.from("projets").getPublicUrl(path).data.publicUrl : null;
}

export function NewProjectForm({ userId, poleIds, onPublished }) {
  const [nomAffaire, setNomAffaire] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function publish(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    let imagePath = null;
    if (image) {
      const safeName = image.name.replace(/[^\w.-]/g, "_");
      imagePath = `${userId}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("projets").upload(imagePath, image);
      if (uploadError) {
        setError("Envoi de l'image impossible : " + uploadError.message);
        setBusy(false);
        return;
      }
    }
    const { error: insertError } = await supabase.from("projets").insert({
      nom_affaire: nomAffaire.trim(),
      description: description.trim() || null,
      image_path: imagePath,
      pole_id: poleIds[serviceId],
    });
    setBusy(false);
    if (insertError) {
      if (imagePath) await supabase.storage.from("projets").remove([imagePath]);
      setError(
        insertError.code === "PGRST204" || insertError.code === "42703"
          ? "Le pôle n'est pas encore géré par la base : lancez supabase/migrations/004_projets_par_pole.sql dans Supabase."
          : "Publication impossible : " + insertError.message
      );
      return;
    }
    setNomAffaire("");
    setServiceId("");
    setDescription("");
    setImage(null);
    form.reset();
    onPublished();
  }

  return (
    <form className="project-form content-card" onSubmit={publish}>
      <h2>Publier un projet</h2>
      <label htmlFor="nom-affaire">Nom de l'affaire</label>
      <input id="nom-affaire" required maxLength="120" value={nomAffaire}
        onChange={(e) => setNomAffaire(e.target.value)} placeholder="Audit énergétique pour…" />
      <label htmlFor="pole-projet">Pôle</label>
      <select id="pole-projet" required value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
        <option value="" disabled>Choisir un pôle…</option>
        {SERVICES.filter((service) => poleIds[service.id] != null).map((service) => (
          <option key={service.id} value={service.id}>{service.label}</option>
        ))}
      </select>
      <label htmlFor="description-projet">Votre commentaire</label>
      <textarea id="description-projet" rows="3" maxLength="2000" value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Présentez le projet, où vous en êtes, ce dont vous avez besoin…" />
      <label htmlFor="image-projet">Image (facultative)</label>
      <input id="image-projet" type="file" accept="image/*"
        onChange={(e) => setImage(e.target.files?.[0] || null)} />
      <button type="submit" className="primary-button" disabled={busy || !nomAffaire.trim() || !serviceId}>
        {busy ? "Publication…" : "Publier"}
      </button>
      {error && <p className="message erreur" role="status">{error}</p>}
    </form>
  );
}

function Comments({ projet, comments, names, userId, onChange }) {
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
              <span className="avatar small" aria-hidden="true">{initials(names[c.auteur_id] || "")}</span>
              <div>
                <p className="comment-meta">
                  <strong>{names[c.auteur_id] || "Membre"}</strong>
                  <span>{dateFormat.format(new Date(c.cree_le))}</span>
                  {c.auteur_id === userId && (
                    <button type="button" className="link-danger" onClick={() => remove(c.id)}>Supprimer</button>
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

export function ProjectCard({ projet, poleLabel, comments, names, userId, onChange }) {
  const author = names[projet.auteur_id] || "Membre";
  const cover = imageUrl(projet.image_path);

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
          <span className="avatar" aria-hidden="true">{initials(author)}</span>
          <div>
            <strong>{author}</strong>
            <span>{dateFormat.format(new Date(projet.cree_le))}</span>
          </div>
          {projet.auteur_id === userId && (
            <button type="button" className="link-danger" onClick={remove}>Supprimer</button>
          )}
        </header>
        {poleLabel && <span className="pole-badge">{poleLabel}</span>}
        <h3>{projet.nom_affaire}</h3>
        {projet.avancement != null && (
          <div className="progress" role="progressbar" aria-valuenow={projet.avancement}
            aria-valuemin="0" aria-valuemax="100" aria-label="Avancement">
            <span style={{ width: `${projet.avancement}%` }} />
          </div>
        )}
        {projet.description && <p className="project-description">{projet.description}</p>}
        <Comments projet={projet} comments={comments} names={names} userId={userId} onChange={onChange} />
      </div>
    </article>
  );
}

export default function Projects({ session, initialProjectId = null }) {
  const userId = session.user.id;
  const [projets, setProjets] = useState([]);
  const [comments, setComments] = useState([]);
  const [names, setNames] = useState({});
  const [poles, setPoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [p, c, n, poleRows] = await Promise.all([
      supabase.from("projets").select("*").order("cree_le", { ascending: false }),
      supabase.from("projet_commentaires").select("*").order("cree_le"),
      supabase.from("profils").select("id, nom_prenom"),
      supabase.from("poles").select("id, cle"),
    ]);
    setPoles(poleRows.data || []);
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

  const [selectedId, setSelectedId] = useState(initialProjectId);
  // pôle (identifiant en base) -> service du portail, et l'inverse
  const poleIds = Object.fromEntries(poles.map((pole) => [pole.cle, pole.id]));
  const poleLabels = Object.fromEntries(
    poles.map((pole) => [pole.id, SERVICES.find((service) => service.id === pole.cle)?.label])
  );
  const foundIndex = projets.findIndex((projet) => projet.id === selectedId);
  const selected = foundIndex >= 0 ? foundIndex : 0;
  const current = projets[selected];

  function published() {
    setSelectedId(null);
    load();
  }

  return (
    <div className="projects">
      {error && <p className="message erreur" role="status">{error}</p>}
      {loading && <p className="loading">Chargement des projets…</p>}
      {!loading && !error && projets.length === 0 && (
        <p className="empty-files">Aucun projet publié pour l'instant. Soyez le premier !</p>
      )}
      <Coverflow
        label="Projets des membres"
        items={projets}
        selected={selected}
        onSelect={(index) => setSelectedId(projets[index]?.id ?? null)}
        getKey={(p) => p.id}
        renderItem={(projet) => {
          const cover = imageUrl(projet.image_path);
          return (
            <>
              {cover
                ? <img src={cover} alt="" draggable={false} />
                : <span className="slide-placeholder" aria-hidden="true">{initials(projet.nom_affaire)}</span>}
              <span className="slide-caption">
                <strong>{projet.nom_affaire}</strong>
                <span>
                  {names[projet.auteur_id] || "Membre"}
                  {poleLabels[projet.pole_id] ? " · " + poleLabels[projet.pole_id] : ""}
                </span>
              </span>
            </>
          );
        }}
      />
      <div className="projects-layout">
        <section className="project-feed" aria-label="Projet sélectionné">
          {current && (
            <ProjectCard key={current.id} projet={current} poleLabel={poleLabels[current.pole_id]} names={names} userId={userId} onChange={load}
              comments={comments.filter((c) => c.projet_id === current.id)} />
          )}
        </section>
        <NewProjectForm userId={userId} poleIds={poleIds} onPublished={published} />
      </div>
    </div>
  );
}
