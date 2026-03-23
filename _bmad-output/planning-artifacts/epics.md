---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
---

# todo-app - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for todo-app, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: User can create a new todo item by providing a text description
FR2: User can edit the text description of an existing todo item
FR3: User can mark a todo item as complete
FR4: User can mark a completed todo item as incomplete (toggle)
FR5: User can delete a todo item
FR6: User can view all their todo items in a single list
FR7: The system displays active and completed todo items with a clear visual distinction — completed items are immediately distinguishable from active items at a glance without relying on colour alone
FR8: The system displays a todo item's creation time as metadata, enabling users to recall when a task was added
FR9: The system presents an empty state when no todo items exist, with a prompt to add the first task
FR10: The system displays a loading state while the initial todo list is being fetched
FR11: Todo items are ordered by creation time, newest first
FR12: The system persists all todo items durably across browser sessions and page refreshes
FR13: The system supports adding user authentication in a future release without requiring changes to the todo data storage structure
FR14: Each todo item records an immutable creation timestamp at the moment it is created — the creation time is never modified after initial storage
FR15: The system provides visual feedback within 200ms when a user performs an action (add, edit, complete, delete)
FR16: When an API operation fails, the system displays an error message that (a) names the failed action, (b) states that the operation did not complete, and (c) includes a visible retry affordance
FR17: When an API operation fails, the system does not lose or corrupt existing todo data already displayed
FR18: The system provides a retry mechanism following a failed API operation
FR19: The system reverts UI changes if the corresponding API call fails
FR20: The system detects unsupported browsers and displays a message informing the user their browser is not supported and directing them to upgrade
FR21: The system is fully functional on desktop, tablet, and mobile screen sizes
FR22: All interactive elements are operable via touch on mobile devices
FR23: All user interactions (add, edit, complete, delete) are fully operable via keyboard alone
FR24: The system is compatible with screen readers through appropriate accessibility markup and ARIA attributes where native semantics are insufficient
FR25: All text and interactive elements meet WCAG 2.1 AA colour contrast requirements (minimum 4.5:1 for normal text)
FR26: All interactive elements have visible focus indicators
FR27: All form inputs and action buttons have accessible labels

### NonFunctional Requirements

NFR1 (Performance): UI interactions complete with visual feedback in under 200ms
NFR2 (Performance): API responses return in under 500ms for a single active user under standard load
NFR3 (Performance): Initial page load with full todo list visible in under 1 second on a standard broadband connection
NFR4 (Performance): Subsequent user actions (add, edit, complete, delete) reflect visually in under 200ms regardless of API response time
NFR5 (Security): All user-provided text is sanitised before storage to prevent XSS and injection attacks
NFR6 (Security): Content is escaped before rendering to prevent stored XSS
NFR7 (Security): Application is served exclusively over HTTPS — no HTTP access permitted in production
NFR8 (Security): API does not expose internal error details or stack traces to the client — generic error messages only
NFR9 (Scalability): The system must function correctly for a single active user with up to 500 todo items without performance degradation beyond stated targets
NFR10 (Scalability): Data model and API design must not preclude multi-user support — adding authentication in a future release must not require changes to the todo data structure or existing API contract
NFR11 (Scalability): Backend architecture must support deployment to a horizontally scalable hosting environment without architectural rework when transitioning to public release
NFR12 (Accessibility): WCAG 2.1 AA compliance across all user-facing functionality
NFR13 (Accessibility): Full keyboard operability for all todo actions (add, edit, complete, delete)
NFR14 (Accessibility): Screen reader compatibility via appropriate accessibility markup and ARIA attributes where native semantics are insufficient
NFR15 (Accessibility): Minimum colour contrast ratio of 4.5:1 for normal text, 3:1 for large text and UI components
NFR16 (Accessibility): Visible focus indicators on all interactive elements
NFR17 (Accessibility): No reliance on colour alone to convey information (e.g., completion status indicated by both colour and visual treatment such as strikethrough)
NFR18 (Reliability): Todo data must persist durably — zero data loss across page refresh, tab close, and browser restart
NFR19 (Reliability): Failed API operations must not corrupt or discard existing client-side data
NFR20 (Reliability): The application must remain usable (read-only at minimum) when the API is temporarily unavailable — existing loaded todos remain visible with a clear error message

### Additional Requirements

- **Project initialisation (critical first story):** Architecture specifies exact CLI commands for bootstrapping the monorepo: `npm create vite@latest frontend -- --template react-ts` and `mkdir backend && npm init -y` with Fastify + Prisma. Monorepo root contains `docker-compose.yml`, `Dockerfile`, `fly.toml`, `.env.example`.
- **Docker + Docker Compose:** PostgreSQL 17 (`todoapp` database on port 5532) and a separate test database (`todoapp_test` on port 5533) run via Docker Compose for local development and CI.
- **Prisma schema:** `User` and `Todo` models with UUID PKs, `userId` FK, `completed` boolean, `createdAt` with `@default(now())`, and composite index `@@index([userId, createdAt(sort: Desc)])` for efficient ordered queries.
- **Default user seeding:** A single default `User` is seeded via `prisma/seed.ts` at startup. All v1 todos associate with this user's UUID. The seeded user must exist before any API call can create a todo.
- **Database migrations:** `prisma migrate dev` for local development; `prisma migrate deploy` in Docker entrypoint (runs before server start in production).
- **Fastify REST API:** Endpoints under `/api/v1/todos` — GET (list, ordered `createdAt DESC`), POST (create), PATCH `:id` (update description and/or completed), DELETE `:id`. Plus `GET /health`. `userId` always resolved server-side from seeded default user; never accepted from client.
- **Zod validation:** All Fastify route request bodies validated with Zod schemas (`createTodoSchema`, `updateTodoSchema`). `createdAt` and `userId` excluded from all input schemas. Prisma parameterised queries prevent SQL injection.
- **Global Fastify error handler:** Plugin returning only `{ error: string, statusCode: number }` — no stack traces or internal details sent to client. Full error logged server-side.
- **TanStack Query v5:** All API interactions go through TanStack Query hooks (`useTodos`, `useAddTodo`, `useUpdateTodo`, `useDeleteTodo`) using the constant `TODOS_QUERY_KEY = ['todos']`. Three-phase optimistic mutation pattern (`onMutate` / `onError` / `onSettled`) applied identically on every write mutation.
- **React Router v7:** Single route (`/`) in v1 — `<Route path="/" element={<TodoPage />} />`. Architecture reserves `/login` and `/register` routes for Phase 2 without rework.
- **Frontend code organisation:** `src/api/` (TanStack hooks only), `src/components/` (presentational), `src/hooks/`, `src/pages/` (data orchestration), `src/types/`, `src/constants/queryKeys.ts`.
- **Testing — Vitest frontend:** Component tests co-located with components (e.g., `TodoItem.test.tsx` next to `TodoItem.tsx`). Cover rendering, optimistic update logic, error states, accessibility.
- **Testing — Vitest backend integration:** Route handler tests co-located with routes (`todos.test.ts`). Uses isolated `postgres_test` database. Covers Zod validation, DB operations, error handler.
- **Testing — Playwright E2E:** Top-level `e2e/` directory. Key scenarios: add→persist→refresh (FR12), complete→visual state, delete, API failure→error+retry, mobile viewport/touch targets.
- **Multi-stage Dockerfile:** Stage 1: `vite build` → `dist/`; Stage 2: TypeScript compile backend; Stage 3: Production Node.js image — backend bundle + `frontend/dist/` copied in. Fastify serves static assets for all non-API routes in production.
- **Fly.io deployment:** Single Fly app from unified Docker image. Fly Postgres add-on as managed database. Health check via `GET /health`. `fly deploy` triggers full build and deploy pipeline.
- **API naming conventions:** `camelCase` for all JSON fields; `userId` stripped from every API response; `createdAt` always included in every `Todo` response object; error shape always `{ error, statusCode }`.
- **`userId` resolution rule:** Backend always resolves `userId` from the seeded default user. No route, handler, or Prisma call ever accepts `userId` from client request body or query params.
- **Browser detection implementation note:** `BrowserWarning.tsx` browser detection logic (FR20) uses `navigator.userAgent` checks or a small library like `bowser` — checked in `App.tsx` on mount.

