---
stepsCompleted:
  - step-01-init
  - step-02-context
  - step-03-starter
  - step-04-decisions
  - step-05-patterns
  - step-06-structure
  - step-07-validation
  - step-08-complete
status: 'complete'
completedAt: '2026-03-20'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
workflowType: 'architecture'
project_name: 'todo-app'
user_name: 'Andrea'
date: '2026-03-20'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

---

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

27 functional requirements across 6 categories:

| Category | Requirements | Architectural Implication |
|---|---|---|
| Todo Management | FR1–FR6 (CRUD operations) | Core API surface: 5 endpoints on a single `todos` resource |
| Task Display & Status | FR7–FR11 (visual state, ordering, empty/loading states) | Client-side state management for list ordering and optimistic rendering |
| Data Persistence | FR12 (durable across sessions) | Backend database required; no local-storage-only solution |
| Error Handling & Feedback | FR15–FR19 (optimistic UI, rollback, retry) | Frontend state machine: pending → success/failure + rollback logic per action |
| Browser & Platform Support | FR20–FR22 (browser detection, responsive, touch) | SPA with responsive CSS; no native APIs; browser compat detection on load |
| Accessibility | FR23–FR27 (keyboard, screen reader, WCAG AA, focus, labels) | Semantic HTML-first; accessible component primitives required from the start |

**Non-Functional Requirements:**

| NFR | Value | Architectural Impact |
|---|---|---|
| UI feedback latency | <200ms | Optimistic UI is non-negotiable — API response cannot be on the critical visual path |
| API response time | <500ms | Standard REST; no caching layer needed at this scale |
| Initial page load | <1s | Static asset bundle; minimal JS payload; single API call on load |
| WCAG compliance | 2.1 AA | Accessible component library (Headless UI / Radix) required |
| HTTPS-only | Production | Hosting/deployment must enforce TLS |
| XSS/injection prevention | All input | Server-side sanitization + client-side output escaping |
| No API error leakage | All errors | Generic error responses from API; no stack traces to client |
| Future auth-readiness | Data model | `user_id` FK in `todos` table from day one; seeded default user |
| `created_at` immutability | Write-once | Server sets timestamp; client never sends it; DB constraint enforced |

**Scale & Complexity:**

- Primary domain: **full-stack web SPA**
- Complexity level: **low** — single entity domain, single user, no real-time, no auth in v1
- Estimated architectural components: **6** — frontend SPA, API server, database, static asset host, error handling layer, optimistic UI state layer

### Technical Constraints & Dependencies

- **UX-mandated stack (frontend):** Tailwind CSS + Headless UI or Radix UI primitives — this is defined in the UX spec and is non-negotiable; component library selection is already made
- **SPA architecture:** Frontend served as static assets; no SSR required; backend is a separate API
- **No WebSockets:** v1 is request-response only; real-time sync is post-MVP
- **No auth in v1:** Backend resolves default user transparently; API is effectively public for a single user
- **Immutable `created_at`:** Set server-side; never writable by client; data model constraint
- **Default user seeding:** A single user must be seeded at DB startup; all todos associate with this `user_id`
- **No rate limiting in v1:** Post-MVP consideration

### Cross-Cutting Concerns Identified

| Concern | Scope | Notes |
|---|---|---|
| **Optimistic UI state management** | All write operations | Every mutation (add, edit, complete, delete) needs a pending → commit/rollback lifecycle |
| **Error handling** | Frontend + API boundary | API errors → calm inline messages; never panic UI; rollback state on failure |
| **WCAG 2.1 AA accessibility** | All UI components | Focus management, keyboard operability, screen reader labels, contrast ratios |
| **Responsive layout** | All UI | 3 breakpoints (mobile 320px+, tablet 768px+, desktop 1024px+); touch targets ≥44×44px |
| **Performance budget** | Load + interactions | Bundle size directly affects <1s load target; optimistic updates keep interactions <200ms |
| **XSS prevention** | Input/output | Sanitize on write, escape on render — applies to all todo description handling |

