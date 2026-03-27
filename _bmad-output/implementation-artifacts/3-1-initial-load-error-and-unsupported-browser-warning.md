# Story 3.1: Initial Load Error and Unsupported Browser Warning

Status: done

## Story

As a user,
I want a clear, informative message when my tasks fail to load or I'm on an unsupported browser,
So that I understand the situation and know what action to take.

## Acceptance Criteria

1. **Given** the initial `GET /api/v1/todos` fetch fails (network error or API unavailable), **When** the failure occurs, **Then** a list-level error banner appears below the AppHeader spanning the full container width: *"Couldn't load your tasks. Check your connection and try again."* with a retry button — the AppHeader and TaskInput remain visible and functional.

2. **Given** the load error banner is visible and the retry button is clicked, **When** the button fires, **Then** `GET /api/v1/todos` is retried via TanStack Query's `refetch` mechanism — the banner dismisses while the request is in flight.

3. **Given** tasks are already loaded and visible and a subsequent background fetch fails, **When** the failure occurs, **Then** the previously loaded todos remain visible — the app never blanks or loses visible data.

4. **Given** the list-level error banner, **When** rendered, **Then** it has `role="alert"` and `aria-live="assertive"` for immediate screen reader announcement.

5. **Given** an unsupported browser (user agent not matching modern Chrome, Firefox, Safari, or Edge — latest 2 major versions), **When** `App.tsx` mounts, **Then** the `BrowserWarning` component renders before any other app content: *"This app requires a modern browser. Please use the latest version of Chrome, Firefox, Safari, or Edge."*

6. **Given** a supported browser, **When** the app mounts, **Then** the `BrowserWarning` component is not rendered — the normal app shell is shown.

7. **Given** `frontend/src/components/BrowserWarning.tsx`, **When** the file is read, **Then** it uses the `bowser` library for browser detection via `navigator.userAgent` — not raw regex string matching.

8. **Given** the Vitest suite, **When** it runs, **Then** tests pass for: load error banner renders with correct message, retry button invokes `refetch`, banner absent on successful load, `BrowserWarning` renders on unsupported UA, does not render on supported UA.

## Tasks / Subtasks

