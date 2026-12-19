import { useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import { dateTimeFormat, plural } from "../../lib/format";
import Avatar from "../../ui/Avatar";
import EmojiPicker from "../../ui/EmojiPicker";

// Commentaires d'un projet + formulaire pour en ajouter un.
export default function Comments({ projet, comments, names, photos, userId, onChange }) {
  const [text, setText] = useState("");
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    const { error: insertError } = await supabase.from("projet_commentaires")
      .insert({ projet_id: projet.id, contenu: text.trim() });
    setBusy(false);
    if (insertError) {
      setError("Commentaire impossible : " + insertError.message);
      return;
    }
    setText("");
    onChange();
  }

  async function remove(id) {
    if (!window.confirm("Supprimer ce commentaire ?")) return;
    const { error: deleteError } = await supabase.from("projet_commentaires").delete().eq("id", id);
    if (deleteError) setError("Suppression impossible : " + deleteError.message);
    onChange();
  }

  return (
    <div className="project-comments">
      <p className="comments-count">{plural(comments.length, "commentaire")}</p>
      {comments.length > 0 && (
        <ul>
          {comments.map((c) => (
            <li key={c.id}>
              <Avatar size="small" name={names[c.auteur_id]} url={photos[c.auteur_id]} />
              <div>
                <p className="comment-meta">
                  <strong>{names[c.auteur_id] || "Membre"}</strong>
                  <span>{dateTimeFormat.format(new Date(c.cree_le))}</span>
                  {c.auteur_id === userId && (
                    <button type="button" className="x-btn" aria-label="Supprimer le commentaire" title="Supprimer" onClick={() => remove(c.id)}>×</button>
                  )}
                </p>
                <p className="comment-text">{c.contenu}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className="comment-form" onSubmit={send}>
        <input ref={inputRef} aria-label={`Commenter ${projet.nom_affaire}`} placeholder="Écrire un commentaire…"
          maxLength="1000" value={text} onChange={(e) => setText(e.target.value)} />
        <EmojiPicker inputRef={inputRef} value={text} onChange={setText} maxLength={1000} />
        <button type="submit" disabled={busy || !text.trim()}>Envoyer</button>
      </form>
      {error && <p className="message erreur" role="status">{error}</p>}
    </div>
  );
}
