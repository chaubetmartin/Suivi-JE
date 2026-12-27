# N7 Consulting · Portail interne

Portail web de la Junior-Entreprise N7 Consulting. Les membres s'y connectent, publient leurs projets dans un ou plusieurs pôles, suivent leur avancement (camembert, sous-missions), se commentent, gagnent des médailles et déposent des fichiers. Un rappel Slack leur demande régulièrement de mettre leur avancement à jour.

Le site est une application **React 19 + Vite** (pur front-end, sans serveur à nous) qui parle directement à **Supabase** (connexion, base de données PostgreSQL, stockage d'images et de fichiers). Il est publié automatiquement sur GitHub Pages : <https://chaubetmartin.github.io/Suivi-JE/>.

## Démarrer

```bash
npm install
npm run dev       # site local sur http://localhost:5173
npm run build     # version de production dans dist/
npm run lint      # vérification du code (oxlint)
```

Le fichier `.env` contient `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Ce sont l'adresse du projet et sa clé **publique** (« publishable ») : elle est faite pour être visible dans le navigateur, la protection des données repose sur les règles d'accès (RLS) définies dans `supabase/migrations/`. Aucune clé secrète ne doit jamais être écrite dans le dépôt : celles de Slack et de Supabase (`service_role`) sont dans les secrets Supabase et GitHub.

## Organisation du code

```
src/
  main.jsx                 point d'entrée (+ erreurs de démarrage)
  App.jsx                  choisit l'écran affiché
  lib/                     logique sans affichage
    supabase.js              client Supabase + lecture du lien d'invitation
    supabaseHelpers.js       chargements partagés, images, erreurs
    progress.js              calcul de l'avancement d'un projet
    projectPoles.js          dans quels pôles apparaît un projet
    rewards.js               médailles et trophées (calculés, jamais stockés)
    missions.js, missionRewards.js   règles et récompenses des missions
    similarProjects.js       recherche de projets proches
    format.js                dates, initiales, pluriels
  data/
    poles.js                 la liste des pôles du portail
    poleContent.js           textes et fiches de poste de chaque pôle
  pages/
    auth/                    LoginPage, SetPasswordPage, ProfileNamePage
    portal/                  PortalPage (cadre + onglets), PolePanel (un pôle),
                             MyStatsPage (mes projets), PosteRecap
  features/projects/       tout ce qui concerne un projet
    FeaturedProjectsPage     carrousels « en cours » / « terminés »
    ProjectCard, Comments, NewProjectForm, AddProjectButton,
    ProgressDonut, ProgressEditor, SimilarProjects,
    RewardsDisplay
  features/missions/       onglet Missions : MissionsPage, MissionForm, MissionCard
  ui/                      briques réutilisables : Avatar, Modal,
                           Coverflow, EmojiPicker, ErrorScreen
  App.css, index.css       styles du site
supabase/
  migrations/              scripts SQL numérotés, à lancer dans l'ordre
  functions/               fonctions Slack (Deno)
.github/workflows/         déploiement du site, des fonctions, rappel Slack
docs/                      guides (postes, Slack)
```

Bibliothèques : `react`, `@supabase/supabase-js` (base et connexion), `motion` (animation du carrousel), `react-error-boundary` (écran d'erreur à la place d'une page blanche).

## Comment ça marche

**Connexion.** `App.jsx` demande la session à Supabase. Sans session, `LoginPage` met en avant « Se connecter avec Slack » (adresse mail N7 Consulting, sans mot de passe) ; le mot de passe reste disponible derrière « Se connecter avec un mot de passe ». Un lien d'invitation ouvre `SetPasswordPage` qui n'impose aucun mot de passe (bouton « Accéder au portail ») ; un lien de réinitialisation demande un nouveau mot de passe. Au premier accès, `PortalPage` reprend le nom et la photo Slack s'ils existent, sinon `ProfileNamePage` demande le nom.

**Portail.** `PortalPage` charge le profil, les droits (table `acces_poles`), le statut d'administrateur et les textes éditables, puis affiche trois sections : *Fil d'actualité* (les carrousels de projets à la une, `FeaturedProjectsPage`, puis le fil `ActivityFeed`), *Tous les projets* (une page `PolePanel` par pôle, avec le nombre de membres et de projets) et *Mes stats* (`MyStatsPage`). Les administrateurs peuvent modifier les titres et textes directement à l'écran ; ils sont enregistrés dans la table `textes`.

**Projets.** Un projet a un pôle principal, éventuellement d'autres pôles (`projet_poles`) et des collaborateurs (`projet_collaborateurs`) : il apparaît alors aussi dans leurs pôles. Son avancement est la moyenne de ses sous-missions (`projet_sous_missions`), ou une valeur globale s'il n'en a pas. À 100 % il passe dans le carrousel « terminés ». Seul l'auteur peut modifier ou supprimer son projet ; tout le monde peut commenter. Un bloc « Projets similaires » (recherche plein texte Postgres, `015`) propose d'associer des projets proches.

**Récompenses.** `lib/rewards.js` calcule à la volée : 1 médaille par projet terminé, 1 trophée toutes les 5 médailles, plus des médailles « équipe » et « multi-pôles », et trois médailles surprises : ⚡ Éclair (projet terminé en 7 jours ou moins), 🏃 Marathonien (terminé après 90 jours ou plus, grâce à `projets.termine_le`) et 💬 Bavard (20 commentaires écrits). Rien n'est stocké.

**Fil d'actualité.** L'onglet « Fil d'actualité » lit la table `activite` (script `021`). Des déclencheurs SQL y écrivent un événement quand un projet est publié, terminé ou commenté. Pour un nouveau type d'événement, insérer une ligne `activite` (`type`, `donnees` avec `texte` et `icone`) et, si besoin, le décrire dans `lib/activity.js`.

**Projet à 100 %.** Des confettis (`lib/confetti.js`) s'affichent chez l'auteur, et la fonction `slack-annonce` (aussi appelée par `slack-interactions`) poste une annonce dans le canal donné par le secret `SLACK_CHANNEL_ANNONCES`, une seule fois par projet (`projets.annonce_slack_le`).

**Missions.** Onglet *Missions* : un membre propose une petite mission (difficulté, pour tout le monde, des pôles ou des personnes ; réservée 12 h aux pôles visés), un autre l'accepte et donne des nouvelles, sans preneur c'est l'auteur qui la fait. Récompenses ⭐/🏅 calculées dans `lib/missionRewards.js`, notifications et rappels Slack (`slack-missions`). Détails : `docs/missions.md`.

**Postes.** Les administrateurs attribuent un poste à un membre avec la fonction SQL `attribuer_poste` (voir `docs/attribuer-postes.md`). La fiche du poste, écrite dans `data/poleContent.js`, s'affiche quand on clique sur le membre dans son pôle.

**Slack.** Le workflow `rappel-slack.yml` appelle chaque lundi et jeudi la fonction `slack-rappel`, qui envoie un message privé aux membres ayant des projets non terminés. Ils règlent l'avancement depuis Slack : `slack-interactions` écrit dans les mêmes tables que le site. Mise en place : `docs/slack-avancement.md`.

## Données (Supabase)

Tables principales : `profils`, `poles`, `adhesions`, `acces_poles`, `administrateurs`, `membre_postes`, `projets`, `projet_poles`, `projet_collaborateurs`, `projet_sous_missions`, `projet_commentaires`, `projet_liens`, `missions`, `mission_poles`, `mission_personnes`, `mission_suivis`, `fichiers`, `textes`. Stockage : buckets `documents` (fichiers, privé) et `projets` (images, public). Dans *Authentication > URL Configuration*, l'adresse du site doit figurer dans « Redirect URLs ».

## Modifier le site

| Je veux… | Je modifie… |
| --- | --- |
| ajouter ou renommer un pôle | `src/data/poles.js` (+ un script SQL pour la table `poles`) |
| changer le texte d'un pôle ou une fiche de poste | `src/data/poleContent.js` |
| changer la règle des médailles | `src/lib/rewards.js` |
| changer le calcul de l'avancement | `src/lib/progress.js` |
| changer les couleurs, la mise en page | `src/App.css` |
| changer la base de données | un **nouveau** script `supabase/migrations/0NN_…sql` |

Avant d'ouvrir une demande de fusion : `npm run build` et `npm run lint` doivent passer.
