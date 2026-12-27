import { supabase } from "../../lib/supabase";

// Demande à la fonction Slack d'envoyer une notification (proposition, acceptation, nouvelles).
// Meilleur effort : si Slack n'est pas configuré, la mission reste valable, on log seulement.
export async function notifySlack(body) {
  const { error } = await supabase.functions.invoke("slack-missions", { body });
  if (error) console.error("Notification Slack des missions :", error.message);
}