---

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web SPA — React frontend + Node.js REST API backend + PostgreSQL database

### Technology Preferences

| Layer | Decision | Rationale |
|---|---|---|
| Frontend runtime | React 19 + TypeScript | Specified by UX design system; component ecosystem |
| Frontend build | Vite | Fastest dev server + build for React SPA |
| Frontend styling | Tailwind CSS v4 | UX spec mandates; utility-first, minimal runtime |
| Frontend components | Headless UI / Radix UI | UX spec mandates; WCAG-compliant primitives |
| Backend runtime | Node.js 22 LTS | Shared TypeScript toolchain with frontend |
| Backend framework | Fastify | High performance, TypeScript-native, good plugin ecosystem |
| Database | PostgreSQL 17 | Production-grade, future multi-user ready |
| ORM | Prisma | Best-in-class DX, auto-migrations, type-safe queries |
| Containerization | Docker + Docker Compose | Local dev parity; Fly.io deployment target |
| Deployment | Fly.io | Native Docker deployment; managed Postgres add-on |

### Project Structure

Monorepo with two workspaces:

```
todo-app/
├── frontend/          # Vite + React SPA
├── backend/           # Fastify API + Prisma
├── docker-compose.yml # Local dev orchestration
├── Dockerfile         # Production unified build
└── fly.toml           # Fly.io deployment config
```

### Initialization Commands

**Frontend:**
```bash
npm create vite@latest frontend -- --template react-ts
cd frontend && npm install tailwindcss @headlessui/react @radix-ui/react-checkbox
```

**Backend:**
```bash
mkdir backend && cd backend && npm init -y
npm install fastify @fastify/cors prisma @prisma/client
npm install -D typescript tsx @types/node
npx prisma init --datasource-provider postgresql
```

### Architectural Decisions Provided by Stack

**Language & Runtime:** TypeScript throughout (frontend + backend) — shared types possible via a shared `types/` package or inline duplication at this scale

**API Pattern:** Fastify REST API — JSON request/response, standard HTTP status codes, routes under `/api/v1/todos`

**Database Access:** Prisma ORM — schema-first (`schema.prisma`), type-safe client, migration workflow via `prisma migrate dev`

**Build Pipeline:**
- Frontend: `vite build` → `frontend/dist/` (static assets)
- Backend: `tsx` for dev (no compile step), `tsc` for production build
- Production Docker: multi-stage build — build frontend → copy `dist/` into backend image → Fastify serves static files

**Local Development:** Docker Compose runs PostgreSQL; frontend and backend run on host via `npm run dev` (hot reload on both)

**Code Organization:**
- Frontend: feature-based (`src/components/`, `src/hooks/`, `src/api/`)
- Backend: route-handler pattern (`src/routes/`, `src/plugins/`, `src/db/`)

**Note:** Project initialization using these commands should be the first implementation story.

---

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Data model with UUID PKs and `user_id` FK — shapes all DB migrations and API contracts
- REST API contract — all frontend work depends on this interface
- Optimistic UI state management pattern — cross-cutting concern on every write operation
- Security: input validation with Zod + XSS prevention

**Important Decisions (Shape Architecture):**
- TanStack Query for server state — determines how all API calls are structured on frontend
- React Router v7 — determines app shell and routing structure
- Testing strategy with Playwright E2E in v1

**Deferred Decisions (Post-MVP):**
- Rate limiting
- Authentication / real user accounts
- Real-time sync (WebSockets/SSE)
- E2E performance/load testing

---

### Data Architecture

**Primary Key Strategy: UUIDs**

Both `User` and `Todo` use UUID primary keys (`@default(uuid())`).  
Rationale: UUIDs are non-sequential, making IDs safe to expose in URLs/APIs without revealing record counts; also future-proof for distributed or multi-instance deployments.

**Prisma Schema:**

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  todos     Todo[]
  createdAt DateTime @default(now())
}

