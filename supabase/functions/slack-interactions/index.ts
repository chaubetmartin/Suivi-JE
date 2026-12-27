// Reçoit les clics Slack (menus, bouton « Ajouter », fenêtre de saisie), écrit dans la base
// (mêmes tables que le site) et rafraîchit le message Slack.
import { announceDone } from "../_shared/annonce.ts";
import {
  db, slack, slackGet, loadProject, saveTotal, projectBlocks, projectText,
  loadMission, siteUserOfSlack, notifyAccepted, notifyProgress, missionProgressBlocks, missionProgressText,
} from "../_shared/common.ts";

const encoder = new TextEncoder();

async function validSignature(request: Request, raw: string) {
  const timestamp = request.headers.get("x-slack-request-timestamp") ?? "";
  const signature = request.headers.get("x-slack-signature") ?? "";
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(Deno.env.get("SLACK_SIGNING_SECRET")!), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(`v0:${timestamp}:${raw}`)));
  const expected = "v0=" + [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

// Le membre Slack doit être l'auteur du projet (même adresse email que son compte du site).
async function isAuthor(slackUserId: string, projetAuteurId: string) {
  const info = await slackGet("users.info", { user: slackUserId });
  const slackEmail = info.user?.profile?.email?.toLowerCase();
  const { data } = await db.auth.admin.getUserById(projetAuteurId);
  return !!slackEmail && slackEmail === data?.user?.email?.toLowerCase();
}

async function refresh(channel: string, ts: string, projetId: string) {
  const loaded = await saveTotal(projetId);
  if (!loaded) return;
  await slack("chat.update", { channel, ts, text: projectText(loaded.projet), blocks: projectBlocks(loaded.projet, loaded.subs) });
  // Projet à 100 % : annonce dans le canal (une seule fois par projet).
  if (loaded.projet.avancement === 100) await announceDone(projetId);
}

async function setProgress(payload: any, action: any) {
  const value = Number(action.selected_option.value);
  if (!(value >= 0 && value <= 100)) return;
  const [kind, id] = String(action.block_id).split(":");
  let projetId: string | undefined;
  if (kind === "sm") {
    const { data: sub } = await db.from("projet_sous_missions").select("projet_id").eq("id", id).maybeSingle();
    projetId = sub?.projet_id;
  } else if (kind === "pj") projetId = id;
  if (!projetId) return;
  const loaded = await loadProject(projetId);
  if (!loaded || !(await isAuthor(payload.user.id, loaded.projet.auteur_id))) return;

  const now = new Date().toISOString();
  if (kind === "sm") await db.from("projet_sous_missions").update({ avancement: value, modifie_le: now }).eq("id", id);
  else await db.from("projets").update({ avancement: value }).eq("id", projetId);
  await refresh(payload.channel.id, payload.message.ts, projetId);
}

async function openAddModal(payload: any, action: any) {
  const loaded = await loadProject(action.value);
  if (!loaded || !(await isAuthor(payload.user.id, loaded.projet.auteur_id))) return;
  const options = Array.from({ length: 21 }, (_, i) => ({ text: { type: "plain_text", text: `${i * 5} %` }, value: String(i * 5) }));
  await slack("views.open", {
    trigger_id: payload.trigger_id,
    view: {
      type: "modal",
      callback_id: "add_sub",
      private_metadata: JSON.stringify({ projet_id: loaded.projet.id, channel: payload.channel.id, ts: payload.message.ts }),
      title: { type: "plain_text", text: "Nouveau sous-avancement" },
      submit: { type: "plain_text", text: "Ajouter" },
      close: { type: "plain_text", text: "Annuler" },
      blocks: [
        { type: "context", elements: [{ type: "mrkdwn", text: `Projet : *${loaded.projet.nom_affaire}*` }] },
        { type: "input", block_id: "titre", label: { type: "plain_text", text: "Nom du sous-avancement" }, element: { type: "plain_text_input", action_id: "v", max_length: 120 } },
        { type: "input", block_id: "avancement", label: { type: "plain_text", text: "Avancement de départ" }, element: { type: "static_select", action_id: "v", options, initial_option: options[0] } },
      ],
    },
  });
}

async function submitAdd(payload: any) {
  const meta = JSON.parse(payload.view.private_metadata);
  const titre = String(payload.view.state.values.titre.v.value ?? "").trim().replace(/\s+/g, " ");
  if (!titre) return Response.json({ response_action: "errors", errors: { titre: "Donne un nom au sous-avancement." } });
  const avancement = Number(payload.view.state.values.avancement.v.selected_option.value);
  const loaded = await loadProject(meta.projet_id);
  if (!loaded || !(await isAuthor(payload.user.id, loaded.projet.auteur_id))) return new Response("");
  const position = loaded.subs.reduce((max, s) => Math.max(max, s.position ?? 0), -1) + 1;
  await db.from("projet_sous_missions").insert({ projet_id: meta.projet_id, titre: titre.slice(0, 120), avancement, position });
  await refresh(meta.channel, meta.ts, meta.projet_id);
  return new Response("");
}

// Bouton « J'accepte la mission » du message Slack : mêmes règles que le site (fonction SQL).
async function acceptMission(payload: any, action: any) {
  const userId = await siteUserOfSlack(payload.user.id);
  const missionId = String(action.value);
  const reply = (text: string) => slack("chat.postEphemeral", { channel: payload.channel.id, user: payload.user.id, text });
  if (!userId) return reply("Je ne retrouve pas ton compte sur le site avec ton adresse Slack.");
  const { error } = await db.rpc("accepter_mission_pour", { p_mission: missionId, p_user: userId });
  if (error) return reply(error.message);
  const m = await loadMission(missionId);
  if (!m) return;
  // Remplace les boutons par la confirmation et par le suivi d'avancement.
  await slack("chat.update", {
    channel: payload.channel.id, ts: payload.message.ts, text: `Tu as accepté la mission « ${m.titre} »`,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `✅ Tu as accepté la mission *${m.titre}*. Tu as *${m.delai_jours} jour${m.delai_jours > 1 ? "s" : ""}* pour la finir ; donne régulièrement des nouvelles :` } },
      ...missionProgressBlocks(m),
    ],
  });
  const { data: claimed } = await db.from("missions").update({ slack_accepte_envoye: true })
    .eq("id", m.id).eq("slack_accepte_envoye", false).select("id");
  if (claimed?.length) await notifyAccepted(m);
}

