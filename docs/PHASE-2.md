# Phase 2 — Authentification, sessions et profil

## Contenu livré

- **Base de données (Prisma)** : modèles `User`, `UserSettings`, `Session`.
  SQLite en local (`file:./dev.db`, aucune installation requise) ; passage à
  PostgreSQL en production = changer le provider + `DATABASE_URL`, sans toucher
  aux modèles.
- **Sécurité** :
  - mots de passe hachés avec scrypt (sel aléatoire, vérification en temps constant) ;
  - sessions en base : token aléatoire, seul le SHA-256 est stocké, cookie httpOnly/SameSite=Lax, expiration 30 jours ;
  - validation stricte Zod de toutes les entrées ; messages d'erreur sans fuite d'informations ;
  - `requireAuth` sur les routes protégées ; hash et données internes jamais renvoyés.
- **API** : `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`,
  `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/profile`, `PATCH /api/settings`.
- **Frontend** :
  - page Connexion / Inscription + bouton « Essayer le compte de démonstration » (Léa, données fictives identifiées) ;
  - garde de routes : toute page exige une session, redirection vers `/login` ;
  - page Profil : avatar initiale, prénom modifiable, niveau, badge démo ;
  - page Paramètres : objectif quotidien (20/50/100/200 XP), thème, rappel hebdo, déconnexion — persistés côté serveur ;
  - page Centre d'aide : FAQ réelle de l'application ;
  - le dashboard salue l'utilisateur par son prénom et affiche son objectif réel.

## Ce qui n'est PAS encore fonctionnel (phases suivantes)

Profil : XP, badges, matières suivies (phases 5-7). Les statistiques affichent
explicitement la phase où elles s'activeront — aucune donnée inventée.

## Vérifier

```bash
npm install
npm run db:push --workspace @ascend/api   # crée/met à jour la base locale
npm run dev:api                            # API sur :4000
npm run dev:web                            # App sur :5173
```

Parcours testé de bout en bout : inscription → session → `/me` → modification
profil/paramètres → déconnexion ; connexion démo via le proxy Vite (cookies).