### UX Design Requirements

UX-DR1: Implement AppHeader component — full-width indigo (`bg-indigo-600`) header panel (`py-6 px-4`) containing the app `h1` title, task count subtitle (with `aria-live="polite"`), and the TaskInput component embedded within it. The `<header>` landmark element defines this zone.

UX-DR2: Implement TaskInput component — white rounded input field (`rounded-xl shadow-lg`) pinned inside the AppHeader, auto-focused on desktop mount. Behaviour: Enter submits, Escape blurs; input clears and refocuses on successful add; input restores typed text and displays InlineError on API failure. `aria-label="Add a task"`, `aria-describedby` pointing to error message id when error is present.

UX-DR3: Implement TaskList component — `<ul role="list" aria-live="polite">` with two logical sections: active tasks (newest first) then completed tasks with a section label separator (`<h2>Completed</h2>`). Animate item movement from active → completed section with `transition-all duration-300`. Show `LoadingState` during initial fetch (`aria-busy="true"`); show `EmptyState` when list is empty and not loading.

UX-DR4: Implement TaskItem component with 5 distinct states: (1) Active — normal text, unchecked circle, delete button hidden on desktop until hover/focus; (2) Active:hover/focus — delete button becomes visible; (3) Editing — task text becomes an `<input>` pre-filled with current value, Enter confirms, Escape cancels, empty confirmation reverts silently; (4) Completed — `text-base text-gray-400 line-through`, checked indigo circle; (5) Error — InlineError renders below the row. Minimum row height 48px (`py-3 px-4`). On mobile: delete button always visible (not hover-gated).

UX-DR5: Implement InlineError component — short action-specific error message (`text-sm text-red-600`) + retry `<button>` in text style (`text-indigo-600`). Three variants: input-level (below TaskInput, for add failures), row-level (below TaskItem, for complete/delete failures), list-level (below header, for initial load failure). `role="alert"` + `aria-live="assertive"` for immediate screen reader announcement.

UX-DR6: Implement EmptyState component — centred icon + single-line prompt: *"You're all clear. Add something above."* Shown only when task list is empty and not loading. `aria-live="polite"` — announced when list transitions to empty.

UX-DR7: Implement LoadingState component — 3 skeleton rows matching TaskItem height and layout to prevent layout shift. `aria-busy="true"` on the list container while loading; `aria-live="polite"` announces when ready. Shown only during the initial `GET /api/v1/todos` fetch — never for subsequent mutations.

UX-DR8: Implement BrowserWarning component — unsupported browser detection in `App.tsx` on mount using `navigator.userAgent` or the `bowser` library. Display a friendly upgrade message: *"This app requires a modern browser. Please use the latest version of Chrome, Firefox, Safari, or Edge."* Shown only when browser is unsupported.

UX-DR9: Task completion micro-animation — checkbox fills indigo → text strikethrough animates across (`text-gray-400 line-through`) → item transitions to completed section. Total duration ~250ms ease-in-out. Respect `prefers-reduced-motion` via Tailwind `motion-reduce:` variant (instant, no animation).

UX-DR10: Task added animation — `opacity-0 → opacity-100` + `translate-y-2 → translate-y-0` (slide in from top). 150ms ease-out. Respect `prefers-reduced-motion`.

UX-DR11: Task deleted animation — `opacity-100 → opacity-0` + max-height collapse (`max-h-[56px] → max-h-0`) over 150ms ease-in. Respect `prefers-reduced-motion`.

UX-DR12: All 8 interactive elements (TaskInput, Checkbox, Delete button, Retry button, Inline edit input, Add button/enter affordance) must have explicitly defined styles for all 6 states: default, hover (subtle colour shift, `transition-colors duration-100`), focus (`ring-2 ring-indigo-500 ring-offset-2` — never suppressed), active/pressed (slight scale or colour darken), disabled (`opacity-50 cursor-not-allowed` — only during in-flight API calls), error (`aria-invalid` on input, error text only, no red fills).

UX-DR13: Mobile-specific adaptations — (a) delete button `block` (always visible, not hover-gated); (b) layout uses `min-height: 100dvh` (dynamic viewport height) to prevent input hidden behind keyboard; (c) input `font-size: 16px` minimum to prevent iOS Safari auto-zoom on focus; (d) all touch targets ≥ 48px height; (e) no horizontal scrolling at viewport ≥ 320px; (f) mobile-first Tailwind: base classes = mobile, `md:` = tablet, `lg:` = desktop.

UX-DR14: Semantic HTML structure — `<header>` for AppHeader, `<main>` for task list area, `<ul role="list">` for active tasks, `<h2>Completed</h2>` for completed section header, `<ul role="list">` for completed tasks. All ARIA attributes as specified (task input, checkbox, delete button, inline edit, error messages, list).

UX-DR15: Colour system — implement the full 9-token palette: `bg-gray-50` page bg, `bg-white` surface, `text-gray-900` primary text, `text-gray-500` secondary text, `text-gray-400` completed text, `bg-indigo-600`/`text-indigo-600` accent, `border-gray-200` borders, `border-indigo-500` focus border, `text-red-600` error text. No additional colours introduced. Completion state uses strikethrough + colour change, never colour alone.

