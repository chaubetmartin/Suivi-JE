import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function ProfileNamePage({ userId, onSaved }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) return;
    setBusy(true);
    const { error } = await supabase.from("profils").upsert({ id: userId, nom_prenom: clean });
    setBusy(false);
    if (error) {
      setMessage("Enregistrement impossible : " + error.message);
      return;
    }
    onSaved(clean);
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={save}>
        <p className="login-brand">N7 Consulting</p>
        <h1>Votre nom</h1>
        <p className="page-intro">Il s'affichera sur votre bouton membre dans chaque service.</p>
        <label htmlFor="nom-prenom">Prénom et nom</label>
        <input id="nom-prenom" required maxLength="60" placeholder="Camille Dupont" autoComplete="name"
          value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="primary-button" disabled={busy}>Continuer</button>
        {message && <p className="message erreur" role="status">{message}</p>}
      </form>
    </main>
  );
}