model Todo {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  description String
  completed   Boolean  @default(false)
  createdAt   DateTime @default(now())

  @@index([userId, createdAt(sort: Desc)])
}
```

**Schema notes:**
- `userId` — the actual FK column stored in the `todos` DB table
- `user` — Prisma virtual relation field (no DB column); enables `include: { user: true }` queries
- `@@index([userId, createdAt(sort: Desc)])` — supports efficient "all todos for user, newest first" query (FR11)
- `createdAt` uses `@default(now())` — set by DB/Prisma at creation; never writable by client
- Default user seeded via `prisma db seed` at startup; all v1 todos associate with this user's UUID

**Data Validation Strategy:**
- `zod` schema validation on all Fastify route request bodies (backend)
- Prisma parameterised queries prevent SQL injection (no raw query strings)
- `created_at` is never accepted from client — excluded from all input schemas

**Migration Approach:** `prisma migrate dev` for local development; `prisma migrate deploy` in Docker entrypoint for production

---

### API & Communication Patterns

**REST Endpoint Contract** (`/api/v1/todos`):

| Method | Path | Action | Request Body | Response |
|---|---|---|---|---|
| `GET` | `/api/v1/todos` | List all todos | — | `200` + `Todo[]` (ordered `createdAt DESC`) |
| `POST` | `/api/v1/todos` | Create todo | `{ description: string }` | `201` + created `Todo` |
| `PATCH` | `/api/v1/todos/:id` | Update todo | `{ description?: string, completed?: boolean }` | `200` + updated `Todo` |
| `DELETE` | `/api/v1/todos/:id` | Delete todo | — | `204 No Content` |
| `GET` | `/health` | Health check | — | `200` + `{ status: "ok" }` |

**PATCH only (no PUT)** — supports two independent edit surfaces (description edit and completion toggle) without requiring full-body replacement.

**Error response shape (all errors):**
```json
{ "error": "Human-readable message", "statusCode": 404 }
```

No internal error details or stack traces ever returned to the client.

**API Design Rules:**
- `createdAt` is always set server-side; never accepted in request bodies
- `userId` is resolved server-side from the seeded default user; never sent by client
- Future auth: adding an `Authorization` header will slot in without changing the contract

---

### Frontend Architecture

**Server State Management: TanStack Query v5**

All API interactions go through TanStack Query:
- `useQuery` for fetching the todo list on mount
- `useMutation` for all write operations (add, edit, complete, delete) with built-in optimistic update + automatic rollback on failure

Optimistic update pattern (applied consistently to all mutations):
```typescript
// Pattern for every mutation:
onMutate: async (variables) => {
  await queryClient.cancelQueries({ queryKey: ['todos'] })
  const previous = queryClient.getQueryData(['todos'])
  queryClient.setQueryData(['todos'], /* optimistic update */)
  return { previous }
},
onError: (err, variables, context) => {
  queryClient.setQueryData(['todos'], context.previous) // rollback
},
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: ['todos'] }) // re-sync
}
```

This pattern satisfies FR15 (<200ms visual feedback), FR17 (no data loss on failure), and FR19 (UI rollback on API failure).

**Routing: React Router v7**

Single route in v1:
```typescript
// App router — single view now, extensible for Phase 2
<BrowserRouter>
  <Routes>
    <Route path="/" element={<TodoPage />} />
  </Routes>
