# Story 2.1: Todo CRUD REST API

Status: done

## Story

As a developer,
I want a complete, tested REST API for todo management with Zod validation and proper error handling,
So that the frontend has a stable, validated API contract to build against.

## Acceptance Criteria

1. **Given** `GET /api/v1/todos` is called, **When** the response is received, **Then** it returns `200` with a JSON array of all todos for the default user ordered `createdAt DESC`, each with fields `id`, `description`, `completed`, `createdAt` — `userId` is **never** included in any response object.

2. **Given** `POST /api/v1/todos` with body `{ "description": "Buy milk" }`, **When** the request is processed, **Then** it returns `201` with the created todo object; `userId` is set server-side to `DEFAULT_USER_ID`; `createdAt` is set by the database and included in the response.

3. **Given** `POST /api/v1/todos` with an empty `description` (empty string or whitespace-only), **When** the request is processed, **Then** it returns `400` with `{ "error": "Description is required", "statusCode": 400 }`.

4. **Given** `POST /api/v1/todos` with a body containing `userId` or `createdAt` fields, **When** the request is processed, **Then** those fields are silently ignored by the Zod schema — never applied to the created record.

5. **Given** `PATCH /api/v1/todos/:id` with body `{ "completed": true }` for an existing todo, **When** the request is processed, **Then** it returns `200` with the updated todo; `createdAt` is unchanged.

6. **Given** `PATCH /api/v1/todos/:id` with body `{ "description": "Updated text" }` for an existing todo, **When** the request is processed, **Then** it returns `200` with the updated todo containing the new description.

7. **Given** `PATCH /api/v1/todos/:id` with a non-existent ID, **When** the request is processed, **Then** it returns `404` with `{ "error": "Todo not found", "statusCode": 404 }`.

8. **Given** `DELETE /api/v1/todos/:id` for an existing todo, **When** the request is processed, **Then** it returns `204 No Content` with no response body.

9. **Given** `DELETE /api/v1/todos/:id` for a non-existent ID, **When** the request is processed, **Then** it returns `404` with `{ "error": "Todo not found", "statusCode": 404 }`.

10. **Given** `backend/src/schemas/todo.schema.ts`, **When** the file is read, **Then** it exports `createTodoSchema` (requires non-empty `description` string after trimming) and `updateTodoSchema` (allows optional `description` and/or `completed`) — neither schema accepts `userId` or `createdAt`.

11. **Given** `backend/src/routes/todos.test.ts` run against the `postgres_test` database (port 5533), **When** the Vitest suite executes, **Then** all route scenarios above pass, including 404 cases, ignored-field cases, whitespace-only description rejection, and `createdAt DESC` ordering.

## Tasks / Subtasks

