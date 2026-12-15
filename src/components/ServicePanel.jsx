import Avatar from "./Avatar";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import ProgressDonut from "./ProgressDonut";
import { ProjectCard, imageUrl } from "./Projects";
import { projectProgress } from "../progress";
import { polesOfProject, groupCollaborators } from "../projectPoles";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

function initials(text) {
  return text.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

export default function ServicePanel({ service, session, texts, saveText, canEdit = false, onChanged = () => {} }) {
  const [poleId, setPoleId] = useState(null);
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [collaborators, setCollaborators] = useState({});
  const [openProjectId, setOpenProjectId] = useState(null);
  const [comments, setComments] = useState([]);
  const [sousMissions, setSousMissions] = useState([]);
  // Filtre par membre : liste vide = tous les projets, sinon les projets des membres cochés.
  const [pickedIds, setPickedIds] = useState([]);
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
  }, []);

  const loadProjects = useCallback(async (id) => {
    // Projets de ce pôle : pôle principal, pôles ajoutés, ou pôle d'un membre avec qui l'auteur a travaillé.
    const [all, extra, collabs, adhesions] = await Promise.all([
      supabase.from("projets").select("*"),
      supabase.from("projet_poles").select("projet_id, pole_id"),
      supabase.from("projet_collaborateurs").select("projet_id, user_id"),
      supabase.from("adhesions").select("pole_id, user_id"),
    ]);
    setCollaborators(groupCollaborators(collabs.data || []));
    const list = (all.data || []).filter((projet) =>
      polesOfProject(projet, extra.data || [], collabs.data || [], adhesions.data || []).has(id));
    setProjects(list.sort((x, y) => y.cree_le.localeCompare(x.cree_le)));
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
        loadProjects(pole.id);
      });
    return () => { alive = false; };
  }, [service.id, loadMembers, loadProjects]);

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

  const openedProject = projects.find((p) => p.id === openProjectId);
  // Membres proposés au curseur : ceux du pôle et les auteurs de projets du pôle, par ordre alphabétique.
  const filterMembers = [...new Set([...members.map((m) => m.userId), ...projects.map((p) => p.auteur_id)])]
    .map((id) => ({ userId: id, name: names[id] || "Membre" }))
    .sort((x, y) => x.name.localeCompare(y.name, "fr"));
  const shownProjects = pickedIds.length ? projects.filter((p) => pickedIds.includes(p.auteur_id)) : projects;
  const togglePicked = (id) =>
    setPickedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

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

      <div className="pole-projects">
        <h3>Projets du pôle</h3>
        {filterMembers.length > 0 && (
          <div className="member-filter" role="group" aria-label="Filtrer par membre">
            <button type="button" className="member-chip" aria-pressed={pickedIds.length === 0}
              onClick={() => setPickedIds([])}>Tous</button>
            {filterMembers.map((member) => (
              <button key={member.userId} type="button" className="member-chip"
                aria-pressed={pickedIds.includes(member.userId)} onClick={() => togglePicked(member.userId)}>
                <Avatar size="small" name={member.name} url={photos[member.userId]} />
                {member.name}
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
                        <span>{count} commentaire{count > 1 ? "s" : ""}</span>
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
            <ProjectCard projet={openedProject} poleLabel={service.label} names={names} photos={photos} collaborators={collaborators[openedProject.id]} userId={user.id}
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