UX-DR16: Typography — system font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`); no web fonts. Implement 6-level hierarchy: app title (`text-xl font-semibold text-gray-900`), active task (`text-base text-gray-900`), completed task (`text-base text-gray-400 line-through`), metadata timestamp (`text-xs text-gray-400`), input (`text-base placeholder-gray-400`), error (`text-sm text-red-600`). `leading-relaxed` on all task text.

UX-DR17: Inline editing pattern for TaskItem — click or tap on task text activates an `<input>` pre-filled with current description value. Enter confirms the edit (sends PATCH); Escape cancels and restores original text; submitting an empty value silently reverts to original text. `aria-label="Edit task"` on the edit input.

### FR Coverage Map

FR1: Epic 2 — POST `/api/v1/todos` + `useAddTodo` + optimistic add to list
FR2: Epic 2 — PATCH `/api/v1/todos/:id` + `useUpdateTodo` + TaskItem inline edit
FR3: Epic 2 — PATCH + `useUpdateTodo` + TaskItem checkbox toggle
FR4: Epic 2 — Same as FR3 — toggle is bidirectional
FR5: Epic 2 — DELETE `/api/v1/todos/:id` + `useDeleteTodo` + TaskItem delete button
FR6: Epic 2 — GET `/api/v1/todos` + `useTodos` + TaskList
FR7: Epic 2 — TaskItem: `text-gray-400 line-through` for completed; never colour alone
FR8: Epic 2 — `createdAt` in API response; rendered as `text-xs text-gray-400` metadata
FR9: Epic 2 — EmptyState component shown when list empty and not loading
FR10: Epic 2 — LoadingState skeleton during initial GET on `isLoading` from `useQuery`
FR11: Epic 2 — DB index `@@index([userId, createdAt(sort: Desc)])` + GET returns ordered
FR12: Epic 2 — PostgreSQL via Prisma — tasks survive page refresh, tab close
FR13: Epic 1 — `userId` FK in Prisma schema; default user seeded; API strips `userId` from responses
FR14: Epic 1 — `@default(now())` in Prisma; `createdAt` excluded from all Zod input schemas
FR15: Epic 2 — Optimistic UI — `onMutate` updates `TODOS_QUERY_KEY` cache before API round-trip
FR16: Epic 2 — Story 2.3: InlineError with action-specific message + retry button
FR17: Epic 2 — `onError` rollback restores `previousTodos` from optimistic mutation context
FR18: Epic 2 — Story 2.3: Retry button in InlineError triggers mutation again
FR19: Epic 2 — `onError` in all mutation hooks restores `TODOS_QUERY_KEY` from `context.previousTodos`
FR20: Epic 3 — BrowserWarning component in App.tsx on mount via `navigator.userAgent` / bowser
FR21: Epic 2 — Tailwind responsive classes: base=mobile, `md:`=tablet, `lg:`=desktop across all components
FR22: Epic 2 — 48px min touch targets; delete button always visible on mobile; `min-height: 100dvh`
FR23: Epic 2 — Headless UI checkbox keyboard support; Tab/Enter/Escape operability for all actions
FR24: Epic 2 — Semantic HTML + ARIA attributes on all components; `aria-live` regions
FR25: Epic 2 — Colour palette verified: body text 18.1:1, accent 8.6:1, error 5.8:1
FR26: Epic 2 — `ring-2 ring-indigo-500 ring-offset-2` on all interactive elements — never suppressed
FR27: Epic 2 — `aria-label` on TaskInput, checkbox, delete button, inline edit; `aria-describedby` on errors

## Epic List

### Epic 1: Project Foundation & Deployable Skeleton
Establish the complete project foundation: monorepo with working dev environment, production-ready database schema with default user seeded, Fastify server skeleton (health endpoint, CORS, global error handler), frontend scaffold (Vite + React + Tailwind + Router + TanStack Query wired up), and a deployable production image on Fly.io. Every subsequent epic builds on this foundation without revisiting infrastructure.
**FRs covered:** FR13, FR14

### Epic 2: Core Task Management Application
Users can add, view, edit, complete, and delete tasks. Every interaction feels instant via optimistic UI. Tasks persist durably across sessions. Write failures surface as inline, action-specific error messages with retry affordance. The full experience is keyboard-accessible, screen-reader-compatible, WCAG 2.1 AA compliant, and responsive across desktop, tablet, and mobile viewports — with beautiful micro-animations for task add, completion, and deletion.
**FRs covered:** FR1–FR12, FR15–FR19, FR21–FR27

### Epic 3: Browser Compatibility & Load Error Handling
Users on unsupported browsers receive a friendly upgrade prompt before the app attempts to render. Users experience a clear, retryable error banner when the initial task list fails to load.
**FRs covered:** FR16 (load variant), FR18 (load variant), FR20

### Epic 4: End-to-End Quality Verification
The complete application is verified against all user journeys, persistence scenarios, error recovery paths, mobile viewports, and accessibility requirements through an automated Playwright E2E test suite with axe-core accessibility scanning integrated.
**All 27 FRs validated.**

---

## Epic 1: Project Foundation & Deployable Skeleton

Establish the complete project foundation: monorepo with working dev environment, production-ready database schema with default user seeded, Fastify server skeleton (health endpoint, CORS, global error handler), frontend scaffold (Vite + React + Tailwind + Router + TanStack Query wired up), and a deployable production image on Fly.io. Every subsequent epic builds on this foundation without revisiting infrastructure.

### Story 1.1: Monorepo Structure and Local Development Environment

As a developer,
I want a properly structured monorepo with a running local development environment,
So that the team has a consistent, reproducible setup from day one and the full stack can be started with a single command.

**Acceptance Criteria:**

**Given** the repo is cloned and `docker-compose up` is run,
**When** the command completes,
**Then** PostgreSQL 17 is running on port 5532 (database: `todoapp`) and a separate test database on port 5533 (database: `todoapp_test`).

**Given** `npm run dev` is run inside `frontend/`,
**When** the command starts,
**Then** the Vite dev server starts on port 5173 with hot reload enabled and no errors in the console.

**Given** `npm run dev` is run inside `backend/`,
**When** the command starts,
**Then** tsx watches `backend/src/server.ts` with hot reload enabled and the server logs its listening port.

**Given** the monorepo root is listed,
**When** the directory contents are inspected,
**Then** `frontend/`, `backend/`, `docker-compose.yml`, `Dockerfile`, `fly.toml`, `.env.example`, `.gitignore`, and `README.md` all exist.

**Given** `frontend/src/` is listed,
**When** the directory is inspected,
**Then** subdirectories `api/`, `components/`, `hooks/`, `pages/`, `types/`, and `constants/` all exist.

**Given** `backend/src/` is listed,
**When** the directory is inspected,
**Then** subdirectories `routes/`, `plugins/`, `db/`, and `schemas/` all exist.

**Given** `frontend/vite.config.ts`,
**When** the file is read,
**Then** a proxy rule forwards `/api` requests to `http://localhost:3000` to avoid CORS issues in development.

**Given** `docker-compose.yml`,
**When** the file is read,
**Then** it defines exactly two PostgreSQL 17 services: one for `todoapp` (port 5532) and one for `todoapp_test` (port 5533).

### Story 1.2: Database Schema, Migrations, and Default User Seed

As a developer,
I want the database schema created with Prisma and a default user seeded,
So that the backend API can associate todos with a valid user on first run and the data model is future-proof for multi-user support.