- [x] Task 1: Create `backend/src/schemas/todo.schema.ts` (AC: #3, #4, #10)
  - [x] Export `createTodoSchema` — `z.object({ description: z.string().trim().min(1) })` — only `description`, no `userId` or `createdAt`
  - [x] Export `updateTodoSchema` — `z.object({ description: z.string().trim().min(1).optional(), completed: z.boolean().optional() })` — neither `userId` nor `createdAt`

- [x] Task 2: Create `backend/src/routes/todos.ts` with all CRUD handlers (AC: #1–#9)
  - [x] Define `TODO_SELECT` constant (`id`, `description`, `completed`, `createdAt` — NO `userId`) — used in every query
  - [x] `GET /todos` — `prisma.todo.findMany({ where: { userId: DEFAULT_USER_ID }, select: TODO_SELECT, orderBy: { createdAt: 'desc' } })` → `200`
  - [x] `POST /todos` — parse body with `createTodoSchema`; on `ZodError` return `reply.status(400).send({ error: "Description is required", statusCode: 400 })`; on success `prisma.todo.create({ data: { description, userId: DEFAULT_USER_ID }, select: TODO_SELECT })` → `201`
  - [x] `PATCH /todos/:id` — parse body with `updateTodoSchema`; `prisma.todo.update({ where: { id }, data: body, select: TODO_SELECT })`; catch Prisma `P2025` error → `404 { error: "Todo not found", statusCode: 404 }`; on success → `200`
  - [x] `DELETE /todos/:id` — `prisma.todo.delete({ where: { id } })`; catch Prisma `P2025` error → `404 { error: "Todo not found", statusCode: 404 }`; on success → `reply.status(204).send()`
  - [x] Export default as `FastifyPluginAsync` (no `fp()` wrapping needed — it's a route plugin, not shared)

- [x] Task 3: Update `backend/vitest.config.ts` to set test DATABASE_URL (AC: #11)
  - [x] Add `env: { DATABASE_URL: 'postgresql://postgres:postgres@localhost:5533/todoapp_test' }` inside `test:` config block
  - [x] Verify existing `health.test.ts` and `static-serve.test.ts` still pass (they don't connect to the DB)

- [x] Task 4: Create `backend/src/routes/todos.test.ts` integration tests (AC: #11 + all scenarios)
  - [x] Import prisma from `'../db/client'` and `DEFAULT_USER_ID`, `DEFAULT_USER_EMAIL` from `'../../prisma/seed'`
  - [x] `beforeAll`: upsert default user with `DEFAULT_USER_ID` and `DEFAULT_USER_EMAIL`
  - [x] `beforeEach`: `prisma.todo.deleteMany()` to reset state
  - [x] `afterAll`: final cleanup + `prisma.$disconnect()`
  - [x] Register route in test app with prefix: `app.register(todosRoute, { prefix: '/api/v1' })`
  - [x] Test: GET returns `[]` when no todos
  - [x] Test: GET returns todos ordered `createdAt DESC` (create two todos, assert order)
  - [x] Test: GET response objects never contain `userId`
  - [x] Test: POST with valid description → 201 with correct fields (id, description, completed, createdAt — no userId)
  - [x] Test: POST with empty string → 400 `{ error: "Description is required", statusCode: 400 }`
  - [x] Test: POST with whitespace-only string (`"   "`) → 400
  - [x] Test: POST body with `userId` or `createdAt` → they are ignored, todo still created with `DEFAULT_USER_ID`
  - [x] Test: PATCH `completed: true` → 200 with updated `completed` field, unchanged `createdAt`
  - [x] Test: PATCH `description` → 200 with new description
  - [x] Test: PATCH non-existent ID → 404 `{ error: "Todo not found", statusCode: 404 }`
  - [x] Test: DELETE existing → 204 No Content (empty body)
  - [x] Test: DELETE non-existent ID → 404 `{ error: "Todo not found", statusCode: 404 }`

- [x] Task 5: Update `backend/src/server.ts` to register todos route (AC: routing)
  - [x] Add import: `import todosRoute from './routes/todos'`
  - [x] Uncomment the placeholder comment line: `fastify.register(todosRoute, { prefix: '/api/v1' })`
  - [x] The comment `// Story 2.1: register todo routes here` can be removed after uncommenting

## Dev Notes

### CRITICAL: What Exists vs What Needs Creating/Changing

| Item | Current State | Required Action |
|---|---|---|
| `backend/src/schemas/todo.schema.ts` | Does NOT exist | **CREATE** |
| `backend/src/routes/todos.ts` | Does NOT exist | **CREATE** |
| `backend/src/routes/todos.test.ts` | Does NOT exist | **CREATE** |
| `backend/src/server.ts` | Has placeholder comment for todos route | **MODIFY** — add import + uncomment |
| `backend/vitest.config.ts` | Has `globals: true` only | **MODIFY** — add `env` block with test DATABASE_URL |
| `backend/src/schemas/.gitkeep` | Empty placeholder | Leave as-is (gitkeep stays) |
| `backend/src/db/client.ts` | Exports `prisma` singleton | **DO NOT TOUCH** |
| `backend/src/plugins/error-handler.ts` | Catches errors → `{ error, statusCode }` | **DO NOT TOUCH** |
| `backend/src/routes/health.ts` | Exists and correct | **DO NOT TOUCH** |
| `backend/prisma/schema.prisma` | Correct User + Todo models | **DO NOT TOUCH** |
| `backend/prisma/seed.ts` | Exports `DEFAULT_USER_ID`, `DEFAULT_USER_EMAIL` | **DO NOT TOUCH** — only import from it |

### Import Paths (Critical — Custom Prisma Output Location)

The Prisma schema uses `output = "../generated/prisma"` so the generated client is at `backend/generated/prisma/`, **not** in `node_modules`. Import paths from `backend/src/routes/todos.ts`:

```typescript
import { FastifyPluginAsync } from 'fastify'
import { ZodError } from 'zod'
import { Prisma } from '../../generated/prisma/client'  // Custom output — NOT from @prisma/client
import { prisma } from '../db/client'
import { DEFAULT_USER_ID } from '../../prisma/seed'      // Exports the hardcoded UUID constant
import { createTodoSchema, updateTodoSchema } from '../schemas/todo.schema'
```

### Critical: `db/client.ts` Reads DATABASE_URL at Module Load Time

```typescript
// backend/src/db/client.ts
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
```

This check runs **at import time**. If `todos.ts` and `todos.test.ts` both import from `db/client.ts`, DATABASE_URL must be set before any test file is evaluated. The vitest.config `env` block handles this — Vitest sets those env vars before any module is loaded in the test workers.

### Zod v4 Specifics (`"zod": "^4.3.6"`)

The project uses Zod v4.x. Key points for this story:
- `import { z, ZodError } from 'zod'` — same import as v3
- `z.object({...})` — same API as v3
- `z.string().trim().min(1)` — trim FIRST, then min(1), so whitespace-only strings fail validation
- `z.boolean()` — same as v3
- `.optional()` — same as v3
- `z.string().nonempty()` — **REMOVED** in v4, use `.min(1)` instead
- `ZodError` class — still available, `instanceof ZodError` works

```typescript
// backend/src/schemas/todo.schema.ts
import { z } from 'zod'

export const createTodoSchema = z.object({
  description: z.string().trim().min(1),
  // userId: ABSENT — never accepted from client
  // createdAt: ABSENT — never accepted from client
})

export const updateTodoSchema = z.object({
  description: z.string().trim().min(1).optional(),
  completed: z.boolean().optional(),
  // userId: ABSENT — never accepted from client
  // createdAt: ABSENT — never accepted from client
})
```

### userId MUST Be Stripped from Every Response

**Never return `userId` to the client** — architecture mandate (NFR, security boundary). Use a `select` in every Prisma query to exclude it at the query level:

```typescript
const TODO_SELECT = {
  id: true,
  description: true,
  completed: true,
  createdAt: true,
  // userId intentionally absent
} as const
```

Use this `TODO_SELECT` in every Prisma call: `findMany`, `create`, `update`. This ensures `userId` never appears in responses at the Prisma level — no manual stripping needed.

### Prisma P2025 Error Pattern for 404 Responses

When `prisma.todo.update()` or `prisma.todo.delete()` is called with a non-existent `id`, Prisma throws `PrismaClientKnownRequestError` with `code === 'P2025'`. Catch this in route handlers:

```typescript
import { Prisma } from '../../generated/prisma/client'

// In PATCH and DELETE handlers:
try {
  // ... prisma.todo.update() or prisma.todo.delete()
} catch (err) {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
    return reply.status(404).send({ error: 'Todo not found', statusCode: 404 })
  }
  throw err  // Let the global error handler deal with unexpected errors
}
```

### ZodError Handling — Return Specific 400 Message

The global `error-handler.ts` catches unhandled errors, but `ZodError.message` in Zod v4 is a stringified JSON error object, **not** the human-readable "Description is required". Catch ZodError in the route handler and return the exact message required by the AC:

```typescript
try {
  const body = createTodoSchema.parse(request.body)
  // ... create todo
} catch (err) {
  if (err instanceof ZodError) {
    return reply.status(400).send({ error: 'Description is required', statusCode: 400 })
  }
  throw err
}
```

### Complete `todos.ts` Route File Structure

```typescript
import { FastifyPluginAsync } from 'fastify'
import { ZodError } from 'zod'
import { Prisma } from '../../generated/prisma/client'
import { prisma } from '../db/client'
import { DEFAULT_USER_ID } from '../../prisma/seed'
import { createTodoSchema, updateTodoSchema } from '../schemas/todo.schema'

const TODO_SELECT = {
  id: true,
  description: true,
  completed: true,
  createdAt: true,
} as const

const todosRoute: FastifyPluginAsync = async (fastify) => {
  // GET /api/v1/todos
  fastify.get('/todos', async (_request, reply) => {
    const todos = await prisma.todo.findMany({
      where: { userId: DEFAULT_USER_ID },
      select: TODO_SELECT,
      orderBy: { createdAt: 'desc' },
    })
    return reply.status(200).send(todos)
  })

  // POST /api/v1/todos
  fastify.post('/todos', async (request, reply) => {
    try {
      const body = createTodoSchema.parse(request.body)
      const todo = await prisma.todo.create({
        data: { description: body.description, userId: DEFAULT_USER_ID },
        select: TODO_SELECT,
      })
      return reply.status(201).send(todo)
    } catch (err) {
      if (err instanceof ZodError) {
        return reply.status(400).send({ error: 'Description is required', statusCode: 400 })
      }
      throw err
    }
  })

  // PATCH /api/v1/todos/:id
  fastify.patch<{ Params: { id: string } }>('/todos/:id', async (request, reply) => {
    try {
      const body = updateTodoSchema.parse(request.body)
      const todo = await prisma.todo.update({
        where: { id: request.params.id },
        data: body,
        select: TODO_SELECT,
      })
      return reply.status(200).send(todo)
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return reply.status(404).send({ error: 'Todo not found', statusCode: 404 })
      }
      throw err
    }
  })

  // DELETE /api/v1/todos/:id
  fastify.delete<{ Params: { id: string } }>('/todos/:id', async (request, reply) => {
    try {
      await prisma.todo.delete({ where: { id: request.params.id } })
      return reply.status(204).send()
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return reply.status(404).send({ error: 'Todo not found', statusCode: 404 })
      }
      throw err
    }
  })
}

export default todosRoute
```

**Do NOT wrap with `fp()`** — route plugins are not shared across scopes. Only plugins that need to share decorations/hooks (like `error-handler.ts`, `static-serve.ts`) use `fp()`.

### `server.ts` Changes — Minimal, Surgical

Only two changes needed — add the import and uncomment the registration:

```typescript
// ADD this import (after existing route imports):
import todosRoute from './routes/todos'

// CHANGE this placeholder:
// Story 2.1: register todo routes here
// fastify.register(todosRoute, { prefix: '/api/v1' })
// TO:
fastify.register(todosRoute, { prefix: '/api/v1' })
```

The `{ prefix: '/api/v1' }` option in `fastify.register()` prefixes all routes defined within `todosRoute`. So `fastify.get('/todos', ...)` inside the plugin becomes `GET /api/v1/todos` externally.

### `vitest.config.ts` Change — Test Database URL

```typescript
// backend/vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    env: {
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5533/todoapp_test',
    },
  },
})
```

The `env` block sets `process.env.DATABASE_URL` before any test module is evaluated in Vitest workers. This ensures `db/client.ts` (which reads DATABASE_URL at import time) connects to the test database. Existing health and static-serve tests are unaffected — they don't use the database.

**Prerequisite:** The test database (port 5533) must be running via `docker-compose up postgres_test` and must have migrations applied. If migrations haven't run against the test DB: `DATABASE_URL=postgresql://postgres:postgres@localhost:5533/todoapp_test npx prisma migrate deploy`

### Test File Structure — `todos.test.ts`

```typescript
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import Fastify from 'fastify'
import todosRoute from './todos'
import { prisma } from '../db/client'
import { DEFAULT_USER_ID, DEFAULT_USER_EMAIL } from '../../prisma/seed'

describe('Todo CRUD routes', () => {
  const app = Fastify({ logger: false })

  beforeAll(async () => {
    await app.register(todosRoute, { prefix: '/api/v1' })
    await app.ready()
    // Ensure default user exists in test DB (idempotent upsert)
    await prisma.user.upsert({
      where: { id: DEFAULT_USER_ID },
      update: {},
      create: { id: DEFAULT_USER_ID, email: DEFAULT_USER_EMAIL },
    })
  })

  beforeEach(async () => {
    // Reset todo state between tests — user record is preserved
    await prisma.todo.deleteMany()
  })

  afterAll(async () => {
    await prisma.todo.deleteMany()
    await prisma.$disconnect()
    await app.close()
  })

  // ... test cases
})
```

**Critical test patterns:**

```typescript
// Testing createdAt DESC ordering — create two todos with measurable time gap:
it('GET returns todos ordered createdAt DESC', async () => {
  const first = await prisma.todo.create({
    data: { description: 'First', userId: DEFAULT_USER_ID },
  })
  // Small delay to ensure different createdAt timestamps
  await new Promise(r => setTimeout(r, 10))
  const second = await prisma.todo.create({
    data: { description: 'Second', userId: DEFAULT_USER_ID },
  })
  const response = await app.inject({ method: 'GET', url: '/api/v1/todos' })
  const todos = response.json()
  expect(todos[0].description).toBe('Second')   // newest first
  expect(todos[1].description).toBe('First')
})

// Testing userId never in response:
it('GET - userId never in response', async () => {
  await prisma.todo.create({ data: { description: 'Test', userId: DEFAULT_USER_ID } })
  const response = await app.inject({ method: 'GET', url: '/api/v1/todos' })
  const todos = response.json()
  expect(todos[0]).not.toHaveProperty('userId')
})

// Testing POST ignores userId/createdAt in body:
it('POST ignores userId and createdAt in body', async () => {
  const fakeUserId = '00000000-0000-0000-0000-000000000999'
  const fakeCreatedAt = '2000-01-01T00:00:00.000Z'
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/todos',
    payload: { description: 'Test', userId: fakeUserId, createdAt: fakeCreatedAt },
  })
  expect(response.statusCode).toBe(201)
  const todo = response.json()
  expect(todo).not.toHaveProperty('userId')
  // The actual record in DB should have DEFAULT_USER_ID
  const record = await prisma.todo.findUnique({ where: { id: todo.id } })
  expect(record?.userId).toBe(DEFAULT_USER_ID)
})

// Testing 204 No Content for DELETE:
it('DELETE existing todo returns 204', async () => {
  const todo = await prisma.todo.create({
    data: { description: 'To delete', userId: DEFAULT_USER_ID },
  })
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/v1/todos/${todo.id}`,
  })
  expect(response.statusCode).toBe(204)
  expect(response.body).toBe('')  // No body for 204
})
```

### DEFAULT_USER_ID Source

`DEFAULT_USER_ID = "00000000-0000-4000-8000-000000000001"` is a hardcoded deterministic UUID defined in `backend/prisma/seed.ts` and exported. It's version 4 UUID format. Route handlers must always use this constant (never a runtime lookup) for associating todos with the default user. Import it from `'../../prisma/seed'`.

**Note:** `seed.ts` contains `import "dotenv/config"` as a side effect. In tests, since DATABASE_URL is already set via vitest.config `env:`, dotenv's `config()` (called by `import "dotenv/config"`) will NOT override it (dotenv doesn't override by default). This is safe.

### Error Response Shape Consistency

The global error handler (`error-handler.ts`) is already correctly configured to return `{ error: string, statusCode: number }` for all unhandled errors. For errors explicitly handled in routes (Zod validation, Prisma P2025), return the same shape directly via `reply.status(N).send({ error: '...', statusCode: N })`.

### What Comes Next (Context for Avoiding Over-Engineering)

Story 2.2 implements the frontend view layer (GET /api/v1/todos consumer). This backend API is the foundation for all of Epic 2. Keep this implementation clean and minimal — no caching, no pagination, no filtering. The architecture explicitly defers these to post-MVP.

### Project Structure Notes

- New files location: `backend/src/schemas/todo.schema.ts` and `backend/src/routes/todos.ts` — both follow established directory conventions from Epic 1
- Test file co-located: `backend/src/routes/todos.test.ts` next to `todos.ts` — matches `health.test.ts` pattern
- The route file is excluded from TypeScript compilation by `tsconfig.json` (`"exclude": ["src/**/*.test.ts"]`) — test files are only run by Vitest, not compiled by `tsc`

### References

- API contract: [architecture.md — API & Communication Patterns](../../_bmad-output/planning-artifacts/architecture.md#api--communication-patterns)
- Zod schemas requirement: [epics.md — Story 2.1 AC](../../_bmad-output/planning-artifacts/epics.md)
- Optimistic UI pattern (for future stories): [architecture.md — Frontend Architecture](../../_bmad-output/planning-artifacts/architecture.md#frontend-architecture)
- Error handler plugin: [backend/src/plugins/error-handler.ts](../../backend/src/plugins/error-handler.ts)
- Prisma client singleton: [backend/src/db/client.ts](../../backend/src/db/client.ts)
- DEFAULT_USER_ID constant: [backend/prisma/seed.ts](../../backend/prisma/seed.ts)
- Health route test pattern: [backend/src/routes/health.test.ts](../../backend/src/routes/health.test.ts)
- Naming conventions: [architecture.md — Naming Patterns](../../_bmad-output/planning-artifacts/architecture.md#naming-patterns)

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

### Completion Notes List

- Implemented all 4 CRUD endpoints (GET, POST, PATCH, DELETE) for `/api/v1/todos`
- Created `todo.schema.ts` with `createTodoSchema` (trim + min(1)) and `updateTodoSchema` — neither accepts `userId` or `createdAt`
- Used `TODO_SELECT` constant in all Prisma queries to strip `userId` at the query level
- Handled `ZodError` in POST for 400 with exact message; Prisma `P2025` in PATCH/DELETE for 404
- Updated `vitest.config.ts` with test `DATABASE_URL` (port 5533) — existing tests unaffected
- 12 new integration tests pass; 0 regressions across 18 total tests
- Used `DEFAULT_USER_ID` from `prisma/seed.ts` (never a runtime lookup)

### File List

- backend/src/schemas/todo.schema.ts (created)
- backend/src/routes/todos.ts (created)
- backend/src/routes/todos.test.ts (created)
- backend/vitest.config.ts (modified)
- backend/src/server.ts (modified)

## Change Log

- 2026-03-24: Implemented Story 2.1 — Todo CRUD REST API. Created schema, route handler, and integration tests. Updated vitest config with test DB URL and registered route in server.ts.
