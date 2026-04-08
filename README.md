# todo-app

A full-stack todo application built with Vite + React (frontend) and Fastify + Prisma (backend).

## Quick Start

### Prerequisites

- Node.js 22 LTS
- Docker (for local PostgreSQL)

### 1. Start the databases

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port `5532` (database: `todoapp`)
- PostgreSQL test instance on port `5533` (database: `todoapp_test`)

### 2. Configure environment

```bash
cp .env.example backend/.env
```

### 3. Install dependencies

```bash
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd e2e && npm install && cd ..
```

### 4. Run database migrations

Run migrations against **both** databases (dev and test):

```bash
# Development DB
cd backend
npm run db:migrate

# Test DB (used by unit tests and e2e tests)
DATABASE_URL="postgresql://postgres:postgres@localhost:5533/todoapp_test" npx prisma migrate deploy
```

### 5. Seed the default user

The app requires a default user record in the database. Seed both databases:

```bash
# Development DB
cd backend
npm run db:seed

# Test DB
DATABASE_URL="postgresql://postgres:postgres@localhost:5533/todoapp_test" npm run db:seed
```

### 6. Start the backend

```bash
cd backend
npm run dev
```

Server starts on [http://localhost:3000](http://localhost:3000)

### 7. Start the frontend

```bash
cd frontend
npm run dev
```

App available at [http://localhost:5173](http://localhost:5173)

## Running Tests

### Backend unit tests

Unit tests run against the test database (`localhost:5533`).

```bash
cd backend
npm test
```

### End-to-end tests (Playwright)

E2e tests spin up both the backend (pointing at the test DB) and the frontend automatically via `webServer` config. The frontend and backend must **not** already be running when you launch the tests, unless you want them reused (see note below).

#### First-time setup — install browsers

```bash
cd e2e
npx playwright install --with-deps
```

#### Run all e2e tests (headless)

```bash
cd e2e
npm test
```

#### Run with a visible browser

```bash
cd e2e
npm run test:headed
```

#### Open the interactive Playwright UI

```bash
cd e2e
npm run test:ui
```

#### View the last HTML report

```bash
cd e2e
npx playwright show-report
```

> **Note on server reuse:** by default `reuseExistingServer` is enabled outside CI, so if the backend and frontend are already running they will be reused. In CI both servers are always started fresh.

## Port Reference

| Service         | Port |
|----------------|------|
| Vite dev server | 5173 |
| Fastify backend | 3000 |
| PostgreSQL (dev) | 5532 |
| PostgreSQL (test) | 5533 |

## Project Structure

```
todo-app/
├── frontend/      # Vite + React + TypeScript
├── backend/       # Fastify + Prisma + TypeScript
├── e2e/           # Playwright end-to-end tests
└── docker-compose.yml
```
