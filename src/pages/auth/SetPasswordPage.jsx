import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function SetPasswordPage({ isInvite, onDone }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  // Invitation : pas de mot de passe obligatoire, il suffit de continuer ;
  // la prochaine fois, « Se connecter avec Slack » retrouve le compte par son adresse mail.
  const [wantPassword, setWantPassword] = useState(!isInvite);

  async function savePassword(event) {
    event.preventDefault();
    setMessage("");
    if (newPassword !== confirm) {
      setMessage("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    window.history.replaceState(null, "", window.location.pathname);
    onDone();
  }

  function continueWithoutPassword() {
    window.history.replaceState(null, "", window.location.pathname);
    onDone();
  }

  if (!wantPassword) {
    return (
      <main className="login-page">
        <div className="login-card">
          <p className="login-brand">N7 Consulting</p>
          <h1>Bienvenue !</h1>
          <p className="page-intro">
            Votre compte est activé. Aucun mot de passe à créer : les prochaines fois, cliquez sur
            « Se connecter avec Slack » avec votre adresse e-mail N7 Consulting.
          </p>
          <button type="button" className="primary-button slack-main" onClick={continueWithoutPassword}>
            Accéder au portail
          </button>
          <button type="button" className="text-button" onClick={() => setWantPassword(true)}>
            Je préfère aussi créer un mot de passe
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={savePassword}>
        <p className="login-brand">N7 Consulting</p>
        <h1>{isInvite ? "Bienvenue !" : "Nouveau mot de passe"}</h1>
        <p className="page-intro">
          {isInvite ? "Choisissez votre mot de passe pour activer votre compte." : "Choisissez votre nouveau mot de passe."}
        </p>
        <label htmlFor="new-password">Mot de passe</label>
        <input id="new-password" type="password" minLength="8" required autoComplete="new-password"
          placeholder="8 caractères minimum" value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)} />
        <label htmlFor="confirm-password">Confirmer le mot de passe</label>
        <input id="confirm-password" type="password" minLength="8" required autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button type="submit" className="primary-button" disabled={busy}>Enregistrer</button>
        {message && <p className="message erreur" role="status">{message}</p>}
      </form>
    </main>
  );
}
