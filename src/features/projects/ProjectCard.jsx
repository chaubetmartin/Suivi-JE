import { supabase } from "../../lib/supabase";
import { projectProgress } from "../../lib/progress";
import { dateTimeFormat, initials } from "../../lib/format";
import { imageUrl, removeProjectImage } from "../../lib/supabaseHelpers";
import Avatar from "../../ui/Avatar";
import Comments from "./Comments";
import ProgressDonut from "./ProgressDonut";
import { RewardChips } from "./RewardsDisplay";
import SimilarProjects from "./SimilarProjects";

// Fiche complète d'un projet : auteur, avancement, description, projets proches et commentaires.
export default function ProjectCard({ projet, rewards, poleLabel, comments, sousMissions = [], names, photos = {}, collaborators = [], userId, onChange }) {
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
    if (projet.image_path) await removeProjectImage(projet.image_path);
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
            <span>{dateTimeFormat.format(new Date(projet.cree_le))}</span>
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
        <SimilarProjects projet={projet} userId={userId} />
        <Comments projet={projet} comments={comments} names={names} photos={photos} userId={userId} onChange={onChange} />
      </div>
    </article>
  );
}
