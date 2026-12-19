import { useState } from "react";
import { supabase } from "../../lib/supabase";

const NETWORK_ERROR =
  "Impossible de joindre le serveur Supabase. Vérifiez votre connexion et que le projet Supabase n'est pas en pause, puis réessayez.";

// supabase-js renvoie « Failed to fetch » quand le navigateur n'arrive pas à joindre le serveur.
function readableError(error) {
  return /failed to fetch|networkerror|load failed/i.test(error?.message || "") ? NETWORK_ERROR : error?.message;
}

export default function LoginPage({ linkError }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(linkError || "");
  const [error, setError] = useState(Boolean(linkError));

  async function submitLogin(event) {
    event.preventDefault();
    setMessage("");
    setError(false);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(true);
      const readable = readableError(authError);
      setMessage(readable === NETWORK_ERROR ? NETWORK_ERROR : "Email ou mot de passe incorrect.");
    }
    // En cas de succès, App reçoit la nouvelle session via onAuthStateChange.
  }

  // Connexion avec Slack : Supabase envoie vers Slack, puis ramène ici.
  // Le compte Slack doit avoir la même adresse email qu'un compte du portail.
  async function loginWithSlack() {
    setMessage("");
    setError(false);
    const { error: slackError } = await supabase.auth.signInWithOAuth({
      provider: "slack_oidc",
      options: { redirectTo: window.location.origin + window.location.pathname },
    });
    if (slackError) {
      setError(true);
      setMessage(readableError(slackError));
    }
  }

  async function forgotPassword() {
    setMessage("");
    setError(false);
    if (!email.trim()) {
      setError(true);
      setMessage("Saisissez d'abord votre adresse email.");
      return;
    }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + window.location.pathname,
    });
    setError(Boolean(resetError));
    setMessage(resetError ? readableError(resetError) : "Un email de réinitialisation vous a été envoyé.");
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submitLogin}>
        <p className="login-brand">N7 Consulting</p>
        <h1>Portail interne</h1>
        <p className="page-intro">Connectez-vous à votre espace.</p>
        <label htmlFor="email">Adresse email</label>
        <input id="email" type="email" required placeholder="nom@exemple.fr" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Mot de passe</label>
        <input id="password" type="password" required placeholder="Votre mot de passe"
          autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="primary-button">Se connecter</button>
        <p className="login-separator">ou</p>
        <button type="button" className="slack-button" onClick={loginWithSlack}>
          Se connecter avec Slack
        </button>
        <button type="button" className="text-button" onClick={forgotPassword}>
          Mot de passe oublié ?
        </button>
        {message && <p className={error ? "message erreur" : "message ok"} role="status">{message}</p>}
      </form>
    </main>
  );
}
