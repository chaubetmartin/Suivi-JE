import { useState } from "react";
import Modal from "../../ui/Modal";
import NewProjectForm from "./NewProjectForm";

// Bouton rond noir à croix jaune : ouvre le formulaire « Publier un projet ».
export default function AddProjectButton({ userId, poleIds, onPublished }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="add-project">
      <button type="button" className="add-project-button" aria-label="Ajouter un projet"
        aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span aria-hidden="true">+</span>
      </button>
      {open && (
        <Modal onClose={() => setOpen(false)} className="add-project-dialog" label="Publier un projet">
          <NewProjectForm userId={userId} poleIds={poleIds}
            onPublished={() => { setOpen(false); onPublished(); }} />
        </Modal>
      )}
    </div>
  );
}
