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

## Voir qui a quel poste, dans quel pôle

```sql
select p.nom as pole, mp.poste_id as poste, u.email, pr.nom_prenom
from public.membre_postes mp
join public.poles p on p.cle = mp.pole_cle
join auth.users u on u.id = mp.user_id
left join public.profils pr on pr.id = mp.user_id
order by p.nom, mp.poste_id, pr.nom_prenom;
```

Les libellés des postes ne sont pas en base : ils sont dans `src/poleContent.js` (liste ci-dessus).
