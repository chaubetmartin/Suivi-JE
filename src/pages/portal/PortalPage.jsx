import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { POLES } from "../../data/poles";
import { polesOfProject } from "../../lib/projectPoles";
import { plural } from "../../lib/format";
import ProfileNamePage from "../auth/ProfileNamePage";
import ActivityFeed from "../../features/projects/ActivityFeed";
import FeaturedProjectsPage from "../../features/projects/FeaturedProjectsPage";
import MissionsPage from "../../features/missions/MissionsPage";
import MyStatsPage from "./MyStatsPage";
import PolePanel from "./PolePanel";

export default function PortalPage({ session, onLogout }) {
  const userId = session.user.id;
  const [view, setView] = useState("actualite");
  const [focusProjectId, setFocusProjectId] = useState(null);
  const [focusTick, setFocusTick] = useState(0); // permet de rouvrir un projet déjà ouvert puis fermé
  const [allowedPoleIds, setAllowedPoleIds] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [counts, setCounts] = useState({});
  const [activeService, setActiveService] = useState(POLES[0].id);
  const [profileName, setProfileName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [texts, setTexts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");

  // Nombre de membres et de projets de chaque pôle, affichés dans la barre de gauche
  const refreshCounts = useCallback(async () => {
    const [poles, adhesions, projets, extras, collabs] = await Promise.all([
      supabase.from("poles").select("id, cle"),
      supabase.from("adhesions").select("pole_id, user_id"),
      supabase.from("projets").select("id, pole_id"),
      supabase.from("projet_poles").select("projet_id, pole_id"),
      supabase.from("projet_collaborateurs").select("projet_id, user_id"),
    ]);
    const keyById = Object.fromEntries((poles.data || []).map((pole) => [pole.id, pole.cle]));
    const next = {};
    const bump = (poleId, field) => {
      const key = keyById[poleId];
      if (!key) return;
      next[key] = next[key] || { membres: 0, projets: 0 };
      next[key][field] += 1;
    };
    (adhesions.data || []).forEach((row) => bump(row.pole_id, "membres"));
    (projets.data || []).forEach((projet) =>
      polesOfProject(projet, extras.data || [], collabs.data || [], adhesions.data || [])
        .forEach((poleId) => bump(poleId, "projets")));
    setCounts(next);
  }, []);

  useEffect(() => {
    let alive = true;
    async function initialize() {
      const [{ data: profile }, { error: polesError }, { data: rows, error: textsError }, access, admin] = await Promise.all([
        supabase.from("profils").select("nom_prenom, avatar_url").eq("id", userId).maybeSingle(),
        supabase.from("poles").upsert(
          POLES.map((s) => ({ cle: s.id, nom: s.label })),
          { onConflict: "cle", ignoreDuplicates: true }
        ),
        supabase.from("textes").select("cle, contenu"),
        supabase.from("acces_poles").select("pole_id"),
        supabase.from("administrateurs").select("user_id").eq("user_id", userId).maybeSingle(),
      ]);
      if (access.error) console.error("Accès aux pôles :", access.error.message);
      if (polesError) console.error("Préparation des services :", polesError.message);
      if (textsError) console.error("Chargement des textes :", textsError.message);
      if (!alive) return;
      // Première connexion avec Slack : on reprend le nom et la photo de Slack
      // uniquement là où le profil du site est encore vide.
      const meta = session.user.user_metadata || {};
      const slackName = (meta.full_name || meta.name || "").trim().replace(/\s+/g, " ").slice(0, 60);
      const slackAvatar = meta.avatar_url || meta.picture || "";
      const name = profile?.nom_prenom || slackName;
      const avatar = profile?.avatar_url || slackAvatar;
      if (name && (name !== profile?.nom_prenom || avatar !== (profile?.avatar_url || ""))) {
        const { error: syncError } = await supabase
          .from("profils").upsert({ id: userId, nom_prenom: name, avatar_url: avatar || null });
        if (syncError) console.error("Reprise du profil Slack :", syncError.message);
      }
      setProfileName(name);
      setAvatarUrl(avatar);
      setAllowedPoleIds((access.data || []).map((row) => row.pole_id));
      setIsAdmin(Boolean(admin.data));
      refreshCounts();
      setTexts(Object.fromEntries((rows || []).map((r) => [r.cle, r.contenu])));
      setLoading(false);
    }
    initialize();
    return () => { alive = false; };
    // session.user.user_metadata ne sert qu'à la première connexion : volontairement hors des dépendances.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, refreshCounts]);

  async function saveText(key, value) {
    if ((texts[key] ?? null) === value) return;
    setSavingKey(key);
    const { error } = await supabase.from("textes").upsert(
      { cle: key, contenu: value, modifie_le: new Date().toISOString() },
      { onConflict: "cle" }
    );
    if (error) window.alert("Enregistrement impossible : " + error.message);
    else setTexts((current) => ({ ...current, [key]: value }));
    setSavingKey("");
  }

  if (loading) return <p className="loading">Chargement du portail…</p>;
  if (!profileName) return <ProfileNamePage userId={userId} onSaved={setProfileName} />;

  const titleKey = "accueil-titre";
  const introKey = "accueil-introduction";

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#accueil">N7 Consulting <span className="brand-sub">Portail interne</span></a>
        <div className="header-right">
          <span className="connected-name">{profileName}</span>
          <button className="logout-button" onClick={onLogout}>Déconnexion</button>
        </div>
      </header>
      <main className="page" id="accueil">
        <h1 contentEditable={isAdmin} suppressContentEditableWarning
          onBlur={(e) => saveText(titleKey, e.currentTarget.textContent)}>
          {texts[titleKey] || "Bienvenue sur votre espace"}
        </h1>
        <p className="page-intro" contentEditable={isAdmin} suppressContentEditableWarning
          onBlur={(e) => saveText(introKey, e.currentTarget.textContent)}>
          {texts[introKey] || "Sélectionnez un service pour accéder à son espace."}
        </p>
        {savingKey && <small className="saving">Enregistrement…</small>}
        <nav className="view-nav" aria-label="Sections du portail">
          <button type="button" aria-current={view === "actualite" ? "page" : undefined}
            onClick={() => { setFocusProjectId(null); setView("actualite"); }}>Fil d'actualité</button>
          <button type="button" aria-current={view === "services" ? "page" : undefined}
            onClick={() => { setView("services"); refreshCounts(); }}>Tous les projets</button>
          <button type="button" aria-current={view === "missions" ? "page" : undefined}
            onClick={() => setView("missions")}>Missions</button>
          <button type="button" aria-current={view === "profil" ? "page" : undefined}
            onClick={() => setView("profil")}>Mes stats</button>
        </nav>
        {view === "actualite" ? (
          <>
            <FeaturedProjectsPage key={`${focusProjectId || "all"}-${focusTick}`} session={session} allowedPoleIds={allowedPoleIds} initialProjectId={focusProjectId} />
            <h2 className="carousel-title">Dernières nouvelles</h2>
            <ActivityFeed onOpenMissions={() => setView("missions")} onOpenProject={(id) => { setFocusProjectId(id); setFocusTick((n) => n + 1); }} />
          </>
        ) : view === "missions" ? (
          <MissionsPage session={session} />
        ) : view === "profil" ? (
          <MyStatsPage session={session} profileName={profileName} avatarUrl={avatarUrl} allowedPoleIds={allowedPoleIds} />
        ) : (
          <div className="services-layout">
            <div className="tabs" role="tablist" aria-label="Tous les projets" aria-orientation="vertical">
              {POLES.map((service) => {
                const count = counts[service.id] || { membres: 0, projets: 0 };
                return (
                  <button key={service.id} className="tab" role="tab"
                    aria-selected={activeService === service.id}
                    onClick={() => setActiveService(service.id)}>
                    <span className="tab-label">{texts[`${service.key}-titre`] || service.label}</span>
                    <span className="tab-counts">
                      {plural(count.membres, "membre")} · {plural(count.projets, "projet")}
                    </span>
                  </button>
                );
              })}
            </div>
            {POLES.filter((s) => s.id === activeService).map((service) => (
              <PolePanel key={service.id} service={service} session={session} texts={texts} saveText={saveText}
                canEdit={isAdmin} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
