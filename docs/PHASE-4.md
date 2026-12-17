# Phase 4 — Parcours pédagogiques et moteur d'exercices

## Contenu livré

- **Modèles Prisma** : `Exercise` (type, énoncé, options, réponse, explication,
  difficulté, notion « skill ») et `ExerciseAttempt` (historique des tentatives).
- **Générateur local d'exercices** (`services/exerciseGenerator.ts`) : dérivé
  des notions RÉELLES du chapitre — QCM (définitions + distracteurs du même
  cours), vrai/faux (associations justes et croisées), texte à trous (phrase du
  cours avec la notion masquée). Aucun contenu inventé ; badge explicite.
  L'IA Mistral prendra le relais en Phase 9 derrière la même interface.
- **Correction serveur** : la bonne réponse n'est jamais envoyée au client avant
  la validation ; réponses courtes normalisées (accents, casse, ponctuation) et
  acceptées si le fond est correct.
- **API** : `GET /api/chapters/:id/exercises` (génère au premier accès),
  `POST /api/exercises/:id/attempt`, `GET /api/review` (points à retravailler).
- **Frontend** :
  - **Player d'exercices** : une question à la fois, barre de progression,
    correction immédiate (vert/rouge + explication + confusion fréquente),
    bilan final avec score et notions ratées ;
  - **Page Exercices** : « À retravailler » réel (notions manquées, dédupliquées)
    + entraînement par cours/chapitre ;
  - **Page Apprendre** : parcours en cours, entraînement, progression globale ;
  - **Fiche cours** : bouton « S'entraîner » sur chaque chapitre.

## Vérifier

```bash
npm run db:push --workspace @ascend/api   # ajoute Exercise et ExerciseAttempt
npm run dev:api & npm run dev:web
```

E2E testé : chapitre avec notions → 2 exercices générés (QCM + texte à trous) →
tentative erronée enregistrée → notion présente dans « À retravailler ».