- [x] Task 1: Install `bowser` library (AC: #7)
  - [x] Run `npm install bowser` inside `frontend/`
  - [x] Confirm `bowser` appears in `frontend/package.json` dependencies

- [x] Task 2: Create `BrowserWarning` component (AC: #5, #6, #7)
  - [x] Create `frontend/src/components/BrowserWarning.tsx`
  - [x] Use `bowser` to parse `navigator.userAgent` and check for modern Chrome, Firefox, Safari, Edge (latest 2 major versions)
  - [x] Render the warning `<div>` with `role="alert"` and styling matching the design token palette when browser is unsupported
  - [x] Return `null` when browser is supported

- [x] Task 3: Integrate `BrowserWarning` into `App.tsx` (AC: #5, #6)
  - [x] Import `BrowserWarning` into `frontend/src/App.tsx`
  - [x] Call browser detection and conditionally render `<BrowserWarning />` before `<Routes>` when browser unsupported
  - [x] Normal `<Routes>` renders unchanged for supported browsers

- [x] Task 4: Add list-level load error to `TodoPage.tsx` (AC: #1, #2, #3, #4)
  - [x] Destructure `isError` and `refetch` from `useTodos()` call
  - [x] Add a `<div role="alert" aria-live="assertive">` banner at the top of `<main>` (before `<TodoList>`) shown only when `isError` is `true` AND `data` is empty (no previously loaded todos)
  - [x] Banner text: *"Couldn't load your tasks. Check your connection and try again."* with a retry button calling `refetch`
  - [x] Style with `InlineError` component or matching `text-red-600` palette — use `InlineError` component for consistency
  - [x] When `isError` is true but `data` still has todos (stale), do NOT show the banner — existing data stays visible (AC #3)

- [x] Task 5: Write Vitest tests (AC: #8)
  - [x] Create `frontend/src/components/BrowserWarning.test.tsx`
    - [x] Test: renders warning message when given an unsupported UA (e.g., old IE user agent)
    - [x] Test: renders nothing when given a modern Chrome user agent
  - [x] In `frontend/src/pages/TodoPage.test.tsx`, add tests for load error state:
    - [x] Test: when `useTodos` returns `isError: true` and empty data, load error banner renders with message *"Couldn't load your tasks"*
    - [x] Test: when `useTodos` returns `isError: true` and data has todos (stale), load error banner is NOT shown
    - [x] Test: retry button in banner calls mock `refetch`
    - [x] Test: when `useTodos` returns `isError: false`, error banner is not rendered

- [x] Task 6: Run full Vitest suite and confirm all tests pass before marking story done

## Dev Notes

### BrowserWarning Implementation

**Library:** `bowser` v2.x (latest stable: 2.11.0) — install as a production dependency.

**API pattern:**
```ts
import Bowser from "bowser";

function isBrowserSupported(): boolean {
  const parser = Bowser.getParser(window.navigator.userAgent);
  return parser.satisfies({
    chrome: ">=110",
    firefox: ">=110",
    safari: ">=16",
    edge: ">=110",
  });
}
```

**Critical:** Use `bowser` — NOT raw `navigator.userAgent` regex. This is an explicit AC requirement (#7) and is tested. Old regex-based detection breaks on UA string changes and is difficult to maintain.

**Component pattern** (file: `frontend/src/components/BrowserWarning.tsx`):
```tsx
import Bowser from "bowser";

function isBrowserSupported(): boolean {
  const parser = Bowser.getParser(window.navigator.userAgent);
  // Require roughly last 2 major versions as of 2026
  return parser.satisfies({
    chrome: ">=110",
    firefox: ">=110",
    safari: ">=16",
    edge: ">=110",
  }) ?? false;
}

export function BrowserWarning() {
  if (isBrowserSupported()) return null;
  return (
    <div
      role="alert"
      className="min-h-[100dvh] bg-gray-50 flex items-center justify-center p-6"
    >
      <div className="max-w-md text-center">
        <p className="text-base text-gray-900">
          This app requires a modern browser. Please use the latest version of
          Chrome, Firefox, Safari, or Edge.
        </p>
      </div>
    </div>
  );
}
```

**Integration in `App.tsx`:**
```tsx
import { Routes, Route } from 'react-router-dom'
import { TodoPage } from './pages/TodoPage'
import { BrowserWarning } from './components/BrowserWarning'

function App() {
  if (typeof window !== 'undefined') {
    // BrowserWarning renders itself or null based on UA check
  }
  return (
    <>
      <BrowserWarning />
      <Routes>
        <Route path="/" element={<TodoPage />} />
      </Routes>
    </>
  );
}
```

Wait — the AC says BrowserWarning renders "before any other app content". If the browser is unsupported, the `<Routes>` still renders. Better pattern: detect in `App.tsx` and conditionally render either the warning OR the Routes:

```tsx
import Bowser from "bowser";
import { Routes, Route } from 'react-router-dom'
import { TodoPage } from './pages/TodoPage'
import { BrowserWarning } from './components/BrowserWarning'

function App() {
  return (
    <>
      <BrowserWarning />
      <Routes>
        <Route path="/" element={<TodoPage />} />
      </Routes>
    </>
  );
}
```

This is fine since `BrowserWarning` returns `null` on supported browsers — `<Routes>` always renders but there's no visual conflict. However, the AC says "renders before any other app content" implying the rest doesn't render. Alternative: detect in `App.tsx` and gate:

```tsx
import Bowser from "bowser";
import { Routes, Route } from 'react-router-dom'
import { TodoPage } from './pages/TodoPage'
import { BrowserWarning } from './components/BrowserWarning'

const supported = Bowser.getParser(window.navigator.userAgent).satisfies({
  chrome: ">=110", firefox: ">=110", safari: ">=16", edge: ">=110",
}) ?? false;

function App() {
  if (!supported) return <BrowserWarning />;
  return (
    <Routes>
      <Route path="/" element={<TodoPage />} />
    </Routes>
  );
}
```

**Use the gating pattern above.** This is cleaner and matches "renders before any other app content" accurately. The `supported` constant is evaluated once at module level to avoid repeated parsing.

**Note on `bowser` type declarations:** `bowser` ships its own TypeScript types — no `@types/bowser` needed.

### List-Level Load Error in TodoPage

**TanStack Query v5 `useQuery` return values** used here:
- `data` — the todos array (may be stale on re-fetch failure)
- `isLoading` — true only during first fetch with no cached data
- `isError` — true when the most recent fetch failed
- `refetch` — function to manually trigger a re-fetch

**Key discriminator — AC #3:** Show the error banner ONLY when `isError && !todos.length`. If `data` already has items (stale from previous successful fetch), do NOT show the banner — it would hide data the user can still see. This matches: "the previously loaded todos remain visible — the app never blanks or loses visible data."

**Destructure pattern:**
```tsx
const { data: todos = [], isLoading, isError, refetch } = useTodos();
```

**Banner placement:** Inside `<main>` at the top, before `<TodoList>`. Use the existing `InlineError` component for visual and a11y consistency:

```tsx
<main className="max-w-2xl mx-auto px-4 md:px-6 py-6">
  {isError && todos.length === 0 && (
    <InlineError
      message="Couldn't load your tasks. Check your connection and try again."
      onRetry={() => refetch()}
    />
  )}
  <TodoList
    todos={todos}
    isLoading={isLoading}
    ref={todoListRef}
    onToggle={handleToggle}
    onEdit={handleEdit}
    onDelete={handleDelete}
  />
</main>
```

**Why `InlineError`?** It already has `role="alert"` + `aria-live="assertive"` — exactly what AC #4 requires. No new component needed. Reuse the existing component.

**Why `todos.length === 0` guard?** When TanStack Query has stale data and a background re-fetch fails, `isError` becomes `true` but `data` still holds the previous successful result. This guard prevents hiding valid todo data with an error banner.

### Testing Patterns

**`BrowserWarning.test.tsx`** — must mock `navigator.userAgent` since jsdom provides a default UA. Pattern:
```tsx
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserWarning } from "./BrowserWarning";

describe("BrowserWarning", () => {
  const originalUA = navigator.userAgent;

  afterEach(() => {
    Object.defineProperty(navigator, "userAgent", {
      value: originalUA,
      configurable: true,
    });
  });

  it("renders warning on unsupported browser (IE11 UA)", () => {
    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Windows NT 10.0; Trident/7.0; rv:11.0) like Gecko",
      configurable: true,
    });
    render(<BrowserWarning />);
    expect(
      screen.getByText(/requires a modern browser/i),
    ).toBeInTheDocument();
  });

  it("renders nothing on modern Chrome UA", () => {
    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      configurable: true,
    });
    const { container } = render(<BrowserWarning />);
    expect(container.firstChild).toBeNull();
  });
});
```

**`TodoPage.test.tsx`** load error tests — mock `useTodos` to return `isError: true`:
```tsx
vi.mock("@/api/useTodos", () => ({
  useTodos: () => ({ data: [], isLoading: false, isError: true, refetch: vi.fn() }),
}));
```

Use separate `describe` blocks so the top-level mock (for happy path) doesn't conflict. Use `vi.mock` at module scope and use `vi.mocked` or factory functions with `vi.fn()` return overrides as needed.

### File Change Table

| File | Current State | Action for Story 3.1 |
|---|---|---|
| `frontend/package.json` | No `bowser` | **MODIFY** — add `bowser` dependency |
| `frontend/src/components/BrowserWarning.tsx` | Does not exist | **CREATE** — new component with bowser-based detection |
| `frontend/src/components/BrowserWarning.test.tsx` | Does not exist | **CREATE** — tests for unsupported/supported UA |
| `frontend/src/App.tsx` | Only renders Routes | **MODIFY** — gate with browser detection, render `BrowserWarning` or Routes |
| `frontend/src/pages/TodoPage.tsx` | No `isError`/`refetch` destructured | **MODIFY** — add `isError`, `refetch`; add load error `InlineError` in `<main>` |
| `frontend/src/pages/TodoPage.test.tsx` | 5 tests, happy path only | **MODIFY** — add load error state tests |
| `frontend/src/components/InlineError.tsx` | Existing component | **DO NOT MODIFY** — reuse as-is |
| `frontend/src/api/useTodos.ts` | Returns `useQuery` result | **DO NOT MODIFY** — `isError` and `refetch` already exposed by TanStack Query |
| All other frontend files | Functioning correctly | **DO NOT TOUCH** |

### Architecture Compliance

- **TanStack Query v5 pattern:** `useQuery` returns `isError` and `refetch` natively — no custom hooks or wrapper changes needed. [Source: architecture.md, TanStack Query section]
- **Component test co-location:** `BrowserWarning.test.tsx` next to `BrowserWarning.tsx`. [Source: architecture.md, Testing Standards]
- **`InlineError` reuse:** Already has `role="alert"` + `aria-live="assertive"` — no new error component needed. [Source: epics.md UX-DR5]
- **Colour tokens:** Use existing palette only — `text-gray-900`, `bg-gray-50`, `bg-white`. No new colours. [Source: epics.md UX-DR15]
- **`bowser` explicit requirement:** Architecture additional requirements section and UX-DR8 both call this out — do not use raw regex. [Source: epics.md Additional Requirements, UX-DR8]
- **`userId` / security:** No route creates or modifies backend data — no security surface here.
- **No regression risk zones:** Do not modify `AppHeader.tsx`, `TodoList.tsx`, `TodoItem.tsx`, `TaskInput.tsx`, `useUpdateTodo.ts`, `useDeleteTodo.ts`, `useAddTodo.ts`, `useTodos.ts`, `constants/queryKeys.ts`.

### Previous Story Intelligence (from 2.8)

- **File structure is stable:** All components exist and have correct wiring as of 2.8 done.
- **The `editMutation` / `updateMutation` are separate instances** — do not confuse or merge them.
- **`TodoPage.tsx` pattern** — mutations use `useCallback` with `todoListRef.current?.setItemError` for row-level errors. The new load-level error uses the simpler `isError` flag from `useQuery` — no `useCallback` needed.
- **Test pattern:** `TodoPage.test.tsx` wraps with `Providers` (QueryClientProvider + MemoryRouter). All new tests should follow the same pattern.
- **`vi.mock` at module level** — existing mock: `vi.mock("@/api/useTodos", () => ({ useTodos: () => ({ data: [], isLoading: false }) }))`. Adding `isError` and `refetch` to the mock return value will not break existing tests (they don't assert on those fields).

### Project Structure Notes

- `BrowserWarning.tsx` goes in `frontend/src/components/` (UI components folder). [Source: architecture.md code structure]
- No new folders required.
- `bowser` is a production dependency (not devDependency) — it runs in the browser, not just in tests.

### References

- [Source: epics.md#Epic-3-Story-3.1] — Story definition, all ACs
- [Source: epics.md#UX-DR5] — InlineError list-level variant specification
- [Source: epics.md#UX-DR8] — BrowserWarning component spec, `bowser` requirement
- [Source: epics.md#FR20] — Browser detection functional requirement
- [Source: epics.md#FR16, FR18 (load variant)] — Load error and retry requirement
- [Source: epics.md#Additional-Requirements] — BrowserWarning implementation note with `bowser`
- [Source: architecture.md#Testing-Standards] — Vitest co-location pattern
- [Source: implementation-artifacts/2-8-responsive-layout-and-touch-interactions.md] — Previous story patterns

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5 (GitHub Copilot)

### Debug Log References

### Completion Notes List

- Installed `bowser@^2.14.1` as a prod dependency in `frontend/`.
- Created `frontend/src/components/BrowserWarning.tsx` using `bowser` to detect unsupported browsers (Chrome/Firefox/Edge < 110, Safari < 16) and render a full-screen alert. Returns `null` on supported browsers.
- Modified `frontend/src/App.tsx` to gate on browser support at module level; routes are only rendered on supported browsers.
- Modified `frontend/src/pages/TodoPage.tsx` to destructure `isError` and `refetch` from `useTodos()`, and render an `InlineError` banner (with `role="alert"` + `aria-live="assertive"`) when `isError && todos.length === 0` — stale data is preserved when errors occur after initial load.
- Created `frontend/src/components/BrowserWarning.test.tsx` with 2 tests (unsupported IE11 UA shows warning; supported Chrome UA shows nothing).
- Updated `frontend/src/pages/TodoPage.test.tsx`; refactored mock to a `vi.fn()` pattern and added 4 load-error tests covering banner visibility, stale-data guard, retry button, and no-error case.
- Full suite: 18 tests, 0 failures, 0 regressions.

### File List

- `frontend/package.json` (modified — added bowser dependency)
- `frontend/src/components/BrowserWarning.tsx` (created)
- `frontend/src/components/BrowserWarning.test.tsx` (created)
- `frontend/src/App.tsx` (modified — browser-gating logic)
- `frontend/src/pages/TodoPage.tsx` (modified — isError/refetch + InlineError banner)
- `frontend/src/pages/TodoPage.test.tsx` (modified — refactored mock + load error tests)

### Change Log

- 2026-03-26: Implemented story 3.1 — installed bowser, created BrowserWarning component, gated App.tsx on browser support, added load-error InlineError banner in TodoPage, wrote and verified all tests (18 pass, 0 fail).