**Acceptance Criteria:**

**Given** `backend/prisma/schema.prisma`,
**When** the `User` model is read,
**Then** it has: `id String @id @default(uuid())`, `email String @unique`, `todos Todo[]`, `createdAt DateTime @default(now())`.

**Given** `backend/prisma/schema.prisma`,
**When** the `Todo` model is read,
**Then** it has: `id String @id @default(uuid())`, `userId String`, `user User @relation(fields: [userId], references: [id])`, `description String`, `completed Boolean @default(false)`, `createdAt DateTime @default(now())`, and `@@index([userId, createdAt(sort: Desc)])`.

**Given** Docker is running with the `postgres` service and `prisma migrate dev` is executed in `backend/`,
**When** the migration completes,
**Then** `users` and `todos` tables exist in the `todoapp` database with the correct columns and indexes.

**Given** `prisma db seed` is executed (or triggered via `prisma migrate dev --seed`),
**When** the seed completes,
**Then** exactly one `User` record exists in the database with a valid UUID and a fixed email (e.g., `default@todo-app.local`).

**Given** `backend/prisma/seed.ts`,
**When** the file is read,
**Then** the default user's UUID is deterministic (upserted by email) and exported as `DEFAULT_USER_ID` for use in route handlers.

**Given** `backend/src/db/client.ts`,
**When** the file is read,
**Then** it exports a single PrismaClient singleton instance (`prisma`) — nothing else.

**Given** any Prisma query in a route handler that creates a Todo,
**When** the query executes,
**Then** `userId` is always set to `DEFAULT_USER_ID` by the server — never read from the request body or query params.

**Given** the `createdAt` Prisma field,
**When** a Todo is created,
**Then** `createdAt` is set by the database via `@default(now())` and is excluded from all Zod input schemas — never writable from any client input.

### Story 1.3: Backend API Server Skeleton with Health Endpoint

As a developer,
I want a Fastify server with essential plugins registered and a working health endpoint,
So that deployment infrastructure can verify the server is running and the API foundation is ready for route implementation.

**Acceptance Criteria:**

**Given** `npm run dev` is run in `backend/`,
**When** the server starts successfully,
**Then** it logs a startup message confirming it is listening on the configured port (default 3000 from `PORT` env variable).

**Given** `GET /health` is called on a running server,
**When** the response is received,
**Then** it returns `200 OK` with body `{ "status": "ok" }`.

**Given** any Fastify route throws an unhandled error,
**When** the global error handler catches it,
**Then** it logs the full error details server-side and returns only `{ "error": "Human-readable message", "statusCode": N }` — no stack traces or internal implementation details in the response.

**Given** a request from `http://localhost:5173` (Vite dev server) arrives in development mode,
**When** the request hits the API,
**Then** CORS headers allow the request to succeed.

**Given** `NODE_ENV=production`,
**When** a cross-origin request arrives,
**Then** CORS is restricted to same-origin — cross-origin requests are rejected.

**Given** `backend/src/server.ts`,
**When** the file is read,
**Then** plugins are registered in order: CORS plugin → global error handler plugin → health route → (todo routes slot for Story 2.1).

**Given** any non-2xx Fastify error response,
**When** the response body is inspected,
**Then** it has exactly the shape `{ "error": string, "statusCode": number }` — no extra fields.

### Story 1.4: Frontend Application Scaffold

As a developer,
I want the frontend scaffold fully wired up with all framework providers and the correct directory structure,
So that feature development can begin immediately with routing, server-state management, and styling ready to use.

**Acceptance Criteria:**

**Given** `npm run build` is run inside `frontend/`,
**When** the build completes,
**Then** `frontend/dist/` contains `index.html` and an `assets/` directory with JS and CSS bundles, with zero TypeScript compilation errors.

**Given** `frontend/src/main.tsx`,
**When** the file is read,
**Then** `QueryClientProvider` wraps the entire app, `BrowserRouter` is configured, and the React root is mounted on `#root`.

**Given** `frontend/src/App.tsx`,
**When** the file is read,
**Then** `<Route path="/" element={<TodoPage />} />` is the only route defined.

**Given** `frontend/src/constants/queryKeys.ts`,
**When** the file is read,
**Then** it exports `export const TODOS_QUERY_KEY = ['todos'] as const` — nothing else.

**Given** `frontend/tailwind.config.ts`,
**When** the file is read,
**Then** the `content` array scans `./src/**/*.{ts,tsx}` for Tailwind class usage.

**Given** the app loads in a browser,
**When** the network tab is inspected,
**Then** no web font requests are made — the system font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) is applied as the base font.

**Given** `frontend/src/types/index.ts`,
**When** the file is read,
**Then** it exports `Todo` (fields: `id`, `description`, `completed`, `createdAt` — no `userId`), `ApiError`, and `CreateTodoInput` TypeScript interfaces.

**Given** `frontend/src/api/client.ts`,
**When** the file is read,
**Then** it exports a `fetch` wrapper that throws on any non-2xx response, enabling TanStack Query to catch errors via `isError`.

### Story 1.5: Production Docker Build and Fly.io Deployment

As a developer,
I want a production Docker build and Fly.io deployment configuration,
So that the application can be verified in a production environment before feature development begins.

**Acceptance Criteria:**

**Given** `docker build -t todo-app .` is run from the repo root,
**When** the build completes,
**Then** the image builds successfully with zero errors.

**Given** the built Docker image is run with `DATABASE_URL` and `NODE_ENV=production` set,
**When** `GET /health` is called,
**Then** it returns `200 { "status": "ok" }`.

**Given** the built Docker image is run and a request is sent to `/` (any non-`/api` route),
**When** the response is received,
**Then** Fastify serves `frontend/dist/index.html` — the SPA shell — enabling React Router to handle client-side routing.

**Given** `Dockerfile`,
**When** the file is read,
**Then** it is a multi-stage build: Stage 1 runs `vite build` producing `frontend/dist/`; Stage 2 compiles backend TypeScript; Stage 3 is the production Node.js image with only runtime artifacts and `frontend/dist/` copied in.

**Given** the Docker entrypoint,
**When** the container starts,
**Then** `prisma migrate deploy` runs to completion before the Node.js server process starts.

**Given** `fly.toml`,
**When** the file is read,
**Then** it configures: internal port 8080, health check on `GET /health`, and `NODE_ENV=production`.

**Given** `fly deploy` is run with `DATABASE_URL` configured as a Fly.io secret,
**When** the deployment completes,
**Then** the app is live, `GET /health` returns `200 { "status": "ok" }` from the production URL, and the frontend SPA is served on the root path.

**Given** the deployed production app is accessed via a plain `http://` URL,
**When** the request is received by Fly.io,
**Then** the request is automatically redirected to `https://` — no page content is served over plain HTTP and no mixed-content warnings appear in the browser console. [Note: Fly.io enforces this by default on all deployed apps; verify via browser or `curl -I http://<app>.fly.dev` confirming a 301/302 redirect to `https://`.]

