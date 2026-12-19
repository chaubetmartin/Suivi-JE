import { useEffect } from "react";

// Fenêtre centrée : se ferme avec la croix, la touche Échap ou un clic à côté.
export default function Modal({ onClose, className, label, children }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="add-project-overlay" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={className} role="dialog" aria-modal="true" aria-label={label}>
        <button type="button" className="close-project" aria-label="Fermer" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
}
