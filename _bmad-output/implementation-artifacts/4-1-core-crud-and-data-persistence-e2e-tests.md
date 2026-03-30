# Story 4.1: Core CRUD and Data Persistence E2E Tests

Status: done

## Story

As a developer,
I want automated E2E tests covering the complete task management flow and data persistence,
so that regressions in the primary user journey are caught automatically on every code change.

## Acceptance Criteria

1. **Given** `e2e/tests/todo-crud.spec.ts` is run by Playwright, **When** the suite completes, **Then** tests pass for: (a) add a task → verify it appears at top of active list; (b) click task text → inline edit input appears → type updated text → press Enter → verify updated text displayed; (c) click checkbox of active task → verify task moves to completed section with `line-through` styling; (d) click same checkbox again → verify task returns to active section with normal style; (e) click delete button → verify task removed from list.

2. **Given** `e2e/tests/persistence.spec.ts` is run by Playwright, **When** the suite completes, **Then** tests pass for: (a) add 3 tasks → reload the page (`page.reload()`) → verify all 3 tasks appear in newest-first order (Task 3 at top, Task 1 at bottom); (b) add a task → toggle completion → reload page → verify task is still in the completed section with `line-through` styling.

3. **Given** the Playwright E2E test setup, **When** each test begins, **Then** the `postgres_test` database (port 5533) is seeded to a clean known state — all `Todo` rows are deleted, the default user is preserved.

4. **Given** `e2e/playwright.config.ts`, **When** the file is read, **Then** tests target the frontend dev server (`http://localhost:5173`) and three browser projects are configured: Chromium, Firefox, and WebKit (Safari).

5. **Given** all tests pass across Chromium, Firefox, and WebKit, **When** the suite completes with no failures, **Then** the browser matrix requirement (latest 2 major versions of Chrome, Firefox, Safari, Edge) is satisfied.

6. **Given** the deployed production app, **When** measured manually via browser DevTools, **Then** initial page load (LCP / TTI) is within the <1 second target; `GET /api/v1/todos` API response time is <500ms; add/complete/delete interactions provide visible feedback in <200ms. [Note: This AC is advisory — verified manually or via `npx lighthouse <url>`. Not automated in this story.]

## Tasks / Subtasks

