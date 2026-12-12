import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { NewProjectForm, ProjectCard } from "./Projects";

// Code PostgreSQL renvoyé quand une colonne n'existe pas encore
// (tant que supabase/migrations/001_fichiers_par_service.sql n'a pas été exécuté).
const UNDEFINED_COLUMN = "42703";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

function displayName(path) {
  return path.split("/").pop().replace(/^\d+-/, "");
}

export default function ServicePanel({ service, session, texts, saveText }) {
  const [poleId, setPoleId] = useState(null);
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [names, setNames] = useState({});
  const [openProjectId, setOpenProjectId] = useState(null);
  const [comments, setComments] = useState([]);
  const [poleIds, setPoleIds] = useState({});
  const [selectedMember, setSelectedMember] = useState(null);
  const [files, setFiles] = useState([]);
  // true tant que la table "fichiers" n'a pas de colonne pole_id :
  // on garde alors l'ancien comportement (fichiers visibles dans tous les services).
  const [legacyFiles, setLegacyFiles] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const user = session.user;
  const joined = members.some((m) => m.userId === user.id);

  const loadMembers = useCallback(async (id) => {
    const [{ data: adhesions }, { data: profils }] = await Promise.all([
      supabase.from("adhesions").select("user_id, cree_le").eq("pole_id", id).order("cree_le"),
      supabase.from("profils").select("id, nom_prenom"),
    ]);
    const nameById = Object.fromEntries((profils || []).map((p) => [p.id, p.nom_prenom || "Membre"]));
    const list = (adhesions || []).map((a) => ({ userId: a.user_id, name: nameById[a.user_id] || "Membre" }));
    setNames(nameById);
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
  }, []);

  useEffect(() => {
    if (service.key !== "profil") return;
    supabase.from("poles").select("id, cle").then(({ data }) => {
      setPoleIds(Object.fromEntries((data || []).map((p) => [p.cle, p.id])));
    });
  }, [service.key]);

  useEffect(() => {
    if (openProjectId) loadComments();
  }, [openProjectId, loadComments]);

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
    setBusy(false);
  }

  async function uploadFile(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file || !poleId) return;
    setBusy(true);
    setNotice("");
    const safeName = file.name.replace(/[^\w.-]/g, "_");
    const path = `${user.id}/${service.key}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("documents").upload(path, file);
    if (uploadError) {
      setNotice("Envoi impossible : " + uploadError.message);
      setBusy(false);
      return;
    }
    const row = { chemin_stockage: path, id_utilisateur: user.id };
    if (!legacyFiles) row.pole_id = poleId;
    const { error: insertError } = await supabase.from("fichiers").insert(row);
    if (insertError) setNotice("Fichier envoyé, mais son inscription a échoué : " + insertError.message);
    await loadFiles(poleId);
    setBusy(false);
    input.value = "";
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
      <h2 id={`${service.id}-title`} contentEditable suppressContentEditableWarning
        onBlur={(e) => saveText(`${service.key}-titre`, e.currentTarget.textContent)}>
        {texts[`${service.key}-titre`] || service.label}
      </h2>
      <p contentEditable suppressContentEditableWarning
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
                className="action-btn"
                onClick={() => setSelectedMember(member.userId)}>
                {member.name}
              </button>
            ))}
          </div>
          {selected && (
            <div className="member-panel" role="tabpanel">
              <h3>{selected.name}</h3>
              {selectedMember === user.id && (
                <label className="depot">
                  Déposer un fichier dans ce service :
                  <input type="file" onChange={uploadFile} disabled={busy} />
                </label>
              )}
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
          <ul>
            {projects.map((projet) => (
              <li key={projet.id}>
                <button type="button" onClick={() => setOpenProjectId(projet.id)}>
                  <strong>{projet.nom_affaire}</strong>
                  <span>
                    {names[projet.auteur_id] || "Membre"} · {dateFormat.format(new Date(projet.cree_le))}
                  </span>
                  {projet.description && <em>{projet.description}</em>}
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="empty-files">Aucun projet publié dans ce pôle.</p>}
        {openedProject && (
          <div className="project-popup">
            <button type="button" className="close-project" aria-label="Fermer la carte du projet"
              onClick={() => setOpenProjectId(null)}>×</button>
            <ProjectCard projet={openedProject} poleLabel={service.label} names={names} userId={user.id}
              comments={comments.filter((c) => c.projet_id === openedProject.id)}
              onChange={reloadProjects} />
          </div>
        )}
      </div>
      {service.key === "profil" && (
        <NewProjectForm userId={user.id} poleIds={poleIds} onPublished={reloadProjects} />
      )}
      {notice && <p className="message erreur" role="status">{notice}</p>}
    </section>
  );
}