---

## Epic 2: Core Task Management Application

Users can add, view, edit, complete, and delete tasks. Every interaction feels instant via optimistic UI. Tasks persist durably across sessions. Write failures surface as inline, action-specific error messages with retry affordance — never losing visible data. The full experience is keyboard-accessible, screen-reader-compatible, WCAG 2.1 AA compliant, and responsive across desktop, tablet, and mobile viewports — with micro-animations for task add, completion, and deletion.

### Story 2.1: Todo CRUD REST API

As a developer,
I want a complete, tested REST API for todo management with Zod validation and proper error handling,
So that the frontend has a stable, validated API contract to build against.

**Acceptance Criteria:**

**Given** `GET /api/v1/todos` is called,
**When** the response is received,
**Then** it returns `200` with a JSON array of all todos for the default user ordered `createdAt DESC`, each with fields `id`, `description`, `completed`, `createdAt` — `userId` is never included in any response object.

**Given** `POST /api/v1/todos` with body `{ "description": "Buy milk" }`,
**When** the request is processed,
**Then** it returns `201` with the created todo object; `userId` is set server-side to `DEFAULT_USER_ID`; `createdAt` is set by the database and included in the response.

**Given** `POST /api/v1/todos` with an empty `description` (empty string or whitespace-only),
**When** the request is processed,
**Then** it returns `400` with `{ "error": "Description is required", "statusCode": 400 }`.

**Given** `POST /api/v1/todos` with a body containing `userId` or `createdAt` fields,
**When** the request is processed,
**Then** those fields are silently ignored by the Zod schema — never applied to the created record.

**Given** `PATCH /api/v1/todos/:id` with body `{ "completed": true }` for an existing todo,
**When** the request is processed,
**Then** it returns `200` with the updated todo; `createdAt` is unchanged.

**Given** `PATCH /api/v1/todos/:id` with body `{ "description": "Updated text" }` for an existing todo,
**When** the request is processed,
**Then** it returns `200` with the updated todo containing the new description.

**Given** `PATCH /api/v1/todos/:id` with a non-existent ID,
**When** the request is processed,
**Then** it returns `404` with `{ "error": "Todo not found", "statusCode": 404 }`.

**Given** `DELETE /api/v1/todos/:id` for an existing todo,
**When** the request is processed,
**Then** it returns `204 No Content` with no response body.

**Given** `DELETE /api/v1/todos/:id` for a non-existent ID,
**When** the request is processed,
**Then** it returns `404` with `{ "error": "Todo not found", "statusCode": 404 }`.

**Given** `backend/src/schemas/todo.schema.ts`,
**When** the file is read,
**Then** it exports `createTodoSchema` (requires non-empty `description` string) and `updateTodoSchema` (allows optional `description` and/or `completed`) — neither schema accepts `userId` or `createdAt`.

**Given** `backend/src/routes/todos.test.ts` run against the `postgres_test` database (port 5533),
**When** the Vitest suite executes,
**Then** all route scenarios above pass, including 404 cases, ignored-field cases, and `createdAt DESC` ordering.

### Story 2.2: View Todo List with Loading and Empty States

As a user,
I want to see all my todos when I open the app, with a loading state while they fetch and a helpful prompt when none exist,
So that I have immediate visibility of my tasks and clear guidance when starting fresh.

**Acceptance Criteria:**

**Given** the app has just loaded and the initial `GET /api/v1/todos` fetch is in progress,
**When** the page renders,
**Then** the task list container has `aria-busy="true"` and displays 3 skeleton rows matching TaskItem height — no actual task data is shown.

**Given** the fetch completes with todos,
**When** the list renders,
**Then** active tasks appear first ordered newest-to-oldest; completed tasks appear below under a visible `<h2>Completed</h2>` section header; `aria-busy` is removed.

**Given** the completed section has no completed tasks,
**When** the list renders,
**Then** the `<h2>Completed</h2>` section header is not shown.

**Given** the fetch completes with zero todos,
**When** the page renders,
**Then** the EmptyState component displays: a centred icon and the text *"You're all clear. Add something above."* with `aria-live="polite"`.

**Given** the AppHeader,
**When** rendered,
**Then** it is a full-width `bg-indigo-600` `<header>` element containing: an `<h1>` with the app title, a subtitle paragraph showing the count of active tasks with `aria-live="polite"`, and the TaskInput component.

**Given** the page structure,
**When** inspected,
**Then** `<header>` wraps AppHeader and `<main>` wraps the task list area — correct landmark regions for screen readers.

**Given** `frontend/src/api/useTodos.ts`,
**When** the file is read,
**Then** it uses `useQuery({ queryKey: TODOS_QUERY_KEY, queryFn: fetchTodos })` calling `GET /api/v1/todos`.

**Given** `frontend/src/components/TodoList.tsx`,
**When** the file is read,
**Then** the active task list is rendered as `<ul role="list" aria-live="polite">` and the completed section as a separate `<ul role="list">` following an `<h2>Completed</h2>` heading.

**Given** each TaskItem in the rendered list,
**When** the item is displayed,
**Then** the todo's `createdAt` timestamp is rendered as human-readable metadata below the description text, styled `text-xs text-gray-400` — visible but not competing with the task description (FR8).

**Given** a viewport of 320px width,
**When** the app renders,
**Then** there is no horizontal overflow and all content is readable.

**Given** `TodoList.test.tsx`,
**When** the Vitest suite runs,
**Then** tests pass for: loading skeleton renders correctly, populated list renders active/completed sections in correct order, empty state renders when list is empty.

### Story 2.3: Inline Error Messages with Retry for Write Operation Failures

As a user,
When any write operation fails, I want a clear, calm, action-specific error message with a retry option attached to the location of the failure,
So that I know exactly what went wrong, my data is preserved, and I can recover with a single click.

**Acceptance Criteria:**

**Given** a todo add operation fails (API error or network failure),
**When** the failure occurs,
**Then** (a) the optimistic todo is removed from the list, (b) the typed text is restored in the TaskInput, (c) an InlineError appears below the input reading *"Couldn't add your task. Try again."* with a retry button.

**Given** a completion toggle fails,
**When** the failure occurs,
**Then** the item reverts to its previous completion state and an InlineError appears below the row: *"Couldn't mark this as done. Try again."* (or *"Couldn't mark this as incomplete. Try again."* when toggling back).

**Given** a delete operation fails,
**When** the failure occurs,
**Then** the todo reappears in its original position and an InlineError appears below the row: *"Couldn't delete this task. Try again."*

**Given** an inline edit save fails,
**When** the failure occurs,
**Then** the original description is restored and an InlineError appears below the row: *"Couldn't update your task. Try again."*

**Given** an InlineError is visible and the retry button is clicked,
**When** the button fires,
**Then** the original mutation is retried automatically — the InlineError dismisses while the retry is in flight.

