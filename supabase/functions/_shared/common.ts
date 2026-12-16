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
