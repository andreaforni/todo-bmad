# Story 1.5: Production Docker Build and Fly.io Deployment

Status: review

## Story

As a developer,
I want a production Docker build and Fly.io deployment configuration,
So that the application can be verified in a production environment before feature development begins.

## Acceptance Criteria

1. **Given** `docker build -t todo-app .` is run from the repo root, **When** the build completes, **Then** the image builds successfully with zero errors.

2. **Given** the built Docker image is run with `DATABASE_URL` and `NODE_ENV=production` set, **When** `GET /health` is called, **Then** it returns `200 { "status": "ok" }`.

3. **Given** the built Docker image is run and a request is sent to `/` (any non-`/api` route), **When** the response is received, **Then** Fastify serves `frontend/dist/index.html` — the SPA shell — enabling React Router to handle client-side routing.

4. **Given** `Dockerfile`, **When** the file is read, **Then** it is a multi-stage build: Stage 1 runs `vite build` producing `frontend/dist/`; Stage 2 compiles backend TypeScript; Stage 3 is the production Node.js image with only runtime artifacts and `frontend/dist/` copied in.

5. **Given** the Docker entrypoint, **When** the container starts, **Then** `prisma migrate deploy` runs to completion before the Node.js server process starts.

6. **Given** `fly.toml`, **When** the file is read, **Then** it configures: internal port 8080, health check on `GET /health`, and `NODE_ENV=production`.

7. **Given** `fly deploy` is run with `DATABASE_URL` configured as a Fly.io secret, **When** the deployment completes, **Then** the app is live, `GET /health` returns `200 { "status": "ok" }` from the production URL, and the frontend SPA is served on the root path.

8. **Given** the deployed production app is accessed via a plain `http://` URL, **When** the request is received by Fly.io, **Then** the request is automatically redirected to `https://` — no page content is served over plain HTTP and no mixed-content warnings appear in the browser console. [Note: Fly.io enforces this by default via `force_https = true` in fly.toml; verify with `curl -I http://<app>.fly.dev` confirming a 301/302 redirect to `https://`.]

## Tasks / Subtasks

