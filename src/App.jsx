import { useEffect, useState } from "react";
import { authLink, supabase } from "./supabase";
import Login from "./components/Login";
import Portal from "./components/Portal";
import SetPassword from "./components/SetPassword";
import "./App.css";

const LINK_ERRORS = {
  otp_expired: "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau avec « Mot de passe oublié ? ».",
};

export default function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  // Arrivée depuis un lien d'invitation ou de réinitialisation : on demande
  // un mot de passe avant d'ouvrir le portail.
  const [passwordStep, setPasswordStep] = useState(
    authLink.type === "invite" || authLink.type === "recovery" ? authLink.type : null
  );
  const linkError = authLink.error
    ? LINK_ERRORS[authLink.errorCode] || "Lien invalide : " + authLink.error
    : "";

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === "PASSWORD_RECOVERY") setPasswordStep("recovery");
      setSession(newSession);
      setChecking(false);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setPasswordStep(null);
  }

  if (checking) return <p className="loading">Vérification de la connexion…</p>;
  if (!session) return <Login linkError={linkError} />;
  if (passwordStep) {
    return <SetPassword isInvite={passwordStep === "invite"} onDone={() => setPasswordStep(null)} />;
  }
  return <Portal session={session} onLogout={logout} />;
}
