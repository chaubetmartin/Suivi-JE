import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { SERVICES } from "../services";
import AddProjectButton from "./AddProjectButton";
import ProgressDonut from "./ProgressDonut";
import ProgressEditor from "./ProgressEditor";
import { Comments, imageUrl } from "./Projects";
import { projectProgress } from "../progress";
import { computeRewards, NO_REWARDS } from "../trophies";
import { RewardsPanel } from "./Rewards";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

function initials(text) {
  return text.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

function ProjectEditor({ projet, userId, poles, allowedPoleIds, onSaved, onCancel }) {
  const currentService = SERVICES.find((s) => poles.find((p) => p.cle === s.id)?.id === projet.pole_id);
  const [nomAffaire, setNomAffaire] = useState(projet.nom_affaire);
  const [serviceId, setServiceId] = useState(currentService?.id || "");
  const [description, setDescription] = useState(projet.description || "");
  const [newImage, setNewImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Pôles proposés : ceux auxquels le membre a accès, plus le pôle actuel du projet.
  const options = SERVICES.filter((service) => {
    if (!service.pole) return false;
    const pole = poles.find((p) => p.cle === service.id);
    return pole && (allowedPoleIds.includes(pole.id) || pole.id === projet.pole_id);
  });

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    let imagePath = removeImage ? null : projet.image_path;
    let uploadedPath = null;
    if (newImage) {
      const safeName = newImage.name.replace(/[^\w.-]/g, "_");
      uploadedPath = `${userId}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("projets").upload(uploadedPath, newImage);
      if (uploadError) {
        setError("Envoi de l'image impossible : " + uploadError.message);
        setBusy(false);
        return;
      }
      imagePath = uploadedPath;
    }
    const poleId = poles.find((p) => p.cle === serviceId)?.id ?? null;
    const { error: updateError } = await supabase.from("projets").update({
      nom_affaire: nomAffaire.trim(),
      description: description.trim() || null,
      pole_id: poleId,
      image_path: imagePath,
    }).eq("id", projet.id);
    if (updateError) {
      if (uploadedPath) await supabase.storage.from("projets").remove([uploadedPath]);
      setError(
        updateError.code === "42501"
          ? "Vous n'avez pas le droit de placer ce projet dans ce pôle."
          : "Enregistrement impossible : " + updateError.message
      );
      setBusy(false);
      return;
    }
    if (projet.image_path && projet.image_path !== imagePath) {
      await supabase.storage.from("projets").remove([projet.image_path]);
    }
    setBusy(false);
    onSaved();
  }

  return (
    <form className="project-edit" onSubmit={save}>
      <label htmlFor={`nom-${projet.id}`}>Nom de l'affaire</label>
      <input id={`nom-${projet.id}`} required maxLength="120" value={nomAffaire}
        onChange={(e) => setNomAffaire(e.target.value)} />
      <label htmlFor={`pole-${projet.id}`}>Pôle</label>
      <select id={`pole-${projet.id}`} required value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
        <option value="" disabled>Choisir un pôle…</option>
        {options.map((service) => <option key={service.id} value={service.id}>{service.label}</option>)}
      </select>
      <label htmlFor={`desc-${projet.id}`}>Votre commentaire</label>
      <textarea id={`desc-${projet.id}`} rows="3" maxLength="2000" value={description}
        onChange={(e) => setDescription(e.target.value)} />
      <label htmlFor={`img-${projet.id}`}>Remplacer l'image</label>
      <input id={`img-${projet.id}`} type="file" accept="image/*"
        onChange={(e) => setNewImage(e.target.files?.[0] || null)} />
      {projet.image_path && (
        <label className="check-line">
          <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
          Retirer l'image actuelle
        </label>
      )}
      <div className="project-edit-actions">
        <button type="submit" className="primary-button" disabled={busy || !nomAffaire.trim() || !serviceId}>
          {busy ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button type="button" className="text-button" onClick={onCancel} disabled={busy}>Annuler</button>
      </div>
      {error && <p className="message erreur" role="status">{error}</p>}
    </form>
  );
}

export default function MyProfile({ session, profileName, avatarUrl, allowedPoleIds }) {
  const userId = session.user.id;
  const [projets, setProjets] = useState([]);
  const [poles, setPoles] = useState([]);
  const [comments, setComments] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [commentsId, setCommentsId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [progressId, setProgressId] = useState(null);
  const [sousMissions, setSousMissions] = useState([]);
  const [rewardData, setRewardData] = useState({ collabRows: [], extraRows: [], adhesionRows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [p, poleRows] = await Promise.all([
      supabase.from("projets").select("*").eq("auteur_id", userId).order("cree_le", { ascending: false }),
      supabase.from("poles").select("id, cle"),
    ]);
    setError(p.error ? "Chargement de vos projets impossible : " + p.error.message : "");
    const mine = p.data || [];
    setProjets(mine);
    setPoles(poleRows.data || []);
    if (mine.length) {
      const missions = await supabase.from("projet_sous_missions").select("*")
        .in("projet_id", mine.map((projet) => projet.id)).order("position");
      setSousMissions(missions.data || []);
      const [collabs, extras, adhesions] = await Promise.all([
        supabase.from("projet_collaborateurs").select("projet_id, user_id"),
        supabase.from("projet_poles").select("projet_id, pole_id"),
        supabase.from("adhesions").select("pole_id, user_id"),
      ]);
      setRewardData({ collabRows: collabs.data || [], extraRows: extras.data || [], adhesionRows: adhesions.data || [] });
      const [{ data }, people] = await Promise.all([
        supabase.from("projet_commentaires").select("*")
          .in("projet_id", mine.map((projet) => projet.id)).order("cree_le"),
        supabase.from("profils").select("id, nom_prenom, avatar_url"),
      ]);
      setComments(data || []);
      setNames(Object.fromEntries((people.data || []).map((x) => [x.id, x.nom_prenom || "Membre"])));
      setPhotos(Object.fromEntries((people.data || []).filter((x) => x.avatar_url).map((x) => [x.id, x.avatar_url])));
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => { if (alive) load(); });
    return () => { alive = false; };
  }, [load]);

  async function remove(projet) {
    if (!window.confirm(`Supprimer « ${projet.nom_affaire} » et ses commentaires ?`)) return;
    const { error: deleteError } = await supabase.from("projets").delete().eq("id", projet.id);
    if (deleteError) {
      setError("Suppression impossible : " + deleteError.message);
      return;
    }
    if (projet.image_path) await supabase.storage.from("projets").remove([projet.image_path]);
    load();
  }

  const poleLabel = (poleId) => {
    const cle = poles.find((p) => p.id === poleId)?.cle;
    return SERVICES.find((s) => s.id === cle)?.label;
  };
  const countOf = (id) => comments.filter((c) => c.projet_id === id).length;
  const rewards = computeRewards({ projets, sousMissions, ...rewardData })[userId] || NO_REWARDS;
  const publishPoleIds = Object.fromEntries(
    poles.filter((p) => allowedPoleIds.includes(p.id)).map((p) => [p.cle, p.id])
  );

  return (
    <section className="my-profile" aria-label="Mes stats">
      <header className="my-profile-head">
        {avatarUrl
          ? <img className="avatar big" src={avatarUrl} alt="" referrerPolicy="no-referrer" />
          : <span className="avatar big" aria-hidden="true">{initials(profileName)}</span>}
        <div>
          <h2>{profileName}</h2>
          <p>
            {projets.length} projet{projets.length > 1 ? "s" : ""} publié{projets.length > 1 ? "s" : ""}
          </p>
        </div>
      </header>

      <RewardsPanel rewards={rewards} />

      {error && <p className="message erreur" role="status">{error}</p>}
      {loading && <p className="loading">Chargement de vos projets…</p>}
      {!loading && !error && projets.length === 0 && (
        <p className="empty-files">Vous n'avez pas encore publié de projet. Utilisez le bouton « + » pour en créer un.</p>
      )}

      <ul className="my-projects">
        {projets.map((projet) => {
          const cover = imageUrl(projet.image_path);
          const missions = sousMissions.filter((m) => m.projet_id === projet.id);
          const progress = projectProgress(projet, missions);
          return (
            <li key={projet.id} className={"my-project" + (commentsId === projet.id ? " with-bubble" : "")}>
              {cover
                ? <img src={cover} alt="" loading="lazy" />
                : <span className="my-project-placeholder" aria-hidden="true">{initials(projet.nom_affaire)}</span>}
              <div className="my-project-body">
                {editingId === projet.id ? (
                  <ProjectEditor projet={projet} userId={userId} poles={poles} allowedPoleIds={allowedPoleIds}
                    onCancel={() => setEditingId(null)}
                    onSaved={() => { setEditingId(null); load(); }} />
                ) : (
                  <>
                    {poleLabel(projet.pole_id) && <span className="pole-badge">{poleLabel(projet.pole_id)}</span>}
                    <h3>{projet.nom_affaire}{rewards.doneIds.includes(projet.id) && <span title="Médaille gagnée"> 🏅</span>}</h3>
                    <p className="my-project-meta">
                      Publié le {dateFormat.format(new Date(projet.cree_le))} · {countOf(projet.id)} commentaire{countOf(projet.id) > 1 ? "s" : ""}
                    </p>
                    {projet.description && <p className="project-description">{projet.description}</p>}
                    {progressId === projet.id ? (
                      <ProgressEditor projet={projet} sousMissions={missions}
                        onCancel={() => setProgressId(null)}
                        onSaved={() => { setProgressId(null); load(); }} />
                    ) : progress != null && (
                      <div className="my-project-progress">
                        <ProgressDonut value={progress} size={64} />
                        <span>
                          {missions.length
                            ? `${missions.length} sous-mission${missions.length > 1 ? "s" : ""}`
                            : "Avancement global"}
                        </span>
                      </div>
                    )}
                    <div className="my-project-actions">
                      <button type="button" className="action-btn" onClick={() => setEditingId(projet.id)}>Modifier</button>
                      <button type="button" className="action-btn secondary" onClick={() => setProgressId(projet.id)}>
                        Avancement
                      </button>
                      <button type="button" className="text-button" aria-expanded={commentsId === projet.id}
                        onClick={() => setCommentsId(commentsId === projet.id ? null : projet.id)}>
                        {commentsId === projet.id ? "Masquer les commentaires" : "Voir les commentaires"}
                      </button>
                      <button type="button" className="x-btn" aria-label="Supprimer le projet" title="Supprimer" onClick={() => remove(projet)}>×</button>
                    </div>
                  </>
                )}
              </div>
              {commentsId === projet.id && (
                <aside className="comment-bubble" aria-label={`Commentaires de ${projet.nom_affaire}`}>
                  <button type="button" className="x-btn" aria-label="Fermer les commentaires" title="Fermer"
                    onClick={() => setCommentsId(null)}>×</button>
                  <Comments projet={projet} comments={comments.filter((c) => c.projet_id === projet.id)}
                    names={names} photos={photos} userId={userId} onChange={load} />
                </aside>
              )}
            </li>
          );
        })}
      </ul>

      <AddProjectButton userId={userId} poleIds={publishPoleIds} onPublished={load} />
    </section>
  );
}
