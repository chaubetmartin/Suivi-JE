import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { fetchProfiles, isMissingTable } from "../../lib/supabaseHelpers";
import { POLES } from "../../data/poles";

// Charge les missions et tout ce qu'il faut pour les afficher (cibles, nouvelles, noms, pôles du membre),
// et les rafraîchit toutes les 30 s. Partagé par l'onglet Missions et par les carrousels de projets.
export default function useMissions(userId) {
  const [missions, setMissions] = useState([]);
  const [poleLinks, setPoleLinks] = useState([]);
  const [personLinks, setPersonLinks] = useState([]);
  const [suivis, setSuivis] = useState([]);
  const [people, setPeople] = useState({ names: {}, photos: {} });
  const [poles, setPoles] = useState([]);
  const [memberPoleIds, setMemberPoleIds] = useState([]);
  const [now, setNow] = useState(() => Date.now()); // rafraîchi à chaque chargement
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    // Les missions sans preneur à la date limite reviennent à leur auteur (règle appliquée en base).
    await supabase.rpc("appliquer_echeances");
    const [m, mp, mpe, s, profiles, poleRows, adhesions] = await Promise.all([
      supabase.from("missions").select("*").order("cree_le", { ascending: false }),
      supabase.from("mission_poles").select("mission_id, pole_id"),
      supabase.from("mission_personnes").select("mission_id, user_id"),
      supabase.from("mission_suivis").select("id, mission_id, avancement, note, cree_le").order("cree_le", { ascending: false }),
      fetchProfiles(),
      supabase.from("poles").select("id, cle"),
      supabase.from("adhesions").select("pole_id").eq("user_id", userId),
    ]);
    if (m.error) {
      // Avant la migration 020, les missions n'existent pas : le reste du site doit continuer de fonctionner.
      setError(isMissingTable(m.error)
        ? "Les missions ne sont pas encore gérées par la base : lancez supabase/migrations/020_missions.sql dans Supabase."
        : "Chargement des missions impossible : " + m.error.message);
    } else {
      setError("");
    }
    setMissions(m.data || []);
    setPoleLinks(mp.data || []);
    setPersonLinks(mpe.data || []);
    setSuivis(s.data || []);
    setPeople(profiles);
    setPoles(poleRows.data || []);
    setNow(Date.now());
    setMemberPoleIds((adhesions.data || []).map((row) => row.pole_id));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let alive = true;
    const run = () => { if (alive) load(); };
    run();
    const timer = setInterval(run, 30000);
    return () => { alive = false; clearInterval(timer); };
  }, [load]);

  const poleIds = useMemo(() => Object.fromEntries(poles.map((p) => [p.cle, p.id])), [poles]);
  const poleLabels = useMemo(
    () => Object.fromEntries(poles.map((p) => [p.id, POLES.find((s) => s.id === p.cle)?.label])), [poles]);
  const members = useMemo(
    () => Object.entries(people.names).map(([id, nom_prenom]) => ({ id, nom_prenom }))
      .sort((a, b) => a.nom_prenom.localeCompare(b.nom_prenom, "fr")), [people]);

  const targetsOf = (id) => ({
    poleIds: poleLinks.filter((r) => r.mission_id === id).map((r) => r.pole_id),
    personIds: personLinks.filter((r) => r.mission_id === id).map((r) => r.user_id),
  });
  const suivisOf = (id) => suivis.filter((s) => s.mission_id === id);

  return { missions, people, poleIds, poleLabels, members, memberPoleIds, now, loading, error, load, targetsOf, suivisOf };
}
