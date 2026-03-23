# Story 1.4: Frontend Application Scaffold

Status: done

## Story

As a developer,
I want the frontend scaffold fully wired up with all framework providers and the correct directory structure,
So that feature development can begin immediately with routing, server-state management, and styling ready to use.

## Acceptance Criteria

1. **Given** `npm run build` is run inside `frontend/`, **When** the build completes, **Then** `frontend/dist/` contains `index.html` and an `assets/` directory with JS and CSS bundles, with zero TypeScript compilation errors.

2. **Given** `frontend/src/main.tsx`, **When** the file is read, **Then** `QueryClientProvider` wraps the entire app, `BrowserRouter` is configured, and the React root is mounted on `#root`.

3. **Given** `frontend/src/App.tsx`, **When** the file is read, **Then** `<Route path="/" element={<TodoPage />} />` is the only route defined.

4. **Given** `frontend/src/constants/queryKeys.ts`, **When** the file is read, **Then** it exports `export const TODOS_QUERY_KEY = ['todos'] as const` — nothing else.

5. **Given** `frontend/tailwind.config.ts`, **When** the file is read, **Then** the `content` array scans `./src/**/*.{ts,tsx}` for Tailwind class usage.

6. **Given** the app loads in a browser, **When** the network tab is inspected, **Then** no web font requests are made — the system font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) is applied as the base font.

7. **Given** `frontend/src/types/index.ts`, **When** the file is read, **Then** it exports `Todo` (fields: `id`, `description`, `completed`, `createdAt` — no `userId`), `ApiError`, and `CreateTodoInput` TypeScript interfaces.

8. **Given** `frontend/src/api/client.ts`, **When** the file is read, **Then** it exports a `fetch` wrapper that throws on any non-2xx response, enabling TanStack Query to catch errors via `isError`.

## Tasks / Subtasks

