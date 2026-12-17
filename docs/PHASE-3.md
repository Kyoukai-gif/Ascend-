# Phase 3 — Dashboard connecté et création de cours

## Contenu livré

- **Modèles Prisma** : `Subject`, `Course`, `Chapter` (contenu, résumé, notions
  clés, faits, objectifs — JSON validés, progression par chapitre).
- **Analyseur local déterministe** (`services/analyzer.ts`) : détection du titre,
  de la matière probable (mots-clés), des sections/chapitres, des définitions
  (« X est… »), des dates et chiffres. Aucun contenu inventé — tout est extrait
  du texte de l'utilisateur. L'IA Mistral prendra le relais en Phase 9 derrière
  la même interface, avec un badge « Analyse IA ».
- **API** : `POST /api/courses/analyze`, `POST /api/courses`,
  `GET /api/courses`, `GET /api/courses/:id`, `DELETE /api/courses/:id`,
  `PATCH /api/courses/:courseId/chapters/:chapterId`, `GET /api/dashboard` —
  toutes protégées et limitées aux données du propriétaire.
- **Frontend** :
  - **Mes cours** : liste réelle (progression par cours), création, suppression avec confirmation ;
  - **Créer un cours** : collage du texte → analyse → écran de correction (titre,
    matière, résumés éditables + avertissements d'ambiguïté) → validation → fiche du cours ;
  - **Fiche cours** : progression, chapitres cliquables ;
  - **Vue chapitre** : contenu, notions clés, dates/chiffres repérés,
    « marquer comme terminé » (persisté), navigation chapitre suivant ;
  - **Dashboard** : données réelles (`/api/dashboard`) — cours en cours avec
    progression, « Continuer » mène au cours, statistiques réelles ;
    XP et série affichent « — » jusqu'à la Phase 5 (rien d'inventé).

## Règle : tous les boutons ouvrent quelque chose

Aucun bouton décoratif : chaque bouton de l'application déclenche une action
réelle (navigation, appel API, états de chargement et messages d'erreur).
Les modules des phases futures affichent explicitement leur phase.

## Vérifier

```bash
npm run db:push --workspace @ascend/api   # met à jour la base (Subject, Course, Chapter)
npm run dev:api & npm run dev:web
```

Parcours testé : démo → analyse d'un texte → création du cours → chapitre
« terminé » → dashboard mis à jour (progression 50 %, prochain chapitre).
