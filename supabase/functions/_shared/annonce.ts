// Annonce Slack quand un projet atteint 100 %. Une seule annonce par projet :
// la colonne "annonce_slack_le" est réservée avant l'envoi.
// Le canal est donné par le secret SLACK_CHANNEL_ANNONCES (identifiant du canal, ex. C0123456789).
import { db, slack, slackGet } from "./common.ts";

export async function announceDone(projetId: string) {
  const channel = Deno.env.get("SLACK_CHANNEL_ANNONCES");
  if (!channel) return "pas de canal configuré";

  // Réservation atomique : une seule exécution obtient la ligne.
  const { data: claimed } = await db.from("projets")
    .update({ annonce_slack_le: new Date().toISOString() })
    .eq("id", projetId).eq("avancement", 100).is("annonce_slack_le", null)
    .select("id, auteur_id, nom_affaire").maybeSingle();
  if (!claimed) return "déjà annoncé ou non terminé";

  const { data: profil } = await db.from("profils").select("nom_prenom").eq("id", claimed.auteur_id).maybeSingle();
  let who = profil?.nom_prenom || "Un membre";
  const { data: user } = await db.auth.admin.getUserById(claimed.auteur_id);
  const email = user?.user?.email;
  if (email) {
    const found = await slackGet("users.lookupByEmail", { email: email.toLowerCase() });
    if (found.ok) who = `<@${found.user.id}>`;
  }
  const result = await slack("chat.postMessage", {
    channel,
    text: `Projet terminé : ${claimed.nom_affaire}`,
    blocks: [{
      type: "section",
      text: { type: "mrkdwn", text: `:tada: *Bravo ${who} !* Le projet *${claimed.nom_affaire}* est terminé à 100 %. :medal:` },
    }],
  });
  if (!result.ok) {
    // L'envoi a échoué : on libère la réservation pour pouvoir réessayer.
    await db.from("projets").update({ annonce_slack_le: null }).eq("id", projetId);
    return "échec Slack";
  }
  return "annoncé";
}
