# Missions

Un membre peut **proposer une mission** (onglet *Missions* > « Proposer une mission »), distincte du dépôt d'un projet.

## Règles
- **Proposition courte** : titre, définition (400 caractères), difficulté (simple, moyenne, difficile, expert), à qui (tout le monde, des pôles, des personnes), date limite d'acceptation, temps laissé pour la finir (1 à 30 jours).
- **Pour qui** : « tout le monde » = ouverte tout de suite ; « des pôles » = réservée aux membres de ces pôles pendant **12 h**, puis ouverte à tous ; « des personnes » = seules les personnes choisies (et l'auteur) peuvent l'accepter.
- **Sans preneur** à la date fixée par l'auteur, c'est **l'auteur qui la réalise** (appliqué par la base : à chaque ouverture de la page et par le rappel quotidien).
- L'auteur peut l'**accepter lui-même** à tout moment tant qu'elle est ouverte, ou la retirer.
- Celui qui accepte a le **temps annoncé** pour la finir et **donne des nouvelles** (curseur 0–100 % + mot) ; à 100 % elle est terminée. L'auteur reçoit chaque nouvelle sur Slack.
- Les règles (qui peut accepter, qui peut donner des nouvelles) sont dans les fonctions SQL de `supabase/migrations/020_missions.sql`, pas seulement dans le site.

## Où voir les missions
- Onglet **Missions** : proposer, accepter, donner des nouvelles.
- Une mission **acceptée** reste une mission (🎯) mais se range avec les projets dans « Projet à la une » : en cours avec les projets en cours, terminée avec les projets terminés.
- Les récompenses de mission sont dans **Mes stats** (plus dans l'onglet Missions).

## Récompenses (`src/lib/missionRewards.js`, calculées, rien n'est stocké)
- ⭐ selon la difficulté : simple 1, moyenne 2, difficile 4, expert 6, **+1** si terminée avant la date limite ;
- 🏅 médaille de mission toutes les 10 ⭐ ;
- 🎯 missions réussies, ⚡ dans les temps, 🎁 missions proposées puis terminées par un autre membre ;
- une mission qu'on se fait à soi-même (reprise faute de preneur) ne rapporte rien.

## Slack (fonction `slack-missions`, plus `slack-interactions`)
- Mission proposée : les membres **ciblés** (tout le monde, les membres des pôles visés ou les personnes choisies, sauf l'auteur) reçoivent un message avec un bouton « J'accepte la mission » (mêmes règles que le site).
- Mission acceptée : l'auteur est prévenu. Nouvelles d'avancement : l'auteur est prévenu.
- Rappels : le workflow `rappel-missions.yml` (chaque jour, 8 h UTC) relance l'exécutant s'il n'a pas donné de nouvelles depuis 2 jours (1 jour une fois la date limite passée), avec un menu d'avancement. Il prévient aussi l'auteur d'une mission sans preneur.

## Mise en place
1. Lancer `supabase/migrations/020_missions.sql` dans le SQL Editor (après 019, avant 021).
2. Déployer les fonctions (workflow « Déployer les fonctions Supabase » : il déploie maintenant `slack-missions`). Facultatif : secret `SITE_URL` pour le lien dans les messages Slack (par défaut `https://chaubetmartin.github.io/Suivi-JE/`).
3. Les secrets `SUPABASE_FUNCTIONS_URL` et `RAPPEL_SECRET` du rappel d'avancement servent aussi au rappel des missions.

## Fil d'actualité
Si la table `activite` existe (script 021), chaque proposition, acceptation, reprise et fin de mission y ajoute une ligne (`donnees` = `{ mission_id, titre, icone, texte }`). Sinon c'est ignoré.
