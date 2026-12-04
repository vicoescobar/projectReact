# Projet #13 — Réservation de salles (EPITA MTI 2027)

Application frontend React / TypeScript / Vite / Sass de réservation de salles de réunion, refactorisée par étapes incrémentales et branchée sur le backend Java Spring Boot.

> **Règle d'architecture** : le dossier [`backend/`](./backend) n'est jamais modifié ; toute l'intégration s'appuie sur son contrat OpenAPI/Swagger (`http://localhost:8080/swagger-ui/index.html`).

---

## Structure du dépôt

- [`backend/`](./backend) — API Java Spring Boot + PostgreSQL (Docker)
- [`frontend/rooms/`](./frontend/rooms) — Application frontend React 19, TypeScript, Vite 8, React Router 8, Sass, Storybook & Playwright
- [`docs/consignes/`](./docs/consignes) — Consignes officielles et supports de cours

---

## Prérequis & Lancement

### 1. Démarrer le backend Java

```bash
cd backend
docker compose up -d
```

- Swagger UI : `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON : `http://localhost:8080/v3/api-docs`
- Compte admin par défaut (`backend/.env`) : `admin@example.com` / `change-me`

### 2. Démarrer le frontend

```bash
cd frontend/rooms
nvm use                # Node 26 LTS (.nvmrc : 26.13.1)
npm install
npm run dev            # http://localhost:5113
```

### 3. Vérifications (build, lint, Storybook, E2E)

Depuis `frontend/rooms/` :

```bash
npm run lint             # TypeScript (tsc --noEmit) + Sass
npm run build            # tsc -b && vite build (dist/)
npm run build-storybook  # Build statique Storybook
npm run storybook        # Catalogue interactif sur http://localhost:6006
npm run test:e2e         # Suite Playwright E2E (nécessite le backend actif)
```

Pour plus de détails sur l'architecture interne, les composants UI autoporteurs et la démarche de refactoring, voir [`frontend/rooms/README.md`](./frontend/rooms/README.md).
