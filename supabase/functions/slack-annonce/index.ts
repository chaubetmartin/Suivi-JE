// Appelée par le site quand un membre connecté amène un projet à 100 %.
// Le contenu de l'annonce vient de la base (jamais de la requête) et n'est envoyé qu'une fois.
import { announceDone } from "../_shared/annonce.ts";

Deno.serve(async (request) => {
  const body = await request.json().catch(() => ({}));
  const projetId = typeof body.projet_id === "string" ? body.projet_id : "";
  if (!/^[0-9a-f-]{36}$/i.test(projetId)) return new Response("projet_id invalide", { status: 400 });
  const result = await announceDone(projetId);
  return Response.json({ resultat: result });
});
