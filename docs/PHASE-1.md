# Phase 1 — Architecture, design system et navigation

## Contenu livré

- **Monorepo npm** (`apps/web`, `apps/api`) avec scripts racine `dev`, `build`, `typecheck`.
- **Backend** (`apps/api`) : Express + TypeScript, configuration validée par Zod,
  endpoint `GET /api/health` (indique le mode démo), middleware d'erreur central
  sans fuite d'informations internes.
- **Frontend** (`apps/web`) : Vite + React + TypeScript + Tailwind.
- **Design system** : palette de la spec en variables CSS (thème sombre + thème
  clair), composants `Button`, `Card`, `Badge`, `Skeleton`, `Toast`, rayons 16 px,
  ombres discrètes, respect de `prefers-reduced-motion`.
- **Navigation complète** : sidebar desktop (10 entrées + 2 secondaires),
  navigation basse mobile, routes réelles pour chaque entrée.
- **Page d'accueil** : squelette du dashboard, données de démonstration
  explicitement identifiées (aucun chiffre présenté comme réel).

## Ce qui n'est PAS encore fonctionnel (phases suivantes)

Chaque module (cours, parcours, exercices, récompenses, boutique…) affiche
explicitement la phase où il sera livré : aucun faux bouton ni fausse donnée.

## Vérifier

```bash
npm install          # à la racine
npm run build        # compile l'API puis le frontend
npm run dev:api      # API sur http://localhost:4000 (GET /api/health)
npm run dev:web      # App sur http://localhost:5173
```
