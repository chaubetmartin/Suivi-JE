import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { SERVICES } from "../services";
import { linkRow } from "../similar";
import SimilarProjects from "./SimilarProjects";

export default function NewProjectForm({ userId, poleIds, onPublished }) {
  const [nomAffaire, setNomAffaire] = useState("");
  const [serviceIds, setServiceIds] = useState([]);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [collabIds, setCollabIds] = useState([]);
  const [similarIds, setSimilarIds] = useState([]);
  const [members, setMembers] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Les autres membres, proposés pour « J'ai travaillé avec… »
  useEffect(() => {
    let alive = true;
    supabase.from("profils").select("id, nom_prenom").then(({ data }) => {
      if (!alive) return;
      setMembers((data || []).filter((m) => m.id !== userId && m.nom_prenom)
        .sort((x, y) => x.nom_prenom.localeCompare(y.nom_prenom, "fr")));
    });
    return () => { alive = false; };
  }, [userId]);

  async function publish(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!serviceIds.length) return;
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
    // Le premier pôle coché est le pôle principal ; les autres vont dans projet_poles.
    const [mainId, ...otherIds] = serviceIds;
    const { data: created, error: insertError } = await supabase.from("projets").insert({
      nom_affaire: nomAffaire.trim(),
      description: description.trim() || null,
      image_path: imagePath,
      pole_id: poleIds[mainId],
    }).select("id").single();
    let extraError = null;
    if (!insertError && otherIds.length) {
      const { error } = await supabase.from("projet_poles")
        .insert(otherIds.map((id) => ({ projet_id: created.id, pole_id: poleIds[id] })));
      extraError = error;
    }
    let collabError = null;
    if (!insertError && collabIds.length) {
      const { error } = await supabase.from("projet_collaborateurs")
        .insert(collabIds.map((id) => ({ projet_id: created.id, user_id: id })));
      collabError = error;
    }
    let linkError = null;
    if (!insertError && similarIds.length) {
      const { error } = await supabase.from("projet_liens")
        .insert(similarIds.map((id) => linkRow(created.id, id)));
      linkError = error;
    }
    setBusy(false);
    if (insertError) {
      if (imagePath) await supabase.storage.from("projets").remove([imagePath]);
      setError(
        insertError.code === "42501"
          ? "Vous n'avez pas le droit de publier dans ce pôle."
          : insertError.code === "PGRST204" || insertError.code === "42703"
          ? "Le pôle n'est pas encore géré par la base : lancez supabase/migrations/004_projets_par_pole.sql dans Supabase."
          : "Publication impossible : " + insertError.message
      );
      return;
    }
    if (collabError && !extraError) {
      setError(collabError.code === "42P01" || collabError.code === "PGRST205"
        ? "Projet publié, mais sans les collaborateurs : lancez supabase/migrations/013_projet_collaborateurs.sql dans Supabase."
        : "Projet publié, mais les collaborateurs n'ont pas été enregistrés : " + collabError.message);
    }
    if (linkError && !extraError && !collabError) {
      setError("Projet publié, mais les projets n'ont pas été associés : " + linkError.message);
    }
    if (extraError) {
      setError(extraError.code === "42P01" || extraError.code === "PGRST205"
        ? "Projet publié dans le pôle principal seulement : lancez supabase/migrations/012_projet_plusieurs_poles.sql dans Supabase pour les autres pôles."
        : "Projet publié, mais pas dans tous les pôles : " + extraError.message);
    }
    setNomAffaire("");
    setServiceIds([]);
    setCollabIds([]);
    setSimilarIds([]);
    setDescription("");
    setImage(null);
    form.reset();
    onPublished();
  }

  const allowedServices = SERVICES.filter((service) => service.pole && poleIds[service.id] != null);

  if (!allowedServices.length) {
    return (
      <div className="project-form content-card">
        <h2>Publier un projet</h2>
        <p className="message">
          Vous n'avez accès à aucun pôle pour publier. Demandez à un administrateur de vous donner l'accès
          à votre pôle. Vous pouvez en attendant commenter les projets de tous les pôles.
        </p>
      </div>
    );
  }

  return (
    <form className="project-form content-card" onSubmit={publish}>
      <h2>Publier un projet</h2>
      <label htmlFor="nom-affaire">Nom de l'affaire</label>
      <input id="nom-affaire" required maxLength="120" value={nomAffaire}
        onChange={(e) => setNomAffaire(e.target.value)} placeholder="Audit énergétique pour…" />
      <fieldset className="pole-choices">
        <legend>Pôles (un ou plusieurs)</legend>
        {allowedServices.map((service) => (
          <label key={service.id} className="pole-choice">
            <input type="checkbox" checked={serviceIds.includes(service.id)}
              onChange={() => setServiceIds((ids) =>
                ids.includes(service.id) ? ids.filter((x) => x !== service.id) : [...ids, service.id])} />
            {service.label}
          </label>
        ))}
      </fieldset>
      {members.length > 0 && (
        <fieldset className="pole-choices">
          <legend>J'ai travaillé avec (facultatif)</legend>
          <p className="page-intro">Le projet apparaîtra aussi dans le pôle de ces membres.</p>
          {members.map((member) => (
            <label key={member.id} className="pole-choice">
              <input type="checkbox" checked={collabIds.includes(member.id)}
                onChange={() => setCollabIds((ids) =>
                  ids.includes(member.id) ? ids.filter((x) => x !== member.id) : [...ids, member.id])} />
              {member.nom_prenom}
            </label>
          ))}
        </fieldset>
      )}
      <label htmlFor="description-projet">Votre commentaire</label>
      <textarea id="description-projet" rows="3" maxLength="2000" value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Présentez le projet, où vous en êtes, ce dont vous avez besoin…" />
      <SimilarProjects userId={userId} nom={nomAffaire} description={description}
        picked={similarIds} onPick={setSimilarIds} />
      <label htmlFor="image-projet">Image (facultative)</label>
      <input id="image-projet" type="file" accept="image/*"
        onChange={(e) => setImage(e.target.files?.[0] || null)} />
      <button type="submit" className="primary-button" disabled={busy || !nomAffaire.trim() || !serviceIds.length}>
        {busy ? "Publication…" : "Publier"}
      </button>
      {error && <p className="message erreur" role="status">{error}</p>}
    </form>
  );
}
