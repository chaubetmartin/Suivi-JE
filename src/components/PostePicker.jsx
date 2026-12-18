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

function Mission({ mission }) {
  if (typeof mission === "string") return <li>{mission}</li>;
  if (mission.titre) {
    return (
      <li><strong>{mission.titre}</strong>
        <ul>{mission.missions.map((m) => <Mission key={m.t || m.titre || m} mission={m} />)}</ul>
      </li>
    );
  }
  return (
    <li>{mission.t}
      {mission.sous && <ul>{mission.sous.map((x) => <li key={x}>{x}</li>)}</ul>}
    </li>
  );
}

// Récapitulatif du poste et des missions d'un membre, affiché avant ses projets.
export function PosteRecap({ name, postes }) {
  if (!postes.length) return null;
  return (
    <div className="poste-recap">
      <h4>{name} : {postes.length > 1 ? "postes" : "poste"}</h4>
      {postes.map((poste) => (
        <details key={poste.id} className="poste-recap-item" open={postes.length === 1}>
          <summary><strong>{poste.label}</strong></summary>
          {poste.resume?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {poste.objectifs?.length > 0 && (<><h5>Objectifs</h5><ul>{poste.objectifs.map((o) => <li key={o}>{o}</li>)}</ul></>)}
          {poste.missions?.length > 0 && (<><h5>Missions</h5><ul>{poste.missions.map((m, i) => <Mission key={i} mission={m} />)}</ul></>)}
          {poste.disponibilite && <p><em>Disponibilité : {poste.disponibilite}</em></p>}
        </details>
      ))}
    </div>
  );
}
