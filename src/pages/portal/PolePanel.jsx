import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { projectProgress } from "../../lib/progress";
import { polesOfProject, groupCollaborators } from "../../lib/projectPoles";
import { computeRewards } from "../../lib/rewards";
import { dateFormat, initials, plural, toggleInList } from "../../lib/format";
import { fetchProfiles, fetchProjectLinks, imageUrl } from "../../lib/supabaseHelpers";
import { contentOf } from "../../data/poleContent";
import Avatar from "../../ui/Avatar";
import ProgressDonut from "../../features/projects/ProgressDonut";
import ProjectCard from "../../features/projects/ProjectCard";
import PosteRecap from "./PosteRecap";
import FicheEditor from "./FicheEditor";
import { fetchFiches, saveFiche, resetFiche } from "../../lib/fiches";
import { presentationToText, textToPresentation } from "../../lib/ficheText";

// Code PostgreSQL renvoyé quand une colonne n'existe pas encore (script 001 pas encore exécuté).
const UNDEFINED_COLUMN = "42703";

// « 1712-rapport.pdf » -> « rapport.pdf »
function displayName(path) {
  return path.split("/").pop().replace(/^\d+-/, "");
}

// Page d'un pôle : présentation, projets (filtrables par membre) et fichiers déposés.
export default function PolePanel({ service, session, texts, saveText, canEdit = false }) {
  const [poleId, setPoleId] = useState(null);
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [files, setFiles] = useState([]);
  const [collaborators, setCollaborators] = useState({});
  const [rewardData, setRewardData] = useState({ projets: [], collabRows: [], extraRows: [], adhesionRows: [] });
  const [openProjectId, setOpenProjectId] = useState(null);
  const [comments, setComments] = useState([]);
  const [sousMissions, setSousMissions] = useState([]);
  // Filtre par membre : liste vide = tous les projets, sinon les projets des membres cochés.
  const [pickedIds, setPickedIds] = useState([]);
  const [posteRows, setPosteRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const user = session.user;
  const [fiches, setFiches] = useState({});
  const [editingPole, setEditingPole] = useState(false);
  const base = contentOf(service.id);
  // Textes modifiés par les membres (table fiches_contenu) : ils remplacent ceux du site.
  const content = {
    presentation: fiches[`pole:${service.id}`] || base.presentation,
    postes: base.postes.map((poste) => fiches[`poste:${service.id}/${poste.id}`] || poste),
  };
  const isMember = members.some((m) => m.userId === user.id);
  const holdsPoste = (posteId) => posteRows.some((r) => r.user_id === user.id && r.poste_id === posteId);
  const canEditPole = canEdit || isMember || posteRows.some((r) => r.user_id === user.id);
  const canEditPoste = (posteId) => canEdit || holdsPoste(posteId);

  const reloadFiches = useCallback(async () => setFiches(await fetchFiches()), []);
  useEffect(() => { reloadFiches(); }, [reloadFiches]);

  // Enregistre ou réinitialise une fiche ; renvoie un message en cas d'erreur.
  async function saveContent(type, cle, contenu) {
    const { error } = await saveFiche(type, cle, contenu, user.id);
    if (error) return "Enregistrement impossible : " + error.message;
    await reloadFiches();
    return "";
  }
  async function resetContent(type, cle) {
    const { error } = await resetFiche(type, cle);
    if (error) return "Retour au texte d'origine impossible : " + error.message;
    await reloadFiches();
    return "";
  }

  const loadMembers = useCallback(async (id) => {
    const [{ data: adhesions }, profiles] = await Promise.all([
      supabase.from("adhesions").select("user_id, cree_le").eq("pole_id", id).order("cree_le"),
      fetchProfiles(),
    ]);
    setNames(profiles.names);
    setPhotos(profiles.photos);
    setMembers((adhesions || []).map((a) => ({ userId: a.user_id, name: profiles.names[a.user_id] || "Membre" })));
  }, []);

  const loadPostes = useCallback(async () => {
    // Table absente (script 016 pas encore exécuté) : on ignore simplement.
    const { data } = await supabase.from("membre_postes").select("user_id, poste_id").eq("pole_cle", service.id);
    setPosteRows(data || []);
  }, [service.id]);

  useEffect(() => { loadPostes(); }, [loadPostes]);

  const loadFiles = useCallback(async (id) => {
    const columns = "id, id_utilisateur, chemin_stockage, modifie_le";
    // Fichiers de ce service, plus les anciens fichiers déposés avant le rangement par service.
    const { data, error } = await supabase.from("fichiers")
      .select(columns + ", pole_id")
      .or(`pole_id.eq.${id},pole_id.is.null`)
      .order("modifie_le", { ascending: false });
    if (error?.code === UNDEFINED_COLUMN) {
      const fallback = await supabase.from("fichiers").select(columns)
        .order("modifie_le", { ascending: false });
      setFiles(fallback.data || []);
      return;
    }
    if (error) setNotice("Chargement des fichiers impossible : " + error.message);
    setFiles(data || []);
  }, []);

  const loadProjects = useCallback(async (id) => {
    // Projets de ce pôle : pôle principal, pôles ajoutés, ou pôle d'un membre avec qui l'auteur a travaillé.
    const [all, links] = await Promise.all([supabase.from("projets").select("*"), fetchProjectLinks()]);
    const projets = all.data || [];
    setCollaborators(groupCollaborators(links.collabRows));
    setRewardData({ projets, ...links });
    const list = projets.filter((projet) =>
      polesOfProject(projet, links.extraRows, links.collabRows, links.adhesionRows).has(id));
    setProjects(list.sort((x, y) => y.cree_le.localeCompare(x.cree_le)));
  }, []);

  const loadComments = useCallback(async () => {
    const { data } = await supabase.from("projet_commentaires").select("*").order("cree_le");
    setComments(data || []);
    const missions = await supabase.from("projet_sous_missions").select("*").order("position");
    setSousMissions(missions.data || []);
  }, []);

  useEffect(() => { loadComments(); }, [loadComments]);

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

  const openedProject = projects.find((p) => p.id === openProjectId);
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

  const holdsAnyPoste = posteRows.some((r) => r.user_id === user.id);
  const postesOf = (id) => content.postes.filter((poste) => posteRows.some((r) => r.user_id === id && r.poste_id === poste.id));
  // Membres proposés au curseur : ceux du pôle et les auteurs de projets du pôle, par ordre alphabétique.
  const filterMembers = [...new Set([...members.map((m) => m.userId), ...posteRows.map((r) => r.user_id), ...projects.map((p) => p.auteur_id)])]
    .map((id) => ({ userId: id, name: names[id] || "Membre", postes: postesOf(id).map((poste) => poste.label) }))
    .sort((x, y) => x.name.localeCompare(y.name, "fr"));
  // Fichiers déposés : ceux des membres choisis, ou de tout le monde par défaut.
  const shownFiles = pickedIds.length ? files.filter((f) => pickedIds.includes(f.id_utilisateur)) : files;
  const shownProjects = pickedIds.length ? projects.filter((p) => pickedIds.includes(p.auteur_id)) : projects;
  const togglePicked = (id) => setPickedIds((ids) => toggleInList(ids, id));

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
      {editingPole && (
        <div className="pole-presentation">
          <FicheEditor
            fields={[{ key: "texte", label: `Fiche du pôle ${service.label}`, rows: 20,
              hint: "Premier paragraphe : le résumé. Puis une section par « # Titre », suivi d'un point par ligne.",
              value: presentationToText(content.presentation) }]}
            onCancel={() => setEditingPole(false)}
            onReset={fiches[`pole:${service.id}`] ? async () => {
              const message = await resetContent("pole", service.id);
              if (!message) setEditingPole(false);
              return message;
            } : null}
            onSave={async (v) => {
              const message = await saveContent("pole", service.id, textToPresentation(v.texte));
              if (!message) setEditingPole(false);
              return message;
            }} />
        </div>
      )}
      {!editingPole && canEditPole && (
        <button type="button" className="action-btn" onClick={() => setEditingPole(true)}>
          Modifier la fiche du pôle
        </button>
      )}
      {!editingPole && content.presentation && (
        <details className="pole-presentation" open>
          <summary>À quoi sert le pôle {service.label} ?</summary>
          <p>{content.presentation.resume}</p>
          {content.presentation.sections.map((section) => (
            <div key={section.titre}>
              <h5>{section.titre}</h5>
              <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </div>
          ))}
        </details>
      )}

      <div className="pole-projects">
        {[...new Set([...(holdsAnyPoste ? [user.id] : []), ...pickedIds])].map((id) => (
          <PosteRecap key={id} name={id === user.id ? "Vous" : names[id] || "Membre"}
            postes={postesOf(id)} canEditPoste={canEditPoste}
            onSavePoste={(posteId, contenu) => saveContent("poste", `${service.id}/${posteId}`, contenu)}
            onResetPoste={(posteId) => resetContent("poste", `${service.id}/${posteId}`)} />
        ))}
        <h3>Projets du pôle</h3>
        {filterMembers.length > 0 && (
          <div className="member-filter" role="group" aria-label="Filtrer par membre">
            <button type="button" className="member-chip" aria-pressed={pickedIds.length === 0}
              onClick={() => setPickedIds([])}>Tous</button>
            {filterMembers.map((member) => (
              <button key={member.userId} type="button" className="member-chip"
                aria-pressed={pickedIds.includes(member.userId)} onClick={() => togglePicked(member.userId)}>
                <Avatar size="small" name={member.name} url={photos[member.userId]} />
                <span className="member-chip-text">
                  {member.name}
                  {member.postes.length > 0 && <small>{member.postes.join(" · ")}</small>}
                </span>
              </button>
            ))}
          </div>
        )}
        {shownProjects.length ? (
          <ul className="pole-cards">
            {shownProjects.map((projet) => {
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
                        <span>{plural(count, "commentaire")}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : <p className="empty-files">{pickedIds.length ? "Aucun projet des membres choisis dans ce pôle." : "Aucun projet publié dans ce pôle."}</p>}
        {openedProject && (
          <div className="project-popup">
            <button type="button" className="close-project" aria-label="Fermer la carte du projet"
              onClick={() => setOpenProjectId(null)}>×</button>
            <ProjectCard projet={openedProject} rewards={computeRewards({ ...rewardData, sousMissions })[openedProject.auteur_id]} poleLabel={service.label} names={names} photos={photos} collaborators={collaborators[openedProject.id]} userId={user.id}
              comments={comments.filter((c) => c.projet_id === openedProject.id)}
              sousMissions={sousMissions.filter((m) => m.projet_id === openedProject.id)}
              onChange={reloadProjects} />
          </div>
        )}
      </div>
      <div className="member-panel">
        <h3>Fichiers déposés</h3>
        {shownFiles.length ? (
          <ul className="liste-fichiers">
            {shownFiles.map((file) => (
              <li key={file.id}>
                <button className="file-link" onClick={() => openFile(file.chemin_stockage)}>
                  {displayName(file.chemin_stockage)}
                </button>
                <span className="file-owner"> · {names[file.id_utilisateur] || "Membre"}</span>
                {file.id_utilisateur === user.id && (
                  <button type="button" className="x-btn" aria-label="Supprimer le fichier" title="Supprimer"
                    onClick={() => deleteFile(file)} disabled={busy}>×</button>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="empty-files">Aucun fichier déposé.</p>}
      </div>
      {notice && <p className="message erreur" role="status">{notice}</p>}
    </section>
  );
}
