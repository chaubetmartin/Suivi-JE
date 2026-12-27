// Outils communs aux fonctions Slack : accès base, appels Slack, calcul d'avancement, messages.
import { createClient } from "npm:@supabase/supabase-js@2";

export const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const SLACK_TOKEN = Deno.env.get("SLACK_BOT_TOKEN")!;

export async function slack(method: string, body: Record<string, unknown>) {
  const response = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${SLACK_TOKEN}` },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!data.ok) console.error(`Slack ${method} :`, data.error);
  return data;
}

export async function slackGet(method: string, params: Record<string, string>) {
  const response = await fetch(`https://slack.com/api/${method}?${new URLSearchParams(params)}`, {
    headers: { Authorization: `Bearer ${SLACK_TOKEN}` },
  });
  return await response.json();
}

// Même règle que le site (src/progress.js) : moyenne des sous-missions, sinon valeur du projet.
export function progressOf(projet: { avancement: number | null }, subs: { avancement: number }[]) {
  if (subs.length) return Math.round(subs.reduce((s, m) => s + (m.avancement || 0), 0) / subs.length);
  return projet.avancement ?? null;
}

export async function loadProject(projetId: string) {
  const { data: projet } = await db.from("projets").select("id, auteur_id, nom_affaire, avancement").eq("id", projetId).maybeSingle();
  if (!projet) return null;
  const { data: subs } = await db.from("projet_sous_missions")
    .select("id, titre, avancement, position").eq("projet_id", projetId)
    .order("position", { ascending: true }).order("cree_le", { ascending: true });
  return { projet, subs: subs ?? [] };
}

// Enregistre la moyenne sur le projet, comme le fait l'éditeur du site.
export async function saveTotal(projetId: string) {
  const loaded = await loadProject(projetId);
  if (!loaded) return null;
  const total = progressOf(loaded.projet, loaded.subs);
  if (loaded.subs.length) await db.from("projets").update({ avancement: total }).eq("id", projetId);
  return await loadProject(projetId);
}

const gauge = (p: number) => {
  const filled = Math.round(p / 10);
  return "█".repeat(filled) + "░".repeat(10 - filled) + `  ${p} %`;
};

const options = Array.from({ length: 21 }, (_, i) => ({
  text: { type: "plain_text", text: `${i * 5} %` },
  value: String(i * 5),
}));
const nearest = (p: number) => options[Math.min(20, Math.max(0, Math.round(p / 5)))];

const MAX_SUBS = 20; // Slack limite un message à 50 blocs

export function projectBlocks(projet: { id: string; nom_affaire: string; avancement: number | null }, subs: { id: string; titre: string; avancement: number }[]) {
  const total = progressOf(projet, subs) ?? 0;
  const blocks: unknown[] = [
    {
      type: "section",
      text: { type: "mrkdwn", text: `*${projet.nom_affaire}*\nAvancement global\n\`${gauge(total)}\`${total >= 100 ? "  :tada: terminé" : ""}` },
    },
    { type: "divider" },
  ];
  if (subs.length) {
    for (const sub of subs.slice(0, MAX_SUBS)) {
      blocks.push({
        type: "section",
        block_id: `sm:${sub.id}`,
        text: { type: "mrkdwn", text: `*${sub.titre}*\n\`${gauge(sub.avancement)}\`` },
        accessory: { type: "static_select", action_id: "set_progress", placeholder: { type: "plain_text", text: "Avancement" }, options, initial_option: nearest(sub.avancement) },
      });
    }
    if (subs.length > MAX_SUBS) {
      blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: `${subs.length - MAX_SUBS} autres sous-avancements sont visibles sur le site.` }] });
    }
  } else {
    blocks.push({
      type: "section",
      block_id: `pj:${projet.id}`,
      text: { type: "mrkdwn", text: "Pas encore de sous-avancement : règle l'avancement global ici." },
      accessory: { type: "static_select", action_id: "set_global", placeholder: { type: "plain_text", text: "Avancement" }, options, initial_option: nearest(total) },
    });
  }
  blocks.push({
    type: "actions",
    block_id: `add:${projet.id}`,
    elements: [{ type: "button", action_id: "add_sub", text: { type: "plain_text", text: "➕ Ajouter un sous-avancement", emoji: true }, value: projet.id }],
  });
  blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: "Les changements sont aussitôt visibles sur le site." }] });
  return blocks;
}

export function projectText(projet: { nom_affaire: string }) {
  return `Avancement du projet ${projet.nom_affaire}`;
}

// ───────────────────────── Missions ─────────────────────────
// Adresse du site (liens dans les messages). Surchargeable avec le secret SITE_URL.
const SITE_URL = Deno.env.get("SITE_URL") ?? "https://chaubetmartin.github.io/Suivi-JE/";