</BrowserRouter>
```

Phase 2 (auth) adds `/login`, `/register` routes without architectural rework.

**Frontend Code Organisation:**
```
frontend/src/
├── api/           # TanStack Query hooks (useTodos, useAddTodo, etc.)
├── components/    # UI components (TodoList, TodoItem, AddTodoInput, ErrorMessage)
├── hooks/         # Non-query hooks (useOptimisticTodo, etc.)
├── pages/         # Page-level components (TodoPage)
└── types/         # Shared TypeScript types (Todo, ApiError)
```

---

### Testing Strategy

**v1 Scope — all three layers in scope:**

| Layer | Tool | Scope |
|---|---|---|
| Frontend unit/component | Vitest + React Testing Library | Component rendering, optimistic update logic, error states, accessibility |
| Backend unit/integration | Vitest | Route handlers, Zod validation, DB operations (isolated test DB via Docker) |
| E2E | Playwright | Full user journeys: task capture flow, error recovery, mobile viewport |

**Key E2E scenarios for v1:**
- Add a task → verify it appears → refresh page → verify it persists (FR12 trust test)
- Complete a task → verify visual state change and sort-to-bottom
- Delete a task → verify removal
- Simulate API failure → verify error message appears and existing data is intact
- Mobile viewport: touch interactions, responsive layout

**Test database:** Docker Compose provides a separate `test_db` PostgreSQL instance; Prisma migrations run against it before the test suite.

---

### Authentication & Security

**v1 Security Implementation:**

| Concern | Implementation |
|---|---|
| SQL injection | Prisma parameterised queries — no raw SQL strings anywhere |
| XSS — input | `zod` validates and sanitizes string inputs server-side |
| XSS — output | React JSX auto-escapes rendered content; no `dangerouslySetInnerHTML` |
| HTTPS enforcement | Fly.io TLS termination; backend runs HTTP internally (standard reverse-proxy pattern) |
| API error leakage | Fastify global error handler returns `{ error, statusCode }` only — no stack traces |
| Auth-readiness | `userId` FK present in data model; `Authorization` header slot reserved in API design |

**No authentication in v1** — the default seeded user is resolved transparently by the backend. Rate limiting deferred to post-MVP.

---

### Infrastructure & Deployment

**Local Development:**

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:17
    environment:
      POSTGRES_DB: todoapp
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5532:5432"
  
  postgres_test:
    image: postgres:17
    environment:
      POSTGRES_DB: todoapp_test
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5533:5432"
```

Frontend (`npm run dev` in `frontend/`) and backend (`npm run dev` in `backend/`) run on host with hot reload. Only PostgreSQL runs in Docker locally.

**Production Docker (unified image):**

Multi-stage `Dockerfile`:
1. Stage 1: Build frontend (`vite build` → `dist/`)
2. Stage 2: Build backend (TypeScript compile)
3. Stage 3: Production image — Node.js runtime, backend bundle + `frontend/dist/` copied in; Fastify serves static files for all non-API routes

**Fly.io Deployment:**
- Single Fly app running the unified Docker image
- Fly Postgres add-on as the managed database
- `fly deploy` triggers build + deploy pipeline
- Health check: `GET /health` → Fly.io monitors container liveness

**Environment Configuration:**

