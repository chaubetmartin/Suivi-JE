// Module « Mon poste » : chaque membre active ou désactive son ou ses postes dans le pôle.
export default function PostePicker({ postes, chosen, onToggle, busy }) {
  if (!postes.length) return null;
  return (
    <div className="poste-picker">
      <h3>Mon poste dans ce pôle</h3>
      <ul>
        {postes.map((poste) => {
          const on = chosen.includes(poste.id);
          return (
            <li key={poste.id}>
              <button type="button" role="switch" aria-checked={on} className="poste-switch"
                disabled={busy} onClick={() => onToggle(poste.id, on)}>
                <span className="poste-knob" aria-hidden="true" />
                <span>{poste.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Récapitulatif du poste et des missions d'un membre, affiché avant ses projets.
export function PosteRecap({ name, postes }) {
  if (!postes.length) return null;
  return (
    <div className="poste-recap">
      <h4>{name} : {postes.length > 1 ? "postes" : "poste"}</h4>
      {postes.map((poste) => (
        <div key={poste.id} className="poste-recap-item">
          <strong>{poste.label}</strong>
          {poste.resume && <p>{poste.resume}</p>}
          {poste.missions?.length > 0 && (
            <ul>{poste.missions.map((m) => <li key={m}>{m}</li>)}</ul>
          )}
        </div>
      ))}
    </div>
  );
}