- [x] Task 1: Install `@fastify/static` in backend (AC: #3)
  - [x] Run `npm install @fastify/static` inside `backend/`
  - [x] Confirm it appears in `backend/package.json` `dependencies` (not devDependencies)

- [x] Task 2: Create `backend/src/plugins/static-serve.ts` — production static file plugin (AC: #3)
  - [x] Register `@fastify/static` with `root` pointing to the `public/` dir relative to `__dirname`
  - [x] Override `setNotFoundHandler` to serve `index.html` for non-API routes (SPA fallback)
  - [x] Return JSON `{ error: 'Not Found', statusCode: 404 }` for routes starting with `/api/`
  - [x] Wrap with `fp()` from `fastify-plugin` so it runs in the root scope
  - [x] Export as default

- [x] Task 3: Register static plugin conditionally in `backend/src/server.ts` (AC: #3)
  - [x] Import `staticServePlugin` from `./plugins/static-serve`
  - [x] Register it only when `process.env.NODE_ENV === 'production'` — after existing plugin registrations
  - [x] Add comment: `// Story 1.5: serve frontend SPA in production`

- [x] Task 4: Write the 3-stage `Dockerfile` (AC: #1, #4, #5)
  - [x] Stage 1 (`frontend-builder`): install frontend deps + run `npm run build` → produces `frontend/dist/`
  - [x] Stage 2 (`backend-builder`): install all backend deps + run `npx prisma generate` + run `npm run build` → produces `backend/dist/`
  - [x] Stage 3 (`runner`): reinstall only production deps + copy `dist/`, `generated/` (into `dist/generated/`), `public/` (frontend dist), `prisma/`, and `prisma.config.ts`
  - [x] Expose port 8080 and set `ENV NODE_ENV=production PORT=8080`
  - [x] CMD: `sh -c "npx prisma migrate deploy && node dist/src/server.js"`

- [x] Task 5: Update `fly.toml` (AC: #6, #7, #8)
  - [x] Change `internal_port` from 3000 to 8080
  - [x] Add `[[http_service.checks]]` with path `/health`, GET method, 15s interval
  - [x] Add `[env]` section with `NODE_ENV = "production"` and `PORT = "8080"`
  - [x] Keep `force_https = true` (already present — enables HTTPS redirect)
  - [x] Add `[[vm]]` section with `memory = "256mb"` and `cpu_kind = "shared"`, `cpus = 1`

- [ ] Task 6: Create Fly.io app and set secrets (AC: #7) — manual step
  - [ ] Run `fly apps create todo-app` (or use an available name)
  - [ ] Attach a Fly Postgres database: `fly postgres create` + `fly postgres attach`
  - [ ] Verify `DATABASE_URL` is set as a secret: `fly secrets list`
  - [ ] Run `fly deploy` and confirm health check passes on production URL

  > ⚠️ **Manual step** — requires the `flyctl` CLI and a Fly.io account. AC #7 (live deployment) depends on this being completed by the developer.

## Dev Notes

### CRITICAL: What Exists vs What Needs Changing

| Item | Current State | Required Action |
|---|---|---|
| `Dockerfile` | Placeholder — backend-only, no frontend, wrong ports | **REPLACE entirely** (see exact content below) |
| `fly.toml` | Placeholder — internal_port=3000, no health check, no env | **UPDATE** (see exact content below) |
| `backend/src/plugins/error-handler.ts` | Has `setNotFoundHandler` returning JSON 404 | **DO NOT TOUCH** — static plugin overrides it in production |
| `backend/src/server.ts` | Has API routes only | **ADD** conditional static plugin import + registration |
| `backend/src/plugins/static-serve.ts` | Does NOT exist | **CREATE** |
| `@fastify/static` | NOT in backend/package.json | **INSTALL** via npm |
| `backend/src/plugins/cors.ts` | Exists and correct | **DO NOT TOUCH** |
| `backend/src/routes/health.ts` | Exists and correct | **DO NOT TOUCH** |
| `frontend/package.json`, `vite.config.ts` | Correct | **DO NOT TOUCH** |

### Exact Content for `Dockerfile` (REPLACE the placeholder)

```dockerfile
# Stage 1: Build frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build backend
FROM node:22-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
# Generate Prisma client before compiling TypeScript
RUN npx prisma generate
RUN npm run build

# Stage 3: Production runner
FROM node:22-alpine AS runner
WORKDIR /app
# Reinstall only production dependencies (lean image)
COPY --from=backend-builder /app/backend/package*.json ./
RUN npm ci --omit=dev
# Copy compiled backend
COPY --from=backend-builder /app/backend/dist ./dist
# Copy Prisma generated client into dist/generated/ (matches compiled require paths)
COPY --from=backend-builder /app/backend/generated ./dist/generated
# Copy frontend SPA assets
COPY --from=frontend-builder /app/frontend/dist ./public
# Copy Prisma migrations and config for prisma migrate deploy
COPY --from=backend-builder /app/backend/prisma ./prisma
COPY --from=backend-builder /app/backend/prisma.config.ts ./prisma.config.ts
EXPOSE 8080
ENV NODE_ENV=production
ENV PORT=8080
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/server.js"]
```

**Why `generated` → `dist/generated/` (CRITICAL — do NOT put it at `./generated/`):**

The TypeScript source at `backend/src/db/client.ts` imports `../../generated/prisma/client`. After compilation (`outDir: dist`, `rootDir: .`), the compiled file lives at `dist/src/db/client.js`. At runtime, Node.js resolves `../../` relative to the **file's directory** (`dist/src/db/`), landing two levels up at `dist/`. So the runtime looks for `dist/generated/prisma/client`. Placing `generated/` at `/app/generated/` instead of `/app/dist/generated/` would break imports at container start.

**Why `npm ci --omit=dev` in runner (NOT copied from builder):**
The builder installs devDependencies (typescript, tsx, etc.) which are not needed at runtime. Reinstalling with `--omit=dev` gives a lean production image.

**Why `prisma.config.ts` is copied to runner:**
This project's `prisma/schema.prisma` has no `url =` in the datasource block. The datasource URL is provided exclusively via `prisma.config.ts` (`datasource.url: process.env["DATABASE_URL"]`). The Prisma CLI in v7 internally transpiles TypeScript config files — no `tsx` required. Skip copying this would cause `prisma migrate deploy` to fail or connect to the wrong database.

### Exact Content for `backend/src/plugins/static-serve.ts` (CREATE)

```typescript
import fp from 'fastify-plugin'
import staticPlugin from '@fastify/static'
import path from 'path'
import { FastifyPluginAsync } from 'fastify'

// Serves the pre-built frontend SPA in production.
// Registered only when NODE_ENV=production (see server.ts).
// Overrides the default JSON 404 handler from error-handler.ts:
//   - API routes (/api/*) still return JSON { error, statusCode }
//   - All other routes serve index.html for React Router to handle client-side navigation
const staticServePlugin: FastifyPluginAsync = async (fastify) => {
  // __dirname is dist/src/plugins/ at runtime → ../../.. = /app (WORKDIR)
  const staticRoot = path.join(__dirname, '..', '..', 'public')

  await fastify.register(staticPlugin, {
    root: staticRoot,
    wildcard: false,
  })

  // SPA fallback: override error-handler's setNotFoundHandler
  fastify.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith('/api/')) {
      return reply.status(404).send({ error: 'Not Found', statusCode: 404 })
    }
    return reply.sendFile('index.html')
  })
}

export default fp(staticServePlugin)
```

**Why `wildcard: false`:** `@fastify/static` without `wildcard: false` adds a `/*` route that conflicts with Fastify's internal route-matching. With `wildcard: false`, the plugin only serves files that exist (JS bundles, CSS, images). Unknown routes fall through to `setNotFoundHandler`, where we serve `index.html`.

**Why override `setNotFoundHandler` here (not in server.ts):**
`error-handler.ts` uses `fp()` so its `setNotFoundHandler` runs in root scope. This plugin also uses `fp()` and is registered AFTER error-handler, so its `setNotFoundHandler` call wins — Fastify uses the last-registered handler on each scope. This ordering is intentional and correct.

**`__dirname` path calculation at runtime:**
- File: `/app/dist/src/plugins/static-serve.js` → `__dirname` = `/app/dist/src/plugins`
- `path.join(__dirname, '..', '..', 'public')`:
  - `..` → `/app/dist/src`
  - `../..` → `/app/dist`
  - `../../public` → `/app/public`
  
Wait — that's 2 `..` from `/app/dist/src/plugins` which lands at `/app/dist/`, then `public` = `/app/dist/public`. That's wrong.

**Correction — use THREE levels up:**
```typescript
const staticRoot = path.join(__dirname, '..', '..', '..', 'public')
// /app/dist/src/plugins → .. → /app/dist/src → .. → /app/dist → .. → /app → public → /app/public ✓
```

Use this corrected version in the final implementation.

### `backend/src/server.ts` — Required Changes

Only add the conditional static plugin registration. Do NOT change anything else.

```typescript
// ADD this import at the top (after existing imports):
import staticServePlugin from './plugins/static-serve'

// ADD before the start() call (after todo routes comment):
if (process.env.NODE_ENV === 'production') {
  // Story 1.5: serve frontend SPA in production
  fastify.register(staticServePlugin)
}
```

Resulting registration order in `server.ts`:
1. `corsPlugin` (CORS headers)
2. `errorHandlerPlugin` (sets error handler + default JSON 404)
3. `healthRoute` (GET /health)
4. *(Story 2.1: todosRoute here)*
5. `staticServePlugin` ← **ONLY in production** (overrides 404 handler for SPA)

This order is critical: static plugin must register LAST so its `setNotFoundHandler` overrides the one from `errorHandlerPlugin`.

### Exact Content for `fly.toml` (UPDATE)

```toml
app = "todo-app"
primary_region = "iad"

[build]

[env]
  NODE_ENV = "production"
  PORT = "8080"

[http_service]
  internal_port = 8080
  force_https = true
  auto_stop_machines = "stop"
  auto_start_machines = true
  min_machines_running = 0

  [[http_service.checks]]
    grace_period = "5s"
    interval = "15s"
    method = "get"
    path = "/health"
    timeout = "2s"

[[vm]]
  memory = "256mb"
  cpu_kind = "shared"
  cpus = 1
```

**Key changes from placeholder:**
- `internal_port`: 3000 → **8080** (Fly.io expects the app to listen here)
- `[env]`: Added `NODE_ENV="production"` and `PORT="8080"` — `server.ts` reads `PORT` from env, defaulting to 3000 if unset. These env vars must be set so the server binds to 8080 inside the container.
- `[[http_service.checks]]`: Added health check — Fly.io needs this to know the container is healthy before routing traffic
- `[[vm]]`: Added resource config — 256MB memory is sufficient for Node.js + Prisma at low load
- `force_https = true`: Already present — Fly.io redirects HTTP → HTTPS automatically (AC #8)

### CRITICAL: Prisma in Production Docker

**Migration vs Seed at container start:**
- `prisma migrate deploy` — runs all pending SQL migrations idempotently. Safe to run on every container start.
- `prisma db seed` — seeds the default user. This was done via `prisma migrate dev --seed` during development. In production, the seed was already applied when the DB was first initialized. Do NOT run `prisma db seed` in the Docker CMD — it would attempt to seed again (though the `upsert` in seed.ts is idempotent, calling `tsx prisma/seed.ts` in production requires `tsx` which is a devDependency).

**The default user (`DEFAULT_USER_ID`):** If deploying to a fresh Fly Postgres database, you must run the seed manually once:
```bash
fly ssh console -C "npx prisma db seed"
```
Or use `fly postgres connect` and run the INSERT manually. The seed uses `upsert` (safe to run multiple times).

**`dotenv/config` import in `prisma.config.ts`:** In production Docker, there is no `.env` file. The `import "dotenv/config"` silently skips loading (dotenv does not throw if `.env` is absent). `DATABASE_URL` is a real environment variable set as a Fly.io secret — it takes effect automatically.

### Port Configuration Summary

| Environment | PORT | Why |
|---|---|---|
| Local dev | 3000 (default) | `server.ts` defaults to 3000 when PORT not set |
| Docker (production image) | 8080 | Set via `ENV PORT=8080` in Dockerfile + `[env] PORT="8080"` in fly.toml |
| Fly.io internal routing | 8080 | `internal_port = 8080` in fly.toml must match what the app binds to |

### Architecture Guardrails

| Rule | Detail |
|---|---|
| No `dangerouslySetInnerHTML` anywhere | XSS prevention — not relevant to this story but keep in mind for frontend |
| Never expose stack traces | `error-handler.ts` already ensures this — do not bypass it |
| HTTPS only in production | Enforced by Fly.io `force_https = true` — do not attempt to configure TLS inside the app |
| `userId` never from client | Not relevant to Docker story, but upcoming backend routes must follow this rule |
| `prisma migrate deploy` not `prisma migrate dev` | `migrate dev` creates migration files — never use in production entrypoints |
| Prisma client output path | Generated at `backend/generated/prisma/` — must be at `dist/generated/` in runner for runtime imports to resolve |

### Testing the Docker Build Locally

Before running `fly deploy`, verify the Docker image locally:

```bash
# From repo root:
docker build -t todo-app .

# Run with a local DATABASE_URL (point to Docker Compose postgres):
docker run --rm \
  -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5532/todoapp" \
  -e NODE_ENV=production \
  -p 8080:8080 \
  todo-app

# In another terminal:
curl http://localhost:8080/health        # → { "status": "ok" }
curl http://localhost:8080/              # → 200 with index.html content
curl http://localhost:8080/api/missing   # → { "error": "Not Found", "statusCode": 404 }
```

**`host.docker.internal`:** On macOS Docker Desktop, this hostname resolves to the host machine. If running Linux, use `--add-host host.docker.internal:host-gateway` flag.

### Previous Story Learnings (from Story 1.4)

- **Tailwind is v3 (NOT v4):** `tailwindcss@^3.4.19` is installed. Architecture doc says "v4" but it's v3. The Dockerfile's `npm run build` for frontend runs `tsc -b && vite build` — this transpiles correctly with v3 config. No action needed.
- **Generated Prisma client location:** `backend/generated/prisma/` (NOT inside `backend/src/`). This is from Story 1.2's implementation using the new Prisma v7 `generator client { output = "../generated/prisma" }`.
- **`require.main === module` guard in `seed.ts`:** Allows `DEFAULT_USER_ID` to be imported without running the seed. This is correctly used in route handlers (upcoming Epic 2).
- **Backend build output:** `tsc` with `"outDir": "dist"`, `"rootDir": "."` → compiled files land in `backend/dist/src/`. The main entrypoint is `dist/src/server.js` (matches `package.json` `"start": "node dist/src/server.js"`).
- **PrismaPg adapter:** The project uses the `@prisma/adapter-pg` driver adapter (Prisma v7 feature). This is already installed and configured in `backend/src/db/client.ts`. The Docker runner gets this via `npm ci --omit=dev` (it's a production dependency).

### Project Structure Notes

**Files to create:**
- `backend/src/plugins/static-serve.ts` — new plugin for production SPA serving

**Files to modify:**
- `Dockerfile` — complete rewrite of the placeholder
- `fly.toml` — update port + add health check + env
- `backend/src/server.ts` — add import + conditional registration of staticServePlugin

**Files NOT to touch:**
- `backend/src/plugins/error-handler.ts` — its `setNotFoundHandler` is intentionally overridden by `staticServePlugin` in production
- `backend/src/plugins/cors.ts` — no changes needed
- `backend/src/routes/health.ts`, `health.test.ts` — no changes needed
- `frontend/` — no changes needed (dist is built in Docker)
- `backend/prisma/` — no changes needed
- `docker-compose.yml` — already correct for local dev (ports 5532, 5533)

### References

- Story acceptance criteria: [Source: `_bmad-output/planning-artifacts/epics.md` → Story 1.5]
- Architecture — Infrastructure & Deployment section: [Source: `_bmad-output/planning-artifacts/architecture.md` → Infrastructure & Deployment]
- Architecture — Production Docker (multi-stage): [Source: `_bmad-output/planning-artifacts/architecture.md` → Production Docker (unified image)]
- Architecture — Environment Configuration table: [Source: `_bmad-output/planning-artifacts/architecture.md` → Environment Configuration]
- Existing server.ts plugin registration order: [Source: `backend/src/server.ts`]
- Existing error-handler.ts setNotFoundHandler: [Source: `backend/src/plugins/error-handler.ts`]
- Prisma generated client output: [Source: `backend/prisma/schema.prisma` → generator client output]
- Prisma config datasource: [Source: `backend/prisma.config.ts`]
- Backend tsconfig paths and outDir: [Source: `backend/tsconfig.json`]
- Backend package.json start script: [Source: `backend/package.json`]
- Story 1.4 learnings: [Source: `_bmad-output/implementation-artifacts/1-4-frontend-application-scaffold.md` → Dev Agent Record]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6 (GitHub Copilot)

### Debug Log References

- Pre-existing TS error `TS18046` in `error-handler.ts` (`error.message` typed as `unknown` in Fastify v5) blocked `npm run build` and thus the Docker build. Fixed by casting to `(error as FastifyError).message` — minimal change, no behavioral impact.
- Pre-existing issue: `tsconfig.json` compiled test files into `dist/`, causing vitest to pick up broken CommonJS test artifacts after each build run. Fixed by adding `"src/**/*.test.ts"` to the `exclude` array in `tsconfig.json`.
- `static-serve.ts` plugin accepts an optional `root` option (typed via generic) to support test injection of a temp directory fixture — production still uses the computed `__dirname`-based path.

### Completion Notes List

- Story created 2026-03-23 by create-story workflow
- Implemented 2026-03-23 by Claude Sonnet 4.6 (GitHub Copilot)
- Installed `@fastify/static@^9.0.0` as a production dependency
- Created `backend/src/plugins/static-serve.ts` — fp()-wrapped plugin that serves the SPA from `public/` and overrides the not-found handler: API routes get JSON 404, all other routes get `index.html`
- Plugin accepts optional `root` option override (for testability only; production uses `path.join(__dirname, '..', '..', '..', 'public')` — 3 levels up from `dist/src/plugins/`)
- Updated `backend/src/server.ts` — added import and conditional registration of `staticServePlugin` under `NODE_ENV === 'production'`
- Rewrote `Dockerfile` as a 3-stage build (frontend-builder → backend-builder → runner); runner uses `npm ci --omit=dev`; generated Prisma client copied to `dist/generated/`; entrypoint runs `prisma migrate deploy` before starting Node
- Updated `fly.toml` — internal port 8080, `[env]` with `NODE_ENV`+`PORT`, health check on `/health`, `[[vm]]` with 256MB/shared/1cpu, `force_https = true` retained
- Fixed pre-existing bug in `error-handler.ts`: `error.message` → `(error as FastifyError).message` (unblocked TypeScript compilation)
- Fixed pre-existing bug in `tsconfig.json`: excluded `src/**/*.test.ts` from compilation so vitest no longer finds broken CJS test artifacts in `dist/`
- Added `backend/src/plugins/static-serve.test.ts` with 2 tests (API 404 JSON + SPA fallback index.html)
- All 6 tests pass; build is clean; Task 6 (Fly.io deploy) remains a manual developer step

### File List
- `Dockerfile` (modified — complete rewrite of placeholder)
- `fly.toml` (modified — port, health check, env, vm config)
- `backend/src/plugins/static-serve.ts` (created)
- `backend/src/plugins/static-serve.test.ts` (created)
- `backend/src/server.ts` (modified — conditional static plugin import + registration)
- `backend/package.json` (modified — `@fastify/static` added to dependencies)
- `backend/package-lock.json` (modified — lock file updated by npm install)
- `backend/src/plugins/error-handler.ts` (modified — pre-existing TS bug fix: `(error as FastifyError).message`)
- `backend/tsconfig.json` (modified — pre-existing bug fix: exclude test files from tsc compilation)
