# Story 1.1: Monorepo Structure and Local Development Environment

Status: ready-for-dev

## Story

As a developer,
I want a properly structured monorepo with a running local development environment,
So that the team has a consistent, reproducible setup from day one and the full stack can be started with a single command.

## Acceptance Criteria

1. **Given** the repo is cloned and `docker-compose up` is run, **When** the command completes, **Then** PostgreSQL 17 is running on port 5432 (database: `todoapp`) and a separate test database on port 5433 (database: `todoapp_test`).

2. **Given** `npm run dev` is run inside `frontend/`, **When** the command starts, **Then** the Vite dev server starts on port 5173 with hot reload enabled and no errors in the console.

3. **Given** `npm run dev` is run inside `backend/`, **When** the command starts, **Then** tsx watches `backend/src/server.ts` with hot reload enabled and the server logs its listening port.

4. **Given** the monorepo root is listed, **When** the directory contents are inspected, **Then** `frontend/`, `backend/`, `docker-compose.yml`, `Dockerfile`, `fly.toml`, `.env.example`, `.gitignore`, and `README.md` all exist.

5. **Given** `frontend/src/` is listed, **When** the directory is inspected, **Then** subdirectories `api/`, `components/`, `hooks/`, `pages/`, `types/`, and `constants/` all exist.

6. **Given** `backend/src/` is listed, **When** the directory is inspected, **Then** subdirectories `routes/`, `plugins/`, `db/`, and `schemas/` all exist.

7. **Given** `frontend/vite.config.ts`, **When** the file is read, **Then** a proxy rule forwards `/api` requests to `http://localhost:3000` to avoid CORS issues in development.

8. **Given** `docker-compose.yml`, **When** the file is read, **Then** it defines exactly two PostgreSQL 17 services: one for `todoapp` (port 5432) and one for `todoapp_test` (port 5433).

## Tasks / Subtasks

