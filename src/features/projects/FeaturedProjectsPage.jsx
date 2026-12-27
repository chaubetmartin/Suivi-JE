import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { groupCollaborators } from "../../lib/projectPoles";
import { projectProgress } from "../../lib/progress";
import { computeRewards } from "../../lib/rewards";
import { initials } from "../../lib/format";
import { fetchProfiles, fetchProjectLinks, imageUrl, isMissingTable } from "../../lib/supabaseHelpers";
import { POLES } from "../../data/poles";
import Avatar from "../../ui/Avatar";
import Coverflow from "../../ui/Coverflow";
import Modal from "../../ui/Modal";
import MissionCard from "../missions/MissionCard";
import useMissions from "../missions/useMissions";
import AddProjectButton from "./AddProjectButton";
import ProgressDonut from "./ProgressDonut";
import ProjectCard from "./ProjectCard";

const MAX_PER_CAROUSEL = 10;

export default function FeaturedProjectsPage({ session, allowedPoleIds = [], initialProjectId = null }) {
  const userId = session.user.id;
  const [projets, setProjets] = useState([]);
  const [comments, setComments] = useState([]);
  const [sousMissions, setSousMissions] = useState([]);
  const [names, setNames] = useState({});
  const [photos, setPhotos] = useState({});
  const [collaborators, setCollaborators] = useState({});
  const [poles, setPoles] = useState([]);
  const [rewardData, setRewardData] = useState({ collabRows: [], extraRows: [], adhesionRows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const missionData = useMissions(userId);

  const load = useCallback(async () => {
    const [p, c, profiles, poleRows, missions, links] = await Promise.all([
      supabase.from("projets").select("*").order("cree_le", { ascending: false }),
      supabase.from("projet_commentaires").select("*").order("cree_le"),
      fetchProfiles(),
      supabase.from("poles").select("id, cle"),
      supabase.from("projet_sous_missions").select("*").order("position"),
      fetchProjectLinks(),
    ]);
    setRewardData(links);
    setCollaborators(groupCollaborators(links.collabRows));
    setPoles(poleRows.data || []);
    setSousMissions(missions.data || []);
    if (p.error) {
      setError(isMissingTable(p.error)
        ? "La table des projets n'existe pas encore : lancez supabase/migrations/002_projets_et_commentaires.sql dans Supabase."
        : "Chargement des projets impossible : " + p.error.message);
    } else {
      setError("");
    }
    setProjets(p.data || []);
    setComments(c.data || []);
    setNames(profiles.names);
    setPhotos(profiles.photos);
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
    poles.map((pole) => [pole.id, POLES.find((service) => service.id === pole.cle)?.label])
  );
  const progressOf = (projet) => projet.mission
    ? projet.mission.avancement
    : projectProgress(projet, sousMissions.filter((m) => m.projet_id === projet.id));
  // Une mission acceptée reste une mission, mais se range avec les projets : en cours ou terminée.
  const missionItems = missionData.missions.filter((m) => m.statut !== "ouverte").map((m) => ({
    id: "mission-" + m.id, mission: m, nom_affaire: m.titre, auteur_id: m.executant_id,
    cree_le: m.accepte_le, image_path: null, pole_id: null,
  }));
  const allItems = [...projets, ...missionItems].sort((a, b) => new Date(b.cree_le) - new Date(a.cree_le));
  // « À la une » : les 10 derniers projets en cours et les 10 derniers terminés (les plus récents d'abord).
  // Les autres ne sont pas supprimés : ils restent dans les pôles (onglet « Tous les projets »).
  const activeProjects = allItems.filter((projet) => (progressOf(projet) ?? 0) < 100).slice(0, MAX_PER_CAROUSEL);
  const doneProjects = allItems.filter((projet) => progressOf(projet) === 100).slice(0, MAX_PER_CAROUSEL);
  const indexIn = (list, id) => Math.max(0, list.findIndex((projet) => projet.id === id));
  const rewards = computeRewards({ projets, sousMissions, ...rewardData });
  const opened = allItems.find((projet) => projet.id === openId);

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
          : <span className="slide-placeholder" aria-hidden="true">{projet.mission ? "🎯" : initials(projet.nom_affaire)}</span>}
        <span className="slide-author">
          <Avatar name={names[projet.auteur_id]} url={photos[projet.auteur_id]} />
        </span>
        <span className="slide-progress">
          <ProgressDonut value={progressOf(projet) ?? 0} size={50} />
        </span>
        <span className="slide-caption">
          <strong>{projet.mission ? "🎯 Mission · " : ""}{projet.nom_affaire}</strong>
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
        <Modal onClose={() => setOpenId(null)} className="project-modal" label={opened.mission ? "Détail de la mission" : "Détail du projet"}>
          {opened.mission ? (
            <MissionCard mission={opened.mission} userId={userId}
              names={missionData.people.names} photos={missionData.people.photos} targets={missionData.targetsOf(opened.mission.id)}
              poleLabels={missionData.poleLabels} memberPoleIds={missionData.memberPoleIds} now={missionData.now}
              suivis={missionData.suivisOf(opened.mission.id)} onChange={missionData.load} />
          ) : (
          <ProjectCard projet={opened} rewards={rewards[opened.auteur_id]} poleLabel={poleLabels[opened.pole_id]} names={names} photos={photos} collaborators={collaborators[opened.id]} userId={userId}
            onChange={load}
            comments={comments.filter((c) => c.projet_id === opened.id)}
            sousMissions={sousMissions.filter((m) => m.projet_id === opened.id)} />
          )}
        </Modal>
      )}
    </div>
  );
}
