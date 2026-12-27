# Rappel d'avancement par Slack

Chaque lundi et jeudi, les membres qui ont des projets **non terminés** (avancement < 100 %) reçoivent un message privé Slack : « N'oublie pas d'actualiser ton avancement », puis un message par projet avec une jauge par sous-avancement.
Depuis Slack, ils peuvent changer chaque jauge (menu 0 à 100 %), régler l'avancement global d'un projet sans sous-avancement, et ajouter un sous-avancement (bouton « ➕ »). Tout est écrit dans les mêmes tables que le site (`projets`, `projet_sous_missions`).

Aucun script SQL à lancer : les tables 009 existent déjà.

## Mise en place (une seule fois)

### 1. App Slack
Sur https://api.slack.com/apps, ouvrir l'app (ou en créer une) :
- **OAuth & Permissions** > Bot Token Scopes : `chat:write`, `im:write`, `users:read`, `users:read.email`. Installer l'app dans l'espace de travail et copier le **Bot User OAuth Token** (`xoxb-…`).
- **Interactivity & Shortcuts** : activer, et mettre comme Request URL `https://<REF>.supabase.co/functions/v1/slack-interactions` (REF = l'identifiant du projet Supabase).
- **Basic Information** : copier le **Signing Secret**.

### 2. Fonctions Supabase
Avec la CLI Supabase (`npx supabase login`, puis dans le dossier du dépôt) :
```bash
npx supabase link --project-ref <REF>
npx supabase secrets set SLACK_BOT_TOKEN=xoxb-... SLACK_SIGNING_SECRET=... RAPPEL_SECRET=<un mot de passe long au hasard>
npx supabase functions deploy slack-rappel
npx supabase functions deploy slack-interactions
```

#### Variante sans ligne de commande (déploiement par GitHub)
Créer dans GitHub les secrets `SUPABASE_ACCESS_TOKEN` (Supabase > Account > Access Tokens) et `SUPABASE_PROJECT_REF`, puis lancer « Déployer les fonctions Supabase » depuis l'onglet Actions. Les secrets Slack se saisissent dans Supabase > Edge Functions > Secrets.

### 3. Envoi planifié (GitHub)
Dépôt > Settings > Secrets and variables > Actions, créer :
- `SUPABASE_FUNCTIONS_URL` = `https://<REF>.supabase.co/functions/v1`
- `RAPPEL_SECRET` = la même valeur qu'à l'étape 2

La fréquence se règle dans `.github/workflows/rappel-slack.yml` (ligne `cron`).

### 4. Tester
Onglet Actions > « Rappel Slack » > Run workflow, en indiquant votre adresse email : seul ce membre reçoit le message.

## Remarques
- Le membre Slack est reconnu par son **adresse email**, identique à celle de son compte du site (comme pour la connexion Slack).
- Seul l'auteur d'un projet peut le modifier depuis Slack.
- Un projet est « terminé » à 100 % : il n'est plus rappelé.

## Annonce des projets terminés

Quand un projet atteint 100 %, le bot annonce « Bravo @membre » dans un canal.

1. Inviter le bot dans le canal choisi (`/invite @nom-du-bot`).
2. Dans Supabase : *Edge Functions > Secrets*, ajouter `SLACK_CHANNEL_ANNONCES` = identifiant du canal (clic droit sur le canal > Copier le lien : l'identifiant commence par `C`).
3. Lancer `supabase/migrations/021_fil_actualite.sql`, puis déployer les fonctions (workflow « Déployer les fonctions Supabase »).

Sans le secret, rien n'est envoyé et le reste du site fonctionne normalement.
