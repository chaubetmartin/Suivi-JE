// Affichage du poste et des missions d'un membre (les postes sont attribués dans Supabase).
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

export default function PosteRecap({ name, postes }) {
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
