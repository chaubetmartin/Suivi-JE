import Avatar from "./Avatar";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import ProgressDonut from "./ProgressDonut";
import { ProjectCard, imageUrl } from "./Projects";
import { projectProgress } from "../progress";

// Code PostgreSQL renvoyé quand une colonne n'existe pas encore
// (tant que supabase/migrations/001_fichiers_par_service.sql n'a pas été exécuté).
const UNDEFINED_COLUMN = "42703";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

function initials(text) {
  return text.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

function displayName(path) {
  return path.split("/").pop().replace(/^\d+-/, "");
}

export default function ServicePanel({ service, session, texts, saveText, canEdit = false, onChanged = () => {} }) {
  const [poleId, setPoleId] = useState(null);
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [openProjectId, setOpenProjectId] = useState(null);
  const [comments, setComments] = useState([]);
  const [sousMissions, setSousMissions] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [files, setFiles] = useState([]);
  // true tant que la table "fichiers" n'a pas de colonne pole_id :
  // on garde alors l'ancien comportement (fichiers visibles dans tous les services).
  const [, setLegacyFiles] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const user = session.user;
  const joined = members.some((m) => m.userId === user.id);

  const loadMembers = useCallback(async (id) => {
    const [{ data: adhesions }, { data: profils }] = await Promise.all([
      supabase.from("adhesions").select("user_id, cree_le").eq("pole_id", id).order("cree_le"),
      supabase.from("profils").select("id, nom_prenom, avatar_url"),
    ]);
    const nameById = Object.fromEntries((profils || []).map((p) => [p.id, p.nom_prenom || "Membre"]));
    const list = (adhesions || []).map((a) => ({ userId: a.user_id, name: nameById[a.user_id] || "Membre" }));
    setNames(nameById);
    setPhotos(Object.fromEntries((profils || []).filter((p) => p.avatar_url).map((p) => [p.id, p.avatar_url])));
    setMembers(list);
    setSelectedMember((current) =>
      list.some((m) => m.userId === current) ? current : (list[0]?.userId || null));
  }, []);

  const loadFiles = useCallback(async (id) => {
    const columns = "id, id_utilisateur, chemin_stockage, modifie_le";
    // Fichiers de ce service, plus les anciens fichiers déposés avant le rangement par service.
    const { data, error } = await supabase.from("fichiers")
      .select(columns + ", pole_id")
      .or(`pole_id.eq.${id},pole_id.is.null`)
      .order("modifie_le", { ascending: false });
    if (error?.code === UNDEFINED_COLUMN) {
      setLegacyFiles(true);
      const fallback = await supabase.from("fichiers").select(columns)
        .order("modifie_le", { ascending: false });
      setFiles(fallback.data || []);
      return;
    }
    if (error) setNotice("Chargement des fichiers impossible : " + error.message);
    setFiles(data || []);
  }, []);

  const loadProjects = useCallback(async (id) => {
    const { data } = await supabase.from("projets").select("*").eq("pole_id", id)
      .order("cree_le", { ascending: false });
    setProjects(data || []);
  }, []);

  const loadComments = useCallback(async () => {
    const { data } = await supabase.from("projet_commentaires").select("*").order("cree_le");
    setComments(data || []);
    const missions = await supabase.from("projet_sous_missions").select("*").order("position");
    setSousMissions(missions.data || []);
  }, []);

  useEffect(() => {
    loadComments();
  }, [service.id, loadComments]);

  const reloadProjects = useCallback(() => {
    if (poleId) loadProjects(poleId);
    loadComments();
  }, [poleId, loadProjects, loadComments]);

  useEffect(() => {
    let alive = true;
    supabase.from("poles").select("id").eq("cle", service.id).maybeSingle()
      .then(({ data: pole, error }) => {
        if (!alive) return;
        if (error || !pole) {
          setNotice("Impossible de trouver ce service" + (error ? " : " + error.message : "."));
          return;
        }
        setPoleId(pole.id);
        loadMembers(pole.id);
        loadFiles(pole.id);
        loadProjects(pole.id);
      });
    return () => { alive = false; };
  }, [service.id, loadMembers, loadFiles, loadProjects]);

  async function toggleMembership() {
    if (!poleId) return;
    setBusy(true);
    setNotice("");
    const result = joined
      ? await supabase.from("adhesions").delete().eq("pole_id", poleId).eq("user_id", user.id)
      : await supabase.from("adhesions").insert({ pole_id: poleId });
    if (result.error) setNotice("Action impossible : " + result.error.message);
    await loadMembers(poleId);
    onChanged();
    setBusy(false);
  }

  async function openFile(path) {
    const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 300);
    if (error || !data?.signedUrl) {
      setNotice("Fichier introuvable ou accès refusé.");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function deleteFile(file) {
    if (!window.confirm("Supprimer ce fichier ?")) return;
    setBusy(true);
    setNotice("");
    const { error: storageError } = await supabase.storage.from("documents").remove([file.chemin_stockage]);
    if (storageError) {
      setNotice("Suppression impossible : " + storageError.message);
      setBusy(false);
      return;
    }
    const { error } = await supabase.from("fichiers").delete().eq("id", file.id);
    if (error) setNotice("Suppression impossible : " + error.message);
    await loadFiles(poleId);
    setBusy(false);
  }

  const memberFiles = files.filter((f) => f.id_utilisateur === selectedMember);
  const openedProject = projects.find((p) => p.id === openProjectId);
  const selected = members.find((m) => m.userId === selectedMember);

  return (
    <section className="content-card" aria-labelledby={`${service.id}-title`}>
      <h2 id={`${service.id}-title`} contentEditable={canEdit} suppressContentEditableWarning
        onBlur={(e) => saveText(`${service.key}-titre`, e.currentTarget.textContent)}>
        {texts[`${service.key}-titre`] || service.label}
      </h2>
      <p contentEditable={canEdit} suppressContentEditableWarning
        onBlur={(e) => saveText(`${service.key}-description`, e.currentTarget.textContent)}>
        {texts[`${service.key}-description`] || service.description}
      </p>
      <button className="join-button" onClick={toggleMembership} disabled={busy || !poleId}>
        {joined ? "Me retirer" : "Me rattacher"}
      </button>

      {members.length > 0 && (
        <>
          <div className="member-actions" role="tablist" aria-label={`Membres de ${service.label}`}>
            {members.map((member) => (
              <button key={member.userId} role="tab"
                aria-selected={selectedMember === member.userId}
                className="member-chip"
                onClick={() => setSelectedMember(member.userId)}>
                <Avatar size="small" name={member.name} url={photos[member.userId]} />
                {member.name}
              </button>
            ))}
          </div>
          {selected && (
            <div className="member-panel" role="tabpanel">
              <h3>Fichiers de {selected.name}</h3>
              {memberFiles.length ? (
                <ul className="liste-fichiers">
                  {memberFiles.map((file) => (
                    <li key={file.id}>
                      <button className="file-link" onClick={() => openFile(file.chemin_stockage)}>
                        {displayName(file.chemin_stockage)}
                      </button>
                      {file.id_utilisateur === user.id && (
                        <button className="supprimer-fichier" onClick={() => deleteFile(file)} disabled={busy}>
                          Supprimer
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : <p className="empty-files">Aucun fichier déposé.</p>}
            </div>
          )}
        </>
      )}
      <div className="pole-projects">
        <h3>Projets du pôle</h3>
        {projects.length ? (
          <ul className="pole-cards">
            {projects.map((projet) => {
              const cover = imageUrl(projet.image_path);
              const missions = sousMissions.filter((m) => m.projet_id === projet.id);
              const progress = projectProgress(projet, missions);
              const count = comments.filter((c) => c.projet_id === projet.id).length;
              const author = names[projet.auteur_id] || "Membre";
              return (
                <li key={projet.id}>
                  <button type="button" className="pole-card" onClick={() => setOpenProjectId(projet.id)}>
                    {cover
                      ? <img className="pole-card-cover" src={cover} alt="" loading="lazy" />
                      : <span className="pole-card-cover placeholder" aria-hidden="true">{initials(projet.nom_affaire)}</span>}
                    <span className="pole-card-body">
                      <strong>{projet.nom_affaire}</strong>
                      <span className="pole-card-author">
                        <Avatar size="small" name={author} url={photos[projet.auteur_id]} />
                        <span>{author} · {dateFormat.format(new Date(projet.cree_le))}</span>
                      </span>
                      {projet.description && <em>{projet.description}</em>}
                      <span className="pole-card-foot">
                        {progress != null && <ProgressDonut value={progress} size={52} />}
                        <span>{count} commentaire{count > 1 ? "s" : ""}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : <p className="empty-files">Aucun projet publié dans ce pôle.</p>}
        {openedProject && (
          <div className="project-popup">
            <button type="button" className="close-project" aria-label="Fermer la carte du projet"
              onClick={() => setOpenProjectId(null)}>×</button>
            <ProjectCard projet={openedProject} poleLabel={service.label} names={names} photos={photos} userId={user.id}
              comments={comments.filter((c) => c.projet_id === openedProject.id)}
              sousMissions={sousMissions.filter((m) => m.projet_id === openedProject.id)}
              onChange={reloadProjects} />
          </div>
        )}
      </div>
      {notice && <p className="message erreur" role="status">{notice}</p>}
    </section>
  );
}