**Given** the retry succeeds,
**When** the mutation completes,
**Then** the InlineError is dismissed and the list reflects the successful state.

**Given** the InlineError component,
**When** rendered,
**Then** it has `role="alert"` and `aria-live="assertive"` so screen readers announce the error immediately on appearance.

**Given** the InlineError retry button,
**When** inspected,
**Then** it is a text-style `<button>` styled `text-indigo-600` with no background fill — no alarming red fills used anywhere in the error UI.

**Given** `InlineError.test.tsx`,
**When** the Vitest suite runs,
**Then** tests pass for: input-level error renders with correct text, row-level error renders with correct text, retry button click invokes the mutation again, error dismisses on retry success.

### Story 2.4: Add New Todo with Optimistic UI

As a user,
I want to type a task and press Enter to add it instantly to the top of my list,
So that capturing tasks is immediate and frictionless with no delay.

**Acceptance Criteria:**

**Given** the TaskInput is focused and I type a description and press Enter,
**When** Enter is pressed,
**Then** the new task appears at the top of the active list immediately — before the API responds — and the input clears and refocuses automatically.

**Given** the task is added optimistically and `POST /api/v1/todos` succeeds,
**When** the response arrives,
**Then** the optimistic item is silently replaced with the server-confirmed todo (real `id` and `createdAt`) — no visible change.

**Given** the task is added optimistically and the API call fails,
**When** the failure occurs,
**Then** the optimistic task is removed from the list, the typed text is restored in the TaskInput, and an InlineError appears below the input (Story 2.3).

**Given** the TaskInput contains only whitespace or is empty and Enter is pressed,
**When** the key fires,
**Then** nothing happens — no API call, no change to the list.

**Given** the app loads on a desktop viewport (≥ 1024px),
**When** the page renders,
**Then** the TaskInput is auto-focused — the user can start typing immediately without clicking.

**Given** a new task appears in the active list,
**When** it renders,
**Then** it slides in from the top with `opacity-0 → opacity-100` and `translate-y-2 → translate-y-0` over 150ms ease-out; if `prefers-reduced-motion` is active, the transition is instant.

**Given** `frontend/src/api/useAddTodo.ts`,
**When** the file is read,
**Then** it implements the 3-phase optimistic mutation: `onMutate` cancels queries + adds optimistic item to `TODOS_QUERY_KEY` cache + returns `{ previousTodos }`; `onError` restores `previousTodos`; `onSettled` invalidates `TODOS_QUERY_KEY`.

**Given** the TaskInput component,
**When** inspected,
**Then** it has `aria-label="Add a task"`, `type="text"`, `placeholder="Add a task…"`, and `aria-describedby` pointing to the InlineError element id when an error is present.

**Given** the TaskInput during an in-flight API call,
**When** the request is pending,
**Then** the input is `disabled` with `opacity-50 cursor-not-allowed` styling.

**Given** the TaskInput when focused,
**When** rendered,
**Then** `ring-2 ring-indigo-500 ring-offset-2` focus ring is visible — never suppressed.

**Given** `AddTodoInput.test.tsx`,
**When** the Vitest suite runs,
**Then** tests pass for: successful optimistic add, empty-submission no-op, auto-focus on mount, rollback when API fails.

### Story 2.5: Toggle Todo Completion Status

As a user,
I want to mark a task as complete or incomplete with a single click or tap,
So that I can track my progress with immediate, satisfying visual feedback.

**Acceptance Criteria:**

**Given** an active todo's checkbox is clicked or tapped,
**When** the action fires,
**Then** the item immediately transitions to the completed section: text gains `text-gray-400 line-through` styling, checkbox shows a filled indigo circle, and the item animates to the completed section over 250ms ease-in-out (instant if `prefers-reduced-motion` is active).

**Given** a completed todo's checkbox is clicked or tapped,
**When** the action fires,
**Then** the item immediately returns to the active section at its correct newest-first position with normal `text-gray-900` text and an unchecked circle.

**Given** a completion toggle and `PATCH /api/v1/todos/:id` succeeds,
**When** the response arrives,
**Then** no visible change occurs — the optimistic state matches the confirmed state.

**Given** a completion toggle and the API call fails,
**When** the failure occurs,
**Then** the item reverts to its previous completion state and section, and an InlineError appears below the row (Story 2.3) — no data is lost from the visible list.

**Given** the completed section has at least one item,
**When** rendered,
**Then** the `<h2>Completed</h2>` section header is visible.

**Given** the completed section has no items,
**When** rendered,
**Then** the `<h2>Completed</h2>` section header is not shown.

**Given** a TaskItem checkbox,
**When** inspected,
**Then** it has `aria-label="Mark [task description] as complete"` for active tasks and `aria-label="Mark [task description] as incomplete"` for completed tasks.

**Given** a TaskItem checkbox is focused via keyboard Tab and Space or Enter is pressed,
**When** the key fires,
**Then** the completion toggle fires — identical to a click or tap.

**Given** `frontend/src/api/useUpdateTodo.ts`,
**When** the file is read,
**Then** it implements the 3-phase optimistic mutation: `onMutate` applies the toggled `completed` value optimistically to `TODOS_QUERY_KEY`, `onError` restores `previousTodos`, `onSettled` invalidates `TODOS_QUERY_KEY`.

**Given** `TodoItem.test.tsx`,
**When** the Vitest suite runs,
**Then** tests pass for: active state render, completed state render (strikethrough + muted colour), optimistic completion toggle, rollback when toggle API fails.

### Story 2.6: Edit Todo Description Inline

As a user,
I want to edit a task's text by clicking on it in the list,
So that I can correct or update tasks without leaving the list view or opening any modal.

**Acceptance Criteria:**

**Given** a todo's description text is clicked or tapped,
**When** the click fires,
**Then** the text transforms into an editable `<input>` pre-filled with the current description — the row height does not change (no layout shift).

**Given** the inline edit input has a new value and Enter is pressed,
**When** Enter fires,
**Then** `PATCH /api/v1/todos/:id` is called with the new description; the item immediately returns to display mode with the updated text (optimistic).

**Given** the inline edit input and Escape is pressed,
**When** Escape fires,
**Then** the input is dismissed, the original description is restored, and no API call is made.

**Given** the inline edit input is cleared and Enter is pressed with an empty value,
**When** Enter fires,
**Then** the edit is silently cancelled, the original description is restored, and no API call is made.

**Given** the inline edit PATCH API call succeeds,
**When** the response arrives,
**Then** the updated description is persisted; no visible change from the optimistic state.

**Given** the inline edit PATCH API call fails,
**When** the failure occurs,
**Then** the original description is restored and an InlineError appears below the row (Story 2.3).

**Given** the inline edit input,
**When** rendered,
**Then** it has `aria-label="Edit task"` and is pre-filled with the current description value.

**Given** `useUpdateTodo.ts` called with a `description` update,
**When** the mutation runs,
**Then** it uses the same 3-phase optimistic pattern as Story 2.4: optimistic update → `onError` rollback → `onSettled` invalidate.

