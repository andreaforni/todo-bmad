# Story 1.3: Backend API Server Skeleton with Health Endpoint

Status: done

## Story

As a developer,
I want a Fastify server with essential plugins registered and a working health endpoint,
So that deployment infrastructure can verify the server is running and the API foundation is ready for route implementation.

## Acceptance Criteria

1. **Given** `npm run dev` is run in `backend/`, **When** the server starts successfully, **Then** it logs a startup message confirming it is listening on the configured port (default 3000 from `PORT` env variable).

2. **Given** `GET /health` is called on a running server, **When** the response is received, **Then** it returns `200 OK` with body `{ "status": "ok" }`.

3. **Given** any Fastify route throws an unhandled error, **When** the global error handler catches it, **Then** it logs the full error details server-side and returns only `{ "error": "Human-readable message", "statusCode": N }` — no stack traces or internal implementation details in the response.

4. **Given** a request from `http://localhost:5173` (Vite dev server) arrives in development mode, **When** the request hits the API, **Then** CORS headers allow the request to succeed.

5. **Given** `NODE_ENV=production`, **When** a cross-origin request arrives, **Then** CORS is restricted to same-origin — cross-origin requests are rejected.

6. **Given** `backend/src/server.ts`, **When** the file is read, **Then** plugins are registered in order: CORS plugin → global error handler plugin → health route → (todo routes slot for Story 2.1).

7. **Given** any non-2xx Fastify error response, **When** the response body is inspected, **Then** it has exactly the shape `{ "error": string, "statusCode": number }` — no extra fields.

## Tasks / Subtasks

