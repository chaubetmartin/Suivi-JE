// Camembert (anneau) d'avancement, dessiné en SVG sans bibliothèque.
export default function ProgressDonut({ value, size = 96, label = "Avancement" }) {
  const percent = Math.max(0, Math.min(100, Math.round(value ?? 0)));
  const stroke = Math.max(8, size * 0.14);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  return (
    <div className="donut" style={{ width: size, height: size }} role="img"
      aria-label={`${label} : ${percent} %`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#1c2a4a" strokeWidth={stroke} />
        <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--yellow-dark)"
          strokeWidth={stroke} strokeLinecap={percent > 0 && percent < 100 ? "round" : "butt"}
          strokeDasharray={`${(percent / 100) * circumference} ${circumference}`}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dasharray .4s ease" }} />
      </svg>
      <span className="donut-value" style={{ fontSize: size * 0.24 }}>{percent}%</span>
    </div>
  );
}
