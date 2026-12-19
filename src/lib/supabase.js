import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Variables Supabase manquantes. Vérifiez votre fichier .env.");
}

// Les liens envoyés par email (invitation, mot de passe oublié) ajoutent
// "#...&type=invite" ou "#...&type=recovery" à l'adresse. Supabase efface
// ce fragment dès qu'il a ouvert la session : on le lit donc AVANT de créer
// le client, pour savoir qu'il faut demander un nouveau mot de passe.
function readAuthLink() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return {
    type: params.get("type"),
    error: params.get("error_description") || params.get("error"),
    errorCode: params.get("error_code"),
  };
}

export const authLink = readAuthLink();

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