- [x] Task 1: Create CORS plugin (AC: #4, #5)
  - [x] Create `backend/src/plugins/cors.ts` that registers `@fastify/cors`
  - [x] In development: allow `http://localhost:5173`; in production: same-origin only

- [x] Task 2: Create global error handler plugin (AC: #3, #7)
  - [x] Create `backend/src/plugins/error-handler.ts` as a Fastify plugin
  - [x] Set `fastify.setErrorHandler` to log the full error and return `{ error, statusCode }` — no stack traces in response
  - [x] Handle both Fastify `FastifyError` (has `.statusCode`) and generic `Error` (use 500)

- [x] Task 3: Create health route (AC: #2)
  - [x] Create `backend/src/routes/health.ts` that registers `GET /health` returning `{ status: "ok" }` with status 200

- [x] Task 4: Wire up server.ts (AC: #1, #6)
  - [x] Update `backend/src/server.ts` to register plugins in order: CORS → error handler → health route
  - [x] Add a clearly marked slot/comment for todo routes (Story 2.1)
  - [x] Keep existing PORT validation logic (already correct in current file)

- [x] Task 5: Write integration test for health endpoint (AC: #2)
  - [x] Create `backend/src/routes/health.test.ts`
  - [x] Test: `GET /health` returns 200 with `{ status: "ok" }`

- [x] Task 6: Write integration test for error handler (AC: #3, #7)
  - [x] Create `backend/src/plugins/error-handler.test.ts`
  - [x] Test: a route throwing an error returns `{ error: string, statusCode: number }` with no extra fields
  - [x] Test: a known Fastify 400 validation error uses status 400 and returns the correct shape

- [x] Task 7: Manual verification
  - [x] Run `yarn dev` in `backend/` — confirm server starts and logs port
  - [x] `curl http://localhost:3000/health` — confirm `{ "status": "ok" }`
  - [x] `curl -X POST http://localhost:3000/nonexistent` — confirm error shape `{ "error": ..., "statusCode": ... }`
  - [x] Run `yarn test` in `backend/` — all tests pass

## Dev Notes

### CRITICAL: What Already Exists — Do NOT Reinvent

| File | Status | Notes |
|---|---|---|
| `backend/src/server.ts` | **EXISTS — MODIFY** | Minimal Fastify setup; needs plugins wired in |
| `backend/src/db/client.ts` | **EXISTS — DO NOT TOUCH** | Prisma + PrismaPg adapter singleton, exports `prisma` |
| `backend/src/plugins/` | **EMPTY — CREATE FILES** | No `.gitkeep`, just an empty directory |
| `backend/src/routes/` | **EMPTY — CREATE FILES** | No `.gitkeep`, just an empty directory |
| `backend/src/schemas/` | **EMPTY — DO NOT TOUCH** | Schemas created in Story 2.1 |
| `backend/prisma/seed.ts` | **EXISTS — DO NOT TOUCH** | Exports `DEFAULT_USER_ID`, `DEFAULT_USER_EMAIL` |

**Current `backend/src/server.ts` content** (modify, do NOT replace wholesale):

```typescript
import Fastify from "fastify";

const fastify = Fastify({ logger: true });

const start = async () => {
  try {
    const rawPort = process.env.PORT ?? "3000";
    if (!/^\d+$/.test(rawPort)) {
      throw new Error(`Invalid PORT value: '${rawPort}'`);
    }
    const port = Number(rawPort);
    if (port < 1 || port > 65535) {
      throw new Error(`Invalid PORT value: '${rawPort}'`);
    }
    await fastify.listen({ port, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

**Keep the PORT validation logic exactly as-is** — it already does the right thing.

### CRITICAL: Prisma Client Import Path

The real `client.ts` (from Story 1.2 implementation) uses the PrismaPg adapter pattern — imports from `../../generated/prisma/client` (note the `/client` suffix, not just `/prisma`). This story does NOT use `prisma` directly, but Story 2.1 will. Document here so Story 2.1 agent does not guess the wrong import:

```typescript
// backend/src/db/client.ts (already exists — DO NOT MODIFY)
import { PrismaClient } from "../../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// DATABASE_URL guard is already in this file
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
```

This is different from what Story 1.2's notes showed (without the adapter). The actual implementation uses the PrismaPg adapter. Story 2.1 must use this same file as-is.

### Fastify Version: v5 (NOT v4)

`package.json` shows `"fastify": "^5.8.2"`. Fastify v5 has changed APIs vs v4:

| Area | Fastify v4 | Fastify v5 (this project) |
|---|---|---|
| Plugin registration | `fastify.register(fp(fn))` | Same, but `FastifyPluginAsync` type preferred |
| Error handler | `fastify.setErrorHandler((error, req, reply) => ...)` | Same signature, but `error` is `FastifyError` type |
| Reply send | `reply.status(200).send(...)` | Same |
| `FastifyInstance` | From `'fastify'` | From `'fastify'` |

Use `FastifyPluginAsync` type for all plugins. Import from `'fastify'` (not `'fastify/types/...'`).

### @fastify/cors Version: v11

`package.json` shows `"@fastify/cors": "^11.2.0"`. This is the version compatible with Fastify v5.

```typescript
// backend/src/plugins/cors.ts
import fp from 'fastify-plugin'
import cors from '@fastify/cors'
import { FastifyPluginAsync } from 'fastify'

const corsPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(cors, {
    origin: process.env.NODE_ENV === 'production'
      ? false  // same-origin only
      : 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  })
}

export default fp(corsPlugin)
```

**Why `fastify-plugin`?** Without wrapping with `fp()`, the plugin's decorations and hooks are scoped to a child context and won't apply to parent routes. Using `fp()` makes the plugin "global" — its CORS headers apply to all registered routes.

**Check if `fastify-plugin` is installed:** It should be a dependency. If not: `yarn add fastify-plugin` in `backend/`.

### Global Error Handler Plugin

```typescript
// backend/src/plugins/error-handler.ts
import fp from 'fastify-plugin'
import { FastifyPluginAsync, FastifyError } from 'fastify'

const errorHandlerPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setErrorHandler((error, request, reply) => {
    // Log full error details server-side (never sent to client)
    fastify.log.error(error)

    const statusCode = (error as FastifyError).statusCode ?? 500
    const message = statusCode < 500
      ? error.message  // validation errors: safe to expose
      : 'Internal Server Error'  // 5xx: never expose internals

    reply.status(statusCode).send({
      error: message,
      statusCode,
    })
  })
}

export default fp(errorHandlerPlugin)
```

**Error message policy (from architecture NFR8):**
- **4xx errors** (client errors like 400 validation, 404 not found): expose the message — it's safe and helpful
- **5xx errors** (server errors): always return `"Internal Server Error"` — never expose internal details or stack traces

### Health Route

```typescript
// backend/src/routes/health.ts
import { FastifyPluginAsync } from 'fastify'

const healthRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get('/health', async (_request, reply) => {
    return reply.status(200).send({ status: 'ok' })
  })
}

export default healthRoute
```

### Updated server.ts

```typescript
import Fastify from "fastify";
import corsPlugin from "./plugins/cors";
import errorHandlerPlugin from "./plugins/error-handler";
import healthRoute from "./routes/health";

const fastify = Fastify({ logger: true });

// Register plugins in order: CORS → error handler → routes
fastify.register(corsPlugin);
fastify.register(errorHandlerPlugin);
fastify.register(healthRoute);

// Story 2.1: register todo routes here
// fastify.register(todosRoute, { prefix: '/api/v1' })

const start = async () => {
  try {
    const rawPort = process.env.PORT ?? "3000";
    if (!/^\d+$/.test(rawPort)) {
      throw new Error(`Invalid PORT value: '${rawPort}'`);
    }
    const port = Number(rawPort);
    if (port < 1 || port > 65535) {
      throw new Error(`Invalid PORT value: '${rawPort}'`);
    }
    await fastify.listen({ port, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

### Testing Approach

Integration tests use Fastify's built-in `inject` method — no actual HTTP server needed:

```typescript
// backend/src/routes/health.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import Fastify from 'fastify'
import healthRoute from './health'

describe('GET /health', () => {
  const app = Fastify()

  beforeAll(async () => {
    await app.register(healthRoute)
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('returns 200 with { status: "ok" }', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    })
    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ status: 'ok' })
  })
})
```

```typescript
// backend/src/plugins/error-handler.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import Fastify, { FastifyError } from 'fastify'
import errorHandlerPlugin from './error-handler'

describe('Global Error Handler', () => {
  const app = Fastify({ logger: false })

  beforeAll(async () => {
    await app.register(errorHandlerPlugin)

    // Test route that throws a 5xx error
    app.get('/throw-500', async () => {
      throw new Error('Something went wrong internally')
    })

    // Test route that throws a 4xx error
    app.get('/throw-400', async () => {
      const err = new Error('Bad input') as FastifyError
      err.statusCode = 400
      throw err
    })

    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('returns 500 with no stack trace for unhandled errors', async () => {
    const response = await app.inject({ method: 'GET', url: '/throw-500' })
    expect(response.statusCode).toBe(500)
    const body = response.json()
    expect(body).toEqual({ error: 'Internal Server Error', statusCode: 500 })
    expect(body).not.toHaveProperty('stack')
  })

  it('returns 400 with client-safe message for 4xx errors', async () => {
    const response = await app.inject({ method: 'GET', url: '/throw-400' })
    expect(response.statusCode).toBe(400)
    const body = response.json()
    expect(body).toEqual({ error: 'Bad input', statusCode: 400 })
    expect(body).not.toHaveProperty('stack')
  })
})
```

**Key note:** Vitest globals are enabled (`globals: true` in `vitest.config.ts`) — `describe`, `it`, `expect` are available without imports. But it's safe and clearer to import them explicitly as shown above.

### Dependency Check: `fastify-plugin`

Before writing any code, check if `fastify-plugin` is already a dependency:

```bash
cat backend/package.json | grep fastify-plugin
```

If it's NOT listed, install it:

```bash
cd backend && yarn add fastify-plugin
```

`fastify-plugin` (`fp`) is required to make CORS and error handler plugins globally scoped (not just within a child scope). Without it, routes registered after the plugin won't inherit CORS headers or the custom error handler.

### What This Story Does NOT Implement

- **No Zod schemas** — that's Story 2.1 (`backend/src/schemas/todo.schema.ts`)
- **No todo routes** — that's Story 2.1 (`backend/src/routes/todos.ts`)
- **No frontend changes** — frontend scaffold is Story 1.4
- **No Docker changes** — Docker build is Story 1.5
- **No database queries** — no Prisma usage in this story; `prisma` client is NOT imported in any file created here
- **No seed import** — `DEFAULT_USER_ID` is not needed until Story 2.1

### Project Structure After This Story

```
backend/src/
├── db/
│   └── client.ts          ← EXISTS (Story 1.2) — DO NOT MODIFY
├── plugins/
│   ├── cors.ts             ← CREATE (Story 1.3)
│   └── error-handler.ts   ← CREATE (Story 1.3)
├── routes/
│   └── health.ts          ← CREATE (Story 1.3)
├── schemas/               ← EMPTY (Story 2.1)
└── server.ts              ← MODIFY (Story 1.3)
```

### References

- Story 1.3 acceptance criteria: [epics.md](../../planning-artifacts/epics.md) — Epic 1, Story 1.3
- Architecture — API & Communication Patterns: [architecture.md](../../planning-artifacts/architecture.md) — Error response shape `{ error, statusCode }`
- Architecture — Security (NFR8): No stack traces in API error responses
- Architecture — Infrastructure: CORS rule (dev: allow `localhost:5173`, prod: same-origin)
- Previous story (1.2) learnings: Prisma client uses PrismaPg adapter; import path is `../../generated/prisma/client` (with `/client` suffix)
- Fastify docs: v5 — `FastifyPluginAsync`, `setErrorHandler`, `inject` for testing
- @fastify/cors docs: v11 — `origin: false` = same-origin only in production

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Installed `fastify-plugin@5.1.0` (was missing from dependencies; required for global plugin scoping via `fp()`)
- Added `setNotFoundHandler` to error handler plugin: Fastify's default 404 for missing routes bypasses `setErrorHandler` and returns `{message, error, statusCode}` — added explicit not-found handler to enforce AC#7's exact `{error, statusCode}` shape

### Completion Notes List

- Implemented CORS plugin (`backend/src/plugins/cors.ts`) using `@fastify/cors` v11 wrapped with `fastify-plugin` for global scope; dev allows `http://localhost:5173`, production uses `origin: false` (same-origin only)
- Implemented error handler plugin (`backend/src/plugins/error-handler.ts`) with `setErrorHandler` (4xx → expose message, 5xx → "Internal Server Error") and `setNotFoundHandler` to enforce exact `{error, statusCode}` response shape per AC#7
- Implemented health route (`backend/src/routes/health.ts`) returning `GET /health` → 200 `{status: "ok"}`
- Updated `backend/src/server.ts` to register plugins in order: CORS → error handler → health route, with Story 2.1 todo route slot comment
- Wrote 4 integration tests (Vitest): health endpoint (1 test), error handler with 500 thrown error, 400 FastifyError, and 404 not-found shape (3 tests); all pass
- Manual verification confirmed: server starts and logs port ✓, `/health` returns correct JSON ✓, non-existent route returns exact `{error, statusCode}` shape ✓

### File List

- `backend/src/plugins/cors.ts` (created)
- `backend/src/plugins/error-handler.ts` (created)
- `backend/src/plugins/error-handler.test.ts` (created)
- `backend/src/routes/health.ts` (created)
- `backend/src/routes/health.test.ts` (created)
- `backend/src/server.ts` (modified)
- `backend/package.json` (modified — added `fastify-plugin` dependency)
- `backend/yarn.lock` (modified — lockfile updated)

### Change Log

- 2026-03-23: Implemented Story 1.3 — created CORS plugin, error handler plugin (with setNotFoundHandler for AC#7), health route; wired up server.ts; added 4 integration tests (all passing); installed fastify-plugin dependency