| Variable | Dev | Production |
|---|---|---|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5532/todoapp` | Fly.io secret (managed Postgres connection string) |
| `NODE_ENV` | `development` | `production` |
| `PORT` | `3000` | `8080` (Fly.io default) |

### Decision Impact Analysis

**Implementation Sequence:**
1. Initialize monorepo structure + Docker Compose
2. Backend: Fastify setup + Prisma schema + migrations + seed
3. Backend: REST routes + Zod validation + error handler
4. Frontend: Vite + React + Tailwind + React Router scaffold
5. Frontend: TanStack Query setup + API hooks
6. Frontend: Components with optimistic UI pattern
7. Testing: Vitest unit tests alongside implementation
8. Testing: Playwright E2E suite

**Cross-Component Dependencies:**
- TanStack Query cache key `['todos']` is the single source of truth for all frontend todo state — all mutations must use this key
- Prisma schema migrations must run before backend starts (Docker entrypoint: `prisma migrate deploy && node dist/server.js`)
- Frontend Vite dev server proxies `/api/*` to `localhost:3000` to avoid CORS in development

---

## Implementation Patterns & Consistency Rules

**10 conflict areas identified** where different AI agents would naturally make different choices without explicit rules.

---

### Naming Patterns

**Database Naming (Prisma schema → PostgreSQL):**

| Rule | Convention | Example |
|---|---|---|
| Table names | Prisma model name (PascalCase) → Postgres lowercase via Prisma default | `model Todo` → table `todos` |
| Column names | `camelCase` in Prisma schema | `userId`, `createdAt`, `completed` |
| FK columns | `{relationName}Id` | `userId` (not `user_id`, not `fk_user`) |
| Index names | Auto-named by Prisma — never manually named | `@@index([userId, createdAt(sort: Desc)])` |

**API Naming:**

| Rule | Convention | Example |
|---|---|---|
| Resource paths | Plural nouns, lowercase, hyphen-separated | `/api/v1/todos` (not `/todo`, `/Todos`) |
| Route parameters | `:id` (Fastify convention) | `/api/v1/todos/:id` |
| Query params | `camelCase` | `?sortBy=createdAt` |
| API version prefix | Always `/api/v1/` | All routes under this prefix |

**Code Naming:**

| Layer | Convention | Example |
|---|---|---|
| React components | PascalCase, `.tsx` | `TodoItem.tsx`, `AddTodoInput.tsx` |
| Hooks | `use` prefix, camelCase | `useTodos`, `useAddTodo`, `useDeleteTodo` |
| API client functions | Verb + noun | `fetchTodos`, `createTodo`, `updateTodo`, `deleteTodo` |
| TypeScript types/interfaces | PascalCase | `Todo`, `ApiError`, `CreateTodoInput` |
| Zod schemas | camelCase + `Schema` suffix | `createTodoSchema`, `updateTodoSchema` |
| Fastify route files | kebab-case | `todo-routes.ts` |
| Prisma client import | Always `prisma` | `import { prisma } from '../db/client'` |
| TanStack Query keys | `['todos']` for list, `['todos', id]` for single item | Never deviate from this key shape |

---

### Structure Patterns

**Test file location:**
- Frontend: co-located with component — `TodoItem.test.tsx` next to `TodoItem.tsx`
- Backend: co-located with route — `todo-routes.test.ts` next to `todo-routes.ts`
- E2E: top-level `e2e/` directory in repo root

**Import order (enforced by ESLint):**
1. Node built-ins
2. External packages
3. Internal absolute imports (path aliases)
4. Relative imports

**Path aliases:**
- Frontend: `@/` maps to `frontend/src/`
- Backend: `@/` maps to `backend/src/`

---

### Format Patterns

**API Response Formats:**

Success — return data directly (no wrapper envelope):
```json
// GET /api/v1/todos
[{ "id": "uuid", "description": "...", "completed": false, "createdAt": "2026-03-20T..." }]

// POST /api/v1/todos → 201
{ "id": "uuid", "description": "...", "completed": false, "createdAt": "2026-03-20T..." }

// DELETE /api/v1/todos/:id → 204 (no body)
```

Error — always this exact shape:
```json
{ "error": "Human-readable message", "statusCode": 404 }
```

**Field naming in JSON:** `camelCase` always — Prisma returns camelCase, send it as-is. Never transform to `snake_case` for the API.

**Date/time format:** ISO 8601 strings (`"2026-03-20T09:00:00.000Z"`) — never Unix timestamps.

**`createdAt` in responses:** Always included in every `Todo` response object.

**`userId` in responses:** Never included — internal field, stripped before sending.

---

### Communication Patterns

**TanStack Query key contract (NEVER deviate):**

```typescript
// The single source of truth:
const TODOS_QUERY_KEY = ['todos'] as const

// All hooks must use this key:
useQuery({ queryKey: TODOS_QUERY_KEY, ... })
useMutation({ ..., onMutate: async () => {
  await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY })
}})
```

**Optimistic update shape — every mutation follows this exact structure:**

```typescript
onMutate: async (variables) => {
  await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY })
  const previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY)
  queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, /* optimistic state */)
  return { previousTodos }
},
onError: (_err, _variables, context) => {
  if (context?.previousTodos) {
    queryClient.setQueryData(TODOS_QUERY_KEY, context.previousTodos)
  }
},
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY })
}
```

**Error surfacing to user:** Never throw or console.error to show user errors. Always propagate through TanStack Query's `isError` / `error` state and render an `<ErrorMessage>` component inline.

---

### Process Patterns

**Error Handling:**

| Layer | Rule |
|---|---|
| Fastify routes | All errors caught by global `setErrorHandler` — route handlers never return error shapes directly |
| Fastify error handler | Logs full error server-side; returns only `{ error, statusCode }` to client |
| Frontend API functions | `throw` on non-2xx — let TanStack Query catch and expose via `isError` |
| Frontend components | Never catch query/mutation errors in components — read `isError` from hook |
| User-facing messages | Always name the failed action: *"Couldn't add your task"*, *"Couldn't delete your task"* — never generic *"Something went wrong"* |

**Loading States:**

- Initial todo list load: show skeleton/spinner — use `isLoading` from `useQuery`
- Mutations (add/edit/complete/delete): **never show a global loading state** — optimistic update is the feedback; no spinner
- Never block UI interaction during a pending mutation

**Input Validation — two-layer rule:**

1. **Backend (Zod):** All route body/params validated with Zod schema — this is the authoritative validation
2. **Frontend:** Client-side validation is UX-only (e.g., disable submit on empty input) — never trusted as the source of truth

**`userId` resolution rule:** The backend always resolves `userId` from the seeded default user. No route, handler, or Prisma call ever accepts `userId` from the client request body or query params.

---

### Enforcement Guidelines

**All AI Agents MUST:**
- Use `camelCase` for all JSON API fields and TypeScript variables
- Strip `userId` from every API response before sending
- Use `TODOS_QUERY_KEY` constant — never inline `['todos']` in components
- Follow the 3-phase optimistic mutation pattern (`onMutate` / `onError` / `onSettled`) on every write mutation
- Name user-facing error messages with the specific failed action
- Never accept `createdAt` or `userId` from client request bodies
- Use Prisma parameterised queries exclusively — no raw SQL

---

## Project Structure & Boundaries

### Complete Project Directory Structure

```
todo-app/
├── README.md
├── .gitignore
├── docker-compose.yml          # Local dev: postgres + postgres_test
├── Dockerfile                  # Multi-stage production build
├── fly.toml                    # Fly.io deployment config
├── .env.example                # Template for required env vars
│
├── e2e/                        # Playwright E2E tests
│   ├── playwright.config.ts
│   ├── fixtures/               # Shared test setup/teardown
│   │   └── test-base.ts
│   └── tests/
│       ├── todo-crud.spec.ts   # Add, edit, complete, delete journeys
│       ├── persistence.spec.ts # Refresh → data still present (FR12)
│       ├── error-recovery.spec.ts # API failure → calm error + retry
│       └── mobile.spec.ts      # Responsive + touch targets
│
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts          # Includes /api proxy to backend:3000
│   ├── tailwind.config.ts
│   ├── index.html
│   └── src/
│       ├── main.tsx            # React entry point + QueryClient setup
│       ├── App.tsx             # React Router v7 — single "/" route
│       ├── types/
│       │   └── index.ts        # Todo, ApiError, CreateTodoInput types
│       ├── api/                # TanStack Query hooks only
│       │   ├── client.ts       # fetch wrapper — throws on non-2xx
│       │   ├── useTodos.ts     # useQuery for GET /api/v1/todos
│       │   ├── useAddTodo.ts   # useMutation + optimistic add
│       │   ├── useUpdateTodo.ts# useMutation + optimistic update
│       │   └── useDeleteTodo.ts# useMutation + optimistic delete
│       ├── constants/
│       │   └── queryKeys.ts    # TODOS_QUERY_KEY = ['todos']
│       ├── components/
│       │   ├── TodoList.tsx         # Renders list or empty state
│       │   ├── TodoList.test.tsx
│       │   ├── TodoItem.tsx         # Single todo row (checkbox, text, delete)
│       │   ├── TodoItem.test.tsx
│       │   ├── AddTodoInput.tsx     # Pinned input — Enter to submit
│       │   ├── AddTodoInput.test.tsx
│       │   ├── ErrorMessage.tsx     # Inline error + retry button
│       │   ├── ErrorMessage.test.tsx
│       │   ├── LoadingSpinner.tsx   # Initial load only
│       │   └── BrowserWarning.tsx  # FR20 unsupported browser detection
│       └── pages/
│           └── TodoPage.tsx        # Composes all components; owns layout
│
└── backend/
    ├── package.json
    ├── tsconfig.json
    ├── prisma/
    │   ├── schema.prisma       # User + Todo models
    │   ├── migrations/         # Auto-generated by prisma migrate dev
    │   └── seed.ts             # Seeds default User on startup
    └── src/
        ├── server.ts           # Fastify instance + plugin registration + listen
        ├── plugins/
        │   ├── cors.ts         # @fastify/cors — dev: localhost:5173, prod: same-origin
        │   └── error-handler.ts# Global setErrorHandler → { error, statusCode }
        ├── db/
        │   └── client.ts       # Prisma client singleton
        ├── routes/
        │   ├── health.ts       # GET /health
        │   ├── todos.ts        # All /api/v1/todos routes
        │   └── todos.test.ts   # Vitest integration tests (test DB)
        └── schemas/
            ├── todo.schema.ts  # Zod: createTodoSchema, updateTodoSchema
            └── todo.types.ts   # Inferred TS types from Zod schemas
