# Story 1.2: Database Schema, Migrations, and Default User Seed

Status: done

## Story

As a developer,
I want the database schema created with Prisma and a default user seeded,
So that the backend API can associate todos with a valid user on first run and the data model is future-proof for multi-user support.

## Acceptance Criteria

1. **Given** `backend/prisma/schema.prisma`, **When** the `User` model is read, **Then** it has: `id String @id @default(uuid())`, `email String @unique`, `todos Todo[]`, `createdAt DateTime @default(now())`.

2. **Given** `backend/prisma/schema.prisma`, **When** the `Todo` model is read, **Then** it has: `id String @id @default(uuid())`, `userId String`, `user User @relation(fields: [userId], references: [id])`, `description String`, `completed Boolean @default(false)`, `createdAt DateTime @default(now())`, and `@@index([userId, createdAt(sort: Desc)])`.

3. **Given** Docker is running with the `postgres` service and `prisma migrate dev` is executed in `backend/`, **When** the migration completes, **Then** `users` and `todos` tables exist in the `todoapp` database with the correct columns and indexes.

4. **Given** `prisma db seed` is executed (or triggered via `prisma migrate dev --seed`), **When** the seed completes, **Then** exactly one `User` record exists in the database with a valid UUID and a fixed email (`default@todo-app.local`).

5. **Given** `backend/prisma/seed.ts`, **When** the file is read, **Then** the default user's UUID is deterministic (upserted by email) and exported as `DEFAULT_USER_ID` for use in route handlers.

6. **Given** `backend/src/db/client.ts`, **When** the file is read, **Then** it exports a single PrismaClient singleton instance (`prisma`) — nothing else.

7. **Given** any Prisma query in a route handler that creates a Todo, **When** the query executes, **Then** `userId` is always set to `DEFAULT_USER_ID` by the server — never read from the request body or query params.

8. **Given** the `createdAt` Prisma field, **When** a Todo is created, **Then** `createdAt` is set by the database via `@default(now())` and is excluded from all Zod input schemas — never writable from any client input.

## Tasks / Subtasks