export const DIFFICULTIES: Record<string, { label: string; icon: string }> = {
  simple: { label: "Simple", icon: "🟢" },
  moyenne: { label: "Moyenne", icon: "🟡" },
  difficile: { label: "Difficile", icon: "🟠" },
  expert: { label: "Expert", icon: "🔴" },
};

export type Mission = {
  id: string; auteur_id: string; titre: string; description: string; difficulte: string; cible: string;
  reserve_jusqu_a: string | null; echeance_proposition: string; delai_jours: number; statut: string;
  executant_id: string | null; auteur_repris: boolean; accepte_le: string | null; date_limite: string | null;
  avancement: number; slack_propose_envoye: boolean; slack_accepte_envoye: boolean; rappel_le: string | null;
};

const frDate = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export async function loadMission(id: string) {
  const { data } = await db.from("missions").select("*").eq("id", id).maybeSingle();
  return (data as Mission | null) ?? null;
}

// Identifiant du compte du site pour un membre Slack (même adresse e-mail).
export async function siteUserOfSlack(slackUserId: string) {
  const info = await slackGet("users.info", { user: slackUserId });
  const email = info.user?.profile?.email?.toLowerCase();
  if (!email) return null;
  for (let page = 1; page <= 10; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    const found = data?.users.find((u) => u.email?.toLowerCase() === email);
    if (found) return found.id;
    if (!data || data.users.length < 1000) break;
  }
  return null;
}

// Identifiant Slack d'un membre du site (null s'il n'est pas dans Slack).
export async function slackIdOfSiteUser(userId: string) {
  const { data } = await db.auth.admin.getUserById(userId);
  const email = data?.user?.email?.toLowerCase();
  if (!email) return null;
  const found = await slackGet("users.lookupByEmail", { email });
  return found.ok ? (found.user.id as string) : null;
}

export async function nameOf(userId: string) {
  const { data } = await db.from("profils").select("nom_prenom").eq("id", userId).maybeSingle();
  return data?.nom_prenom || "Un membre";
}

// Texte « pour qui ? » d'une mission.
async function targetText(m: Mission) {
  if (m.cible === "tous") return "Ouverte à tout le monde";
  if (m.cible === "personnes") {
    const { data } = await db.from("mission_personnes").select("user_id").eq("mission_id", m.id);
    const names = await Promise.all((data ?? []).map((r) => nameOf(r.user_id)));
    return `Proposée à : ${names.join(", ")}`;
  }
  const { data } = await db.from("mission_poles").select("pole_id, poles(nom)").eq("mission_id", m.id);
  // deno-lint-ignore no-explicit-any
  const poles = (data ?? []).map((r: any) => r.poles?.nom).filter(Boolean).join(", ");
  return `Réservée aux pôles ${poles} jusqu'au ${frDate(m.reserve_jusqu_a!)}, puis ouverte à tout le monde`;
}