**Given** `TodoItem.test.tsx` editing state tests,
**When** the Vitest suite runs,
**Then** tests pass for: click activates input, Enter confirms and calls mutation, Escape cancels with no API call, empty-Enter cancels with no API call, rollback on failure.

### Story 2.7: Delete Todo with Optimistic UI

As a user,
I want to delete a task with a single click or tap and have it disappear immediately,
So that clearing irrelevant tasks is instant and requires no confirmation dialogs.

**Acceptance Criteria:**

**Given** a todo row on a desktop viewport (≥ 1024px),
**When** the row is hovered or receives keyboard focus,
**Then** a delete button (× icon) becomes visible on the right side of the row.

**Given** a todo row on a mobile viewport (< 768px),
**When** the row renders,
**Then** the delete button is always visible — not dependent on hover.

**Given** the delete button is clicked or tapped,
**When** the action fires,
**Then** the todo is immediately removed from the list with a collapse animation: `opacity-100 → opacity-0` combined with height collapse over 150ms ease-in (instant if `prefers-reduced-motion` is active).

**Given** the delete action and `DELETE /api/v1/todos/:id` succeeds,
**When** the response arrives,
**Then** no visible change occurs — the item is already gone from the optimistic state.

**Given** the delete action and the API call fails,
**When** the failure occurs,
**Then** the todo reappears in its original list position and an InlineError appears below it (Story 2.3).

**Given** the delete button,
**When** inspected,
**Then** it has `aria-label="Delete [task description]"` and is a `<button>` element.

**Given** the delete button at rest,
**When** rendered,
**Then** it is styled `text-gray-300`; on hover or focus, it changes to `text-red-500`; focus state shows `ring-2 ring-indigo-500 ring-offset-2`.

**Given** the delete button is focused via keyboard (Tab) and Enter is pressed,
**When** Enter fires,
**Then** the delete action triggers — identical to a click.

**Given** all task rows,
**When** measured,
**Then** minimum row height is 48px, exceeding the 44×44px touch target requirement for checkboxes and delete buttons.

**Given** `frontend/src/api/useDeleteTodo.ts`,
**When** the file is read,
**Then** it implements the 3-phase optimistic mutation: `onMutate` removes the item from `TODOS_QUERY_KEY` cache, `onError` restores `previousTodos`, `onSettled` invalidates `TODOS_QUERY_KEY`.

**Given** `TodoItem.test.tsx` delete tests,
**When** the Vitest suite runs,
**Then** tests pass for: optimistic delete, delete button always-visible on mobile, delete button hover-revealed on desktop, rollback when API fails.

### Story 2.8: Responsive Layout and Touch Interactions

As a mobile user,
I want the app to feel native on my phone with a proper responsive layout and large touch targets,
So that I can manage my tasks comfortably with one hand in any context.

**Acceptance Criteria:**

**Given** a viewport of 320px width,
**When** the app renders,
**Then** there is no horizontal overflow and all task text is readable without pinch-zooming.

**Given** a viewport of 768px (tablet),
**When** the app renders,
**Then** the content container is centred at `max-w-xl` (672px) with `px-6` horizontal padding.

**Given** a viewport of 1024px+ (desktop),
**When** the app renders,
**Then** the TaskInput is auto-focused, hover states are active on task rows, and delete buttons are hidden until hover or focus.

**Given** the TaskInput on an iOS Safari browser,
**When** the input is tapped and focused,
**Then** the input has `font-size: 16px` minimum — preventing iOS Safari auto-zoom on focus.

**Given** a mobile viewport and the TaskInput is focused,
**When** the soft keyboard opens,
**Then** the input and task list remain accessible — the layout uses `min-height: 100dvh` (dynamic viewport height) to prevent content being hidden behind the keyboard.

**Given** all interactive elements (checkbox, delete button, inline edit, retry button),
**When** measured on a touch device,
**Then** each has a minimum touch target of 44×44px (achieved via the 48px minimum task row height).

**Given** `prefers-reduced-motion` is enabled in the operating system,
**When** any animated transition fires (task add, completion, delete),
**Then** all CSS transitions are instant via Tailwind's `motion-reduce:` variant — no animation occurs.

**Given** all text/background colour pairs in the implemented design,
**When** contrast ratios are measured,
**Then** WCAG 2.1 AA requirements are met: body text on page background ≥ 4.5:1; accent on white ≥ 4.5:1; error text on white ≥ 4.5:1; completion state uses strikethrough plus colour change — never colour alone.

**Given** the page body below the AppHeader,
**When** rendered,
**Then** the background is `bg-gray-100`, creating tonal separation from the white task list cards (`bg-white rounded-xl shadow-sm`).

---

## Epic 3: Browser Compatibility & Load Error Handling

Users on unsupported browsers receive a friendly upgrade prompt before the app attempts to render. Users experience a clear, retryable error banner when the initial task list fails to load — existing data is never lost.

### Story 3.1: Initial Load Error and Unsupported Browser Warning

As a user,
When my tasks fail to load or I'm on an unsupported browser, I want a clear informative message,
So that I understand the situation and know what action to take.

**Acceptance Criteria:**

**Given** the initial `GET /api/v1/todos` fetch fails (network error or API unavailable),
**When** the failure occurs,
**Then** a list-level error banner appears below the AppHeader spanning the full container width: *"Couldn't load your tasks. Check your connection and try again."* with a retry button — the AppHeader and TaskInput remain visible and functional.

**Given** the load error banner is visible and the retry button is clicked,
**When** the button fires,
**Then** `GET /api/v1/todos` is retried via TanStack Query's refetch mechanism — the banner dismisses while the request is in flight.

**Given** tasks are already loaded and visible and a subsequent background fetch fails,
**When** the failure occurs,
**Then** the previously loaded todos remain visible — the app never blanks or loses visible data.

**Given** the list-level error banner,
**When** rendered,
**Then** it has `role="alert"` and `aria-live="assertive"` for immediate screen reader announcement.

**Given** an unsupported browser (user agent not matching modern Chrome, Firefox, Safari, or Edge — latest 2 major versions),
**When** `App.tsx` mounts,
**Then** the `BrowserWarning` component renders before any other app content: *"This app requires a modern browser. Please use the latest version of Chrome, Firefox, Safari, or Edge."*

**Given** a supported browser,
**When** the app mounts,
**Then** the `BrowserWarning` component is not rendered — the normal app shell is shown.

**Given** `frontend/src/components/BrowserWarning.tsx`,
**When** the file is read,
**Then** it uses the `bowser` library (or equivalent) for browser detection via `navigator.userAgent` — not raw regex string matching.

**Given** `InlineError` list-level variant tests,
**When** the Vitest suite runs,
**Then** tests pass for: load error banner renders with correct message, retry button invokes refetch, banner absent on successful load.

---

## Epic 4: End-to-End Quality Verification

