import { useEffect, useRef, useState } from "react";
import "./EmojiPicker.css";

const EMOJIS = [
  "😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😎",
  "🤔", "😅", "😉", "🙂", "🙃", "😢", "😭", "😡",
  "😱", "🥳", "🤩", "😴", "🙏", "👍", "👎", "👏",
  "🙌", "💪", "👌", "✌️", "👋", "🤝", "❤️", "💛",
  "💙", "🔥", "⭐", "✨", "🎉", "🚀", "✅", "❌",
  "⚠️", "💡", "📌", "📎", "📅", "⏰", "🏆", "☕",
];

// Bouton 😊 + petit panneau. `inputRef` pointe vers le champ de commentaire,
// `value` / `onChange(nouveauTexte)` sont ceux du champ.
export default function EmojiPicker({ inputRef, value, onChange, maxLength }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function insert(emoji) {
    const input = inputRef.current;
    const start = input?.selectionStart ?? value.length;
    const end = input?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + emoji + value.slice(end);
    if (maxLength && next.length > maxLength) return;
    onChange(next);
    const caret = start + emoji.length;
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(caret, caret);
    });
  }

  return (
    <div className="emoji-picker" ref={box}>
      <button type="button" className="emoji-toggle" aria-label="Ajouter un smiley" aria-expanded={open}
        title="Ajouter un smiley" onClick={() => setOpen(!open)}>😊</button>
      {open && (
        <div className="emoji-panel" role="group" aria-label="Smileys">
          {EMOJIS.map((emoji) => (
            <button type="button" key={emoji} className="emoji-item" onClick={() => insert(emoji)}>{emoji}</button>
          ))}
        </div>
      )}
    </div>
  );
}