export async function missionIntroBlocks(m: Mission, title: string, withAccept: boolean) {
  const d = DIFFICULTIES[m.difficulte] ?? DIFFICULTIES.simple;
  const blocks: unknown[] = [
    { type: "header", text: { type: "plain_text", text: title, emoji: true } },
    { type: "section", text: { type: "mrkdwn", text: `*${m.titre}*\n${m.description}` } },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Difficulté*\n${d.icon} ${d.label}` },
        { type: "mrkdwn", text: `*Délai une fois acceptée*\n${m.delai_jours} jour${m.delai_jours > 1 ? "s" : ""}` },
        { type: "mrkdwn", text: `*Pour qui ?*\n${await targetText(m)}` },
        { type: "mrkdwn", text: `*Sans preneur le ${frDate(m.echeance_proposition)}*\n${await nameOf(m.auteur_id)} la réalise en personne` },
      ],
    },
  ];
  const elements: unknown[] = [];
  if (withAccept) {
    elements.push({ type: "button", action_id: "mission_accept", style: "primary", value: m.id, text: { type: "plain_text", text: "✋ J'accepte la mission", emoji: true } });
  }
  elements.push({ type: "button", text: { type: "plain_text", text: "Ouvrir le site" }, url: SITE_URL });
  blocks.push({ type: "actions", block_id: `mission:${m.id}`, elements });
  return blocks;
}

// Membres ciblés par une mission : tout le monde, les membres des pôles visés ou les personnes choisies.
async function recipientsOf(m: Mission) {
  if (m.cible === "personnes") {
    const { data } = await db.from("mission_personnes").select("user_id").eq("mission_id", m.id);
    return new Set((data ?? []).map((r) => r.user_id as string));
  }
  if (m.cible === "poles") {
    const { data: poles } = await db.from("mission_poles").select("pole_id").eq("mission_id", m.id);
    const { data } = await db.from("adhesions").select("user_id").in("pole_id", (poles ?? []).map((r) => r.pole_id));
    return new Set((data ?? []).map((r) => r.user_id as string));
  }
  return null; // tout le monde
}

// Prévient les membres ciblés (sauf l'auteur) qu'une mission est proposée.
export async function notifyProposed(m: Mission) {
  const who = await nameOf(m.auteur_id);
  const blocks = await missionIntroBlocks(m, `🎯 Nouvelle mission proposée par ${who}`, true);
  const targeted = await recipientsOf(m);
  const sent = { envoyes: 0, sans_slack: 0 };
  for (let page = 1; page <= 10; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    for (const user of data?.users ?? []) {
      if (user.id === m.auteur_id || !user.email || (targeted && !targeted.has(user.id))) continue;
      const found = await slackGet("users.lookupByEmail", { email: user.email.toLowerCase() });
      if (!found.ok) { sent.sans_slack++; continue; }
      await slack("chat.postMessage", { channel: found.user.id, text: `Nouvelle mission : ${m.titre}`, blocks });
      sent.envoyes++;
    }
    if (!data || data.users.length < 1000) break;
  }
  return sent;
}

export async function dmUser(userId: string, text: string, blocks?: unknown[]) {
  const channel = await slackIdOfSiteUser(userId);
  if (!channel) return false;
  await slack("chat.postMessage", { channel, text, ...(blocks ? { blocks } : {}) });
  return true;
}

// L'auteur apprend que quelqu'un a accepté sa mission.
export async function notifyAccepted(m: Mission) {
  if (!m.executant_id || m.executant_id === m.auteur_id) return;
  const who = await nameOf(m.executant_id);
  await dmUser(m.auteur_id, `${who} a accepté ta mission « ${m.titre} »`, [
    { type: "section", text: { type: "mrkdwn", text: `🤝 *${who}* a accepté ta mission *${m.titre}*.\nIl ou elle a *${m.delai_jours} jour${m.delai_jours > 1 ? "s" : ""}* pour la finir${m.date_limite ? ` (avant le ${frDate(m.date_limite)})` : ""}. Tu recevras ses nouvelles ici.` } },
  ]);
}

// Personne n'a accepté à la date fixée : l'auteur doit la faire.
export async function notifyTakenBack(m: Mission) {
  await dmUser(m.auteur_id, `Personne n'a accepté ta mission « ${m.titre} »`, [
    { type: "section", text: { type: "mrkdwn", text: `⏰ Personne n'a accepté ta mission *${m.titre}* avant la date fixée : c'est à toi de la réaliser${m.date_limite ? ` avant le ${frDate(m.date_limite)}` : ""}. Tu peux donner des nouvelles ci-dessous.` } },
    ...missionProgressBlocks(m),
  ]);
}

// L'auteur reçoit l'évolution donnée par l'exécutant.
export async function notifyProgress(m: Mission, avancement: number, note: string | null) {
  if (!m.executant_id || m.executant_id === m.auteur_id) return;
  const who = await nameOf(m.executant_id);
  const done = avancement >= 100;
  await dmUser(m.auteur_id, `${who} a donné des nouvelles de « ${m.titre} »`, [
    { type: "section", text: { type: "mrkdwn", text: `${done ? "🏅 *Mission terminée !*" : "📈 *Nouvelles de ta mission*"}\n*${m.titre}* par *${who}*\n\`${gauge(avancement)}\`${note ? `\n> ${note}` : ""}` } },
  ]);
}

const missionOptions = [0, 10, 25, 40, 50, 60, 75, 90, 100].map((v) => ({ text: { type: "plain_text", text: `${v} %` }, value: String(v) }));

export function missionProgressBlocks(m: Mission) {
  const nearest = missionOptions.reduce((a, b) => (Math.abs(Number(b.value) - m.avancement) < Math.abs(Number(a.value) - m.avancement) ? b : a));
  return [
    {
      type: "section", block_id: `ms:${m.id}`,
      text: { type: "mrkdwn", text: `*${m.titre}*\n\`${gauge(m.avancement)}\`` },
      accessory: { type: "static_select", action_id: "mission_progress", placeholder: { type: "plain_text", text: "Avancement" }, options: missionOptions, initial_option: nearest },
    },
  ];
}

// Rappel régulier à l'exécutant : donne des nouvelles, ou la date limite approche.
export function missionReminderBlocks(m: Mission) {
  const late = m.date_limite && new Date(m.date_limite).getTime() < Date.now();
  return [
    { type: "header", text: { type: "plain_text", text: late ? "⚠️ Mission en retard : donne des nouvelles" : "🔔 Où en est ta mission ?", emoji: true } },
    ...missionProgressBlocks(m),
    { type: "context", elements: [{ type: "mrkdwn", text: `${m.date_limite ? `À finir avant le ${frDate(m.date_limite)}. ` : ""}Ton avancement est transmis à l'auteur de la mission. Pour ajouter un commentaire, passe par le site.` }] },
  ];
}

export function missionProgressText(m: Mission) {
  return `Mission « ${m.titre} »`;
}
