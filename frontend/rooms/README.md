# 13 — Réservation de salles

Les utilisateurs réservent des salles de réunion par créneaux de 30 minutes (8 h – 20 h, 4 h maximum, jusqu'à 30 jours à l'avance). Deux réservations d'une même salle ne se chevauchent jamais. L'admin gère les salles, leurs équipements et suit leur taux d'occupation.

Application React (TypeScript strict, Vite, React Router, Sass). Les appels à l'API sont **bouchonnés** dans `src/mocks/api.ts` : l'application fonctionne seule, sans backend. Les données de démonstration (`src/mocks/data.ts`) sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.13.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5113
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5113 |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5113 |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Rappelés sur la page de connexion (bouton « Utiliser »).

| E-mail | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN |
| alice@example.com | alice123 | USER — a 2 réservations |
| bob@example.com | bob123 | USER |
| chloe@example.com | chloe123 | USER |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `RoomListPage` | Connecté | Salles actives, filtres par équipement et capacité |
| `/rooms/:id` | `RoomPlanningPage` | Connecté | Planning d'une salle sur une journée, réservation d'un créneau |
| `/find` | `FindRoomPage` | Connecté | Recherche d'une salle libre pour un créneau |
| `/me` | `MyBookingsPage` | Connecté | Mes réservations à venir, modification et annulation |
| `/admin` | `RoomAdminPage` | ADMIN | Gestion des salles et taux d'occupation |

## Endpoints bouchonnés

Mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/rooms?equipment=&minCapacity=&includeInactive=`
- `POST /api/rooms` — ADMIN, nom unique
- `PUT /api/rooms/{id}` — ADMIN ; désactiver annule les réservations futures
- `GET /api/rooms/{id}/bookings?date=`
- `GET /api/rooms/available?start=&end=&attendees=&equipment=`
- `POST /api/rooms/{id}/bookings` — pas de chevauchement (409 ROOM_ALREADY_BOOKED)
- `PUT /api/rooms/bookings/{bookingId}` — auteur ou ADMIN
- `DELETE /api/rooms/bookings/{bookingId}` — auteur ou ADMIN
- `GET /api/rooms/me/bookings`
- `GET /api/rooms/admin/occupancy?from=&to=` — ADMIN, 12 h d'ouverture par jour ouvré

## Organisation

```
src/
├── main.tsx          # point d'entrée
├── App.tsx           # contexte d'authentification, en-tête, routes
├── pages/            # une page par route
├── mocks/api.ts      # API bouchonnée (mockApi)
├── mocks/data.ts     # données de démonstration
└── styles/main.scss  # feuille de style unique
```
