# 13 — Réservation de salles (`rooms`)

Application React + TypeScript de réservation de salles de réunion par créneaux de 30 minutes (8 h – 20 h, 4 h maximum, jusqu'à 30 jours à l'avance), connectée au backend Java Spring Boot de la plateforme EPITA MTI.

---

## Prérequis

- **Node.js 26 LTS** (version définie dans [.nvmrc](./.nvmrc) : `26.13.1`) et **npm** (`npm` uniquement, ni `yarn` ni `pnpm`)
- **Docker & Docker Compose** (pour exécuter le backend Java/PostgreSQL ou le build Nginx de production)
- **Navigateurs Playwright** (Chromium) pour les tests end-to-end

---

## Démarrage rapide

### 1. Backend Java (obligatoire, ne pas modifier)

Depuis le dossier `backend/` à la racine du dépôt :

```bash
cd ../../backend
docker compose up -d
```

- API backend : `http://localhost:8080`
- Documentation Swagger : `http://localhost:8080/swagger-ui/index.html` (OpenAPI JSON : `http://localhost:8080/v3/api-docs`)
- Compte administrateur initial (voir `backend/.env`) : `admin@example.com` / `change-me`

### 2. Frontend React (`frontend/rooms/`)

```bash
nvm use                # lit .nvmrc (ou installer Node 26 via nvm install 26)
npm install
cp .env.example .env   # optionnel : VITE_API_URL vide utilise le proxy Vite /api -> :8080
npm run dev            # http://localhost:5113
```

> En développement et en `preview` sur le port `5113`, [vite.config.ts](./vite.config.ts) proxifie `/api` vers `http://localhost:8080` en supprimant le header `Origin` afin d'éviter le blocage CORS du backend (limité par défaut aux ports `5101–5111`).

---

## Commandes disponibles

| Commande | Effet | URL |
|---|---|---|
| `npm run dev` | Serveur de développement Vite | `http://localhost:5113` |
| `npm run build` | Vérification TypeScript strict (`tsc -b`) + build de production dans `dist/` | — |
| `npm run preview` | Prévisualisation du build `dist/` avec proxy `/api` | `http://localhost:5113` |
| `npm run lint` | Vérification TypeScript (`tsc --noEmit`) + compilation Sass | — |
| `npm run lint:styles` | Vérifie la compilation de `src/styles/main.scss` | — |
| `npm run storybook` | Lance le catalogue de composants isolés | `http://localhost:6006` |
| `npm run build-storybook` | Build statique Storybook dans `storybook-static/` | — |
| `npm run test:e2e` | Lance la suite E2E Playwright (`npx playwright install` requis la 1re fois) | — |

### Build & déploiement Docker (Nginx SPA)

```bash
docker compose up --build -d   # http://localhost:5113
docker compose down
```

[nginx.conf](./nginx.conf) assure le fallback SPA (`try_files $uri $uri/ /index.html;`) pour toutes les routes React Router.

---

## Routes de l'application

Toutes les routes hormis `/login` sont protégées par `<ProtectedRoute />`. Les routes d'administration exigent le rôle `ADMIN` (`adminOnly`) et redirigent un utilisateur `USER` vers `/`.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Authentification par e-mail et mot de passe |
| `/` | `RoomListPage` | Connecté | Catalogue des salles actives avec filtres équipement et capacité |
| `/rooms/:id` | `RoomPlanningPage` | Connecté | Planning journalier par créneaux de 30 min et réservation |
| `/find` | `FindRoomPage` | Connecté | Recherche de salles disponibles pour un créneau et réservation directe |
| `/me` | `MyBookingsPage` | Connecté | Liste, modification et annulation des réservations à venir |
| `/admin` | `RoomAdminPage` | `ADMIN` | CRUD des salles et suivi des taux d'occupation |
| `/users` | `UsersAdminPage` | `ADMIN` | CRUD complet des utilisateurs (liste paginée, recherche, création, édition, suppression) |

---

## Architecture & Contrat des composants UI