The complete application is verified against all user journeys, persistence scenarios, error recovery paths, and device/accessibility requirements through an automated Playwright E2E test suite with axe-core accessibility scanning integrated.

### Story 4.1: Core CRUD and Data Persistence E2E Tests

As a developer,
I want automated E2E tests covering the complete task management flow and data persistence,
So that regressions in the primary user journey are caught automatically on every code change.

**Acceptance Criteria:**

**Given** `e2e/tests/todo-crud.spec.ts` is run by Playwright,
**When** the suite completes,
**Then** tests pass for: (a) add a task → verify it appears at top of active list; (b) click task description text → edit inline → press Enter → verify updated text; (c) click checkbox → verify task moves to completed section with strikethrough; (d) click checkbox again → verify task returns to active section with normal style; (e) click delete → verify task is removed.

**Given** `e2e/tests/persistence.spec.ts` is run by Playwright,
**When** the suite completes,
**Then** tests pass for: (a) add 3 tasks → close the browser tab → reopen → verify all 3 tasks appear in same order; (b) complete a task → close tab → reopen → verify task is still in the completed section.

**Given** the Playwright E2E test setup,
**When** each test suite begins,
**Then** the `postgres_test` database (port 5533) is seeded to a clean known state — residual data from previous runs is cleared.

**Given** `e2e/playwright.config.ts`,
**When** the file is read,
**Then** tests target the frontend dev server (`http://localhost:5173`) and three browser projects are configured: Chromium, Firefox, and WebKit (Safari).

**Given** all tests pass across Chromium, Firefox, and WebKit,
**When** the suite completes with no failures,
**Then** the browser matrix requirement (latest 2 major versions of Chrome, Firefox, Safari, Edge) is satisfied.

**Given** the deployed production app is measured with Lighthouse CI (or equivalent) as part of the E2E setup,
**When** the performance audit completes against the live frontend,
**Then** initial page load (LCP / Time to Interactive) is within the <1 second target on a simulated standard broadband connection; API response time for `GET /api/v1/todos` is <500ms as measured in network timing; and a manual smoke test confirms that add/complete/delete interactions provide visible feedback in <200ms. [Note: Run `npx lighthouse <url> --output json` in CI or verify manually via browser DevTools Network tab and Performance profiler.]

### Story 4.2: Error Recovery and Resilience E2E Tests

As a developer,
I want automated E2E tests verifying all error recovery flows,
So that resilience features are continuously validated and cannot silently regress.

**Acceptance Criteria:**

**Given** `e2e/tests/error-recovery.spec.ts` using Playwright's `page.route()` to intercept API calls,
**When** `POST /api/v1/todos` is forced to return `500`,
**Then** the test verifies: the optimistic task disappears, an InlineError appears below the TaskInput containing *"Couldn't add your task"*, a retry button is visible, and clicking retry causes a new request attempt.

**Given** `PATCH /api/v1/todos/:id` is forced to return `500`,
**When** the completion toggle is clicked,
**Then** the test verifies: the item reverts to its original completion state and an InlineError appears on the row.

**Given** `DELETE /api/v1/todos/:id` is forced to return `500`,
**When** the delete button is clicked,
**Then** the test verifies: the item reappears in the list in its original position and an InlineError appears on the row.

**Given** `GET /api/v1/todos` is forced to fail on initial load,
**When** the app loads,
**Then** the test verifies: the list-level error banner is shown containing *"Couldn't load your tasks"*, any pre-seeded visible todos remain visible, and the retry button triggers a new fetch.

**Given** all error message assertions in the test suite,
**When** they execute,
**Then** each message contains the specific action name (e.g., *"Couldn't add your task"*, *"Couldn't delete this task"*) — no generic *"Something went wrong"* messages pass.

### Story 4.3: Mobile Responsive and Accessibility E2E Tests

As a developer,
I want automated E2E tests verifying mobile layout behaviour and WCAG 2.1 AA compliance,
So that responsive design and accessibility are continuously validated and cannot regress silently.

**Acceptance Criteria:**

**Given** `e2e/tests/mobile.spec.ts` run with a Playwright `iPhone 14` device project (390×844 viewport),
**When** the suite completes,
**Then** tests pass for: (a) app renders without horizontal overflow; (b) delete buttons are visible on task rows without hover interaction; (c) checkbox and delete button bounding boxes are each at least 44×44px as measured via `getBoundingClientRect()`; (d) a task can be added by filling the input and pressing Return.

**Given** `e2e/playwright.config.ts`,
**When** the file is read,
**Then** a `mobile` Playwright project is defined using the `iPhone 14` device descriptor from `playwright/devices`.

**Given** the Playwright axe-core accessibility scan (using `@axe-core/playwright`) run against the fully-rendered app,
**When** the scan completes,
**Then** zero critical or serious accessibility violations are reported.

**Given** the accessibility scan scope,
**When** keyboard navigation is verified,
**Then** Tab key cycles through all interactive elements in the following explicit logical DOM order, and no keyboard trap exists:
1. TaskInput (add-task input field)
2. For each active task row (newest first): Checkbox → description text / inline edit trigger → Delete button
3. For each completed task row (oldest first in completed section): Checkbox → description → Delete button
4. Any visible InlineError retry button (appears after its associated row element)
Shift+Tab must reverse this order correctly throughout.

**Given** the accessibility scan scope,
**When** focus indicators are verified,
**Then** every interactive element shows a visible focus ring when focused — no element has `outline: none` without an alternative indicator.

**Given** the accessibility scan scope,
**When** accessible names are verified,
**Then** every button and input has an accessible name (via `aria-label`, `aria-labelledby`, or visible text) — no unnamed interactive elements are reported.

---

## Post-MVP Backlog

The following items were deferred from v1 by explicit PRD decision. They are documented here to prevent them from being lost.

### PB-1: API Rate Limiting

**Origin:** NFR8 (Security) — *"Rate limiting is a post-MVP consideration; not required for v1."*

**Description:** Add rate limiting to the Fastify API to prevent abuse. In v1 the API is effectively public (no auth), making this a lower risk; once user authentication is added (Phase 2), rate limiting per user/IP becomes important.

**Suggested implementation:** Fastify plugin `@fastify/rate-limit` — configure a reasonable limit per IP on write endpoints (`POST`, `PATCH`, `DELETE`). Return `429 Too Many Requests` with a `Retry-After` header.

**Prerequisite:** Best scheduled alongside or after Phase 2 user authentication, as per-user rate limiting is more meaningful than per-IP once accounts exist.

### PB-2: User Authentication & Personal Accounts

**Origin:** PRD Phase 2 (Growth). Data model is already future-proofed: `userId` FK present, default user seeded.

### PB-3: Real-Time Sync Across Tabs/Devices

**Origin:** PRD Phase 2. Requires WebSockets or SSE — explicitly excluded from v1 architecture.

### PB-4: Task Prioritization, Due Dates, Labels

**Origin:** PRD Phase 2. Not in the current data model; will require schema migration.
