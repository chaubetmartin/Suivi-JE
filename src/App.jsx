import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";
import "./App.css";

const SERVICES = [
  { id: "panel-marketing", key: "marketing", label: "Marketing", description: "Retrouvez ici les informations et ressources du service Marketing." },
  { id: "panel-rh", key: "rh", label: "RH", description: "Retrouvez ici les informations et ressources des ressources humaines." },
  { id: "panel-tresorerie", key: "tresorerie", label: "Trésorerie", description: "Retrouvez ici les informations et ressources de la trésorerie." },
  { id: "panel-qualite", key: "qualite", label: "Qualité", description: "Retrouvez ici les informations et ressources du service Qualité." },
  { id: "panel-dsi", key: "dsi", label: "DSI", description: "Retrouvez ici les informations et ressources de la direction des systèmes d’information." },
  { id: "panel-commercial", key: "commercial", label: "Activités commerciales", description: "Retrouvez ici les informations et ressources des activités commerciales." },
  { id: "panel-presidences", key: "presidences", label: "Présidences", description: "Retrouvez ici les informations et ressources liées aux présidences." },
  { id: "panel-profil", key: "profil", label: "Général - Mon profil", description: "Retrouvez ici les informations et ressources de votre profil." },
];

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [mode, setMode] = useState(
    window.location.hash.includes("type=invite") ? "new-password" : "login"
  );

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setMode("new-password");
      if (session && mode !== "new-password") onLogin(session);
    });
    return () => listener.subscription.unsubscribe();
  }, [mode, onLogin]);

  async function submitLogin(event) {
    event.preventDefault();
    setMessage("");
    setError(false);
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError) {
      setError(true);
      setMessage("Email ou mot de passe incorrect.");
      return;
    }
    onLogin(data.session);
  }

  async function savePassword(event) {
    event.preventDefault();
    setMessage("");
    setError(false);
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) {
      setError(true);
      setMessage(updateError.message);
      return;
    }
    window.history.replaceState(null, "", window.location.pathname);
    setMode("login");
    setMessage("Mot de passe enregistré. Vous pouvez maintenant accéder au portail.");
  }

  async function forgotPassword() {
    setMessage("");
    setError(false);
    if (!email.trim()) {
      setError(true);
      setMessage("Saisissez d'abord votre adresse email.");
      return;
    }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    setError(Boolean(resetError));
    setMessage(resetError?.message || "Un email de réinitialisation vous a été envoyé.");
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={mode === "new-password" ? savePassword : submitLogin}>
        <h1>Portail interne</h1>
        {mode === "new-password" ? (
          <>
            <p className="page-intro">Bienvenue ! Choisissez votre mot de passe :</p>
            <label htmlFor="new-password">Nouveau mot de passe</label>
            <input id="new-password" type="password" minLength="8" required
              placeholder="8 caractères minimum" value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)} />
            <button type="submit" className="primary-button">Enregistrer</button>
          </>
        ) : (
          <>
            <p className="page-intro">Connectez-vous à votre espace.</p>
            <label htmlFor="email">Adresse email</label>
            <input id="email" type="email" required placeholder="nom@exemple.fr"
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="password">Mot de passe</label>
            <input id="password" type="password" required placeholder="Votre mot de passe"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" className="primary-button">Se connecter</button>
            <button type="button" className="text-button" onClick={forgotPassword}>
              Mot de passe oublié ?
            </button>
          </>
        )}
        {message && <p className={error ? "message erreur" : "message ok"} role="status">{message}</p>}
      </form>
    </main>
  );
}

