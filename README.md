# N7 Consulting · Portail interne

Portail interne de la Junior-Entreprise N7 Consulting : chaque membre se rattache à ses services (pôles) et y dépose ses fichiers. Le site est codé en React (Vite) et utilise Supabase pour la connexion, la base de données et le stockage des fichiers.

## Lancer le site en local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # version de production dans dist/
npm run lint
```

Le fichier `.env` doit contenir `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.

## Organisation du code

- `src/App.jsx` : choisit l'écran (connexion, mot de passe, portail).
- `src/services.js` : liste des services affichés.
- `src/components/` : un fichier par écran ou bloc (`Login`, `SetPassword`, `ProfileNameForm`, `Portal`, `ServicePanel`).
- `supabase/migrations/` : scripts SQL à exécuter dans Supabase.

## Supabase

Tables utilisées : `profils`, `poles`, `adhesions`, `fichiers`, `textes`, et le bucket de stockage `documents`.

Dans Authentication > URL Configuration, l'adresse du site doit figurer dans « Redirect URLs » pour que les liens d'invitation et de mot de passe oublié reviennent bien sur le portail.

Rappel d'avancement par Slack : voir `docs/slack-avancement.md`.

## À faire

1. ~~Réparer la fonction de mot de passe oublié~~
2. ~~Vérifier la fonction de nouvel utilisateur~~
3. ~~Checker le fonctionnement du nom-prénom~~
4. Mettre une structure type VS Code pour l'enregistrement de dossiers et fichiers
5. Pouvoir mettre des dossiers en projet avec pourcentage et case à cocher (projets par pôle + commentaires faits, pourcentage à brancher)
6. Choisir les permissions de chaque membre (accès par pôle : table acces_poles, script 006 ; chacun modifie ses projets depuis « Mon profil », script 008 ; avancement par sous-missions et camembert, script 009) ; titres modifiables par les administrateurs seulement (table administrateurs, script 010)
7. Système de publication de fin de projet et réponses
8. À la une !