```text
frontend/rooms/
├── .nvmrc                       # Node 26 LTS (26.13.1)
├── .env.example                 # Exemple de configuration (VITE_API_URL)
├── .storybook/
│   ├── main.ts                  # Configuration Storybook (@storybook/react-vite, a11y, docs)
│   └── preview.tsx              # Décorateur <MemoryRouter> + import main.scss
├── e2e/
│   ├── existing-flows.spec.ts   # Parcours salles, planning, recherche, mes réservations, admin
│   ├── auth.spec.ts             # Persistance JWT, intercepteur 401/refresh concurrent, expiration
│   └── users-crud.spec.ts       # Cycle CRUD complet utilisateurs et contrôle d'accès
└── src/
    ├── api/                     # Client HTTP + services alignés sur Swagger
    │   ├── client.ts            # Fetch wrapper, tokens localStorage, intercepteur 401 & file d'attente
    │   ├── auth.api.ts
    │   ├── rooms.api.ts
    │   ├── bookings.api.ts
    │   └── users.api.ts
    ├── components/
    │   ├── layout/              # Layout, AuthLayout, PageHeader, ProtectedRoute
    │   └── ui/                  # Composants UI génériques et métier autoporteurs
    ├── constants/               # Libellés d'équipements partagés
    ├── context/
    │   └── AuthContext.tsx      # Session JWT, restauration /api/auth/me, login/logout
    ├── pages/                   # Assemblage pur de composants (ZÉRO CSS/SCSS/className/style)
    ├── styles/
    │   ├── _tokens.scss         # Variables couleurs, espacements, rayons, ombres, breakpoints
    │   ├── _field-base.scss     # Mixins de champs accessibles partagés
    │   └── main.scss            # Uniquement reset global, tokens et typographie de base
    ├── types/                   # Interfaces TypeScript alignées sur les DTOs OpenAPI
    ├── App.tsx                  # Déclaration des routes React Router v8
    └── main.tsx                 # <BrowserRouter> + <AuthProvider>
```

### Contrat d'un composant UI autoporteur

Chaque composant dans `src/components/ui/<NomComposant>/` et `src/components/layout/<NomComposant>/` suit strictement la même structure :

- `<NomComposant>.tsx` : props typées explicitement via `interface`/`type`, accessibilité WCAG AA (`htmlFor`, `useId()`, `aria-invalid`, `aria-describedby`, `role="alert"` / `role="status"`, navigation clavier).
- `<NomComposant>.module.scss` : styles encapsulés via CSS Modules, alimentés par `src/styles/_tokens.scss`.
- `<NomComposant>.stories.tsx` : stories au format CSF 3 (`@storybook/react-vite`) couvrant les variantes et états (défaut, erreur, désactivé, chargement/vide, lien).
- `index.ts` : réexportation propre du composant et de ses types.

Les pages dans `src/pages/` n'importent aucun fichier `.scss`/`.css`, n'utilisent aucun style en ligne et n'appliquent aucun `className` direct.

---

## Démarche de refactoring suivie

1. **Phase 1 — Filets de sécurité & outillage** : vérification de `.nvmrc`, installation de Playwright (`e2e/existing-flows.spec.ts` figé sur les mocks avant toute retouche) et de Storybook (`@storybook/react-vite`) avec `<MemoryRouter>` dans `.storybook/preview.tsx`.
2. **Phase 2 — Extraction de la librairie UI & isolation CSS** : migration progressive des blocs de `src/styles/main.scss` vers les `.module.scss` de 22 composants autoporteurs (layout, UI génériques, composants métier `RoomCard`, `PlanningGrid`, `OccupancyRow`), refactoring des 6 pages à l'identique visuel, et validation Playwright sans régression.
3. **Phase 3 — Branchement Backend Java & Authentification JWT** : alignement des types dans `src/types/` sur `/v3/api-docs`, création de `src/api/` et suppression de `src/mocks/`, mise en place de `AuthContext` + `<ProtectedRoute />` et d'un intercepteur HTTP sur erreur `401` déclenchant un appel unique à `POST /api/auth/refresh` avec mise en file d'attente des requêtes concurrentes et redirection `/login` en cas d'échec.
4. **Phase 4 — Gestion des utilisateurs (`UsersAdminPage`)** : création de `/users` réservé aux `ADMIN`, assemblé uniquement avec les composants UI existants (pagination, recherche, création, modification, suppression confirmée, erreurs par champ).
5. **Phase 5 — Validation E2E complète & documentation** : ajout de `e2e/users-crud.spec.ts`, vérification complète des builds, styles, Storybook et tests Playwright.