function ServicePanel({ service, session, texts, saveText }) {
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [joined, setJoined] = useState(false);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const user = session.user;

  async function loadService() {
    const { data: pole } = await supabase.from("poles").select("id").eq("cle", service.id).maybeSingle();
    if (!pole) return;

    const [{ data: adhesions }, { data: profils }] = await Promise.all([
      supabase.from("adhesions").select("user_id, cree_le").eq("pole_id", pole.id).order("cree_le"),
      supabase.from("profils").select("id, nom_prenom"),
    ]);
    const names = Object.fromEntries((profils || []).map((p) => [p.id, p.nom_prenom || "Membre"]));
    const list = (adhesions || []).map((a) => ({ userId: a.user_id, name: names[a.user_id] || "Membre" }));
    setMembers(list);
    setJoined(list.some((m) => m.userId === user.id));
    setSelectedMember((current) => list.some((m) => m.userId === current) ? current : (list[0]?.userId || null));
  }

  async function loadFiles() {
    const { data, error } = await supabase.from("fichiers")
      .select("id, id_utilisateur, chemin_stockage, modifie_le")
      .order("modifie_le", { ascending: false });
    if (!error) setFiles(data || []);
  }

  useEffect(() => {
    loadService();
    loadFiles();
  }, [service.id]);

  async function toggleMembership() {
    setBusy(true);
    setNotice("");
    const { data: pole, error: poleError } = await supabase.from("poles")
      .select("id").eq("cle", service.id).single();
    if (poleError) {
      setNotice("Impossible de trouver ce service : " + poleError.message);
      setBusy(false);
      return;
    }
    const result = joined
      ? await supabase.from("adhesions").delete().eq("pole_id", pole.id).eq("user_id", user.id)
      : await supabase.from("adhesions").insert({ pole_id: pole.id });
    if (result.error) setNotice("Action impossible : " + result.error.message);
    await loadService();
    setBusy(false);
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setNotice("");
    const safeName = file.name.replace(/[^\w.\-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("documents").upload(path, file);
    if (uploadError) {
      setNotice("Envoi impossible : " + uploadError.message);
      setBusy(false);
      return;
    }
    const { error: insertError } = await supabase.from("fichiers").insert({
      chemin_stockage: path,
      id_utilisateur: user.id,
    });
    if (insertError) setNotice("Fichier envoyé, mais son inscription a échoué : " + insertError.message);
    await loadFiles();
    setBusy(false);
    event.target.value = "";
  }

  async function openFile(path) {
    const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 300);
    if (error || !data?.signedUrl) {
      setNotice("Fichier introuvable ou accès refusé.");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function deleteFile(file) {
    if (!window.confirm("Supprimer ce fichier ?")) return;
    setBusy(true);
    const { error: storageError } = await supabase.storage.from("documents").remove([file.chemin_stockage]);
    if (storageError) {
      setNotice("Suppression impossible : " + storageError.message);
      setBusy(false);
      return;
    }
    const { error } = await supabase.from("fichiers").delete().eq("id", file.id);
    if (error) setNotice("Suppression impossible : " + error.message);
    await loadFiles();
    setBusy(false);
  }

  const memberFiles = files.filter((f) => f.id_utilisateur === selectedMember);
  const selected = members.find((m) => m.userId === selectedMember);

  return (
    <section className="content-card" aria-labelledby={`${service.id}-title`}>
      <h2 id={`${service.id}-title`} contentEditable suppressContentEditableWarning
        onBlur={(e) => saveText(`${service.key}-titre`, e.currentTarget.textContent)}>
        {texts[`${service.key}-titre`] || service.label}
      </h2>
      <p contentEditable suppressContentEditableWarning
        onBlur={(e) => saveText(`${service.key}-description`, e.currentTarget.textContent)}>
        {texts[`${service.key}-description`] || service.description}
      </p>
      <button className="join-button" onClick={toggleMembership} disabled={busy}>
        {joined ? "Me retirer" : "Me rattacher"}
      </button>

      {members.length > 0 && (
        <>
          <div className="member-actions" role="tablist" aria-label={`Membres de ${service.label}`}>
            {members.map((member) => (
              <button key={member.userId} role="tab"
                aria-selected={selectedMember === member.userId}
                className="action-btn"
                onClick={() => setSelectedMember(member.userId)}>
                {member.name}
              </button>
            ))}
          </div>
          {selected && (
            <div className="member-panel" role="tabpanel">
              <h3>{selected.name}</h3>
              {selectedMember === user.id && (
                <label className="depot">
                  Déposer un fichier :
                  <input type="file" onChange={uploadFile} disabled={busy} />
                </label>
              )}
              {memberFiles.length ? (
                <ul className="liste-fichiers">
                  {memberFiles.map((file) => (
                    <li key={file.id}>
                      <button className="file-link" onClick={() => openFile(file.chemin_stockage)}>
                        {file.chemin_stockage.split("/").pop().replace(/^\d+-/, "")}
                      </button>
                      {file.id_utilisateur === user.id && (
                        <button className="supprimer-fichier" onClick={() => deleteFile(file)} disabled={busy}>
                          Supprimer
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : <p className="empty-files">Aucun fichier déposé.</p>}
            </div>
          )}
        </>
      )}
      {notice && <p className="message erreur" role="status">{notice}</p>}
    </section>
  );
}

function Portal({ session, onLogout }) {
  const [activeService, setActiveService] = useState(SERVICES[0].id);
  const [profileName, setProfileName] = useState("");
  const [texts, setTexts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");

  useEffect(() => {
    let alive = true;
    async function initialize() {
      const user = session.user;
      const { data: profile } = await supabase.from("profils")
        .select("nom_prenom").eq("id", user.id).maybeSingle();
      let name = profile?.nom_prenom || "";
      if (!name) {
        name = window.prompt("Quel nom afficher sur votre bouton membre ?") || "";
        if (name.trim()) {
          await supabase.from("profils").upsert({ id: user.id, nom_prenom: name.trim() });
          name = name.trim();
        }
      }
      if (!alive) return;
      setProfileName(name);

      const { error: polesError } = await supabase.from("poles").upsert(
        SERVICES.map((s) => ({ cle: s.id, nom: s.label })),
        { onConflict: "cle", ignoreDuplicates: true }
      );
      if (polesError) console.error("Préparation des services :", polesError.message);

      const { data: rows, error } = await supabase.from("textes").select("cle, contenu");
      if (error) console.error("Chargement des textes :", error.message);
      if (alive) {
        setTexts(Object.fromEntries((rows || []).map((r) => [r.cle, r.contenu])));
        setLoading(false);
      }
    }
    initialize();
    return () => { alive = false; };
  }, [session.user.id]);

  async function saveText(key, value) {
    setSavingKey(key);
    const { error } = await supabase.from("textes").upsert(
      { cle: key, contenu: value, modifie_le: new Date().toISOString() },
      { onConflict: "cle" }
    );
    if (error) window.alert("Enregistrement impossible : " + error.message);
    setSavingKey("");
  }

  const titleKey = "accueil-titre";
  const introKey = "accueil-introduction";

  if (loading) return <p className="loading">Chargement du portail…</p>;

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#accueil">Portail interne</a>
        <div className="header-right">
          {profileName && <span className="connected-name">{profileName}</span>}
          <button className="logout-button" onClick={onLogout} aria-label="Se déconnecter" title="Se déconnecter">
            Déconnexion
          </button>
        </div>
      </header>
      <main className="page" id="accueil">
        <h1 contentEditable suppressContentEditableWarning
          onBlur={(e) => saveText(titleKey, e.currentTarget.textContent)}>
          {texts[titleKey] || "Bienvenue sur votre espace"}
        </h1>
        <p className="page-intro" contentEditable suppressContentEditableWarning
          onBlur={(e) => saveText(introKey, e.currentTarget.textContent)}>
          {texts[introKey] || "Sélectionnez un service pour accéder à son espace."}
        </p>
        {savingKey && <small className="saving">Enregistrement…</small>}
        <div className="services-layout">
          <div className="tabs" role="tablist" aria-label="Services" aria-orientation="vertical">
            {SERVICES.map((service) => (
              <button key={service.id} className="tab" role="tab"
                aria-selected={activeService === service.id}
                onClick={() => setActiveService(service.id)}>
                {service.label}
              </button>
            ))}
          </div>
          {SERVICES.filter((s) => s.id === activeService).map((service) => (
            <ServicePanel key={service.id} service={service} session={session} texts={texts} saveText={saveText} />
          ))}
        </div>
      </main>
    </>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) {
        setSession(data.session);
        setChecking(false);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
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
  }

  const handleLogin = (newSession) => setSession(newSession);

  if (checking) return <p className="loading">Vérification de la connexion…</p>;
  return session
    ? <Portal session={session} onLogout={logout} />
    : <Login onLogin={handleLogin} />;
}