// Menu d'avancement d'une mission acceptée : réservé à celui qui l'a acceptée.
async function missionProgress(payload: any, action: any) {
  const userId = await siteUserOfSlack(payload.user.id);
  const [, missionId] = String(action.block_id).split(":");
  const value = Number(action.selected_option.value);
  if (!userId || !(value >= 0 && value <= 100)) return;
  const { data: suiviId, error } = await db.rpc("suivre_mission_pour", { p_mission: missionId, p_user: userId, p_avancement: value, p_note: null });
  if (error) {
    await slack("chat.postEphemeral", { channel: payload.channel.id, user: payload.user.id, text: error.message });
    return;
  }
  const m = await loadMission(missionId);
  if (!m) return;
  await slack("chat.update", {
    channel: payload.channel.id, ts: payload.message.ts, text: missionProgressText(m),
    blocks: [...missionProgressBlocks(m), ...(m.avancement >= 100 ? [{ type: "context", elements: [{ type: "mrkdwn", text: "🏅 Mission terminée, bravo !" }] }] : [])],
  });
  await db.from("mission_suivis").update({ slack_envoye: true }).eq("id", suiviId);
  await notifyProgress(m, value, null);
}

Deno.serve(async (request) => {
  const raw = await request.text();
  if (!(await validSignature(request, raw))) return new Response("Signature invalide", { status: 401 });
  const payload = JSON.parse(new URLSearchParams(raw).get("payload") ?? "{}");
  try {
    if (payload.type === "block_actions") {
      const action = payload.actions?.[0];
      if (action?.action_id === "set_progress" || action?.action_id === "set_global") await setProgress(payload, action);
      else if (action?.action_id === "add_sub") await openAddModal(payload, action);
      else if (action?.action_id === "mission_accept") await acceptMission(payload, action);
      else if (action?.action_id === "mission_progress") await missionProgress(payload, action);
    } else if (payload.type === "view_submission" && payload.view.callback_id === "add_sub") {
      return await submitAdd(payload);
    }
  } catch (error) {
    console.error("Interaction Slack :", error);
  }
  return new Response("");
});
