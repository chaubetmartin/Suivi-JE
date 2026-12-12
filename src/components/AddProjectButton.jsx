import { useEffect, useState } from "react";
import NewProjectForm from "./NewProjectForm";

// Bouton rond noir à croix jaune : ouvre le formulaire « Publier un projet ».
export default function AddProjectButton({ userId, poleIds, onPublished }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="add-project">
      <button type="button" className="add-project-button" aria-label="Ajouter un projet"
        aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span aria-hidden="true">+</span>
      </button>
      {open && (
        <div className="add-project-overlay" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div className="add-project-dialog" role="dialog" aria-modal="true" aria-label="Publier un projet">
            <button type="button" className="close-project" aria-label="Fermer" onClick={() => setOpen(false)}>×</button>
            <NewProjectForm userId={userId} poleIds={poleIds}
              onPublished={() => { setOpen(false); onPublished(); }} />
          </div>
        </div>
      )}
    </div>
  );
}
