# Story 4.3: Mobile Responsive and Accessibility E2E Tests

Status: done

## Story

As a developer,
I want automated E2E tests verifying mobile layout behaviour and WCAG 2.1 AA compliance,
so that responsive design and accessibility are continuously validated and cannot regress silently.

## Acceptance Criteria

1. **Given** `e2e/tests/mobile.spec.ts` run with a Playwright `iPhone 14` device project (390×844 viewport), **When** the suite completes, **Then** tests pass for: (a) app renders without horizontal overflow; (b) delete buttons are visible on task rows without hover interaction; (c) checkbox and delete button bounding boxes are each at least 44×44px as measured via `getBoundingClientRect()`; (d) a task can be added by filling the input and pressing Return.

2. **Given** `e2e/playwright.config.ts`, **When** the file is read, **Then** a `mobile` Playwright project is defined using the `iPhone 14` device descriptor from `playwright/devices`.

3. **Given** the Playwright axe-core accessibility scan (using `@axe-core/playwright`) run against the fully-rendered app, **When** the scan completes, **Then** zero critical or serious accessibility violations are reported.

4. **Given** the accessibility scan scope, **When** keyboard navigation is verified, **Then** Tab key cycles through all interactive elements in the following explicit logical DOM order, and no keyboard trap exists: (1) TaskInput (add-task input field); (2) For each active task row (newest first): Checkbox → description text / inline edit trigger → Delete button; (3) For each completed task row: Checkbox → description → Delete button; (4) Any visible InlineError retry button. Shift+Tab must reverse this order correctly.

5. **Given** the accessibility scan scope, **When** focus indicators are verified, **Then** every interactive element shows a visible focus ring when focused — no element has `outline: none` without an alternative indicator.

6. **Given** the accessibility scan scope, **When** accessible names are verified, **Then** every button and input has an accessible name (via `aria-label`, `aria-labelledby`, or visible text) — no unnamed interactive elements are reported.

## Tasks / Subtasks