```

---

### Architectural Boundaries

**API Boundary:**
- All client→server communication goes through `/api/v1/todos` REST endpoints
- Frontend has zero direct DB access
- `userId` and `createdAt` are resolved server-side — never in API request payloads
- Static files served by Fastify in production (`/` → `frontend/dist/index.html`; all non-`/api` routes serve the SPA shell for React Router to handle)

**Component Boundaries:**
- `pages/TodoPage.tsx` owns layout and data orchestration — it calls hooks and passes props down
- `components/` are purely presentational — they receive props and fire callbacks; no direct hook calls except `useQueryClient` for mutations initiated inside the component (e.g. delete button on `TodoItem`)
- `api/` hooks are the only layer allowed to call `fetch` or interact with TanStack Query cache directly

**Data Boundaries:**
- Prisma client is a singleton in `backend/src/db/client.ts` — imported by routes only, never instantiated elsewhere
- `seed.ts` is the only file that writes the default `User` record
- Test isolation: Playwright E2E and Vitest backend tests use `postgres_test` (port 5533); migrations run via `prisma migrate deploy` in CI before tests

---

### Requirements to Structure Mapping

| FR Category | Location |
|---|---|
| Todo CRUD (FR1–FR6) | `backend/src/routes/todos.ts` + `frontend/src/api/use*.ts` |
| Task display/status/ordering (FR7–FR11) | `frontend/src/components/TodoList.tsx`, `TodoItem.tsx` |
| Data persistence (FR12) | `backend/prisma/schema.prisma` + `backend/src/routes/todos.ts` |
| Error handling/optimistic UI (FR15–FR19) | `frontend/src/api/use*.ts` (onMutate/onError/onSettled) + `ErrorMessage.tsx` |
| Browser detection (FR20) | `frontend/src/components/BrowserWarning.tsx` (checked in `App.tsx` on mount) |
| Responsive/touch (FR21–FR22) | Tailwind responsive classes in all components |
| Accessibility (FR23–FR27) | Headless UI/Radix primitives in all interactive components; focus management in `App.tsx` |

---

### Data Flow

```
User action (e.g. Add task)
  → AddTodoInput.tsx fires onSubmit callback
    → useAddTodo.ts mutate()
      → onMutate: optimistic add to TODOS_QUERY_KEY cache (UI updates <200ms)
      → fetch POST /api/v1/todos
        → backend: Zod validates body
        → backend: prisma.todo.create({ data: { description, userId: DEFAULT_USER_ID } })
        → backend: returns created Todo (userId stripped before response)
      → onError: rollback cache to previousTodos
      → onSettled: invalidate TODOS_QUERY_KEY → re-fetches from server
