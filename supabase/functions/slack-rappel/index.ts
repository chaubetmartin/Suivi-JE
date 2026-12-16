// Envoie à chaque membre qui a des projets NON terminés un message privé Slack
// « N'oublie pas d'actualiser ton avancement » avec une jauge par sous-avancement.
// Déclenché par le workflow GitHub « Rappel Slack » (ou à la main).
import { db, slack, slackGet, progressOf, projectBlocks, projectText } from "../_shared/common.ts";

Deno.serve(async (request) => {
  const secret = Deno.env.get("RAPPEL_SECRET");
  if (!secret || request.headers.get("x-rappel-secret") !== secret) {
    return new Response("Non autorisé", { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const onlyEmail = typeof body.email === "string" ? body.email.toLowerCase() : null; // pour tester avec un seul membre

  const { data: projets, error } = await db.from("projets").select("id, auteur_id, nom_affaire, avancement").order("cree_le");
  if (error) return new Response(error.message, { status: 500 });
  const { data: allSubs } = await db.from("projet_sous_missions")
    .select("id, projet_id, titre, avancement, position, cree_le").order("position").order("cree_le");

  // Projets non terminés, groupés par auteur
  const byAuthor = new Map<string, { projet: typeof projets[number]; subs: NonNullable<typeof allSubs> }[]>();
  for (const projet of projets ?? []) {
    const subs = (allSubs ?? []).filter((s) => s.projet_id === projet.id);
    const total = progressOf(projet, subs);
    if (total !== null && total >= 100) continue;
    byAuthor.set(projet.auteur_id, [...(byAuthor.get(projet.auteur_id) ?? []), { projet, subs }]);
  }

  const report = { envoyes: 0, sans_slack: [] as string[] };
  for (const [authorId, items] of byAuthor) {
    const { data: user } = await db.auth.admin.getUserById(authorId);
    const email = user?.user?.email?.toLowerCase();
    if (!email || (onlyEmail && email !== onlyEmail)) continue;
    const found = await slackGet("users.lookupByEmail", { email });
    if (!found.ok) { report.sans_slack.push(email); continue; }
    const channel = found.user.id; // écrire à l'id d'un membre ouvre le message privé avec le bot

    await slack("chat.postMessage", {
      channel,
      text: "N'oublie pas d'actualiser ton avancement",
      blocks: [{ type: "header", text: { type: "plain_text", text: "🔔 N'oublie pas d'actualiser ton avancement", emoji: true } }],
    });
    for (const { projet, subs } of items) {
      await slack("chat.postMessage", { channel, text: projectText(projet), blocks: projectBlocks(projet, subs) });
    }
    report.envoyes++;
  }
  return Response.json(report);
});