- [x] Task 1: Add User and Todo models to Prisma schema (AC: #1, #2)
  - [x] Open `backend/prisma/schema.prisma` and append `User` and `Todo` model blocks below the existing generator/datasource config
  - [x] Verify the `generator client` block still has `provider = "prisma-client"` and `output = "../generated/prisma"` — do NOT change these
  - [x] Verify the `datasource db` block still has only `provider = "postgresql"` with no `url` field — do NOT add url (it lives in `prisma.config.ts`)

- [x] Task 2: Run Prisma migration (AC: #3)
  - [x] Ensure Docker is running (`docker-compose up -d postgres`)
  - [x] From `backend/` directory, run: `npx prisma migrate dev --name init`
  - [x] Confirm migration file created at `backend/prisma/migrations/<timestamp>_init/migration.sql`
  - [x] Confirm `backend/generated/prisma/` folder is auto-created with the Prisma client types
  - [x] Verify migration SQL contains `users` and `todos` tables with correct columns and index

- [x] Task 3: Create Prisma client singleton (AC: #6)
  - [x] Delete `backend/src/db/.gitkeep`
  - [x] Create `backend/src/db/client.ts` exporting only the `prisma` singleton

- [x] Task 4: Create seed file with DEFAULT_USER_ID export (AC: #4, #5, #7)
  - [x] Create `backend/prisma/seed.ts` with hardcoded `DEFAULT_USER_ID`, upsert by email, and `require.main` guard
  - [x] Add `"prisma": { "seed": "tsx prisma/seed.ts" }` to `backend/package.json`
  - [x] Run seed: `npx prisma db seed` (from `backend/`)
  - [x] Confirm exactly one User record with email `default@todo-app.local` exists in DB

- [x] Task 5: Verify the complete setup (AC: all)
  - [x] Verify `schema.prisma` has both models with exact fields specified in AC #1 and #2
  - [x] Verify `backend/generated/prisma/` contains generated client (index.ts or similar)
  - [x] Verify `backend/src/db/client.ts` exports only `prisma`
  - [x] Run `npx prisma studio` (optional) or psql to confirm `users` and `todos` tables exist
  - [x] Verify seed is idempotent: run `npx prisma db seed` twice and confirm still exactly one User

## Dev Notes

### CRITICAL: Prisma Version Is 7.5.0 — NOT v6

This project uses **Prisma 7.5.0** (installed in Story 1.1). Prisma 7.x behaves differently from v6:

| Area | Prisma v6 | Prisma 7.x (this project) |
|------|-----------|---------------------------|
| Generator provider | `prisma-client-js` | `prisma-client` |
| Client output | `@prisma/client` (node_modules) | `../generated/prisma` (custom path) |
| Datasource URL | In `schema.prisma` via `env()` | In `prisma.config.ts` |
| Import path | `import { PrismaClient } from '@prisma/client'` | `import { PrismaClient } from '../../generated/prisma'` (relative) |
| Config file | Not needed | `prisma.config.ts` already exists |

**The `backend/generated/prisma/` directory is already in `.gitignore` (`/generated/prisma` in `backend/.gitignore`).**

### Prisma Schema — Exact Content to Append

The existing `backend/prisma/schema.prisma` already has the generator and datasource blocks. Just append the two model blocks. Do NOT change the generator or datasource config:

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

// Get a free hosted Postgres database in seconds: `npx create-db`

generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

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

**Why no `url = env("DATABASE_URL")` in datasource?** Because Prisma 7.x reads the database URL from `prisma.config.ts` (already in the project). Adding `url` to the schema would conflict.

### Migration Command

From `backend/` directory (not root, not `backend/prisma/`):

```bash
npx prisma migrate dev --name init
```

This command:
1. Reads `prisma.config.ts` for DATABASE_URL (loads `backend/.env` via dotenv)
2. Generates SQL migration in `backend/prisma/migrations/<timestamp>_init/migration.sql`
3. Applies the migration to `todoapp` database (PostgreSQL must be running on port 5532)
4. Generates the Prisma client into `backend/generated/prisma/`

If PostgreSQL is not running, start it first:
```bash
# From monorepo root
docker-compose up -d postgres
```

### Prisma Client Singleton — Exact File Content

Create `backend/src/db/client.ts` (remove the `.gitkeep` first):

```typescript
import { PrismaClient } from '../../generated/prisma'

export const prisma = new PrismaClient()
```

**Import path explanation:**
- File location: `backend/src/db/client.ts`
- Generated client: `backend/generated/prisma/`
- Relative path: go up 2 directories (`../../`) then into `generated/prisma`

**The AC says "exports a single PrismaClient singleton instance — nothing else."** Do not add `DEFAULT_USER_ID`, helper functions, or any other exports to this file.

### Seed File — Exact Content

Create `backend/prisma/seed.ts`:

```typescript
import { PrismaClient } from '../generated/prisma'

const prisma = new PrismaClient()

// Hardcoded UUID — deterministic across all environments and seed runs.
// Route handlers import this constant via: import { DEFAULT_USER_ID } from '../../prisma/seed'
// The require.main guard ensures this module can be safely imported without running the seed.
export const DEFAULT_USER_ID = '00000000-0000-4000-8000-000000000001'
export const DEFAULT_USER_EMAIL = 'default@todo-app.local'

async function main() {
  const user = await prisma.user.upsert({
    where: { email: DEFAULT_USER_EMAIL },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      email: DEFAULT_USER_EMAIL,
    },
  })
  console.log(`Default user seeded: ${user.id}`)
}

// Guard: only run when this file is executed directly (not when imported as a module).
// Works with tsx and compiled CommonJS (tsconfig "module": "commonjs").
if (require.main === module) {
  main()
    .catch(console.error)
    .finally(async () => {
      await prisma.$disconnect()
    })
}
```

**Import path explanation for seed.ts:**
- File location: `backend/prisma/seed.ts`
- Generated client: `backend/generated/prisma/`
- Relative path: go up 1 directory (`../`) then into `generated/prisma`

**Why hardcoded UUID instead of auto-generated?**
- Makes `DEFAULT_USER_ID` a constant that can be exported and imported by route handlers without a DB lookup
- Makes the value predictable for integration tests (a known ID to assert against)
- The UUID `00000000-0000-4000-8000-000000000001` is valid UUID v4 format

**Why `require.main === module` guard?**
- Route handlers in Story 2.1 will `import { DEFAULT_USER_ID } from '../../prisma/seed'`
- Without the guard, importing the constant would also trigger `main()` to run, causing database writes on every server start
- With `module: "commonjs"` in `tsconfig.json`, this guard works correctly under both `tsx` (development) and compiled Node.js (production)

### package.json Seed Configuration

Add the `"prisma"` section to `backend/package.json` at the top level (alongside `"scripts"`, `"dependencies"`, etc.):

```json
{
  "name": "backend",
  "version": "1.0.0",
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  },
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest"
  },
  ...
}
```

This allows `npx prisma db seed` and `npx prisma migrate dev --seed` to invoke the seed script.

### How Route Handlers Will Import DEFAULT_USER_ID (Story 2.1 Preview)

This story does not implement routes — that's Story 2.1. But the dev agent for Story 2.1 must import `DEFAULT_USER_ID` from `seed.ts`. Document the pattern here so Story 2.1 doesn't reinvent this:

```typescript
// backend/src/routes/todos.ts (Story 2.1)
import { DEFAULT_USER_ID } from '../../prisma/seed'
import { prisma } from '../db/client'

// Example: always resolve userId server-side, never from request
const todo = await prisma.todo.create({
  data: {
    description: body.description,
    userId: DEFAULT_USER_ID,  // ALWAYS this — never from request body
  },
})
```

The `require.main` guard in `seed.ts` ensures `main()` does NOT re-run when `todos.ts` imports `DEFAULT_USER_ID`.

### What This Story Does NOT Implement

- No route handlers (Story 1.3 and 2.1)
- No Zod schemas (Story 1.3 and 2.1)
- No Fastify plugins: CORS, error handler (Story 1.3)
- No health endpoint (Story 1.3)
- No frontend changes
- No Docker changes (migration runs locally against the compose postgres service)

### Verifying the Migration Output

After `npx prisma migrate dev --name init`, verify the generated SQL in `backend/prisma/migrations/<timestamp>_init/migration.sql` contains:

```sql
-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Todo" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Todo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Todo_userId_createdAt_idx" ON "Todo"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "Todo" ADD CONSTRAINT "Todo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
```

### Testing for This Story

No automated tests are written for Story 1.2 — it is infrastructure setup. Verification is purely by inspection and running the commands.

Manual verification checklist:
- [ ] `schema.prisma` has both models with exact fields from AC #1 and #2
- [ ] `npx prisma migrate dev --name init` succeeds with no errors
- [ ] `backend/generated/prisma/` directory exists and contains generated files
- [ ] `backend/prisma/migrations/` has `<timestamp>_init/migration.sql` with correct DDL
- [ ] `backend/src/db/client.ts` exports only `prisma`
- [ ] `backend/prisma/seed.ts` exports `DEFAULT_USER_ID` with the hardcoded UUID
- [ ] `npx prisma db seed` succeeds and logs the seeded user ID
- [ ] Running seed twice → still exactly one User row (upsert is idempotent)
- [ ] Importing `DEFAULT_USER_ID` from a script does NOT trigger the seed to re-run (test with a quick `node -e "const { DEFAULT_USER_ID } = require('./dist/prisma/seed.js'); console.log(DEFAULT_USER_ID)"` after compiling)

### Project Structure Notes

**Files added/modified in this story:**
```
backend/
├── prisma/
│   ├── schema.prisma          ← MODIFIED: Add User + Todo models
│   ├── seed.ts                ← NEW: Default user seed + DEFAULT_USER_ID export
│   └── migrations/
│       └── <timestamp>_init/
│           └── migration.sql  ← AUTO-GENERATED by prisma migrate dev
├── generated/
│   └── prisma/                ← AUTO-GENERATED by prisma migrate dev (gitignored)
├── src/
│   └── db/
│       ├── .gitkeep           ← DELETE this
│       └── client.ts          ← NEW: PrismaClient singleton
└── package.json               ← MODIFIED: Add "prisma": { "seed": ... }
```

**Ports in use:**
- PostgreSQL (todoapp): port 5532 (Docker)
- PostgreSQL (todoapp_test): port 5533 (Docker, unused in this story)
- Backend server: 3000 (not started for this story)

**No frontend changes** — this story is purely backend infrastructure.

### References

- Prisma schema models: [Source: _bmad-output/planning-artifacts/architecture.md#Data Architecture — Prisma Schema]
- Migration approach: [Source: _bmad-output/planning-artifacts/architecture.md#Data Architecture — Migration Approach]
- Default user seeding: [Source: _bmad-output/planning-artifacts/epics.md#Additional Requirements — Default user seeding]
- Client singleton (Prisma): [Source: _bmad-output/planning-artifacts/architecture.md#Architectural Boundaries — Data Boundaries]
- `userId` resolution rule: [Source: _bmad-output/planning-artifacts/architecture.md#Process Patterns — userId resolution rule]
- PrismaClient import convention: [Source: _bmad-output/planning-artifacts/architecture.md#Naming Patterns — Prisma client import]
- `createdAt` immutability: [Source: _bmad-output/planning-artifacts/architecture.md#Data Architecture — Data Validation Strategy]
- Prisma 7.x generator output = `../generated/prisma`: [Source: backend/prisma/schema.prisma]
- Prisma datasource URL in prisma.config.ts: [Source: backend/prisma.config.ts]
- `module: commonjs` tsconfig: [Source: backend/tsconfig.json]
- `generated/` in .gitignore: [Source: backend/.gitignore]
- DEFAULT_USER_ID import for route handlers: [Source: _bmad-output/planning-artifacts/architecture.md#`userId` resolution rule]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

- **Prisma 7.x driver adapter requirement**: The story Dev Notes assumed `new PrismaClient()` works without arguments. Prisma 7.x with the `prisma-client` generator requires either `adapter` or `accelerateUrl` in the constructor. The `postgres` package (v3.4.7) was already in `node_modules` as a Prisma CLI transitive dependency. `@prisma/adapter-pg` with `pg` was installed as the driver adapter to enable Prisma 7.x to connect to PostgreSQL.

- **Prisma client import path**: The story Dev Notes specified `import { PrismaClient } from '../generated/prisma'` but Prisma 7.x generates `client.ts` as the main entry (no `index.ts`). Corrected to `import { PrismaClient } from '../generated/prisma/client'`.

- **tsconfig rootDir conflict**: `tsconfig.json` had `rootDir: "src"` but `include: ["src/**/*", "prisma/**/*"]`. Adding `seed.ts` to `prisma/` exposed a latent conflict. Fixed by setting `rootDir: "."` and updating the `start` script from `dist/server.js` to `dist/src/server.js`. Also updated `main` field in `package.json`.

- **Prisma.config.ts seed configuration**: Prisma 7.x reads seed configuration from `prisma.config.ts` (under `migrations.seed`), not from `package.json`. Updated `prisma.config.ts` to add `seed: "tsx prisma/seed.ts"`.

- **Security note**: Pre-existing vulnerabilities in Prisma CLI transitive dependencies (hono, effect) are noted in Story 1.1 debug log; not addressable without downgrading to Prisma 6.x.

### Completion Notes List

- All 5 tasks completed successfully with all acceptance criteria verified.
- `backend/prisma/schema.prisma`: User and Todo models added with exact fields from AC #1 and #2. Generator and datasource blocks unchanged.
- Migration `20260323083703_init` applied successfully — `users` and `todos` tables created with correct columns, constraints, and index.
- `backend/generated/prisma/` client generated with Prisma 7.5.0 WASM query compiler.
- `backend/src/db/client.ts`: Exports only `prisma` singleton (using `@prisma/adapter-pg` as required by Prisma 7.x).
- `backend/prisma/seed.ts`: Exports `DEFAULT_USER_ID` (`00000000-0000-4000-8000-000000000001`) and `DEFAULT_USER_EMAIL`. Seed creates user via upsert (idempotent). `require.main` guard prevents re-running on import. Verified: importing `DEFAULT_USER_ID` does NOT trigger seed.
- Seed verified: one user in DB with correct UUID and email `default@todo-app.local`.
- TypeScript compilation: clean (`npx tsc --noEmit` passes with no errors).
- Code review fixes: removed redundant `prisma.seed` from `package.json` (Prisma 7.x uses `prisma.config.ts`), added `DATABASE_URL` env var validation in `client.ts` and `seed.ts`, seed now exits with code 1 on failure.

### File List

- `backend/prisma/schema.prisma` — MODIFIED: Added User and Todo models
- `backend/prisma/seed.ts` — NEW: Default user seed with DEFAULT_USER_ID export
- `backend/prisma/migrations/20260323083703_init/migration.sql` — AUTO-GENERATED: Initial migration SQL
- `backend/generated/prisma/` — AUTO-GENERATED: Prisma 7.x client (gitignored)
- `backend/src/db/client.ts` — NEW: PrismaClient singleton
- `backend/src/db/.gitkeep` — DELETED
- `backend/package.json` — MODIFIED: Added `@prisma/adapter-pg`, `pg`, `@types/pg` deps, updated `main` and `start` to `dist/src/server.js`
- `backend/prisma.config.ts` — MODIFIED: Added `migrations.seed` for Prisma 7.x seed command
- `backend/tsconfig.json` — MODIFIED: Changed `rootDir` from `src` to `.`, removed `prisma/**/*` from includes

### Change Log

- 2026-03-23: Added User and Todo models to `schema.prisma`
- 2026-03-23: Run initial migration (`20260323083703_init`) — created `users` and `todos` tables
- 2026-03-23: Created `backend/src/db/client.ts` — PrismaClient singleton with `@prisma/adapter-pg`
- 2026-03-23: Created `backend/prisma/seed.ts` — default user upsert with `DEFAULT_USER_ID` export
- 2026-03-23: Updated `backend/prisma.config.ts` with seed script configuration
- 2026-03-23: Updated `backend/package.json` — added adapter/pg deps, prisma seed config, fixed dist paths
- 2026-03-23: Updated `backend/tsconfig.json` — fixed `rootDir` to `.` for compatibility with Prisma generated client
- 2026-03-23: Code review fixes — removed redundant `prisma.seed` from `package.json`, added `DATABASE_URL` validation guard in `client.ts` and `seed.ts`, seed now exits non-zero on failure