```

---

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:** All technology choices are compatible. React 19 + TanStack Query v5 + React Router v7 + Tailwind v4 + Vite is a proven combination with no known conflicts. Fastify + Prisma + PostgreSQL 17 is solid. TypeScript throughout means no language boundary mismatches.

**Pattern Consistency:** The `TODOS_QUERY_KEY` constant pattern is used consistently across all three mutation hooks. The optimistic update 3-phase structure is identical across `useAddTodo`, `useUpdateTodo`, `useDeleteTodo`. Backend error handler is a single global Fastify plugin — no per-route divergence possible.

**Structure Alignment:** The `api/` layer (TanStack hooks) maps cleanly to the backend REST contract. Zod schemas in `backend/src/schemas/` are the authoritative validation layer for the `routes/` layer. `pages/` → `components/` → `api/` is a clean unidirectional data flow.

---

### Requirements Coverage Validation ✅

| FR | Covered By | Status |
|---|---|---|
| FR1–FR6 (CRUD) | `todos.ts` routes + `useAddTodo`, `useUpdateTodo`, `useDeleteTodo` | ✅ |
| FR7 (visual distinction active/completed) | `TodoItem.tsx` + Tailwind classes from UX spec | ✅ |
| FR8 (creation timestamp display) | `createdAt` in API response; rendered in `TodoItem.tsx` | ✅ |
| FR9 (empty state) | `TodoList.tsx` conditional render | ✅ |
| FR10 (loading state) | `useQuery` `isLoading` → `LoadingSpinner.tsx` | ✅ |
| FR11 (newest first ordering) | `@@index([userId, createdAt(sort: Desc)])` + `GET` returns ordered | ✅ |
| FR12 (durable persistence) | PostgreSQL via Prisma | ✅ |
| FR15 (<200ms feedback) | Optimistic UI — cache updates before API call | ✅ |
| FR16–FR19 (error messages + retry + rollback) | `onError` rollback + `ErrorMessage.tsx` with retry | ✅ |
| FR20 (browser detection) | `BrowserWarning.tsx` in `App.tsx` | ✅ |
| FR21–FR22 (responsive + touch) | Tailwind responsive classes; 44×44px targets per UX spec | ✅ |
| FR23–FR27 (accessibility) | Headless UI/Radix primitives; semantic HTML-first | ✅ |

**NFR Coverage:**

| NFR | Addressed By | Status |
|---|---|---|
| <200ms UI | Optimistic UI pattern | ✅ |
| <500ms API | Simple Prisma query + DB index | ✅ |
| <1s initial load | Vite bundle + single `GET /api/v1/todos` on mount | ✅ |
| WCAG 2.1 AA | Headless UI/Radix + semantic HTML | ✅ |
| HTTPS-only | Fly.io TLS termination | ✅ |
| XSS prevention | Zod input validation + React JSX auto-escaping | ✅ |
| No error leakage | Global Fastify error handler | ✅ |
| Future auth-readiness | `userId` FK + `Authorization` header reserved | ✅ |
| `createdAt` immutability | Excluded from all Zod input schemas; DB `@default(now())` | ✅ |

---

### Gap Analysis Results

**No critical gaps found.**

**Minor implementation note:** `BrowserWarning.tsx` browser detection logic (FR20) uses `navigator.userAgent` checks or a small library like `bowser` — not an architectural decision, but flagged for the implementing agent.

---

### Architecture Completeness Checklist

- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status: READY FOR IMPLEMENTATION**

**Confidence Level: High**

**Key Strengths:**
- Optimistic UI pattern fully specified with concrete TypeScript — no ambiguity for implementing agents
- Single data flow direction: `TodoPage` → `components` → `api hooks` → `Fastify` → `Prisma` → `PostgreSQL`
- `TODOS_QUERY_KEY` constant eliminates the most common TanStack Query consistency bug
- `userId` is architecturally invisible to the frontend — clean separation for future auth
- All 27 FRs have explicit architectural homes

**Post-MVP Enhancements:**
- Rate limiting middleware on Fastify routes
- Authentication plugin (`@fastify/jwt` or session-based)
- CI/CD pipeline (GitHub Actions)