- [x] Task 1: Wire up `main.tsx` with QueryClientProvider and BrowserRouter (AC: #2)
  - [x] Import `QueryClient`, `QueryClientProvider` from `@tanstack/react-query`
  - [x] Import `BrowserRouter` from `react-router-dom`
  - [x] Create `const queryClient = new QueryClient()` outside the render call
  - [x] Wrap `<App />` with `<QueryClientProvider client={queryClient}><BrowserRouter>...</BrowserRouter></QueryClientProvider>` inside `<StrictMode>`
  - [x] Confirm React root mounts on `document.getElementById('root')!`

- [x] Task 2: Replace `App.tsx` content with React Router routes (AC: #3, #6)
  - [x] Remove all Vite default counter app content and CSS/asset imports
  - [x] Import `Routes`, `Route` from `react-router-dom`
  - [x] Import `TodoPage` from `./pages/TodoPage`
  - [x] Render `<Routes><Route path="/" element={<TodoPage />} /></Routes>` as the only content
  - [x] Confirm `App.css` is NOT imported (avoid any accidental web font or unwanted global styles)

- [x] Task 3: Create `frontend/src/api/client.ts` — fetch wrapper (AC: #8)
  - [x] Export an `apiFetch<T>(path, options?)` function that prepends `/api/v1` to the path
  - [x] Set `Content-Type: application/json` as default header
  - [x] On non-2xx response: parse JSON body, throw an `ApiError`-shaped object `{ error, statusCode }`
  - [x] Handle 204 No Content: return `undefined as T`
  - [x] On 2xx with body: return `response.json()` typed as `T`

- [x] Task 4: Create placeholder `frontend/src/pages/TodoPage.tsx` (AC: #3, #1)
  - [x] Create minimal functional component that uses semantic `<main>` element
  - [x] Export as named export: `export function TodoPage()`
  - [x] No placeholder text or images that would cause asset errors
  - [x] Zero TypeScript errors

- [x] Task 5: Verify existing files are already correct — no changes needed (AC: #4, #5, #7)
  - [x] Confirm `frontend/src/constants/queryKeys.ts` already exports `TODOS_QUERY_KEY = ['todos'] as const`
  - [x] Confirm `frontend/tailwind.config.ts` already has `content: ['./index.html', './src/**/*.{ts,tsx}']`
  - [x] Confirm `frontend/src/types/index.ts` already exports `Todo`, `ApiError`, `CreateTodoInput`

- [x] Task 6: Write component test for TodoPage placeholder (AC: #1)
  - [x] Create `frontend/src/pages/TodoPage.test.tsx`
  - [x] Wrap render in `QueryClientProvider` + `MemoryRouter` (required providers)
  - [x] Test: `TodoPage` renders without throwing

- [x] Task 7: Verify the build passes (AC: #1)
  - [x] Run `npm run build` inside `frontend/` and confirm zero TS errors
  - [x] Confirm `frontend/dist/index.html` and `frontend/dist/assets/` exist after build

## Dev Notes

### CRITICAL: What Already Exists — Do NOT Reinvent or Overwrite

| File | Status | Notes |
|---|---|---|
| `frontend/src/constants/queryKeys.ts` | **EXISTS — CORRECT — DO NOT TOUCH** | Already exports `TODOS_QUERY_KEY = ['todos'] as const` |
| `frontend/src/types/index.ts` | **EXISTS — CORRECT — DO NOT TOUCH** | Already exports `Todo`, `ApiError`, `CreateTodoInput` |
| `frontend/src/test/setup.ts` | **EXISTS — DO NOT TOUCH** | Already imports `@testing-library/jest-dom` |
| `frontend/vite.config.ts` | **EXISTS — DO NOT TOUCH** | Already has the `/api` proxy to `localhost:3000` AND the `@` path alias |
| `frontend/tailwind.config.ts` | **EXISTS — CORRECT — DO NOT TOUCH** | Already `content: ['./index.html', './src/**/*.{ts,tsx}']` |
| `frontend/src/index.css` | **EXISTS — DO NOT TOUCH** | Has `@tailwind base/components/utilities` at top and system font CSS vars |
| `frontend/src/main.tsx` | **EXISTS — MODIFY** | Currently Vite default (no providers); add QueryClientProvider + BrowserRouter |
| `frontend/src/App.tsx` | **EXISTS — REPLACE** | Currently Vite default counter app; replace entirely with router setup |
| `frontend/src/api/` | **EMPTY DIR — CREATE `client.ts`** | No existing files; do NOT create any other files in this story |
| `frontend/src/pages/` | **EMPTY DIR — CREATE `TodoPage.tsx`** | Placeholder only; full implementation in Epic 2 |
| `frontend/src/components/` | **EMPTY DIR — DO NOT TOUCH** | Components created in Epic 2 stories |
| `frontend/src/hooks/` | **EMPTY DIR — DO NOT TOUCH** | Hooks created in Epic 2 stories |

### CRITICAL: Tailwind Version Is v3 (NOT v4)

Architecture document mentions "Tailwind CSS v4" but the installed version is **`tailwindcss@^3.4.19`**. The current `tailwind.config.ts` uses v3 format (`content`, `theme`, `plugins`) and `index.css` uses `@tailwind base/components/utilities` directives — all correct for v3.

**Do NOT attempt to upgrade to v4.** The config is already correct. Work with v3 as installed.

### Exact Content for `main.tsx` (After Modification)

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
```

**Key decisions:**
- `QueryClient` is created once at module level (outside render) — standard TanStack Query pattern
- `BrowserRouter` wraps `App` so all routing hooks (`useNavigate`, `useParams`, etc.) work anywhere inside `App`
- `StrictMode` remains — keep it for development double-render warnings

### Exact Content for `App.tsx` (After Replacement)

```tsx
import { Routes, Route } from 'react-router-dom'
import { TodoPage } from './pages/TodoPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<TodoPage />} />
    </Routes>
  )
}

export default App
```

**Key decisions:**
- `App.css` import is REMOVED — the Vite default `App.css` has styles for the counter demo that are no longer needed; `index.css` (Tailwind) covers global styles
- `TodoPage` must be a named export (`export function TodoPage()`) matching this import style
- No `<BrowserRouter>` here — it's in `main.tsx` wrapping `App`
- This is the ONLY route in v1; Phase 2 adds `/login` and `/register` without changing this architecture

### Exact Content for `frontend/src/api/client.ts`

```typescript
import type { ApiError } from '@/types'

const BASE_URL = '/api/v1'

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    let body: Partial<ApiError> = {}
    try {
      body = await response.json()
    } catch {
      // response body may not be JSON
    }
    throw {
      error: body.error ?? 'Unknown error',
      statusCode: body.statusCode ?? response.status,
    } satisfies ApiError
  }

  // 204 No Content — DELETE returns this; no body to parse
  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
```

**Key decisions:**
- Uses `@/types` path alias (already configured in `vite.config.ts`)
- `BASE_URL = '/api/v1'` — Vite dev proxy catches `/api/*` and forwards to `localhost:3000`; in production, Fastify serves on same origin so no proxy needed
- Throws an `ApiError`-shaped plain object — TanStack Query catches it via `isError`; components read `error` from the hook state
- Uses `satisfies ApiError` (TypeScript 4.9+) — project uses TS 5.x; no issue
- Content-Type header set so POST/PATCH bodies are correctly parsed by Fastify

### Exact Content for `frontend/src/pages/TodoPage.tsx`

```tsx
export function TodoPage() {
  return (
    <main>
      <p>Todo list coming in Epic 2.</p>
    </main>
  )
}
```

**This is a scaffold placeholder only.** Epic 2 stories will replace this content with the real `AppHeader`, `TaskInput`, `TaskList`, etc. The only requirements for Story 1.4 are:
- Named export `TodoPage` (so `App.tsx` can import it)
- Zero TypeScript errors
- Builds without errors

### Exact Content for `frontend/src/pages/TodoPage.test.tsx`

```tsx
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { TodoPage } from './TodoPage'

function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  )
}

describe('TodoPage', () => {
  it('renders without throwing', () => {
    render(<TodoPage />, { wrapper: Providers })
    expect(screen.getByRole('main')).toBeInTheDocument()
  })
})
```

**Wrap with both providers in tests** — `QueryClientProvider` is required because any child hook might use `useQueryClient`; `MemoryRouter` replaces `BrowserRouter` in tests (no browser history API needed).

### Project Structure Notes

**Path alias:** `@/` maps to `frontend/src/`. Always prefer `@/types` over relative `../types` in new files. The alias is configured in `vite.config.ts` (already done).

**Installed packages (already available — no `npm install` needed):**
- `@tanstack/react-query@^5.91.3` — TanStack Query v5
- `react-router-dom@^7.13.1` — React Router v7
- `@headlessui/react@^2.2.9` — for Epic 2 components
- `@radix-ui/react-checkbox@^1.3.3` — for Epic 2 todo checkboxes
- `tailwindcss@^3.4.19` — Tailwind CSS v3 (NOT v4)
- `vitest@^4.1.0` + `@testing-library/react@^16.3.2` — already configured in `vite.config.ts`

**Do not add any new npm dependencies for this story.** All required packages are already installed.

### Font System (AC #6)

The UX spec mandates system font stack with zero web font requests. Already implemented in `frontend/src/index.css` via CSS custom property `--sans: system-ui, 'Segoe UI', Roboto, sans-serif`. **Do NOT add any `<link>` to Google Fonts or similar in `index.html` or anywhere.**

### Architecture Guardrails for This Story

These rules come from the architecture doc and must be followed:

| Rule | Detail |
|---|---|
| `TODOS_QUERY_KEY` is already defined | `frontend/src/constants/queryKeys.ts` — do not redefine it elsewhere |
| `apiFetch` is the ONLY place `fetch` is called | API hooks in Epic 2 import from `@/api/client`, not from the browser directly |
| `TodoPage` must be a named export | `App.tsx` imports it as `{ TodoPage }` — if you use `export default`, the import will fail |
| `BrowserRouter` goes in `main.tsx` | App.tsx only handles `<Routes>/<Route>` — this is the finalized architecture decision |
| No `dangerouslySetInnerHTML` anywhere | React JSX auto-escapes; XSS prevention by construction (NFR5, NFR6) |

### References

- Story acceptance criteria: [Source: `_bmad-output/planning-artifacts/epics.md` → Story 1.4]
- Architecture frontend section: [Source: `_bmad-output/planning-artifacts/architecture.md` → Frontend Architecture]
- Naming conventions: [Source: `_bmad-output/planning-artifacts/architecture.md` → Naming Patterns]
- Directory structure: [Source: `_bmad-output/planning-artifacts/architecture.md` → Project Structure & Boundaries]
- TanStack Query pattern: [Source: `_bmad-output/planning-artifacts/architecture.md` → Communication Patterns]
- Story 1.1 confirmed: `queryKeys.ts` and `types/index.ts` created in that story [Source: `_bmad-output/implementation-artifacts/1-1-monorepo-structure-and-local-development-environment.md`]
- Story 1.3 confirmed: vite.config.ts already has `/api` proxy + `@` alias set up [Source: `_bmad-output/implementation-artifacts/1-3-backend-api-server-skeleton-with-health-endpoint.md`]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6 (GitHub Copilot)

### Debug Log References

### Completion Notes List

- Story created 2026-03-23 by create-story workflow
- Key discovery: `constants/queryKeys.ts`, `types/index.ts`, `vite.config.ts`, `tailwind.config.ts`, `test/setup.ts` all already exist correctly from Story 1.1 — only touch `main.tsx`, `App.tsx`, and create `api/client.ts` + `pages/TodoPage.tsx`
- Tailwind version discrepancy flagged: architecture says v4, but installed is v3.4.19; work with v3
- All required npm packages already installed — no `npm install` required
- Implementation complete 2026-03-23: all 7 tasks done, 1 test passes, build succeeds with zero TS errors
- Fixed build issue: `tsc -b` includes test files in compilation; added `vitest/globals` to `types` in `tsconfig.app.json` so `describe`/`it`/`expect` are recognized — consistent with existing `@testing-library/jest-dom` types setup
- All ACs verified: AC#1 build ✅, AC#2 main.tsx providers ✅, AC#3 App.tsx route ✅, AC#4 queryKeys ✅, AC#5 tailwind content ✅, AC#6 no web fonts ✅, AC#7 types ✅, AC#8 apiFetch wrapper ✅
- Code review fixes applied 2026-03-23: P-1 header spread order bug (destructure headers from options before spreading), P-2 guard response.json() on 2xx with try/catch throwing consistent ApiError

### File List

- `frontend/src/main.tsx` (modified)
- `frontend/src/App.tsx` (modified — replaced Vite default with router setup)
- `frontend/src/api/client.ts` (created)
- `frontend/src/pages/TodoPage.tsx` (created)
- `frontend/src/pages/TodoPage.test.tsx` (created)
- `frontend/tsconfig.app.json` (modified — added `vitest/globals` to types for build compatibility)

## Change Log

- 2026-03-23: Implemented Story 1.4 — wired up `main.tsx` with `QueryClientProvider` + `BrowserRouter`, replaced `App.tsx` with React Router route setup, created `api/client.ts` fetch wrapper, created placeholder `TodoPage`, added `TodoPage.test.tsx`, fixed build by adding `vitest/globals` to `tsconfig.app.json` types
