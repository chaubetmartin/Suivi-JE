# Attribuer un pôle et un poste à un membre

Dans Supabase (SQL Editor), après avoir exécuté les scripts 016, 017 et 018, une ligne par poste :

```sql
select public.attribuer_poste('adresse@exemple.fr', 'panel-tresorerie', 'tresorier');
select public.attribuer_poste('adresse@exemple.fr', 'panel-dsi', 'dsi');
```

Le membre apparaît alors dans chaque pôle avec son poste sous son nom ; un clic sur lui affiche la description du poste.
La personne doit déjà avoir un compte (s'être connectée une fois).

Pôles : `panel-rh`, `panel-dsi`, `panel-presidences`, `panel-qualite`, `panel-commercial`, `panel-tresorerie`, `panel-marketing`.

Postes (pôle → identifiants) :
- `panel-commercial` : `directeur-technique` (Directeur Technique), `charge-affaires` (Chargé·e d’affaires), `charge-developpement-commercial` (Chargé·e de Développement Commercial), `responsable-etudes` (Responsable Études), `responsable-developpement-commercial` (Responsable du Développement Commercial), `vice-president` (Vice-Président·e)
- `panel-dsi` : `dsi` (DSI)
- `panel-marketing` : `charge-design` (Chargé·e Design), `charge-marketing` (Chargé·e Marketing), `charge-marketing-actico` (Chargé·e Marketing × Activité Commerciale), `responsable-marketing` (Responsable Marketing)
- `panel-presidences` : `president` (Président·e)
- `panel-qualite` : `charge-qualite` (Chargé·e Qualité), `responsable-qualite` (Responsable Qualité)
- `panel-rh` : `charge-rh` (Chargé·e RH), `secretaire-general` (Secrétaire Général·e)
- `panel-tresorerie` : `tresorier` (Trésorier·e), `vice-tresorier` (Vice-Trésorier·e)