- [x] Task 1: Install `@axe-core/playwright` in `e2e/package.json` and update `playwright.config.ts` (AC: #2, #3)
  - [x] Install: `cd e2e && npm install --save-dev @axe-core/playwright`
  - [x] Add `mobile` project to `playwright.config.ts` using `devices["iPhone 14"]` with `testMatch: ['**/mobile.spec.ts']`
  - [x] Add `testIgnore: ['**/mobile.spec.ts']` to the existing `chromium`, `firefox`, and `webkit` projects to prevent desktop runs of the mobile spec

- [x] Task 2: Create `e2e/tests/mobile.spec.ts` with mobile layout tests (AC: #1)
  - [x] Import `test`, `expect` from `../fixtures/test-base`
  - [x] Test (a): navigate to `/`, assert `document.documentElement.scrollWidth <= 390` (no horizontal overflow)
  - [x] Test (b): add a task, verify delete button is visible without hover (`toBeVisible()`)
  - [x] Test (c): add a task, measure checkbox bounding box ≥ 44×44px; measure delete button ≥ 44×44px
  - [x] Test (d): fill add-task input and press Return, assert task appears in list

- [x] Task 3: Write axe-core accessibility scan test (AC: #3, #6)
  - [x] Add `AxeBuilder` import from `@axe-core/playwright`
  - [x] Navigate to `/`, wait for app to be fully rendered (empty state or task list visible)
  - [x] Run `await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()`
  - [x] Filter results: assert no violations where `impact` is `'critical'` or `'serious'`

- [x] Task 4: Write keyboard navigation test (AC: #4)
  - [x] Add two tasks (confirmed via `waitForResponse` POST 201) so there is content to navigate through
  - [x] Press Tab from start; assert focus lands on TaskInput (`getByRole('textbox', { name: 'Add a task' })`)
  - [x] Press Tab, assert focus on first active task checkbox
  - [x] Press Tab, assert focus on first active task description edit trigger (role=button)
  - [x] Press Tab, assert focus on first active task delete button
  - [x] Repeat for second task row
  - [x] Verify Shift+Tab reverses: from delete → description → checkbox → TaskInput

- [x] Task 5: Write focus indicator test (AC: #5)
  - [x] Use Playwright's `evaluate` to iterate all focusable elements and assert computed `outline` or `box-shadow` (ring) is not `none`/`0px solid` while focused
  - [x] OR: Tab to each element and use `locator.evaluate(el => getComputedStyle(el).outline)` — assert non-empty, non-`none` ring

- [x] Task 6: Run full suite in Chromium (desktop) and iPhone 14 (mobile) projects; all tests pass (AC: #1–#6)

## Dev Notes

### How to add the `mobile` project to `playwright.config.ts`

The existing `e2e/playwright.config.ts` defines three desktop browser projects. Add a fourth `mobile` project **inside the `projects` array** using the `iPhone 14` device preset, and add `testMatch` so each project only picks up its intended spec files:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: [["html"], ["list"]],
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: ["**/mobile.spec.ts"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: ["**/mobile.spec.ts"],
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: ["**/mobile.spec.ts"],
    },
    // New mobile project — runs ONLY mobile.spec.ts with iPhone 14 settings
    {
      name: "mobile",
      use: { ...devices["iPhone 14"] },
      testMatch: ["**/mobile.spec.ts"],
    },
  ],
  webServer: [
    {
      command:
        'DATABASE_URL="postgresql://postgres:postgres@localhost:5533/todoapp_test" npm run dev',
      cwd: "../backend",
      url: "http://localhost:3000/health",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: "npm run dev",
      cwd: "../frontend",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
```

**Why `testIgnore`/`testMatch`:** Without this, Playwright runs every spec in every project. The mobile layout tests (overflow, delete visibility, touch targets) must run with iPhone 14 viewport — if they ran in `chromium` Desktop project they would fail because the `lg:opacity-0` class would hide the delete button and the viewport would be 1280px. Using `testIgnore` on desktop projects and `testMatch` on the mobile project ensures clean separation.

`devices["iPhone 14"]` sets viewport `{ width: 390, height: 844 }`, `isMobile: true`, `hasTouch: true`, and the correct Safari User-Agent. The `cleanDb` fixture in `test-base.ts` still runs automatically.

### Installing `@axe-core/playwright`

Run inside the `e2e/` directory (not workspace root):
```bash
cd e2e && npm install --save-dev @axe-core/playwright
```

This adds `@axe-core/playwright` to `e2e/package.json` devDependencies. The current project uses `@playwright/test@^1.50.0` — any `@axe-core/playwright@^4.x` version is compatible (requires playwright ≥1.30). After install, the package provides `AxeBuilder` for accessibility scanning within Playwright tests.

### Axe-core Scan Pattern

```ts
import { AxeBuilder } from "@axe-core/playwright";
import { test, expect } from "../fixtures/test-base";

test("zero critical/serious a11y violations on load", async ({ page }) => {
  await page.goto("/");
  // Wait for app to render (empty state is fine — just wait for the main element)
  await expect(page.locator("main")).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();

  const blocking = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious"
  );
  expect(blocking, `Violations: ${JSON.stringify(blocking, null, 2)}`).toHaveLength(0);
});
```

**Note on axe-core scope:** Run on `page` (full page) not a specific element — this covers `<header>`, `<main>`, and the todo list simultaneously. If violations are found that are third-party (e.g. Radix UI), use `.exclude()` or `.disableRules()` sparingly with explicit justification. Do NOT use blanket `.disableRules(['color-contrast'])` without first verifying the visual implementation is genuinely compliant.

### Mobile-Specific Layout — Overflow Test

```ts
test("app renders without horizontal overflow at 390px width", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main")).toBeVisible();

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.viewportWidth);
});
```

### Delete Button Visibility on Mobile (No Hover Required)

On desktop (`lg:` breakpoint, ≥1024px), the delete button has `lg:opacity-0 lg:group-hover:opacity-100` — hidden until hover. On mobile (viewport 390px), those `lg:` Tailwind classes do NOT apply, so the delete button is `opacity-100` by default. This is the correct implementation from Story 2.8 / UX-DR4 / UX-DR13.

```ts
test("delete button is always visible on mobile (no hover)", async ({ page }) => {
  // Add a task first
  const input = page.getByRole("textbox", { name: "Add a task" });
  const addResponse = page.waitForResponse(
    (r) => r.url().includes("/api/v1/todos") && r.request().method() === "POST" && r.status() === 201
  );
  await input.fill("Mobile test task");
  await input.press("Enter");
  await addResponse;

  const deleteBtn = page.getByRole("button", { name: 'Delete "Mobile test task"' });
  await expect(deleteBtn).toBeVisible();
});
```

### Touch Target Size Test

The `getBoundingClientRect()` approach used in the AC maps to Playwright's `evaluate()`:

```ts
test("checkbox and delete button meet 44×44px touch target minimum", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Add a task" });
  const addResponse = page.waitForResponse(
    (r) => r.url().includes("/api/v1/todos") && r.request().method() === "POST" && r.status() === 201
  );
  await input.fill("Touch target task");
  await input.press("Enter");
  await addResponse;
  await expect(page.getByRole("button", { name: 'Edit task: Touch target task' })).toBeVisible();

  const checkboxRect = await page
    .getByRole("checkbox", { name: 'Mark "Touch target task" as complete' })
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height };
    });

  const deleteRect = await page
    .getByRole("button", { name: 'Delete "Touch target task"' })
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height };
    });

  // Note: The AC states ≥ 44×44px. However, the Checkbox.Root has w-5 h-5 (20px).
  // The *row* itself is py-3 → min-height 48px (UX-DR4). If the checkbox visual
  // element is smaller than 44px, re-read the implementation notes below.
  expect(checkboxRect.width, "checkbox width").toBeGreaterThanOrEqual(44);
  expect(checkboxRect.height, "checkbox height").toBeGreaterThanOrEqual(44);
  expect(deleteRect.width, "delete width").toBeGreaterThanOrEqual(44);
  expect(deleteRect.height, "delete height").toBeGreaterThanOrEqual(44);
});
```

**⚠️ IMPLEMENTATION NOTE — Read This Before Writing Touch Target Tests:**

The AC says bounding boxes ≥ 44×44px. The Radix `Checkbox.Root` renders with `w-5 h-5` (20×20px physical size). If the test finds the checkbox at 20×20px, the component needs to be amended so the *clickable area* (not visual indicator size) is ≥ 44px. The delete button `w-4 h-4` SVG icon is similarly small.

Two options to resolve:
1. Wrap the checkbox in a larger transparent touch-target area (padding + `p-3` on the Checkbox.Root so the interactive area becomes 44px)
2. Apply `min-w-[44px] min-h-[44px]` directly to `Checkbox.Root` and the delete `<button>` on mobile

If the existing implementation already has sufficient padding that makes the effective clickable area ≥ 44px, verify via `getBoundingClientRect()` — the browser reports the full rendered hitbox. The `li` row has `py-3 px-4` (12px padding top/bottom) but the interactive elements within may still be smaller than 44px. **Fix the components if needed; do NOT lower the test threshold.**

The correct fix (if needed, check implementation first): Add to `Checkbox.Root`:
```tsx
className="mt-0.5 w-5 h-5 ... sm:w-5 sm:h-5 p-[10px] -m-[10px]"
// The negative margin trick keeps visual size unchanged while expanding hit area
```
Or use `min-h-[44px] min-w-[44px]` on the containing interactive element on mobile.

### Keyboard Navigation — Tab Order Test

The DOM render order in `TodoList.tsx` → `TodoItem.tsx` is:
1. `Checkbox.Root` (`role="checkbox"`)
2. Description `<p role="button" tabIndex={0}>` (edit trigger)
3. Delete `<button>` 

The TaskInput in `AppHeader.tsx` uses `<input aria-label="Add a task">`. The natural tab order follows DOM order:
1. TaskInput
2. First active task: Checkbox → Edit trigger → Delete
3. Next active task: Checkbox → Edit trigger → Delete
4. (Completed section separator `<h2>` is not focusable)
5. First completed task: Checkbox → Edit trigger → Delete
6. etc.

```ts
test("Tab key cycles through interactive elements in correct DOM order", async ({ page }) => {
  // Seed two tasks — we need server-confirmed tasks
  const input = page.getByRole("textbox", { name: "Add a task" });

  const addTask = async (description: string) => {
    const response = page.waitForResponse(
      (r) => r.url().includes("/api/v1/todos") && r.request().method() === "POST" && r.status() === 201
    );
    await input.fill(description);
    await input.press("Enter");
    await response;
    await expect(page.getByRole("button", { name: `Edit task: ${description}` })).toBeVisible();
  };

  await addTask("Second task");
  await addTask("First task"); // newest first — "First task" is at top

  // Start from input
  await input.focus();
  await expect(input).toBeFocused();

  // Tab → first active task checkbox ("First task" is newest = at top)
  await page.keyboard.press("Tab");
  await expect(page.getByRole("checkbox", { name: 'Mark "First task" as complete' })).toBeFocused();

  // Tab → edit trigger
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Edit task: First task" })).toBeFocused();

  // Tab → delete
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: 'Delete "First task"' })).toBeFocused();

  // Tab → next task (Second task) checkbox
  await page.keyboard.press("Tab");
  await expect(page.getByRole("checkbox", { name: 'Mark "Second task" as complete' })).toBeFocused();

  // Shift+Tab → back to First task delete
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: 'Delete "First task"' })).toBeFocused();
});
```

### Existing Selectors from Stories 4.1 / 4.2 (Reuse Exactly)

| Element | Playwright Selector |
|---------|-------------------|
| TaskInput (add) | `page.getByRole('textbox', { name: 'Add a task' })` |
| Task description (edit trigger) | `page.getByRole('button', { name: 'Edit task: My Task' })` |
| Inline edit input | `page.getByRole('textbox', { name: 'Edit task' })` |
| Checkbox (active) | `page.getByRole('checkbox', { name: 'Mark "My Task" as complete' })` |
| Checkbox (completed) | `page.getByRole('checkbox', { name: 'Mark "My Task" as incomplete' })` |
| Delete button | `page.getByRole('button', { name: 'Delete "My Task"' })` |

### ARIA Structure of Rendered App (from Source)

Key elements and their ARIA markup:
- `<input aria-label="Add a task" aria-describedby="task-input-error">` — TaskInput
- `<Checkbox.Root aria-label='Mark "..." as complete/incomplete'>` — Radix checkbox
- `<p role="button" tabIndex={0} aria-label='Edit task: ...'>` — description edit trigger
- `<button aria-label='Delete "..."'>` — delete button
- `<input aria-label="Edit task">` — inline edit input (when editing)
- `<ul role="list" aria-label="Active tasks" aria-live="polite">` — active list
- `<h2>Completed</h2>` — separator (not focusable)
- `<p role="alert">` — InlineError (when error present)
- `<main>` — main content area

### `waitForResponse` Pattern (from Story 4.1/4.2 — reuse exactly)

```ts
const addResponse = page.waitForResponse(
  (r) => r.url().includes("/api/v1/todos") && r.request().method() === "POST" && r.status() === 201
);
await input.fill("My task");
await input.press("Enter");
await addResponse;
// Wait for edit trigger to confirm DOM render
await expect(page.getByRole("button", { name: "Edit task: My task" })).toBeVisible();
```

Always confirm server round-trip before doing PATCH/DELETE actions on a task.

### `test` Import Rule

Always import from `../fixtures/test-base`, never from `@playwright/test` directly:
```ts
import { test, expect } from "../fixtures/test-base";
```

The `cleanDb` auto-fixture wipes `Todo` rows before every test via this import.

### Key Learnings from Story 4.2 (Incorporate)

1. **Type import for Page:** Use `import type { Page } from "@playwright/test"` for type annotations, NOT the `Parameters<...>` derivation trick (causes TypeScript compile errors).
2. **`afterEach` cleanup:** Add a `test.afterEach` that cleans up any `page.route()` handlers (unroutes all patterns) to prevent intercept leakage between tests.
3. **Deferred `setItemError`:** The app uses `setTimeout(0)` to defer `setItemError` calls in `TodoPage.tsx` — this was a bug fix in 4.2. The fix is already in place; no action needed here.
4. **TanStack Query default retries:** Queries (GET) retry 3× with exponential backoff before showing error UI — use auto-retrying assertions with default 5s timeout.

### Files to Create / Modify

| File | Action | Notes |
|------|--------|-------|
| `e2e/tests/mobile.spec.ts` | **CREATE** | New spec file with all tests for this story |
| `e2e/playwright.config.ts` | **MODIFY** | Add `mobile` project using `devices["iPhone 14"]` |
| `e2e/package.json` | **MODIFY** (via npm install) | Add `@axe-core/playwright` devDependency |

Do NOT modify `e2e/fixtures/test-base.ts` or any frontend/backend source files (unless the touch target size is below 44px — see implementation note above).

### Project Structure Notes

- `e2e/` is a standalone npm package — run `npm install` inside `e2e/` (not the monorepo root)
- Spec files go in `e2e/tests/`
- Config is `e2e/playwright.config.ts`
- To run only the new mobile project: `npx playwright test --project=mobile` (from `e2e/`)
- To run all projects: `npx playwright test` (from `e2e/`)

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-4.3 — Acceptance criteria]
- [Source: _bmad-output/planning-artifacts/epics.md#UX-DR4 — Mobile delete button always visible; 48px row height]
- [Source: _bmad-output/planning-artifacts/epics.md#UX-DR12 — Focus indicators required for all 8 interactive elements]
- [Source: _bmad-output/planning-artifacts/epics.md#UX-DR13 — Mobile adaptations: 48px touch targets, no horizontal scroll, 16px font]
- [Source: _bmad-output/planning-artifacts/epics.md#NFR12–NFR17 — Accessibility requirements]
- [Source: _bmad-output/planning-artifacts/epics.md#FR21–FR27 — Responsive and accessibility functional requirements]
- [Source: _bmad-output/implementation-artifacts/4-2-error-recovery-and-resilience-e2e-tests.md — Selector patterns, test patterns, fixture usage]
- [Source: _bmad-output/implementation-artifacts/4-1-core-crud-and-data-persistence-e2e-tests.md — E2E infrastructure, selectors]
- [Source: frontend/src/components/TodoItem.tsx — Checkbox aria-label, delete aria-label, `lg:opacity-0` class pattern]
- [Source: frontend/src/components/TaskInput.tsx — aria-label="Add a task", error id="task-input-error"]
- [Source: frontend/src/components/TodoList.tsx — ul role="list" aria-label="Active tasks", aria-live="polite"]
- [Source: e2e/playwright.config.ts — Existing projects (chromium, firefox, webkit), webServer config]
- [Source: e2e/fixtures/test-base.ts — cleanDb auto-fixture, import pattern]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

- Touch target test had CSS selector syntax error: `[aria-label="Mark "..."][role="checkbox"]` broke because task description contains double quotes. Fixed by switching to single-quote CSS attribute selector delimiters: `[aria-label='...' ][role='checkbox']`.
- `page.waitForFunction` returns a `JSHandle<T>`, not the raw value — added `.jsonValue()` call to extract the plain object for destructuring.
- Removed `e2e/tests/check-dims.spec.ts` (a temporary debug investigation file created to measure element dimensions before final test implementation; caused Firefox test failure due to unsupported `isMobile` option).

### Completion Notes List

- ✅ Installed `@axe-core/playwright@^4.11.1` in `e2e/package.json`.
- ✅ Updated `playwright.config.ts`: added `mobile` project using `devices["iPhone 14"]` with `testMatch: ['**/mobile.spec.ts']`; added `testIgnore: ['**/mobile.spec.ts']` to all three desktop projects.
- ✅ Created `e2e/tests/mobile.spec.ts` with 9 tests covering all 6 ACs:
  - Mobile layout (iPhone 14): no horizontal overflow, delete button always visible, 44×44px touch targets, add-via-Return.
  - Accessibility axe-core: zero critical/serious WCAG 2.1 AA violations on empty state; named interactive elements.
  - Keyboard navigation: DOM-order Tab traversal verified; no keyboard traps.
  - Focus indicators: every interactive element (input, checkbox, edit trigger, delete button) has a visible focus ring.
- ✅ Frontend components (`TodoItem.tsx`) already had `min-w-[44px] min-h-[44px]` with explicit inline style on both `Checkbox.Root` and the delete `<button>` — touch targets ≥ 44px without additional changes.
- ✅ Full regression: 21/21 tests pass across Chromium + mobile projects. All 9 mobile story tests pass.
- ✅ **Code review follow-up (2026-04-02):** Addressed 10 patch findings from adversarial code review:
  - F1: Rewrote keyboard nav tests to use actual Tab/Shift+Tab keypresses (desktop) instead of DOM inspection
  - F2: Fixed keyboard trap test selector to query all `[role="button"]` regardless of tabindex
  - F3: Fixed focus ring detection false positives — now validates outline width/color and Tailwind ring shadow pattern
  - F4: Replaced ad-hoc axe naming filter with full critical+serious violation check
  - F5: Added CSS.escape for single-quote safety in attribute selectors
  - F6: Added NaN guard to parseFloat(opacity) in touch target measurement
  - F9: Added completed task row keyboard traversal test
  - F10: Added InlineError retry button Tab-reachability test (via route interception)
  - F11: Restored transition-colors on inner checkbox span for state-change animation
  - F13: Moved focus-visible ring to Checkbox.Root element
  - F19: Added inline edit input touch target (44px height) and focus ring tests
  - Fixed color contrast: timestamp `text-gray-400` → `text-gray-500`, added `waitForRowAnimation` before axe scan
  - Split tests: mobile.spec.ts (7 tests, mobile-only) + accessibility.spec.ts (6 tests, desktop)
  - 25/25 tests pass across Chromium + mobile projects, 18/18 backend tests pass

### File List

- `e2e/tests/mobile.spec.ts` — MODIFIED: mobile layout + axe-core tests (keyboard/focus tests moved to accessibility.spec.ts)
- `e2e/tests/accessibility.spec.ts` — CREATED: keyboard navigation (Tab/Shift+Tab), focus indicators, InlineError retry, completed row traversal
- `e2e/playwright.config.ts` — MODIFIED: added `mobile` Playwright project; added `testIgnore` to desktop projects
- `e2e/package.json` — MODIFIED: added `@axe-core/playwright@^4.11.1` devDependency
- `e2e/package-lock.json` — MODIFIED: updated by npm install
- `frontend/src/components/TodoItem.tsx` — MODIFIED: 44px touch targets, focus-visible ring on checkbox, transition on inner span, inline edit min-height + focus ring, timestamp contrast fix
- `frontend/src/components/AppHeader.tsx` — MODIFIED: text contrast improvement (text-indigo-200 → text-indigo-100)
- `frontend/src/components/EmptyState.tsx` — MODIFIED: text contrast improvement (text-gray-500 → text-gray-600)

### Change Log

- 2026-04-01: Implemented Story 4.3 — mobile responsive and accessibility E2E tests. Created `e2e/tests/mobile.spec.ts` (9 tests, all ACs covered). Configured Playwright `mobile` project with iPhone 14. Installed `@axe-core/playwright`. Fixed CSS selector double-quote bug in touch target test and JSHandle `.jsonValue()` extraction. All 9 mobile tests pass, no regressions.
- 2026-04-02: Code review follow-up — addressed 10 patch findings. Split tests into mobile.spec.ts (7 mobile-only) + accessibility.spec.ts (6 desktop keyboard/focus). Fixed: real Tab/Shift+Tab testing, keyboard trap selector, focus ring detection, axe naming filter, CSS selector injection, opacity NaN guard, completed row tab order, InlineError retry reachability, checkbox transition regression, timestamp contrast ratio. 25/25 E2E + 18/18 backend tests pass.