- [x] Task 1: Bootstrap Playwright in `e2e/` as standalone package (AC: #3, #4)
  - [x] Create `e2e/package.json` with `@playwright/test` and `pg` + `@types/pg` as dev dependencies
  - [x] Run `npm install` inside `e2e/`
  - [x] Run `npx playwright install --with-deps chromium firefox webkit` to download browsers
  - [x] Create `e2e/playwright.config.ts` targeting `http://localhost:5173` with 3 browser projects and `webServer` entries for auto-starting backend (test DB) and frontend
  - [x] Create `e2e/.gitignore` excluding `node_modules/`, `playwright-report/`, `test-results/`

- [x] Task 2: Create test DB cleanup fixture (AC: #3)
  - [x] Create `e2e/fixtures/test-base.ts` with a `cleanDb` fixture using `pg.Pool`
  - [x] Fixture connects to `postgresql://postgres:postgres@localhost:5533/todoapp_test`
  - [x] `beforeEach` (auto): `DELETE FROM "Todo"` — preserves the `"User"` row (never delete that)
  - [x] Export `test` and `expect` from this file — all spec files import from here, not from `@playwright/test` directly

- [x] Task 3: Write `e2e/tests/todo-crud.spec.ts` (AC: #1)
  - [x] Import `test`, `expect` from `../fixtures/test-base`
  - [x] Test (a): Add task via TaskInput → task appears at top of active list (before Completed section)
  - [x] Test (b): Click task description `role="button"` → edit input appears → fill new text → press Enter → updated text visible
  - [x] Test (c): Click checkbox of active task → task moves below `<h2>Completed</h2>` heading with strikethrough
  - [x] Test (d): Click same checkbox again → task returns to active section, strikethrough removed
  - [x] Test (e): Click delete button → task disappears from DOM

- [x] Task 4: Write `e2e/tests/persistence.spec.ts` (AC: #2)
  - [x] Import `test`, `expect` from `../fixtures/test-base`
  - [x] Test (a): Add "Task 1", "Task 2", "Task 3" sequentially → `page.reload()` → assert all 3 visible in order: Task 3 first, Task 1 last in the active section
  - [x] Test (b): Add a task → click its checkbox → `page.reload()` → task still appears in completed section with strikethrough

- [x] Task 5: Run full Playwright suite and confirm all tests pass on all 3 browsers (AC: #4, #5)
  - [x] Run `npx playwright test` from `e2e/` with both DB + frontend + backend running
  - [x] Confirm zero failures for Chromium, Firefox, and WebKit

## Dev Notes

### E2E Package Setup — New From Scratch

The `e2e/` directory currently contains only `.gitkeep`. All Playwright infrastructure needs to be created from scratch.

```bash
cd e2e/
npm init -y
npm install --save-dev @playwright/test pg @types/pg
npx playwright install --with-deps chromium firefox webkit
```

### `e2e/package.json` (minimum viable)

```json
{
  "name": "e2e",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:ui": "playwright test --ui"
  },
  "devDependencies": {
    "@playwright/test": "^1.50.0",
    "@types/pg": "^8.11.0",
    "pg": "^8.13.0"
  }
}
```

### `e2e/playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,           // sequential: shared test DB avoids race conditions
  retries: process.env.CI ? 2 : 0,
  reporter: [['html'], ['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit',  use: { ...devices['Desktop Safari'] } },
  ],
  webServer: [
    {
      // Backend running against TEST database (port 5533, not 5532)
      command: 'DATABASE_URL="postgresql://postgres:postgres@localhost:5533/todoapp_test" npm run dev',
      cwd: '../backend',
      url: 'http://localhost:3000/health',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'npm run dev',
      cwd: '../frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
```

**Critical:** The backend `webServer.command` sets `DATABASE_URL` to the `todoapp_test` database (port **5533**, not 5532). This ensures all E2E writes go to the test DB and never corrupt development data.

**Prerequisite:** Before first E2E run, the test DB must have migrations applied:
```bash
cd backend
DATABASE_URL="postgresql://postgres:postgres@localhost:5533/todoapp_test" npx prisma migrate deploy
```

### `e2e/fixtures/test-base.ts`

```ts
import { test as base, expect } from '@playwright/test';
import { Pool } from 'pg';

const TEST_DB_URL = 'postgresql://postgres:postgres@localhost:5533/todoapp_test';

export const test = base.extend<{ cleanDb: void }>({
  cleanDb: [
    async ({}, use) => {
      const pool = new Pool({ connectionString: TEST_DB_URL });
      // Wipe all todos. NEVER delete from "User" — the default user must remain.
      await pool.query('DELETE FROM "Todo"');
      await use();
      await pool.end();
    },
    { auto: true }, // runs automatically before every test
  ],
});

export { expect };
```

All spec files import `test` and `expect` from this fixture, not directly from `@playwright/test`.

### Exact ARIA Selectors (from Real Implementation)

These selectors match the actual ARIA attributes in `frontend/src/components/TodoItem.tsx`. Use them verbatim.

| Element | Playwright selector |
|---------|-------------------|
| TaskInput (add) | `page.getByRole('textbox', { name: 'Add a task' })` |
| Task description (click to edit) | `page.getByRole('button', { name: 'Edit task: My Task' })` |
| Inline edit input | `page.getByRole('textbox', { name: 'Edit task' })` |
| Checkbox (active) | `page.getByRole('checkbox', { name: 'Mark "My Task" as complete' })` |
| Checkbox (completed) | `page.getByRole('checkbox', { name: 'Mark "My Task" as incomplete' })` |
| Delete button | `page.getByRole('button', { name: 'Delete "My Task"' })` |
| Completed section heading | `page.getByRole('heading', { name: 'Completed' })` |

**Critical ARIA quoting:** The task description is surrounded by double-quote characters in the actual `aria-label` strings. Example: `aria-label='Mark "Buy milk" as complete'`. Use the description exactly as typed.

### Error Message Strings (Exact — from `TodoPage.tsx`)

| Action | Exact error text |
|--------|-----------------|
| Load failure | `"Couldn't load your tasks. Check your connection and try again."` |
| Add failure | `"Couldn't add your task. Try again."` |
| Delete failure | `"Couldn't delete this task. Try again."` |
| Toggle to done | `"Couldn't mark this as done. Try again."` |
| Toggle to incomplete | `"Couldn't mark this as incomplete. Try again."` |
| Edit failure | `"Couldn't update this task. Try again."` |

These strings are asserted in Story 4.2 (error-recovery.spec.ts), not in this story. Included here for completeness.

### Inline Edit — How It Works in the Real Code

From `TodoItem.tsx`, the task description is rendered as:
```tsx
<p
  role="button"
  tabIndex={0}
  aria-label={`Edit task: ${todo.description}`}
  onClick={handleStartEdit}
  ...
>
  {todo.description}
</p>
```

Clicking this `<p role="button">` sets `isEditing = true`, which renders an `<input aria-label="Edit task">` instead.

```ts
// To trigger inline edit:
await page.getByRole('button', { name: `Edit task: My Task` }).click();
// Edit input is now active:
const editInput = page.getByRole('textbox', { name: 'Edit task' });
await editInput.fill('Updated Task');
await editInput.press('Enter');
// Verify result:
await expect(page.getByRole('button', { name: 'Edit task: Updated Task' })).toBeVisible();
```

**Note:** On `onBlur`, the edit is cancelled and original text restored. To avoid accidental blur during tests, use `press('Enter')` to confirm rather than clicking elsewhere.

### Completion/Section Assertions

Tasks are split into active (above `<h2>Completed</h2>`) and completed (below). Playwright DOM order assertions:

```ts
// Assert task is in the completed section (appears after the heading in DOM)
const completedHeading = page.getByRole('heading', { name: 'Completed' });
const taskDescription = page.getByRole('button', { name: 'Edit task: My Task' });

// Check CSS class contains 'line-through' for completed state
// The <p> element receives 'line-through' when todo.completed is true
await expect(taskDescription).toHaveClass(/line-through/);

// Or check DOM position: completed task's bounding box should be below heading's bounding box
const headingBox = await completedHeading.boundingBox();
const taskBox = await taskDescription.boundingBox();
expect(taskBox!.y).toBeGreaterThan(headingBox!.y);
```

### Persistence Test — Page Reload Approach

`page.reload()` is the correct approach to simulate closing/reopening the browser tab for FR12 validation. It triggers a full re-fetch from the backend, exercising the real database persistence.

```ts
// Add tasks
await page.getByRole('textbox', { name: 'Add a task' }).fill('Task 1');
await page.keyboard.press('Enter');
await page.getByRole('textbox', { name: 'Add a task' }).fill('Task 2');
await page.keyboard.press('Enter');
await page.getByRole('textbox', { name: 'Add a task' }).fill('Task 3');
await page.keyboard.press('Enter');

// Reload
await page.reload();
await page.waitForLoadState('networkidle');

// Assert all 3 present — newest first means Task 3 appears before Task 1 in DOM
const items = page.getByRole('button', { name: /^Edit task:/ });
await expect(items).toHaveCount(3);
// Task 3 appears first (index 0), Task 1 last (index 2)
await expect(items.nth(0)).toContainText('Task 3');
await expect(items.nth(2)).toContainText('Task 1');
```

**Note:** `toContainText` is used instead of exact matching because the `aria-label` is `"Edit task: Task 3"` and the visible text is just `"Task 3"`.

### Ordering — Newest First

The backend queries todos `ORDER BY createdAt DESC`. When adding tasks sequentially ("Task 1" then "Task 2" then "Task 3"), they appear in order: Task 3 (top), Task 2 (middle), Task 1 (bottom) in the active section. After reload, the same order persists.

### DB Test Infrastructure Summary

| Item | Value |
|------|-------|
| Test DB host | `localhost:5533` |
| Test DB name | `todoapp_test` |
| Test DB user | `postgres` |
| Test DB password | `postgres` |
| Default user ID | `00000000-0000-4000-8000-000000000001` |
| Clean: DELETE | `DELETE FROM "Todo"` (Todos only — never Users) |
| Migrations | Must be run before first E2E: `DATABASE_URL=...5533/todoapp_test npx prisma migrate deploy` from `backend/` |

### TaskInput Interaction Pattern

The TaskInput in `AppHeader` accepts text and submits on Enter:
```ts
const input = page.getByRole('textbox', { name: 'Add a task' });
await input.fill('My new task');
await input.press('Enter');
// Wait for task to appear
await expect(page.getByRole('button', { name: 'Edit task: My new task' })).toBeVisible();
```

After successful submission, the input is cleared and refocused automatically. Chaining multiple adds works without re-locating the input.

### Delete Animation Timing

`TodoItem` has a 150ms delete animation (`opacity-0 max-h-0` transition). After clicking delete, the element is removed from DOM after ~150ms. Playwright's default `toBeHidden()` / `not.toBeVisible()` assertion will wait and retry automatically — no manual `waitForTimeout` needed.

### Project Structure Notes

- Playwright E2E lives in `e2e/` as a standalone package — separate from `frontend/` and `backend/`
- **Do NOT modify** any `frontend/` or `backend/` source code for this story — E2E tests must verify the existing implementation as delivered through Story 3.1
- `e2e/fixtures/test-base.ts` is the single import point for `test` and `expect` in all spec files
- Directory layout:
  ```
  e2e/
  ├── .gitignore           # node_modules/, playwright-report/, test-results/
  ├── package.json
  ├── package-lock.json
  ├── playwright.config.ts
  ├── fixtures/
  │   └── test-base.ts
  └── tests/
      ├── todo-crud.spec.ts
      └── persistence.spec.ts
  ```
- Story 4.2 (error-recovery) and Story 4.3 (mobile + a11y) will add further spec files — do not merge their concerns here
- Frontend and backend running prerequisites: `docker-compose up -d` (for test DB), `cd backend && npm run dev` (auto-managed by `webServer` config), `cd frontend && npm run dev` (auto-managed)

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-4.1] — Full acceptance criteria and story requirements
- [Source: _bmad-output/planning-artifacts/architecture.md#Complete-Project-Directory-Structure] — `e2e/` directory layout with fixtures and test files
- [Source: _bmad-output/planning-artifacts/architecture.md#Testing-Strategy] — E2E scope and key scenarios
- [Source: _bmad-output/planning-artifacts/architecture.md#Data-Boundaries] — test DB isolation: `postgres_test` port 5533
- [Source: backend/prisma/seed.ts] — `DEFAULT_USER_ID = "00000000-0000-4000-8000-000000000001"`
- [Source: frontend/src/components/TodoItem.tsx] — exact ARIA labels for selectors; delete animation timing (150ms)
- [Source: frontend/src/pages/TodoPage.tsx] — exact error message strings and component wiring
- [Source: frontend/src/components/TodoList.tsx] — completed section `<h2>Completed</h2>` heading

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Initial run with `fullyParallel: false` (default workers) caused DB race conditions — 6 concurrent browser workers sharing one test DB produced flaky failures (strict mode violations, count mismatches, WebKit checkbox click timeouts). Fixed by adding `workers: 1` to `playwright.config.ts`.

### Completion Notes List

- Created `e2e/` as a standalone npm package with `@playwright/test`, `pg`, and `@types/pg`.
- Playwright browsers (Chromium, Firefox, WebKit) downloaded via `npx playwright install --with-deps`.
- `playwright.config.ts` configures `webServer` auto-start for both backend (test DB, port 5533) and frontend (port 5173), with `reuseExistingServer: !CI`.
- `workers: 1` is critical: with 3 browser projects sharing one test DB, parallel workers cause non-deterministic failures. Sequential execution ensures the `cleanDb` fixture never races with another test's operations.
- `e2e/fixtures/test-base.ts` extends Playwright's base `test` with an auto-running `cleanDb` fixture that `DELETE FROM "Todo"` before each test while preserving the default `User` row.
- All 5 CRUD tests in `todo-crud.spec.ts` and all 2 persistence tests in `persistence.spec.ts` pass across Chromium, Firefox, and WebKit — **21/21 tests green**.
- AC #6 (performance) is advisory/manual as specified in the story; not automated in this story.

### File List

- e2e/package.json (new)
- e2e/playwright.config.ts (new)
- e2e/.gitignore (new)
- e2e/fixtures/test-base.ts (new)
- e2e/tests/todo-crud.spec.ts (new)
- e2e/tests/persistence.spec.ts (new)

## Change Log

- 2026-03-27: Implemented Story 4.1 — bootstrapped Playwright E2E package from scratch; created DB cleanup fixture; wrote 7 E2E tests covering full CRUD flow and data persistence across page reloads; all 21 tests pass across Chromium, Firefox, and WebKit.