- [ ] Task 1: Bootstrap frontend with Vite (AC: #2, #5, #7)
  - [ ] Run `npm create vite@latest frontend -- --template react-ts` from monorepo root
  - [ ] Install frontend dependencies: `cd frontend && npm install tailwindcss @headlessui/react @radix-ui/react-checkbox @tanstack/react-query react-router-dom`
  - [ ] Install frontend dev dependencies: `npm install -D @types/node vitest @testing-library/react @testing-library/user-event @vitejs/plugin-react`
  - [ ] Configure `vite.config.ts` with `/api` proxy to `http://localhost:3000`
  - [ ] Create `frontend/src/` subdirectories: `api/`, `components/`, `hooks/`, `pages/`, `types/`, `constants/`
  - [ ] Create placeholder `frontend/src/constants/queryKeys.ts` exporting `TODOS_QUERY_KEY`
  - [ ] Create placeholder `frontend/src/types/index.ts` with `Todo`, `ApiError`, `CreateTodoInput` interfaces
  - [ ] Configure Tailwind CSS (`tailwind.config.ts`, import in `index.css`)
  - [ ] Configure `tsconfig.json` with path alias `@/` → `src/`

- [ ] Task 2: Bootstrap backend with Fastify (AC: #3, #6)
  - [ ] `mkdir backend && cd backend && npm init -y`
  - [ ] Install backend dependencies: `npm install fastify @fastify/cors prisma @prisma/client zod`
  - [ ] Install backend dev dependencies: `npm install -D typescript tsx @types/node vitest`
  - [ ] Initialize Prisma: `npx prisma init --datasource-provider postgresql`
  - [ ] Create `backend/tsconfig.json` (targeting Node 22, strict mode)
  - [ ] Create `backend/src/` subdirectories: `routes/`, `plugins/`, `db/`, `schemas/`
  - [ ] Create placeholder `backend/src/server.ts` that starts Fastify and listens on `PORT` env var (default 3000)
  - [ ] Add `npm run dev` script: `tsx watch src/server.ts`
  - [ ] Configure path alias `@/` → `src/` in `tsconfig.json`

- [ ] Task 3: Create Docker Compose for local development (AC: #1, #8)
  - [ ] Create `docker-compose.yml` in repo root with two PostgreSQL 17 services:
    - `postgres` service: port 5432, database `todoapp`
    - `postgres_test` service: port 5433, database `todoapp_test`
  - [ ] Both services use: `POSTGRES_USER: postgres`, `POSTGRES_PASSWORD: postgres`

- [ ] Task 4: Create root-level project files (AC: #4)
  - [ ] Create `Dockerfile` (multi-stage placeholder — full implementation in Story 1.5)
  - [ ] Create `fly.toml` (placeholder — full implementation in Story 1.5)
  - [ ] Create `.env.example` with `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/todoapp` and `PORT=3000`
  - [ ] Create `.gitignore` (node_modules, dist, .env, *.local)
  - [ ] Create `README.md` with quick-start instructions

- [ ] Task 5: Verify the complete setup (AC: all)
  - [ ] Confirm `docker-compose up` brings up both PostgreSQL instances without errors
  - [ ] Confirm `npm run dev` in `frontend/` starts Vite on port 5173
  - [ ] Confirm `npm run dev` in `backend/` starts tsx watcher and logs the port
  - [ ] Confirm all required root files exist
  - [ ] Confirm all `frontend/src/` and `backend/src/` subdirectories exist
  - [ ] Confirm Vite proxy config is correctly set up in `vite.config.ts`

## Dev Notes

### Project Structure — Exact Layout to Create

The architecture defines the complete directory structure. Story 1.1 only scaffolds the directories and empty placeholder files — routes and components are implemented in later stories. Create EXACTLY this layout and no more:

```
todo-app/               ← monorepo root (this repo)
├── README.md
├── .gitignore
├── docker-compose.yml
├── Dockerfile          ← multi-stage placeholder
├── fly.toml            ← placeholder
├── .env.example
├── e2e/                ← create empty dir for Epic 4 (Playwright)
│   └── .gitkeep
├── frontend/           ← created by Vite CLI
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts  ← MUST include /api proxy
│   ├── tailwind.config.ts
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── types/
│       │   └── index.ts          ← Todo, ApiError, CreateTodoInput interfaces
│       ├── api/
│       │   └── .gitkeep
│       ├── constants/
│       │   └── queryKeys.ts      ← TODOS_QUERY_KEY export
│       ├── components/
│       │   └── .gitkeep
│       ├── hooks/
│       │   └── .gitkeep
│       └── pages/
│           └── .gitkeep
└── backend/
    ├── package.json
    ├── tsconfig.json
    ├── prisma/
    │   └── schema.prisma         ← placeholder (Story 1.2 adds models)
    └── src/
        ├── server.ts             ← Fastify entry point
        ├── routes/
        │   └── .gitkeep
        ├── plugins/
        │   └── .gitkeep
        ├── db/
        │   └── .gitkeep
        └── schemas/
            └── .gitkeep
```

### Initialization Commands — Use EXACTLY These

Architecture specifies these exact CLI commands. Do NOT deviate:

```bash
# Frontend: Vite + React + TypeScript scaffold
npm create vite@latest frontend -- --template react-ts

# Backend: from monorepo root
mkdir backend && cd backend && npm init -y
```

**Frontend dependencies to install** (run from `frontend/`):
```bash
npm install tailwindcss @headlessui/react @radix-ui/react-checkbox
npm install @tanstack/react-query react-router-dom
npm install -D @vitejs/plugin-react @types/node vitest @testing-library/react @testing-library/user-event jsdom
```

**Backend dependencies to install** (run from `backend/`):
```bash
npm install fastify @fastify/cors prisma @prisma/client zod
npm install -D typescript tsx @types/node vitest
npx prisma init --datasource-provider postgresql
```

### Vite Config — Required Proxy Setting

`frontend/vite.config.ts` MUST include this proxy to avoid CORS in development (AC #7):

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
```

### Docker Compose — Exact Service Configuration

`docker-compose.yml` must define EXACTLY two PostgreSQL 17 services (AC #8):

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:17
    environment:
      POSTGRES_DB: todoapp
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  postgres_test:
    image: postgres:17
    environment:
      POSTGRES_DB: todoapp_test
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5433:5432"

volumes:
  postgres_data:
```

### Backend Server — Minimal Placeholder

`backend/src/server.ts` must be just enough to:
1. Start Fastify
2. Listen on `PORT` env var (default 3000)
3. Log the listening port

No routes, no plugins — those are added in Stories 1.2 and 1.3:

```typescript
import Fastify from 'fastify'

const fastify = Fastify({ logger: true })

const start = async () => {
  try {
    const port = parseInt(process.env.PORT ?? '3000', 10)
    await fastify.listen({ port, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
```

### Key Placeholder Files to Create

**`frontend/src/constants/queryKeys.ts`** (required by architecture — referenced in all other stories):
```typescript
export const TODOS_QUERY_KEY = ['todos'] as const
```

**`frontend/src/types/index.ts`** (type contracts used by all subsequent frontend stories):
```typescript
export interface Todo {
  id: string
  description: string
  completed: boolean
  createdAt: string
}

export interface ApiError {
  error: string
  statusCode: number
}

export interface CreateTodoInput {
  description: string
}
```

**`.env.example`** (required root file per AC #4):
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/todoapp
PORT=3000
NODE_ENV=development
```

### Backend package.json Scripts

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest"
  }
}
```

### Backend tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*", "prisma/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Tailwind CSS Setup

After Vite scaffold, configure Tailwind for frontend:
- `tailwind.config.ts` content must scan `./src/**/*.{ts,tsx}` (AC from Story 1.4 — set up here to ensure ready from start)
- Import order in `src/index.css`: `@tailwind base;`, `@tailwind components;`, `@tailwind utilities;`

### What This Story Does NOT Implement

Do NOT implement in 1.1 (deferred to later stories):
- Prisma schema models (Story 1.2)
- Database migrations or seeding (Story 1.2)
- Fastify plugins: CORS, error handler (Story 1.3)
- Health endpoint (Story 1.3)
- Any frontend components, pages, or routing (Story 1.4)
- TanStack Query or React Router providers in `main.tsx` (Story 1.4)
- Multi-stage production Dockerfile or fly.toml config (Story 1.5)
- Any todo CRUD logic

### Testing for This Story

No automated tests for this story — it is pure scaffolding/infrastructure. Verification is done manually per the acceptance criteria (verify docker-compose, verify dev servers start, verify directories exist).

The test infrastructure (Vitest configs for frontend/backend, Playwright for E2E) should be configured and verified runnable, but no tests written yet.

**Vitest config for frontend** (`frontend/vite.config.ts` or separate `vitest.config.ts`):
```typescript
/// <reference types="vitest" />
// Add to vite.config.ts:
test: {
  globals: true,
  environment: 'jsdom',
  setupFiles: './src/test/setup.ts',
}
```

**Vitest config for backend** (`backend/vitest.config.ts`):
```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
  },
})
```

### Project Structure Notes

- **Do not create workspaces** — the monorepo does NOT use npm workspaces at the root level in v1. `frontend/` and `backend/` are completely independent npm packages. There is no root `package.json` with a `workspaces` field.
- **Node version:** Architecture specifies Node.js 22 LTS — confirm `node --version` is ≥22 before starting
- **No sharing of types between frontend/backend** in v1 — `frontend/src/types/index.ts` and `backend/src/schemas/todo.types.ts` define types independently (acceptable duplication at this scale)
- **Port mapping summary:** Vite dev server: 5173 | Backend Fastify: 3000 | PostgreSQL prod: 5432 | PostgreSQL test: 5433
- **Do not start any root-level** `package.json` — the repo root has no npm configuration; only `docker-compose.yml`, `Dockerfile`, `fly.toml`, `.env.example`, `.gitignore`, `README.md`

### References

- Initialization commands: [Source: _bmad-output/planning-artifacts/architecture.md#Starter Template Evaluation]
- Complete project directory structure: [Source: _bmad-output/planning-artifacts/architecture.md#Complete Project Directory Structure]
- Docker Compose configuration: [Source: _bmad-output/planning-artifacts/architecture.md#Local Development]
- Vite proxy requirement: [Source: _bmad-output/planning-artifacts/epics.md#Story 1.1 Acceptance Criteria]
- Environment variables: [Source: _bmad-output/planning-artifacts/architecture.md#Environment Configuration]
- `TODOS_QUERY_KEY` constant: [Source: _bmad-output/planning-artifacts/architecture.md#Communication Patterns]
- `Todo`, `ApiError`, `CreateTodoInput` types: [Source: _bmad-output/planning-artifacts/epics.md#Story 1.4 Acceptance Criteria]
- Port assignments (5173, 3000, 5432, 5433): [Source: _bmad-output/planning-artifacts/architecture.md#Local Development]
- No root-level workspaces: inferred from architecture — each package is independent
- Node.js 22 LTS target: [Source: _bmad-output/planning-artifacts/architecture.md#Technology Preferences]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

### Completion Notes List

### File List
