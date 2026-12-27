// Notifications Slack des missions.
//  - Appelée par le site (avec la session du membre) : « proposee », « acceptee », « suivi ».
//  - Appelée chaque jour par le workflow « Rappel missions » (avec le secret) : « rappel ».
// Chaque envoi est protégé par un indicateur en base : un message ne part qu'une fois.
import {
  db, slack, loadMission, notifyProposed, notifyAccepted, notifyProgress, notifyTakenBack,
  missionReminderBlocks, slackIdOfSiteUser,
} from "../_shared/common.ts";

// Le site appelle cette fonction depuis le navigateur : il faut répondre à la pré-requête CORS.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-rappel-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });
const refuse = (text: string, status: number) => new Response(text, { status, headers: cors });
const DAY = 24 * 3600 * 1000;

async function callerId(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  return data?.user?.id ?? null;
}

// Rappel quotidien : prend les échéances, puis relance les exécutants sans nouvelles récentes.
async function reminders() {
  const { data: taken } = await db.rpc("appliquer_echeances");
  let repris = 0;
  for (const id of (taken ?? []) as string[]) {
    const m = await loadMission(id);
    if (m) { await notifyTakenBack(m); repris++; }
  }

  const { data: missions } = await db.from("missions").select("*").eq("statut", "acceptee");
  let rappels = 0;
  for (const m of missions ?? []) {
    const { data: last } = await db.from("mission_suivis").select("cree_le").eq("mission_id", m.id)
      .order("cree_le", { ascending: false }).limit(1).maybeSingle();
    const lastSignal = Math.max(
      new Date(last?.cree_le ?? m.accepte_le).getTime(),
      m.rappel_le ? new Date(m.rappel_le).getTime() : 0,
    );
    const late = m.date_limite && new Date(m.date_limite).getTime() < Date.now();
    // Tous les 2 jours sans nouvelles, tous les jours une fois la date limite passée.
    if (Date.now() - lastSignal < (late ? DAY : 2 * DAY) - 3600 * 1000) continue;
    const channel = await slackIdOfSiteUser(m.executant_id);
    if (!channel) continue;
    await slack("chat.postMessage", { channel, text: `Où en est ta mission « ${m.titre} » ?`, blocks: missionReminderBlocks(m) });
    await db.from("missions").update({ rappel_le: new Date().toISOString() }).eq("id", m.id);
    rappels++;
  }
  return { reprises: repris, rappels };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return refuse("Méthode non autorisée", 405);
  const body = await request.json().catch(() => ({}));

  if (body.action === "rappel") {
    const secret = Deno.env.get("RAPPEL_SECRET");
    if (!secret || request.headers.get("x-rappel-secret") !== secret) return refuse("Non autorisé", 401);
    return json(await reminders());
  }

  const userId = await callerId(request);
  if (!userId) return refuse("Non connecté", 401);

  if (body.action === "proposee") {
    const m = await loadMission(String(body.mission_id));
    if (!m || m.auteur_id !== userId) return refuse("Interdit", 403);
    // Les pôles et personnes visés sont enregistrés juste après la mission : le site appelle après.
    const { data: claimed } = await db.from("missions").update({ slack_propose_envoye: true })
      .eq("id", m.id).eq("slack_propose_envoye", false).select("id");
    if (!claimed?.length) return json({ deja: true });
    return json(await notifyProposed(m));
  }

  if (body.action === "acceptee") {
    const m = await loadMission(String(body.mission_id));
    if (!m || m.executant_id !== userId) return refuse("Interdit", 403);
    const { data: claimed } = await db.from("missions").update({ slack_accepte_envoye: true })
      .eq("id", m.id).eq("slack_accepte_envoye", false).select("id");
    if (!claimed?.length) return json({ deja: true });
    await notifyAccepted(m);
    return json({ ok: true });
  }

  if (body.action === "suivi") {
    const { data: suivi } = await db.from("mission_suivis").select("*").eq("id", String(body.suivi_id)).maybeSingle();
    if (!suivi || suivi.auteur_id !== userId) return refuse("Interdit", 403);
    const m = await loadMission(suivi.mission_id);
    if (!m) return refuse("Introuvable", 404);
    const { data: claimed } = await db.from("mission_suivis").update({ slack_envoye: true })
      .eq("id", suivi.id).eq("slack_envoye", false).select("id");
    if (!claimed?.length) return json({ deja: true });
    await notifyProgress(m, suivi.avancement, suivi.note);
    return json({ ok: true });
  }

  return refuse("Action inconnue", 400);
});

