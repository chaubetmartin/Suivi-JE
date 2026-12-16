import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

// Effet « coverflow » recréé avec motion (gratuit), sur le modèle du Carousel de Motion+ :
// l'élément central est de face, les voisins pivotent, rétrécissent et se rapprochent.

function useItemSize() {
  const query = "(max-width: 600px)";
  const [small, setSmall] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (e) => setSmall(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return small ? 210 : 290;
}

function CoverflowItem({ index, position, size, active, onSelect, children }) {
  // Décalage en pixels entre cet élément et le centre.
  const offset = useTransform(position, (p) => (index - p) * size);
  const rotateY = useTransform(offset, [-200, 0, 200], [20, 0, -20]);
  const scale = useTransform(offset, [-200, 0, 200], [0.7, 1, 0.7]);
  const shift = useTransform(offset, [-800, -200, 200, 800], [size, 0, 0, -size]);
  const x = useTransform([offset, shift], ([o, s]) => o + s);
  const zIndex = useTransform(offset, (o) => Math.max(0, Math.round(1000 - Math.abs(o))));

  return (
    <motion.li className="coverflow-slot" style={{ zIndex }}>
      <motion.button
        type="button"
        className={"coverflow-item" + (active ? " active" : "")}
        style={{ width: size, height: size, transformPerspective: 500, x, rotateY, scale }}
        onClick={() => onSelect(index)}
        aria-current={active ? "true" : undefined}
        tabIndex={active ? 0 : -1}
      >
        {children}
      </motion.button>
    </motion.li>
  );
}

export default function Coverflow({ items, selected, onSelect, onOpen, renderItem, getKey, label }) {
  const size = useItemSize();
  const position = useMotionValue(selected);
  const count = items.length;
  // Évite qu'un glisser se termine par un clic sur une carte.
  const dragged = useRef(false);

  useEffect(() => {
    const controls = animate(position, selected, { type: "spring", stiffness: 260, damping: 32 });
    return () => controls.stop();
  }, [selected, position]);

  // Clic sur la carte du centre : on l'ouvre ; sur une carte voisine : on la ramène au centre.
  function clickItem(index) {
    if (dragged.current) return;
    if (index === selected && onOpen) onOpen(items[index]);
    else go(index);
  }

  function go(index) {
    onSelect(Math.max(0, Math.min(count - 1, index)));
  }

  function onPanStart() {
    dragged.current = true;
  }

  function onPan(_event, info) {
    position.set(Math.max(-0.4, Math.min(count - 0.6, position.get() - info.delta.x / size)));
  }

  function onPanEnd(_event, info) {
    const projected = position.get() - (info.velocity.x / size) * 0.25;
    const target = Math.max(0, Math.min(count - 1, Math.round(projected)));
    if (target === selected) {
      animate(position, selected, { type: "spring", stiffness: 260, damping: 32 });
    }
    onSelect(target);
    setTimeout(() => { dragged.current = false; }, 0);
  }

  function onKeyDown(event) {
    if (event.key === "ArrowLeft") { event.preventDefault(); go(selected - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); go(selected + 1); }
  }

  if (!count) return null;

  return (
    <div className="coverflow" role="region" aria-roledescription="carrousel" aria-label={label}
      onKeyDown={onKeyDown}>
      <button type="button" className="coverflow-arrow prev" onClick={() => go(selected - 1)}
        disabled={selected === 0} aria-label="Projet précédent">‹</button>
      <div className="mask">
        <motion.ul className="coverflow-track" style={{ height: size, touchAction: "pan-y" }}
          onPanStart={onPanStart} onPan={onPan} onPanEnd={onPanEnd}>
          {items.map((item, index) => (
            <CoverflowItem key={getKey(item)} index={index} position={position} size={size}
              active={index === selected} onSelect={clickItem}>
              {renderItem(item, index)}
            </CoverflowItem>
          ))}
        </motion.ul>
      </div>
      <button type="button" className="coverflow-arrow next" onClick={() => go(selected + 1)}
        disabled={selected === count - 1} aria-label="Projet suivant">›</button>
      <p className="coverflow-counter" aria-live="polite">{selected + 1} / {count}</p>
    </div>
  );
}
