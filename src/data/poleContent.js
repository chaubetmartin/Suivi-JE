// Contenu éditorial des pôles, tiré des fiches de poste (mandat 2026/2027) et des formations.
// Clé = id du service (voir poles.js).
//   presentation : but du pôle, affiché en premier dans un bloc repliable (petite flèche) :
//                  { resume: "…", sections: [{ titre, points: ["…"] }] }, ou null (rien d'ajouté).
//   postes       : [{ id, label, resume: [paragraphes], objectifs: [...], missions, disponibilite }]
//   missions     : liste de textes, de { t, sous: [textes] } ou de { titre, missions: [...] }
// L'id d'un poste est enregistré en base : ne pas le changer une fois publié.
export const POLE_CONTENT = {
  "panel-commercial": {
    "presentation": {
      "resume": "Acti’Co, pour Activité Commerciale, est le plus gros pôle de la Junior-Entreprise et celui qui garantit son chiffre d’affaires. Son métier est de vendre des études à des entreprises. Quand un client a un besoin technique, le pôle chiffre le projet et lui envoie une proposition commerciale (PC). Une fois le contrat signé, il confie la réalisation à un·e étudiant·e de l’école, l’intervenant·e, et suit l’étude jusqu’à la livraison.",
      "sections": [
        {
          "titre": "Trouver des clients",
          "points": [
            "Prospecter par téléphone, par mails ciblés et sur les salons, avec une session de prospection chaque semaine.",
            "Répondre aux appels d’offres publiés par les entreprises.",
            "Garder le contact avec les anciens clients pour leur vendre de nouvelles études.",
            "Surveiller le marché et les concurrents pour adapter les offres et les prix."
          ]
        },
        {
          "titre": "Vendre une étude",
          "points": [
            "Rencontrer le client pour comprendre son besoin, puis publier le compte-rendu sur Slack le jour même.",
            "Vérifier que le projet est faisable techniquement et chiffrer le travail.",
            "Rédiger la méthodologie, le devis et la proposition commerciale. Le pôle s’entraîne à les présenter avec des PC blanches.",
            "Négocier et relancer le client jusqu’à la signature."
          ]
        },
        {
          "titre": "Suivre l’étude jusqu’à la livraison",
          "points": [
            "Rédiger le cahier des charges et les documents contractuels.",
            "Choisir l’intervenant·e et faire un point d’avancement avec lui ou elle chaque semaine.",
            "Tenir le client informé, faire respecter le cahier des charges et anticiper les retards.",
            "Tester et valider ce qui est livré, puis s’assurer que le client est satisfait."
          ]
        },
        {
          "titre": "En lien avec les autres pôles",
          "points": [
            "RH : le pool d’intervenants dans lequel le pôle recrute pour ses études.",
            "Qualité : la correction des documents avant signature et l’audit de chaque étude terminée.",
            "Trésorerie : les factures du client et le bulletin de versement de l’intervenant·e.",
            "Marketing : les plaquettes, les offres de prestations et les demandes de clients venues de la communication."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "directeur-technique",
        "label": "Directeur Technique",
        "resume": [
          "Dans le cadre du respect de la déontologie de l’activité de N7 Consulting, le Directeur Technique est le référent de l’ensemble des sujets techniques de la structure, il garantit la cohérence, la faisabilité et la solidité technique des actions menées par la Junior-Entreprise.",
          "Le poste s’inscrit dans l’évolution de l’organisation du pôle Activité Commerciale et de la structure dans son ensemble. Le Directeur Technique prend la place des responsables techniques, il n'a donc plus vocation à être uniquement exécutant du chiffrage : il intervient comme garant technique de la qualité des  propositions, en vérifiant leur fond, leur cohérence, leur faisabilité et leur niveau de technicité.",
          "Le Directeur Technique est également à la tête des sujets techniques internes.Il désigne les responsables des projets techniques, suit leur avancement et veille à leur bonne mise en œuvre.",
          "Enfin, le Directeur Technique assure l’interface entre l’Activité Commerciale et les intervenants sur les aspects techniques. Il accompagne la qualification des besoins clients, aide à évaluer la technicité réelle des opportunités, contribue au choix des profils les plus adaptés pour les études, soutient le développement des veilles technologiques avec le Responsable du Développement Commercial.",
          "Il est aussi Responsable des DSI formant un pôle implicite au sein de l’Activité Commerciale. Il doit suivre les projets menés par ses pairs et exhibant les fonctionnalités importantes et les priorités du développement.",
          "L’objectif du poste n’est donc plus seulement de chiffrer, mais de structurer, sécuriser et élever toute la dimension technique de N7 Consulting, aussi bien en interne qu’en externe. Cette évolution est cohérente avec l’historique du rôle Respo Technique à N7 Consulting, qui a toujours mêlé chiffrage, conseil technique, transmission de méthodes et gestion d’outils internes."
        ],
        "objectifs": [
          "Garantir la cohérence, la qualité et la faisabilité technique des études de N7 Consulting",
          "Sécuriser le fond technique des devis et des propositions commerciales avant leur envoi",
          "Piloter la dimension technique des projets internes, outils et systèmes d’information de la structure",
          "Contribuer à la sélection des intervenants",
          "Accompagner le développement de l’expertise technique de la Junior-Entreprise et sa montée en compétence",
          "Contribuer à la réalisation et à l’obtention d’études à forte technicité et à forte valeur ajoutée pédagogique"
        ],
        "missions": [
          "Participer aux premiers rendez-vous clients à dominante technique afin de qualifier précisément le besoin, d’identifier les contraintes du projet et d’évaluer sa faisabilité",
          "Organiser des formations techniques pour les Chargés d’Affaires",
          "Réaliser les chiffrages des études présentant un haut taux de technicité",
          "Gérer les DSI",
          "Assister aux rendez-vous intervenants et contribuer au choix des profils les plus adaptés sur le plan technique",
          "Se positionner directement sur les études les plus techniques",
          "Initier, structurer et suivre les projets techniques internes de la structure",
          "Accompagner le Responsable Développement Commercial sur les sujets de veille technologique, d’évaluation de la technicité des opportunités et d’amélioration des ODP",
          "Contribuer à l’amélioration continue des méthodes de chiffrage, des référentiels techniques, des checklists et des supports internes de la Junior-Entreprise",
          "Correction des Devis et des Cahiers des Charges"
        ],
        "disponibilite": "Le poste de Directeur Technique demande une implication régulière tout au long du mandat. En régime courant, le poste nécessite une disponibilité hebdomadaire significative afin d’assurer : la participation aux rendez-vous clients à dominante technique ; la réalisation ou la supervision des chiffrages les plus complexes ; la vérification des devis rédigés par les Chargés d’Affaires ; le suivi des projets techniques internes et des outils de la structure ; la coordination avec les autres membres de direction sur les sujets techniques. La charge de travail peut fortement augmenter lors des périodes de forte activité, le directeur technique est aussi un chargé d'affaires. À titre indicatif, le poste représente en moyenne 8 à 15 heures par semaine, avec des pics pouvant atteindre 20 heures ou davantage sur certaines semaines particulièrement chargées. Cette charge dépend directement du niveau d’activité de la structure, du nombre de sujets techniques en parallèle et du degré d’implication du Directeur Technique dans les projets internes. Le poste demande donc un investissement sérieux, compatible avec une vie étudiante exigeante, mais nécessitant de la rigueur, de la constance et une vraie capacité à absorber des périodes d’intensification."
      },
      {
        "id": "charge-affaires",
        "label": "Chargé·e d’affaires",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, vous êtes chargé·e d’affaires. Vous êtes membre du pôle Activité Commerciale. Vous avez pour objectifs de prospecter pour décrocher de nouvelles études. Vous serez aussi chargé de répondre au besoin du client puis de suivre des études proposées en tant que chef de projet.",
          "Vous êtes garant·e de la bonne réalisation de l’étude pour maximiser la satisfaction client. Vous avez sous votre responsabilité un ou plusieurs consultants et vous possédez la vision du cahier des charges."
        ],
        "objectifs": [
          "Transmettre une bonne image de la structure auprès des acteurs extérieurs",
          "Assurer une continuité du suivi côté client et côté intervenant",
          "Maximiser la satisfaction client et intervenant",
          "Accompagner et protéger l’intervenant",
          "Apporter une expertise technique pour la Junior-Entreprise",
          "Assurer la faisabilité des études"
        ],
        "missions": [
          "Étendre l’image de marque de N7 Consulting et créer activement des besoins auprès de nos prospects. Réalisation de prospection téléphonique et lors d’évènements (salons, meet-up, …)",
          "Assurer l’intermédiaire entre l’intervenant et le client en utilisant une version adaptée de l’agilité. Réaliser des points d’avancement hebdomadaire avec l’intervenant et informer le client des avancées, avec des comptes-rendus par mail ou lors de rendez-vous. Valider et tester régulièrement les fonctionnalités développées.",
          "Gérer la relation client et réaliser des comptes-rendus écrits de l’avancement de l’étude et des décisions importantes (validation des fonctionnalités, choix technique ou fonctionnel, …). S’assurer que l’intervenant suive bien le cahier des charges et que le client le respecte. Rappeler que les modifications au cahier des charges seront facturées au temps supplémentaire qu’elles impliquent. Veiller au bon respect des délais, et dans le cas échéant, réaliser un avenant de délais en anticipant.",
          "Rédiger des documents contractuels dans les normes de qualité d’N7 Consulting et s’assurer que le cahier des charges du client soit assez détaillé pour qu’il ne porte pas à confusion. Mettre à jour régulièrement le Drive et le Google Sheet de suivi de projet. Tenir le·la responsable des études et le·la vice-président·e au courant de tout problème rencontré pour essayer d’y remédier le plus tôt possible.",
          "Assister aux premiers rendez-vous clients afin de déterminer les besoins du client.",
          "Rédiger et publier les comptes-rendus de rendez-vous sur Slack le jour même (J0).",
          "Assister aux rendez-vous intervenant afin de sélectionner un intervenant compétent.",
          "Rédiger la méthodologie, le devis et la proposition commerciale pour la négociation dans laquelle il est impliqué.",
          "S'assurer que le client et les consultants apportent leurs réponses sous 72h afin de maintenir le rythme du projet."
        ],
        "disponibilite": "Le chargé d’affaires s’engage à assurer une disponibilité de 8 heures par semaine au minimum et à gérer en parallèle jusqu’à deux études ou phases de négociation. Certaines négociations requièrent une période d’auto-formation (MOOC, contact avec les alumnis ou les enseignants…), pour le chiffrage, ce qui peut faire monter le temps de façon exponentielle, surtout en début de mandat. Les études les plus complexes peuvent prendre plus de 5 heures à chiffrer. Curiosité dans votre domaine de spécialité Professionnalisme Eloquence Organisation et capacité d’anticipation Aisance à l’oral et à l’écoute ___________________________________________________________"
      },
      {
        "id": "charge-developpement-commercial",
        "label": "Chargé·e de Développement Commercial",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, vous êtes chargé du développement commercial. Vous devez mener à bien l’activité commerciale de la structure afin d’en assurer la pérennité et le rayonnement. En tant que chargé du pôle développement commercial, vous agissez en support direct du Responsable Développement Commercial et votre accompagnement est nécessaire. Vous contribuez à la mise en œuvre opérationnelle de la stratégie commerciale définie au sein de N7 Consulting.",
          "Votre objectif, en tant qu’équipe, est d’étendre le carnet d’adresses de la Junior, notamment par le biais de la prospection, afin de démarcher de nouveaux clients et de maximiser le nombre d’études signées. Il s’agit également d’assurer un bon suivi des relations entretenues avec les anciens clients dans le but de les fidéliser."
        ],
        "objectifs": [
          "Rayonnement de la Junior et augmentation de son activité",
          "Efficience du pôle et de son suivi",
          "Appliquer efficacement la stratégie commerciale définie par le Responsable",
          "S’assurer du suivi de lead",
          "Garantir la qualité et la traçabilité des actions commerciales",
          "Contribuer à la fidélisation des clients existants"
        ],
        "missions": [
          "Maintenir une prospection variée et régulière",
          "Préparation des sessions de prospection téléphonique, qui doivent être préparées en amont grâce au remplissage du tableau de prospection et le choix d’un thème.",
          "Mise à jour du tableau de prospection et de fidélisation clients",
          "Veille commerciale, pour se tenir informer des événements environnants",
          "Grande réactivité pour la réponse aux appels d’offres publiées par les entreprises.",
          "Gérer les relances sur les canaux Slack durant les phases d’Acquisition et de Closing",
          "Réaliser des Propositions Commerciales blanches avec les chargés d’affaires",
          "Rédaction de propositions commerciales adaptées en collaboration avec les chargés d’affaires ainsi qu’avec le pôle marketing",
          "Être au courant et adapter les offres de prestations",
          "Connaître toutes les références phares de la structure",
          "Gestion des chefs de projets du point de vue développement commercial (suivi de leur client, sessions d’appels, réponses aux appels d’offres..)",
          "Accompagner le Responsable du Développement Commercial dans la réalisation de sa stratégie"
        ],
        "disponibilite": "Varie en fonction des périodes et des actions mises en place en temps réel. En moyenne, il est nécessaire d’accorder 1 à 2 heures quotidiennes à la Junior-Entreprise. Nécessité d’être au courant de l’activité du pôle quotidiennement. Écoute et éloquence Leadership Adaptabilité et professionnalisme Capacité à prendre des décisions Rigueur Persévérance _________________________________________________________________________________ Auteur : Yueshan Ren  – Chargé du Développement Commercial – Mandat 49 – 2026/2027"
      },
      {
        "id": "responsable-etudes",
        "label": "Responsable Études",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, vous êtes Responsable Études. Vous êtes responsable des études suivies par vos Chargés d’Affaires et êtes vous-même chargé d’affaires. Vous avez la charge du bon déroulé des études et du cadre légal de l'activité commerciale."
        ],
        "objectifs": [
          "Responsable de la Satisfaction client",
          "Suivie du respect CLR et de la qualité du suivie d’étude",
          "Manager l’activité commerciale au niveau du suivi d’études et de la gestion de projet",
          "Lancer et être moteur de grands projets avec le Vice-Président",
          "Responsable des audits des études avec le Responsable Qualité",
          "Valider l’avancée des projets avec les chargés d’Affaires",
          "Assurer que les documents contractuels soient irréprochables",
          "Assurer la veille de la déontologie des études",
          "Prévenir les erreurs en suivi d’études",
          "Être garant⋅e du cadre légal de l’activité commerciale",
          "Valider les livrables avec le RT",
          "Organisation du planning des études ."
        ],
        "missions": [
          "Epauler le Vice-Président afin de garantir la pérennité /de N7C et de veiller à son bon fonctionnement",
          "Être la référence de l’activité commerciale en suivi d’études et en qualité appliquée au suivi d’étude.",
          "Intervenir dans la gestion de projet sur les études à fort enjeu ou complexes.",
          "Organisation la formation des membres du pôles activité commerciale au SE",
          "Corriger les documents de suivi de projet et vérifier la déontologie des études",
          "Auditer les études terminées dans un délai d'une semaine après la clôture de l'étude, en collaboration avec le/la responsable qualité",
          "Suivre et co-construire la stratégie commerciale avec les acteurs de l’activité commerciale. ( RDC / RE / RT )",
          "Préparer l’audit CNJE avec le/la qualité",
          "Assurer la mise à jours des documents types",
          "Catégorisation des études",
          "Vérification KPI’s à jour pour en faire une remontée hebdomadaire au VP et les remplir sur le site des KPI"
        ],
        "disponibilite": "Charge de travail : 15-20H par semaine Le poste de Responsable Études est caractérisé par son côté chronophage, en effet il est demandé au Responsable Études d’être disponible à n’importe quel moment de la journée et d’être toujours réactif afin de pouvoir résoudre n’importe quel problème le plus rapidement possible. Cette disponibilité horaire est compensée par les très nombreuses opportunités qu’offre le poste de Responsable Études. Il/elle doit également être réactif⋅ve et efficace lors de la correction des documents dans le but d’assurer une expérience client optimale et limiter les délais. Il est nécessaire de maintenir une correction en dessous des 24h suivant l’envoi d’un mail d’un⋅e Chargé⋅e d’Affaires."
      },
      {
        "id": "responsable-developpement-commercial",
        "label": "Responsable du Développement Commercial",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, vous êtes le garant de la pérennité financière et du développement du chiffre d'affaires de la structure en tant que Responsable du Développement Commercial.",
          "Disposant de la vision la plus macroscopique sur l’acquisition, vous êtes le \"cerveau\" de l'acquisition et le \"bras armé\" du Vice-Président. Votre rôle est de co-construire la stratégie globale avec le VP et RE, puis de la décliner en micro-stratégies opérationnelles avec vos équipes (Responsable Études et Chargé de Développement Commercial et Responsable Technique).",
          "Enfin, en tant que figure de proue commerciale, vous intervenez personnellement sur les dossiers les plus complexes et gérez en première ligne les négociations fragiles ou à fort enjeu."
        ],
        "objectifs": [
          "Rayonnement de la Junior et pérennité de son activité financière",
          "Atteinte des objectifs de Chiffre d'Affaires (CA) et augmentation du flux d'acquisition (leads)",
          "Efficience du pôle, maintien d'une prospection constante et formation continue de l'équipe ActiCo",
          "Optimisation du taux de conversion (Pipeline commercial) et réduction du cycle de vente",
          "Création, application et suivi de la stratégie de prospection",
          "S’assurer du suivi de lead (CA généré, pipeline, taux de closing, etc.)",
          "S’assurer de la qualité des documents relatifs à l'acquisition en amont de l’étude avec le RT",
          "S’assurer de l’efficacité des CDAs au niveau de leur négociations"
        ],
        "missions": [
          "Définir et co-construire la stratégie commerciale globale (cibles, offres, positionnement tarifaire) en binôme avec le Vice-Président.",
          "Traduire cette stratégie en plans d'action concrets (micro-stratégie) avec le Responsable Étude et les Chargés de Développement Commercial (CDC).",
          "Suivre avec une attention particulière les négociations avec les “Grands Comptes “",
          "Intervenir en première ligne sur le désamorçage, les litiges, les négociations fragiles et les réponses aux Appels d'Offres (RFP) majeurs.",
          "Pousser à fond les canaux d'acquisition et structurer la scalabilité ( Cold Call, Mailing ciblé) en collaboration avec l'équipe.",
          "Structurer les outils de vente (pitchs, scripts, trames de Propositions Commerciales) pour rendre la prospection plus agressive et efficace.",
          "Insuffler une \"culture de la gagne\" et animer l'équipe des chargés d'affaires (sessions d'appels, défis, motivation).",
          "Contrôler la cohérence commerciale des Propositions Commerciales rédigées par les chargés d'affaires avant envoi au client.",
          "Assurer une veille commerciale et concurrentielle pour adapter la stratégie en temps réel.",
          "Systématiquement organiser des Propositions Commerciales blanches pour les membres de l’activité commerciale.",
          "Travailler en étroite collaboration avec le Pôle Marketing sur les appels d’offres et la mise à jour des différentes templates pour assurer un taux de conversion satisfaisant",
          "Organisation de la répartition de l’équipe dans les différents évènements en présentiels ( Incubateurs, Salons, JE…) en collaboration avec le Responsable Études et le Responsable Technique.",
          "Se tient au courant et relance systématiquement les négociations en cours pour augmenter le taux de conversion de négociation à signature",
          "Participe activement à la prospection avec les chargés d’affaires et le chargé développement commercial",
          "Il organise chaque semaine une session prospection et vérifie et met ses KPI’s à jour pour en faire une remontée hebdomadaire au VP et les remplir sur le site des KPI."
        ],
        "disponibilite": "Varie en fonction des périodes et des actions mises en place en temps réel. En moyenne, il est nécessaire d’accorder un minimum de 3 heures quotidiennes à la Junior-Entreprise. Une grande réactivité est exigée quotidiennement pour se tenir au courant de l’activité du pôle, répondre aux urgences clients, ou gérer des négociations de crise."
      },
      {
        "id": "vice-president",
        "label": "Vice-Président·e",
        "resume": [
          "Le Vice-président est à la tête du plus gros pôle de la Junior-Entreprise. Il a pour mission de s’assurer que l’activité commerciale de la Junior est pérenne et en croissance. Il est également au sein du bureau et épaule le président. Ainsi, il a un rôle stratégique au sein de la structure de N7 Consulting.",
          "Aussi, le vice-président devra avoir une vision et une connaissance précise du processus Activité Commerciale chez N7 Consulting. Il devra aussi être curieux et connaître précisément les marchés dans lesquels la Junior-Entreprise opère."
        ],
        "objectifs": [
          "Suivre et co-construire la stratégie commerciale avec les acteurs de l’activité commerciale. ( RDC / RE / RT )",
          "Épauler le Président dans la prise de décision et dans le management global.",
          "Participer à la stratégie de la structure.",
          "Dénicher les opportunités de croissance commerciale avec le Responsable du Développement Commercial pour la Junior-Entreprise.",
          "Mettre en place ou suivre des projets pour rendre le processus de Fidélisation plus performant.",
          "Dénicher des partenariats à but commercial avec le Responsable du Développement Commercial, et co-décider de l'opérationnel avec le Responsable Études.",
          "S’occuper de la Fidélisation Client et du management des clients fidèles selon leur catégorie.",
          "Pilotage OKR / KPIs du pôle Activité Commerciale et contribution à ceux de la structure.",
          "Définition de priorités trimestrielles (roadmap globale + transversale avec Marketing et RDC).",
          "Co-animation du Comité Stratégique avec le Président.",
          "Alignement stratégique entre pôles via une réunion inter-responsables.",
          "Être co-responsable de l’organisation des événements et de la réalisation des prix."
        ],
        "missions": [
          "Élaborer et réviser le plan de développement commercial annuel.",
          "Construire la vision long terme des offres (marchés cibles, avantage compétitif).",
          "Superviser avec le Directeur/Responsable Technique la structuration du CRM, pipeline et outils internes.",
          "Prospection et closing des grands comptes.",
          {
            "titre": "Gestion de la relation avec les clients fidèles stratégiques (Key-Account Management).",
            "missions": [
              {
                "t": "au niveau de la structure",
                "sous": [
                  "Piloter la stratégie commerciale et la réviser en fonction des tendances actuelles",
                  "Analyser les indicateurs afin de prioriser les actions et dénicher celles qui ont un impact fort sur la structure",
                  "Faire de la veille concurrentielle sur les entreprises et les autres Junior-Entreprises.",
                  "Faire de la veille technologique pour affiner et retravailler les offres de prestations.",
                  "Réfléchir à des optimisations digitales de l’activité commerciale avec le DSI, le DT et les Chargés d’Affaires",
                  "Entretenir des liens avec les professeurs pour se tenir informé des compétences des étudiants au sein de l’école.",
                  "Prospection et closing des grands comptes.",
                  "Gestion de la relation avec les clients fidèles stratégiques (Key-Account Management)."
                ]
              },
              {
                "t": "Au niveau du bureau",
                "sous": [
                  "Restituer la performance du pôle Activité Commerciale et du Marketing en faisant remonter l’information du Responsable Etude, du RDC et du Responsable marketing et du GRH Intervenant.",
                  "Partager les projets et actions à mettre en place et l’avancement de ces derniers sur le trimestre."
                ]
              },
              {
                "t": "Au niveau du pôle",
                "sous": [
                  "Mettre en place des réunions à minima sur chaque mois avec le pôle Activité Commerciale.",
                  "Travailler avec le RDC sur la stratégie commerciale.",
                  "Impliquer chacun des membres du pôle dans des projets à visée commerciale.",
                  "Manager le pôle activité commerciale par une grande diplomatie et une proximité avec tous les membres de son pôle.",
                  "Et en contact proche avec le Responsable Etude pour s’assurer de la qualité du suivi d’étude et des livrables.",
                  "Suivre des indicateurs de performances :",
                  "Management : satisfaction du pôle, engagement.",
                  "Fidélisation : taux de rétention, upsell.",
                  "Envoyer les documents en signature"
                ]
              }
            ]
          }
        ],
        "disponibilite": "Le Vice-Président s’engage à assurer une disponibilité d’au moins 3h par jour pour le normal work et les tâches de dernières minutes et 25 heures par semaine minimum. Beaucoup de tâches sont nécessaires mais l’investissement peut varier en fonction des projets à réaliser. Le Vice-président doit absolument répartir son travail vers les responsables de l’activité commerciale et germer des idées de projets. Malgré tout, il a toujours le nez dans la Junior que ce soit par du management, de la stratégie, de la veille, etc. Il est difficile de prendre de réelles vacances pour que tout fonctionne parfaitement et il faut en avoir conscience. Le Vice-président a une grande responsabilité et ne peut pas se relâcher car il doit être en capacité d’assurer toutes les tâches requises. Au-delà de tout cela, il est moteur du plus gros pôle de la Junior-Entreprise. Son travail doit être exemplaire afin de motiver les autres membres à travailler. Il doit être apte à déléguer le travail de manière cohérente afin d’éviter la surcharge de travail, d’impliquer tous les membres dans le travail pour faire gagner en productivité, performance et en temps au pôle."
      }
    ]
  },
  "panel-dsi": {
    "presentation": {
      "resume": "Le pôle DSI (systèmes d’information) gère tous les outils informatiques de la Junior-Entreprise : le site web, les serveurs, le Drive, les adresses mail et Capitole, notre outil interne. Il les maintient en état de marche, protège les données et développe de nouveaux outils pour faire gagner du temps aux autres pôles. Il travaille avec la direction technique, rattachée à Acti’Co.",
      "sections": [
        {
          "titre": "Faire fonctionner les outils",
          "points": [
            "Gérer le Google Workspace : comptes, adresses mail @n7consulting.fr et Drive partagés.",
            "Mettre à jour le site www.n7consulting.fr et améliorer sa place dans les moteurs de recherche.",
            "Administrer les serveurs, Capitole et le GitLab utilisé par les intervenants."
          ]
        },
        {
          "titre": "Développer et automatiser",
          "points": [
            "Créer des outils internes et faire évoluer Capitole.",
            "Automatiser les tâches répétitives, par exemple la création de documents pour Acti’Co.",
            "Stocker les données et les présenter clairement aux pôles qui en ont besoin."
          ]
        },
        {
          "titre": "Protéger la structure",
          "points": [
            "Sauvegarder régulièrement le Drive et les documents importants.",
            "Vérifier que le RGPD est respecté et tenir le registre de traitement des données.",
            "Suivre les licences des logiciels utilisés par les membres et sur les études."
          ]
        },
        {
          "titre": "Accompagner les membres",
          "points": [
            "Répondre aux problèmes et aux besoins informatiques des autres pôles.",
            "Former le mandat aux outils, à l’IA et au RGPD, et le sensibiliser au phishing."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "dsi",
        "label": "DSI",
        "resume": [
          "Dans le cadre du respect de la déontologie de l’activité de N7 Consulting, vous êtes DSI. Vous faites partie du pôle implicite constitué des DSIs et du Directeur Technique rattaché à l’Activité Commerciale. L'objectif du poste est d'assurer la gestion et le développement des systèmes d'information de N7 Consulting, incluant la maintenance et le développement du parc informatique. Vous êtes responsable de la mise à jour et de la sécurité des serveurs et du site internet, de l'automatisation des tâches pour les différents pôles, ainsi que de la gestion des données, incluant leur stockage et leur visualisation si besoin pour faciliter le travail de tous. Mais aussi de la suivi des licences et de la RGPD interne et externe à la structure."
        ],
        "objectifs": [
          "Apporter une expertise technique pour la Junior-Entreprise",
          "Assurer le bon fonctionnement des outils mis à disposition des administrateurs",
          "Faciliter et optimiser les tâches informatiques des administrateurs."
        ],
        "missions": [
          "Maintenir les outils informatiques de la Junior",
          "Sécurité et sauvegarde des données",
          "Gestion, mise à jour et référencement du site web",
          "Gestion du Gitlab intervenant",
          "Gestion des serveurs (VPS)",
          "Gestion du Google Workspace (Principalement les comptes et les drives)",
          "Gestion de Capitole",
          "Suivi des licences utilisés par les administrateurs et dans le cadre d’études",
          "Formation du mandat à la RGPD, à l’utilisation de l’IA, à l’utilisation des outils…",
          "Vérifier la bonne application du RGPD au sein du mandat et tenir le registre de traitement des données"
        ],
        "disponibilite": "La réalisation de formations pour la JE et/ou l’amélioration du parc informatique peut prendre autant de temps que vous en avez de disponible, à vous de jauger. Il s’agit de bien gérer et répartir son temps. Le but étant de répondre le plus rapidement aux besoins des utilisateurs du mandat."
      }
    ]
  },
  "panel-marketing": {
    "presentation": {
      "resume": "Le pôle Marketing fait connaître N7 Consulting et donne envie aux entreprises de travailler avec elle. Il construit la stratégie marketing du mandat à partir de la stratégie commerciale, gère la communication sur LinkedIn et Instagram et crée tous les supports visuels. Il mène aussi des actions pour que des clients viennent d’eux-mêmes, sans prospection directe.",
      "sections": [
        {
          "titre": "Communiquer",
          "points": [
            "Préparer le plan de com, puis rédiger et publier les posts LinkedIn et Instagram.",
            "Créer les visuels sur Figma et garder une identité visuelle cohérente.",
            "Produire des contenus audiovisuels : présentation des membres, annonces d’événements, aftermovies.",
            "Réaliser le design des dossiers de prix."
          ]
        },
        {
          "titre": "Attirer des clients",
          "points": [
            "Repérer les salons professionnels utiles, organiser la participation et en faire le bilan.",
            "Envoyer des campagnes de mails aux anciens clients, aux prospects et aux partenaires.",
            "Améliorer la visibilité de N7 Consulting sur les moteurs de recherche (SEO) et dans les réponses des IA (GEO).",
            "Qualifier chaque demande reçue : besoin, budget, délai et faisabilité."
          ]
        },
        {
          "titre": "Piloter par les résultats",
          "points": [
            "Fixer les axes, les objectifs et les indicateurs du mandat, puis ajuster selon les résultats.",
            "Mesurer ce que rapporte chaque action : demandes reçues, rendez-vous obtenus, études signées."
          ]
        },
        {
          "titre": "En lien avec les autres pôles",
          "points": [
            "Acti’Co : les plaquettes, les offres de prestations et les retours du terrain sur les besoins des clients.",
            "Qualité : la relecture des publications sur Slack avant leur mise en ligne.",
            "RH : la communication autour du recrutement et des événements."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "charge-design",
        "label": "Chargé·e Design",
        "resume": [
          "Le·a chargé·e Design  occupe une place centrale au sein du pôle Marketing et joue un rôle essentiel dans la création de contenu pour les réseaux sociaux et le site Internet ainsi que dans la mise en œuvre des divers plans d’action marketing. Le·a chargé·e Design  est chargé de créer des contenus de type Marketing, à travers des visuels et de la rédaction de texte. Ces contenus découlent des plans d’action marketing et englobent des aspects tels que le Copywriting, la mise en place de tunnels de ventes, et d’autres éléments liés à la stratégie marketing. Tout contenu publié sur les réseaux sociaux est soumis à une réflexion Marketing. Certains autres contenus tels que les prix requièrent un travail plus spécifique et recherché au niveau du Design."
        ],
        "objectifs": [
          "Entretenir une image de marque pour la Junior et l’ensemble du mouvement",
          "Faire rayonner N7 Consulting et le mouvement via les réseaux sociaux",
          "Apprendre puis savoir utiliser certains logiciels de la suite Adobe, notamment Photoshop.",
          "Savoir réaliser tout type de contenu marketing en lien avec les différents plans d’action marketing"
        ],
        "missions": [
          "Réaliser les différents designs et visuels",
          "Réaliser le design des prix",
          "Réaliser une partie des contenus marketing",
          "Aider à la mise à jour des Business Units et des Offres de Prestations",
          "Réaliser du contenu audiovisuel pour notamment : présentation des administrateurs, sessions phoning, teasing d’évènements, aftermovies, …"
        ],
        "disponibilite": "Le·a chargé·e Design doit être disponible 5h par semaine en moyenne, bien que cela soit variable en fonction de la période de l’année, notamment pendant le RFP ou la préparation des prix. Un minimum de 2h par semaine est requis pour réaliser les différents Design et contenus marketing ainsi qu’assister aux réunions."
      },
      {
        "id": "charge-marketing",
        "label": "Chargé·e Marketing",
        "resume": [
          "Le pôle Marketing du Mandat 49 compte quatre membres : un·e Responsable Marketing, un·e Chargé·e Marketing × Activité Commerciale et deux Chargé·e·s Marketing. Chaque membre du pôle fait de la communication, du design et réalise des actions de la stratégie marketing. Les deux Chargé·e·s Marketing partagent donc un socle commun, mais se distinguent par leur orientation dominante :",
          "Orientation Communication & Design : la majorité du temps est consacrée à la production des contenus du plan de com et aux supports graphiques (posts, carrousels, stories, visuels d'événements, plaquettes), avec un rôle de garant·e de la cohérence visuelle de N7 Consulting.",
          "Orientation Actions marketing : la majorité du temps est consacrée à la conduite de projets issus de la stratégie (campagnes, partenariats, salons, actions d'acquisition), avec une part de communication plus réduite.",
          "Tout contenu publié sur les réseaux sociaux est soumis à une réflexion marketing et s'inscrit dans la stratégie du mandat. Le·a Chargé·e Marketing travaille sous la coordination du·de la Responsable Marketing, qui répartit les tâches et challenge les projets."
        ],
        "objectifs": [
          "Entretenir une image de marque cohérente pour la Junior et l'ensemble du mouvement",
          "Faire rayonner N7 Consulting et le mouvement sur LinkedIn et Instagram",
          "Produire des contenus conformes à l'identité visuelle de N7 Consulting et au plan de com",
          "Mener à bien les actions de la stratégie marketing confiées, jusqu'à des résultats mesurables",
          "Contribuer à l'amélioration de la stratégie avec le reste du pôle et l'Activité Commerciale"
        ],
        "missions": [
          {
            "titre": "Socle commun aux deux postes",
            "missions": [
              "Réaliser des contenus du plan de com (visuels Figma, légendes, posts LinkedIn) et les soumettre à la relecture sur Slack dans les délais",
              "Porter au moins un projet de la stratégie par mois : cadrage, planification dans Notion, exécution, suivi des indicateurs, bilan",
              "Tenir à jour dans Notion l'avancement de ses tâches et projets",
              "Participer aux réunions du pôle et remonter les points de blocage",
              "Faire de la veille sur les réseaux sociaux et proposer des idées d'actions en cours de mandat",
              "Aider à la mise à jour des supports commerciaux (Business Units, offres de prestations, plaquettes)"
            ]
          },
          {
            "titre": "Orientation Communication & Design",
            "missions": [
              "Produire la majorité des visuels du plan de com et les supports graphiques ponctuels (événements, prix, plaquettes)",
              "Être garant·e de la cohérence visuelle : respect de la charte, de la librairie et des templates Figma, et évolution de ces templates",
              "Préparer et organiser le contenu audiovisuel : présentation des administrateurs, teasing d'événements, aftermovies…",
              "Appuyer les autres membres du pôle sur les visuels plus travaillés de leurs projets"
            ]
          },
          {
            "titre": "Orientation Actions marketing",
            "missions": [
              "Porter plusieurs projets de la stratégie en parallèle (exemples : salons, partenariats, campagnes d'emailing, événements)",
              "Coordonner les autres pôles impliqués dans ses projets",
              "Préparer les bilans chiffrés de ses projets pour le·a Responsable Marketing",
              "Réaliser une part plus réduite des contenus du plan de com, en priorité ceux liés à ses projets"
            ]
          }
        ],
        "disponibilite": "Le·a Chargé·e Marketing doit être disponible 6h par semaine en moyenne, avec des variations selon la période de l'année, notamment pendant le RFP ou la préparation des prix. Un minimum de 4h par semaine est requis pour réaliser ses contenus, avancer ses projets et assister aux réunions du pôle."
      },
      {
        "id": "charge-marketing-actico",
        "label": "Chargé·e Marketing × Activité Commerciale",
        "resume": [
          "Le·a Chargé·e Marketing × Activité Commerciale occupe un poste hybride, à l'interface du pôle Marketing et de l'Activité Commerciale. Iel réalise les activités d'un·e Chargé·e Marketing (communication, design, actions de la stratégie), avec moins de design et une communication orientée résultats commerciaux : missions réalisées, offres, cas clients, retours d'événements professionnels.",
          "Iel porte en priorité les projets marketing d'acquisition passive, c'est-à-dire ceux qui font venir les clients à N7 Consulting sans prospection directe. Côté Activité Commerciale, iel assiste à des premiers rendez-vous et à des propositions commerciales et accompagne les chargé·e·s d'affaires sur les salons. Les premiers rendez-vous et les propositions commerciales restent le rôle des chargé·e·s d'affaires. Si tou·te·s les chargé·e·s d'affaires sont surchargé·e·s et qu'iel est formé·e au suivi d'études, iel peut suivre une mission et en mener les réunions comme un·e chargé·e d'affaires.",
          "Ce double regard fait de ce poste le relais du terrain commercial au sein du pôle Marketing : ce que disent les clients nourrit directement la stratégie et les supports."
        ],
        "objectifs": [
          "Générer de la demande entrante grâce à des actions d'acquisition passive",
          "Produire une communication qui valorise l'offre et les résultats de N7 Consulting auprès des clients et prospects",
          "Faire le lien entre le marketing et le terrain commercial : remonter les besoins, objections et secteurs porteurs pour ajuster la stratégie",
          "Mieux connaître le terrain commercial pour enrichir le marketing, et renforcer l'Activité Commerciale sur le suivi de missions en cas de surcharge"
        ],
        "missions": [
          {
            "titre": "Communication et design (socle commun du pôle)",
            "missions": [
              "Réaliser une partie des contenus du plan de com, en priorité ceux orientés résultats commerciaux : annonces de missions, cas clients, présentation des offres et domaines, retours de salons et d'événements professionnels (LinkedIn en priorité)",
              "Réaliser les visuels associés dans Figma à partir des templates de N7 Consulting",
              "Soumettre ses contenus à la relecture sur Slack dans les délais du plan de com"
            ]
          },
          "Prospection passive",
          "Iel pilote les leviers qui font venir les clients à N7 Consulting sans prospection directe. Pour chaque levier, voici concrètement ce qu'iel fait.",
          {
            "titre": "Salons et événements professionnels",
            "missions": [
              "Veille : repérer les salons d'ingénierie et événements professionnels pertinents (Toulouse, Paris, Bordeaux…), avec leurs dates, leur coût et le profil des exposants et des visiteurs",
              "Ciblage : sélectionner les salons selon les secteurs et les offres prioritaires de N7 Consulting, proposer la sélection sur Slack et la faire valider",
              "Organisation : inscrire les participant·e·s et organiser le déplacement, répartir les groupes et les entreprises visées, puis faire le bilan après le salon (contacts, rendez-vous obtenus)"
            ]
          },
          {
            "titre": "Gestion des demandes entrantes",
            "missions": [
              "Qualifier chaque demande : besoin, secteur, budget, délai, faisabilité",
              "Tracer chaque demande dans Notion (origine, statut, suite donnée) et analyser les canaux qui en génèrent le plus"
            ]
          },
          {
            "titre": "Campagnes de mailing",
            "missions": [
              "Construire et segmenter les listes de contacts (anciens clients, contacts de salons, prospects, partenaires)",
              "Rédiger les mails (réactivation de la base clients, présentation d'une offre, invitation à un événement) et créer les visuels associés",
              "Envoyer, suivre les ouvertures et les réponses, relancer et transmettre les réponses positives"
            ]
          },
          {
            "titre": "Indicateurs à suivre et à transmettre au·à la Responsable Marketing",
            "missions": [
              "Nombre de demandes entrantes et leur origine",
              "Leads générés par salon et par campagne",
              "Taux de conversion en premier rendez-vous, puis en étude signée"
            ]
          },
          {
            "titre": "Activité Commerciale",
            "missions": [
              "Assister à des premiers rendez-vous et à des propositions commerciales pour mieux connaître le métier et apporter ce regard au marketing",
              "En renfort, si tou·te·s les chargé·e·s d'affaires sont surchargé·e·s et qu'iel est formé·e au suivi d'études : suivre une mission et en mener les réunions comme un·e chargé·e d'affaires",
              "Accompagner les chargé·e·s d'affaires sur les salons pour être au contact des clients",
              "Remonter au pôle Marketing les retours terrain (besoins, objections, secteurs) pour faire évoluer la stratégie, les offres et les supports"
            ]
          },
          "Les premiers rendez-vous et la rédaction des propositions commerciales restent le rôle des chargé·e·s d'affaires. Le suivi de mission reste une exception, quand l'Activité Commerciale manque de disponibilité."
        ],
        "disponibilite": "Le·a Chargé·e Marketing × Activité Commerciale doit être disponible 8h par semaine en moyenne, avec des variations selon la charge commerciale (présence aux rendez-vous et propositions commerciales, salons, suivi de mission en renfort) et les temps forts du mandat (RFP, salons). Un minimum de 5h par semaine est requis pour avancer ses projets, réaliser ses contenus et assister aux réunions du pôle."
      },
      {
        "id": "responsable-marketing",
        "label": "Responsable Marketing",
        "resume": [
          "En tant que Responsable Marketing, votre but est de construire une stratégie marketing cohérente avec la stratégie commerciale de N7 Consulting, puis de la piloter et de la faire évoluer tout au long du mandat. Vous avez sous votre responsabilité trois membres : un·e Chargé·e Marketing × Activité Commerciale et deux Chargé·e·s Marketing (l'un·e orienté·e Communication & Design, l'autre orienté·e Actions marketing).",
          "Votre rôle est d'abord un rôle de pilotage : organiser le pôle, répartir les tâches, suivre les projets et rendre des comptes au bureau. Formé·e au marketing et doté·e d'une bonne connaissance de l'Activité Commerciale, vous challengez les projets des chargé·e·s et apportez un regard critique sur leur pertinence, leur cible et leurs résultats."
        ],
        "objectifs": [
          "Construire la stratégie marketing du mandat, alignée sur la stratégie commerciale, et en assurer le suivi",
          "Piloter le pôle Marketing : organisation, répartition des tâches, suivi de l'avancement des projets",
          "Garantir la qualité des projets et des contenus en challengeant le travail des chargé·e·s",
          "Rendre compte au bureau de manière régulière et chiffrée",
          "Améliorer en continu les process du pôle"
        ],
        "missions": [
          {
            "titre": "Stratégie",
            "missions": [
              "Construire la stratégie marketing du mandat (axes, objectifs, KPI) et la faire valider par le bureau",
              "Mener des revues de stratégie pour ajuster les axes et les actions en fonction des résultats"
            ]
          },
          {
            "titre": "Pilotage et gestion de projets",
            "missions": [
              "Organiser et animer les réunions du pôle",
              "Répartir les tâches et les projets entre les membres selon leurs orientations",
              "Suivre l'avancement des projets et des plans de com dans Notion et lever les blocages",
              "Challenger chaque projet : cadrage, cible, pertinence, résultats attendus et obtenus"
            ]
          },
          {
            "titre": "KPI et reporting",
            "missions": [
              "Mettre à jour chaque semaine les KPI de la stratégie et en rendre compte au bureau",
              "Mettre à jour chaque mois les KPI globaux du pôle",
              "Rédiger et transmettre au bureau les comptes rendus du pôle"
            ]
          },
          {
            "titre": "Qualité et coordination",
            "missions": [
              "Faire des revues de process avec le pôle Qualité",
              "Communiquer avec les autres pôles concernant les projets marketing qui les impliquent",
              "Être l'intermédiaire entre l'Activité Commerciale et le pôle Marketing, notamment sur le périmètre commercial du·de la Chargé·e Marketing × Activité Commerciale",
              "Être le·a référent·e marketing du mandat et représenter le pôle auprès du bureau"
            ]
          },
          {
            "titre": "Rythme de pilotage",
            "missions": [
              "Chaque semaine : réunion de pôle et suivi des projets (pôle Marketing)",
              "Chaque semaine : mise à jour des KPI de la stratégie et compte rendu (bureau)",
              "Chaque mois : mise à jour des KPI globaux (bureau)",
              "Régulièrement : revue de stratégie (bureau) et revue de process (pôle Qualité)"
            ]
          }
        ],
        "disponibilite": "Charge de travail : 14h par semaine. Le poste de Responsable Marketing est caractérisé par la construction et le pilotage de la stratégie marketing, avec des rendez-vous fixes (réunion de pôle et KPI chaque semaine, KPI globaux chaque mois). En tant que garant·e de l'image de la Junior, iel doit avoir un regard sur tout contenu destiné aux différentes cibles et pouvoir donner son avis à tout moment. _________________________________________________________________________________ Auteur : Grégoire Cendré – Responsable Marketing – Mandat 49 – 2026/2027"
      }
    ]
  },
  "panel-presidences": {
    "presentation": {
      "resume": "La présidence dirige la Junior-Entreprise et en est légalement responsable, au civil comme au pénal. Elle fixe le cap avec le bureau, s’assure que chaque pôle avance vers les objectifs du mandat et représente N7 Consulting auprès de l’école, des partenaires et de la CNJE, la confédération qui regroupe les Junior-Entreprises.",
      "sections": [
        {
          "titre": "Définir et suivre la stratégie",
          "points": [
            "Construire le plan d’action en début de mandat avec la nouvelle équipe, dans la continuité de la stratégie sur trois ans.",
            "Traduire cette stratégie en objectifs mesurables (méthode OKR) et faire le point chaque trimestre.",
            "Analyser l’environnement et les risques, puis prendre les décisions importantes avec le bureau."
          ]
        },
        {
          "titre": "Représenter N7 Consulting",
          "points": [
            "Entretenir les relations avec l’administration de l’école, les partenaires et les autres associations de l’ENSEEIHT.",
            "Faire le lien avec la CNJE : assemblées, congrès et réunions de suivi tous les deux mois.",
            "Participer à l’organisation des événements et aux candidatures aux prix."
          ]
        },
        {
          "titre": "Animer l’équipe",
          "points": [
            "Échanger régulièrement avec chaque membre et veiller à son bien-être.",
            "S’assurer que les pôles travaillent bien ensemble et gérer les situations de crise."
          ]
        },
        {
          "titre": "Notre raison d’être",
          "points": [
            "« Incarner l’innovation et l’engagement avec responsabilité pour concevoir des projets porteurs de sens à notre écosystème »."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "president",
        "label": "Président·e",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, vous êtes président. Vous êtes le responsable légal (civil et pénal) de la structure, de son rayonnement et de sa pérennité. Vous avez sous votre responsabilité une équipe d’une vingtaine d’administrateurs et l’ensemble des adhérents. Vous êtes garant de la stratégie et du pilotage de la structure ainsi que des relations externes."
        ],
        "objectifs": [
          "Bien-être et accomplissement de chaque membre",
          "Application et suivi de la stratégie définie",
          "Efficience de chaque pôle",
          "Bonne image de la structure auprès des acteurs extérieurs"
        ],
        "missions": [
          "Garder des contacts réguliers avec nos partenaires, l’administration et la CNJE",
          "Être porte parole de la CNJE au sein de la structure et s’assurer de la participation à toutes les AGP",
          "Réaliser le plan d’action en début de mandat avec la nouvelle équipe",
          "Suivre la stratégie tout au long du mandat avec le Responsable Qualité",
          "Garder des contacts réguliers avec les autres clubs et associations de l’ENSEEIHT",
          "Être co-responsable de l’organisation des événements et de la réalisation des prix.",
          "Communiquer régulièrement avec chaque membre de la Junior-Entreprise",
          "Participer aux CA JET (une fois tous les trois mois)",
          "Réaliser des réunions régulières avec notre suiveur CNJE (une fois tous les deux mois)"
        ],
        "disponibilite": "Environ 2 heures par jour. Il est demandé au président d’avoir une forte disponibilité durant toute l’année afin d’assurer les missions propres à son poste et celles en lien avec le bureau et l’activité globale de la structure."
      }
    ]
  },
  "panel-qualite": {
    "presentation": {
      "resume": "Le pôle Qualité vérifie que la Junior-Entreprise respecte les règles et l’aide à mieux fonctionner. Concrètement, il corrige les documents de chaque étude, contrôle les pièces comptables, suit les indicateurs de tous les pôles et prépare les deux audits de la structure : celui de la CNJE, nécessaire pour garder la marque Junior-Entreprise, et celui de la norme ISO 9001.",
      "sections": [
        {
          "titre": "Contrôler les études",
          "points": [
            "Corriger les documents avant leur signature, en moins de 24 h : convention d’étude, cahier des charges, récapitulatif de mission.",
            "Vérifier la déontologie : l’étude doit avoir un lien avec la formation et l’intervenant·e doit rester libre d’organiser son travail.",
            "Auditer chaque étude dans la semaine qui suit sa clôture, avant l’archivage du dossier."
          ]
        },
        {
          "titre": "Contrôler les pièces comptables et la communication",
          "points": [
            "Vérifier les factures, les bulletins de versement et les notes de frais édités avec la Trésorerie.",
            "Relire les publications du Marketing avant leur mise en ligne."
          ]
        },
        {
          "titre": "Améliorer le fonctionnement des pôles",
          "points": [
            "Faire vivre le système de management par la qualité (SMQ) : des processus écrits, un pilote pour chacun et des indicateurs, pour ne rien perdre au changement de mandat.",
            "Suivre les indicateurs (KPI) avec chaque pôle et chercher des solutions quand un résultat baisse.",
            "Revoir les processus tous les six mois et traiter les non-conformités."
          ]
        },
        {
          "titre": "Préparer les audits",
          "points": [
            "Audit-Conseil CNJE : cadre légal, stratégie, activité commerciale, ressources humaines et trésorerie.",
            "Audit ISO 9001 : une certification volontaire, sur un cycle de trois ans.",
            "Organiser un audit blanc avant chaque audit officiel."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "charge-qualite",
        "label": "Chargé·e Qualité",
        "resume": [
          "Dans le cadre de la gestion interne de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, le Chargé Qualité est responsable du respect de la déontologie des études et de la qualité de notre activité commerciale. Il fait partie du pôle qualité composé également d’un Responsable Qualité. L’objectif du pôle est d’assurer un déroulement de notre activité conforme aux règles et aux exigences imposées par la CNJE et son cadre légal, mais aussi d’optimiser les performances notre structure. Rattaché au Responsable Qualité, sans siéger au bureau, le Chargé Qualité réalise la moitié des corrections des documents en Activité Commerciale (une étude sur deux) et, pour ces études, la vérification des pièces comptables, l’audit des études terminées et de leur déontologie. Il est également référent des pôles RH, RFP, Marketing, Gestion matérielle et DSI, dont il pilote la performance."
        ],
        "objectifs": [
          "Assurer que les documents contractuels soient irréprochables",
          "Assurer la veille de la déontologie des études",
          "Prévenir les erreurs en suivi d’études",
          "Être garant du cadre légal de la structure",
          "S’assurer que la structure soit prête pour les différents audits"
        ],
        "missions": [
          "Corriger une étude sur deux, en alternance avec le Responsable Qualité (documents de suivi de projet et déontologie des études), en moins de 24h suivant l’envoi du mail du Chargé d’Affaires",
          "Piloter les KPI des pôles dont il est référent : vérifier le remplissage, communiquer et réfléchir avec chaque pôle sur sa performance afin de mettre en place les actions pertinentes",
          "Pour les études qu’il a corrigées : auditer l’étude terminée dans un délai d’une semaine après sa clôture et vérifier la justesse des pièces comptables (factures, BV…)",
          "Assister aux réunions bi-mensuelles de chacun des pôles dont il est référent, s’assurer qu’elles ont bien lieu, et y suivre et traiter les non-conformités",
          "Participer à la mise en place du SMQ, aux revues de processus bi-annuelles et aux réunions OKR et KPI trimestrielles",
          "Participer à la préparation des audits CNJE et ISO 9001, pilotés par le Responsable Qualité",
          "Être toujours à la page concernant les dernières modifications du cadre légal"
        ],
        "disponibilite": "Volume horaire variable selon l’activité, plus élevé en période d’audit. Le Chargé Qualité doit avoir une forte disponibilité durant toute l’année afin d’être réactif et efficace lors de la correction des documents dans le but d’assurer une expérience client optimale et limiter les délais. Il est nécessaire de maintenir une correction en-dessous des 24h suivant l’envoi d’un mail d’un Chargé d’Affaires."
      },
      {
        "id": "responsable-qualite",
        "label": "Responsable Qualité",
        "resume": [
          "Dans le cadre de la gestion interne de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, le Responsable Qualité pilote la performance et contrôle l’ensemble des pôles de la Junior-Entreprise.",
          "Membre du bureau, il est également en étroite collaboration avec le Responsable des études. L’objectif du pôle qualité est d’assurer le respect de la déontologie de notre activité ainsi que d’optimiser la performance de la structure.",
          "Il est donc en charge du SMQ (Système de Management par la Qualité) notamment à travers la gestion des KPI, des processus et du suivi du plan d’actions de son mandat (méthode OKR)."
        ],
        "objectifs": [
          "Assurer la conformité du SMQ aux exigences de la norme CNJE et de la norme ISO 9001",
          "Assurer le maintien de l’intégrité du SMQ lors de modifications éventuelles",
          "Assurer le suivi et l’analyse de la performance de chaque pôle",
          "Vérifier que chaque processus délivre les résultats attendus",
          "Sensibiliser l’ensemble des administrateurs au SMQ",
          "S’assurer de la promotion de l’orientation client à tous les niveaux de l’organisme",
          "Préparer l’audit CNJE et l’audit ISO9001",
          "Assurer une bonne communication au sein du pôle qualité",
          "Assurer la conformité de la structure à toutes les contraintes (légales, réglementaires, juridiques…)"
        ],
        "missions": [
          {
            "t": "Au niveau de la structure",
            "sous": [
              "Piloter les KPI : vérifier le remplissage, communiquer et réfléchir avec chaque pôle sur leur performance afin de permettre une bonne analyse et des actions pertinentes à mettre en place",
              "Gérer la mise en place des audits de certification et internes : CNJE et ISO9001",
              "Réaliser les réunions objectifs trimestrielles avec les membres du mandat conjointement avec le président et le VP",
              "Suivre et traiter les non-conformités dans une optique d’amélioration continue",
              "Assister aux réunions bi-mensuelles de chacun des pôles dont il est référent et s’assurer qu’elles ont bien lieu"
            ]
          },
          {
            "t": "Au niveau du bureau",
            "sous": [
              "Réaliser une revue de direction en double mandat avant les audits",
              "Réaliser des revues de processus bi-annuelles",
              "Réaliser des réunions OKR trimestrielles (aussi appelées revues de l’outil de pilotage)",
              "Réaliser des réunions KPI trimestrielles",
              "Organiser des réunions bureau hebdomadaires"
            ]
          },
          {
            "t": "Au niveau du pôle",
            "sous": [
              "Corriger une étude sur deux, en alternance avec le Chargé Qualité (documents contractuels et déontologie liée à l’activité commerciale), en moins de 24h suivant l’envoi du mail du Chargé d’Affaires",
              "Pour les études qu’il a corrigées : auditer l’étude terminée dans un délai d’une semaine après sa clôture et vérifier la justesse des pièces comptables (factures, BV…)"
            ]
          }
        ],
        "disponibilite": "Volume horaire variable selon l’activité, plus élevé en période d’audit. Les corrections doivent être rendues en moins de 24h suivant l’envoi du mail du Chargé d’Affaires. Il est demandé au Responsable Qualité d’avoir une forte disponibilité durant toute l’année afin d’assurer les missions propres à son poste et celles en lien avec le bureau et l’activité globale de la structure. A l’approche des audits, le temps alloué à la structure augmente de façon importante."
      }
    ]
  },
  "panel-rh": {
    "presentation": {
      "resume": "Le pôle RH s’occupe des personnes et de la vie de l’association. Il recrute et forme le futur mandat, veille à la cohésion de l’équipe et gère le pool d’intervenants, c’est-à-dire les étudiant·e·s qui réalisent les études. Il tient aussi la partie administrative et légale : statuts, assemblées générales, conseils d’administration et archives.",
      "sections": [
        {
          "titre": "Recruter et former le mandat",
          "points": [
            "Organiser le RFP, le recrutement et la formation des nouveaux membres : profils recherchés, événements, sélection et passation.",
            "Proposer des formations techniques et aux soft skills, pour les membres comme pour les intervenants.",
            "Garder à jour les fiches de poste et les books de passation."
          ]
        },
        {
          "titre": "Faire vivre l’équipe",
          "points": [
            "Organiser les événements de cohésion et le team building.",
            "Suivre la motivation de chacun·e et intervenir en cas de tension.",
            "Faire circuler l’information entre les pôles."
          ]
        },
        {
          "titre": "Gérer les intervenants et les alumni",
          "points": [
            "Tenir à jour la base des intervenants et vérifier que leurs dossiers sont conformes.",
            "Aider Acti’Co à définir le profil recherché, analyser les CV et mener les entretiens de motivation.",
            "Suivre les intervenants pendant leurs études et faire connaître ces missions aux étudiant·e·s.",
            "Animer le réseau des anciens : newsletter, interviews, formations et événements."
          ]
        },
        {
          "titre": "Tenir le cadre administratif et légal",
          "points": [
            "Préparer et animer les conseils d’administration chaque semaine et les assemblées générales, puis rédiger les comptes-rendus.",
            "Mettre à jour les statuts et le règlement intérieur, et faire les déclarations en préfecture.",
            "Archiver les documents officiels en respectant les durées de conservation."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "charge-rh",
        "label": "Chargé·e RH",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior‑Entreprise de l’ENSEEIHT, vous êtes Chargé·e des Ressources Humaines. Vous êtes membre du pôle Ressources Humaines et participez à la gestion et au développement du capital humain de la structure.",
          "Votre rôle porte à la fois sur :",
          "la gestion et l’animation du réseau alumni,",
          "la gestion du Pool Intervenants,",
          "la participation au recrutement et à la formation des membres.",
          "maintien de la satisfaction et de la motivation et organisation d’évènements",
          "Vous contribuez ainsi à améliorer l’expérience des intervenants, renforcer le sentiment d’appartenance des membres et assurer la pérennité de la Junior‑Entreprise."
        ],
        "objectifs": [
          "Assurer la pérennité inter-mandat",
          "Renforcer le sentiment d’appartenance à N7 Consulting",
          "Assurer une bonne image de la structure auprès des étudiant·e·s et des intervenant·e·s",
          "Participer au recrutement du nouveau mandat",
          "Gérer et animer le Pool Intervenants",
          "Sélectionner les intervenants adaptés aux études",
          "Assurer le suivi et le bien‑être des intervenants",
          "Participer à la formation et à la montée en compétences des membres"
        ],
        "missions": [
          {
            "titre": "Gestion des alumni",
            "missions": [
              "Travail de recherche afin de compléter la base de données alumni",
              "Prendre contact avec les alumni pour interviews, formations, opportunités commerciales ou stages",
              "Communiquer sur les réseaux alumni",
              "Organiser des événements de cohésion impliquant administrateurs et alumni",
              "Envois de la NewsLetter et du Rapport PPP"
            ]
          },
          {
            "titre": "Gestion du Pool Intervenants",
            "missions": [
              "Mettre à jour et organiser la base de données des intervenants",
              "Participer à la définition des profils recherchés pour les études",
              "Participer à la sélection des intervenants (analyse des CV et entretiens de motivation)",
              "Assurer le suivi et le bien‑être des intervenants tout au long des études",
              "Contribuer à élargir le public étudiant intéressé par les missions d’intervenant"
            ]
          },
          {
            "titre": "Formation et développement des compétences",
            "missions": [
              "Proposer et organiser des formations ou ateliers pour les membres et intervenants",
              "Participer à la prospection de partenaires ou alumni pour intervenir lors de formations",
              "Contribuer à la montée en compétences des membres de la Junior‑Entreprise",
              "S’assurer que les fiches de postes et book de passation sont à jour"
            ]
          },
          {
            "titre": "Recrutement et vie interne",
            "missions": [
              "Participer à l’organisation du RFP avec le reste du pôle",
              "Participer à la définition des profils recherchés",
              "Aider à la coordination des actions liées au recrutement",
              "Organiser des événements favorisant la cohésion interne et le team building"
            ]
          }
        ],
        "disponibilite": "La disponibilité horaire du poste varie en fonction de l’activité de la Junior‑Entreprise. En moyenne, le poste demande environ 3 heures hebdomadaires en période creuse et peut monter jusqu’à 8 heures par semaine lors des périodes plus chargées, notamment lors : du RFP, des sélections d’intervenants, de l’organisation de formations ou d’événements internes. Le ou la Chargé·e RH doit également rester disponible pour organiser les entretiens avec les candidats intervenants, répondre aux sollicitations des membres du mandat et assurer un suivi régulier du Pool Intervenants."
      },
      {
        "id": "secretaire-general",
        "label": "Secrétaire Général·e",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting, la Junior-Entreprise de l’ENSEEIHT, vous êtes Secrétaire Général·e. Vous êtes responsable des processus « Cadre Légal et Règlementaire » et « Gestion des Ressources Humaines », vous avez donc pour responsabilité la gestion associative et administrative de l’équipe. Vous êtes en charge de la cohésion et de la communication entre les membres et avez pour mission d’organiser le recrutement et la formation du futur mandat afin d’assurer une passation de connaissances efficace."
        ],
        "objectifs": [
          "Gestion de la vie quotidienne de la J.E.",
          "Suivi du cadre légal de la structure",
          "Gestion administrative de la J.E.",
          "Épanouissement des membres au sein des projets de la J.E.",
          "Communication saine et efficace entre les pôles",
          "Recrutement impartial et transparent du futur mandat",
          "Transmission de l’ensemble des connaissances de la J.E. au fil des années",
          "Amélioration de l’image de la J.E. au sein de l’école"
        ],
        "missions": [
          "Préparer, Diriger et suivre les conseils d’administration hebdomadaires",
          "Préparer, Diriger et déclarer en préfecture les Assemblées Générales",
          "Suivre l’évolution des Statuts et du Règlement Intérieur et entreprendre les démarches légales nécessaires (respectivement vote en AGE ou vote en CA)",
          "Suivre l’archivage des documents associatifs et administratifs de la structure",
          {
            "t": "Organiser les différentes étapes du RFP",
            "sous": [
              "Définir les profils recherchés en cohérence avec la stratégie de N7 Consulting",
              "Planifier les différents événements",
              "Coordonner les différentes actions menées par les acteurs du RFP",
              "Organiser la communication des événements avec l’aide du pôle communication",
              "Gérer les coûts du processus avec l’aide du pôle Trésorerie",
              "Coordonner la formation des candidats admis afin de permettre une passation efficace"
            ]
          },
          "Organiser des événements de cohésion et activités de Team Building avec le mandat pour renforcer l’esprit d’équipe et le sentiment d’appartenance des membres au sein de leur pôle et de la J.E..",
          "Mettre en place une relation de confiance avec les membres et intervenir pour remotiver ou apaiser les tensions en cas de besoin."
        ],
        "disponibilite": "Le poste de Secrétaire Général·e à de nombreuses missions à réaliser. Il doit passer un minimum de 3 heures par semaine pour veiller à l’organisation et au suivi des Conseils d’administration hors période RFP. Durant le RFP, il doit passer un minimum de 12h par semaine pour l’organisation des différentes étapes. Il doit être joignable à tout moment et doit vérifier quotidiennement l’ensemble des informations sur Slack afin de se tenir au courant et participer à l’avancement des projets de la structure."
      }
    ]
  },
  "panel-tresorerie": {
    "presentation": {
      "resume": "Le pôle Trésorerie gère l’argent de la Junior-Entreprise et veille à sa stabilité financière. Il facture les clients, rétribue les intervenants, règle les dépenses, construit le budget du mandat et déclare les cotisations et les impôts. Toute entrée ou sortie d’argent passe par lui.",
      "sections": [
        {
          "titre": "Encaisser et payer",
          "points": [
            "Éditer les factures des études : acompte, facture intermédiaire et solde, puis suivre leur paiement.",
            "Éditer les bulletins de versement (BV), qui rétribuent les intervenants une fois le client payé et le rapport pédagogique rendu.",
            "Payer les fournisseurs et rembourser les notes de frais des membres, sur justificatifs."
          ]
        },
        {
          "titre": "Piloter le budget",
          "points": [
            "Construire le budget prévisionnel en début de mandat, en accord avec la stratégie.",
            "L’actualiser au fil des projets et suivre ce que l’on nous doit et ce que nous devons.",
            "Présenter les décisions financières au conseil d’administration et les faire voter."
          ]
        },
        {
          "titre": "Tenir la comptabilité et déclarer",
          "points": [
            "Enregistrer chaque opération et préparer la clôture des comptes avec l’expert-comptable, Rydge.",
            "Déclarer les cotisations sociales à l’URSSAF chaque mois.",
            "Déclarer la TVA chaque mois, puis l’impôt sur les sociétés et les autres déclarations annuelles.",
            "Archiver les pièces comptables pendant dix ans."
          ]
        },
        {
          "titre": "Éviter les erreurs et la fraude",
          "points": [
            "Faire vérifier chaque document par une deuxième personne, avec l’aide du pôle Qualité.",
            "Comparer chaque mois les comptes avec les relevés de la banque (état de rapprochement bancaire, ERB)."
          ]
        }
      ]
    },
    "postes": [
      {
        "id": "tresorier",
        "label": "Trésorier·e",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting– la Junior-Entreprise de l’ENSEEIHT– le trésorier·e est, avec le président·e, civilement et pénalement responsable de la gestion de l’association.",
          "Membre du bureau, il ou elle est le ou la responsable du pôle trésorerie et il ou elle est chargé·e de la gestion financière de la structure."
        ],
        "objectifs": [
          "Veiller à la stabilité financière de la Junior.",
          "Assurer l’efficience du pôle trésorerie.",
          "Piloter la stratégie via la gestion du budget.",
          "Impliquer l’ensemble des membres de la Junior dans la trésorerie.",
          "Suivre les dettes et créances.",
          "Emission des documents comptables et contrôle des écritures."
        ],
        "missions": [
          "Emettre les pièces comptables, les déclaratifs sociaux et fiscaux et de les archiver.",
          "Effectuer les paiements, suivre les paiements clients et encaisser les chèques.",
          "Emettre et vérifier l’ERB mensuel.",
          "Mettre à jour le tableau de suivi.",
          "Participer à la clôture comptable en coopération avec l’expert-comptable.",
          "Éditer le budget prévisionnel en lien à la stratégie en début de mandat.",
          "Suivre et actualiser le budget avec le plan d’actions.",
          "Accéder aux comptes bancaires de l’association, gérer les fonds et les placements.",
          "Participer au RFP en dispensant des formations couvrant l’ensemble des bases de la trésorerie et en compléter le book de passation Trésorier·e.",
          "Communiquer et faire voter les décisions prises auprès du Conseil d’Administration."
        ],
        "disponibilite": "Cela peut varier de 15 à 25h par semaine, selon les périodes d’activité."
      },
      {
        "id": "vice-tresorier",
        "label": "Vice-Trésorier·e",
        "resume": [
          "Dans le cadre du développement de l’activité de N7 Consulting – la Junior-Entreprise de l’ENSEEIHT – le vice trésorier·e est chargé de se tenir au courant de la comptabilité de la Junior. Il fait partie du pôle trésorerie."
        ],
        "objectifs": [
          "Tenir à la comptabilité de la Junior à jour en transmettant les documents à l’experte-comptable",
          "Assurer la pérennité financière de la Junior par la comptabilité.",
          "Assurer la bonne réalisation de la clôture comptable avec l'expert-comptable.",
          "Permettre le double contrôle interne grâce à l’ERB, au lettrage et aux vérifications."
        ],
        "missions": [
          "Saisir les différentes pièces comptables en comptabilité, lettrer les comptes fournisseurs.",
          "Vérifier les factures clients et les bulletins de versement édités par le trésorier.",
          "Editer l’ERB mensuel.",
          "Vérifier et signer les notes de frais.",
          "Participer à l’édition du budget avec les autres membres du pôle. -  Conduire la clôture comptable.",
          "Communiquer avec l’expert-comptable pour toutes questions.",
          "S’auto-former à l’aide du book de passation Vice-Trésorier.ière et du book technique.",
          "Prendre part au RFP en dispensant des formations et compléter le book de passation Vice-Trésorier·e et le book technique."
        ],
        "disponibilite": "En moyenne 4h par semaine, selon les périodes et l’activité."
      }
    ]
  }
};

export function contentOf(serviceId) {
  return POLE_CONTENT[serviceId] || { presentation: null, postes: [] };
}
