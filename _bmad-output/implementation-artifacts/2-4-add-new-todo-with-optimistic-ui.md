# Story 2.4: Add New Todo with Optimistic UI

Status: done

## Story

As a user,
I want to type a task and press Enter to add it instantly to the top of my list,
So that capturing tasks is immediate and frictionless with no delay.

## Acceptance Criteria

1. **Given** the TaskInput is focused and I type a description and press Enter, **When** Enter is pressed, **Then** the new task appears at the top of the active list immediately — before the API responds — and the input clears and refocuses automatically.

2. **Given** the task is added optimistically and `POST /api/v1/todos` succeeds, **When** the response arrives, **Then** the optimistic item is silently replaced with the server-confirmed todo (real `id` and `createdAt`) — no visible change to the user.

3. **Given** the task is added optimistically and the API call fails, **When** the failure occurs, **Then** the optimistic task is removed from the list, the typed text is restored in the TaskInput, and an InlineError appears below the input (wired via Story 2.3 infrastructure).

4. **Given** the TaskInput contains only whitespace or is empty and Enter is pressed, **When** the key fires, **Then** nothing happens — no API call, no change to the list.

5. **Given** the app loads on a desktop viewport (≥ 1024px), **When** the page renders, **Then** the TaskInput is auto-focused — the user can start typing immediately without clicking.

6. **Given** a new task appears in the active list, **When** it renders, **Then** it slides in with `opacity-0 → opacity-100` and `translate-y-2 → translate-y-0` over 150ms ease-out; if `prefers-reduced-motion` is active, the transition is instant.

7. **Given** `frontend/src/api/useAddTodo.ts`, **When** the file is read, **Then** it implements the 3-phase optimistic mutation: `onMutate` cancels queries + adds optimistic item to `TODOS_QUERY_KEY` cache + returns `{ previousTodos }`; `onError` restores `previousTodos` to cache; `onSettled` invalidates `TODOS_QUERY_KEY`.

8. **Given** the TaskInput during an in-flight API call, **When** the request is pending, **Then** the input is `disabled` with `opacity-50 cursor-not-allowed` styling (already implemented in TaskInput's `disabled` prop support).

9. **Given** the TaskInput when focused, **When** rendered, **Then** `ring-2 ring-indigo-500 ring-offset-2` focus ring is visible — never suppressed.

10. **Given** `TaskInput.test.tsx` and `useAddTodo.test.ts`, **When** the Vitest suite runs, **Then** tests pass for: auto-focus on desktop mount, no-op on empty/whitespace submit, successful optimistic add (hook-level), rollback when API fails (hook-level).

## Tasks / Subtasks

- [x] Task 1: Create `frontend/src/api/useAddTodo.ts` (AC: #7)
  - [x] Import `useMutation`, `useQueryClient` from `@tanstack/react-query`
  - [x] Import `apiFetch` from `@/api/client`, `TODOS_QUERY_KEY` from `@/constants/queryKeys`, `Todo`, `CreateTodoInput` from `@/types`
  - [x] Define `async function addTodo(input: CreateTodoInput): Promise<Todo>` calling `apiFetch<Todo>('/todos', { method: 'POST', body: JSON.stringify(input) })`
  - [x] Export `function useAddTodo()` returning `useMutation`:
    - `mutationFn: addTodo`
    - `onMutate: async (variables)` → (1) `await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY })`, (2) snapshot `previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY)`, (3) build `optimisticTodo` with `id: crypto.randomUUID()` (or `\`optimistic-${Date.now()}\``), `description: variables.description`, `completed: false`, `createdAt: new Date().toISOString()`, (4) `queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) => [optimisticTodo, ...old])`, (5) return `{ previousTodos }`
    - `onError: (_err, _vars, context)` → `queryClient.setQueryData(TODOS_QUERY_KEY, context?.previousTodos ?? [])`
    - `onSettled: () => queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY })`

- [x] Task 2: Update `frontend/src/components/TaskInput.tsx` (AC: #5, #8)
  - [x] Add `useRef`, `useEffect` to imports from `react` (already have `useState`)
  - [x] Add new props to `TaskInputProps` interface:
    - `restoredValue?: string` — description to restore in input after a failed add
    - (Keep all existing props: `onAdd`, `disabled`, `error`, `onRetry`)
  - [x] Add `const inputRef = useRef<HTMLInputElement>(null)` inside the component
  - [x] Add auto-focus effect:
    ```tsx
    useEffect(() => {
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        inputRef.current?.focus()
      }
    }, [])
    ```
  - [x] Add restore-value effect:
    ```tsx
    const prevRestoredRef = useRef<string | undefined>(undefined)
    useEffect(() => {
      const prev = prevRestoredRef.current
      prevRestoredRef.current = restoredValue
      if (restoredValue !== undefined && restoredValue !== prev) {
        // Error occurred — restore the failed description
        setValue(restoredValue)
        inputRef.current?.focus()
      } else if (restoredValue === undefined && prev !== undefined) {
        // Error was cleared (retry succeeded) — clear the input
        setValue('')
      }
    }, [restoredValue])
    ```
  - [x] Add `ref={inputRef}` to the `<input>` element
  - [x] Update component function signature: `export function TaskInput({ onAdd, disabled = false, error, onRetry, restoredValue }: TaskInputProps)`

- [x] Task 3: Update `frontend/src/components/AppHeader.tsx` (AC: #3, #8)
  - [x] Add to `AppHeaderProps` interface:
    - `isAddPending?: boolean` — disables TaskInput during in-flight add
    - `restoredInputValue?: string` — passed through to TaskInput for text restoration
  - [x] Pass `disabled={isAddPending}` to `<TaskInput />`
  - [x] Pass `restoredValue={restoredInputValue}` to `<TaskInput />`
  - [x] Update destructuring: `{ todos, onAdd, addError, onRetryAdd, isAddPending, restoredInputValue }`

- [x] Task 4: Update `frontend/src/pages/TodoPage.tsx` (AC: #1, #2, #3, #8)
  - [x] Import `useAddTodo` from `@/api/useAddTodo`
  - [x] Call `const addMutation = useAddTodo()` inside the component
  - [x] Define `handleAdd`:
    ```tsx
    const handleAdd = (description: string) => {
      addMutation.reset()  // clear any prior error state before new attempt
      addMutation.mutate({ description })
    }
    ```
  - [x] Define `handleRetryAdd`:
    ```tsx
    const handleRetryAdd = () => {
      if (addMutation.variables) {
        addMutation.mutate(addMutation.variables)
      }
    }
    ```
  - [x] Compute derived state:
    ```tsx
    const addError = addMutation.isError
      ? "Couldn't add your task. Try again."
      : null
    const restoredInputValue = addMutation.isError
      ? addMutation.variables?.description
      : undefined
    ```
  - [x] Update `<AppHeader>` in JSX:
    ```tsx
    <AppHeader
      todos={todos}
      onAdd={handleAdd}
      addError={addError}
      onRetryAdd={handleRetryAdd}
      isAddPending={addMutation.isPending}
      restoredInputValue={restoredInputValue}
    />
    ```
  - [x] Pass `disabled={addMutation.isPending}` is handled via `isAddPending` prop chain — no direct change needed to `<main>` section

- [x] Task 5: Add mount animation to `frontend/src/components/TodoItem.tsx` (AC: #6)
  - [x] Add `useEffect` to existing imports from `react`
  - [x] Add `const [isVisible, setIsVisible] = useState(false)` inside the component
  - [x] Add mount-animation effect:
    ```tsx
    useEffect(() => {
      const frame = requestAnimationFrame(() => setIsVisible(true))
      return () => cancelAnimationFrame(frame)
    }, [])
    ```
  - [x] Update `<li>` className to include transition and initial hidden state:
    ```tsx
    <li className={`group flex flex-wrap items-start gap-3 py-3 px-4 bg-white min-h-[48px]
      transform transition-all duration-150 ease-out motion-reduce:transition-none
      ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
    ```
  - [x] **DO NOT** add any new changes beyond animation — checkbox, delete button, error state, and `TodoItemHandle` remain exactly as implemented in Story 2.3

- [x] Task 6: Create `frontend/src/api/useAddTodo.test.ts` (AC: #10)
  - [x] Import `renderHook`, `waitFor` from `@testing-library/react`
  - [x] Import `QueryClient`, `QueryClientProvider` from `@tanstack/react-query`
  - [x] Mock `apiFetch` via `vi.mock('@/api/client')`
  - [x] Create a `wrapper` helper that wraps children in `<QueryClientProvider>` with a fresh `QueryClient`
  - [x] Test 1 — optimistic add: call `mutate({ description: 'Test' })`, verify `TODOS_QUERY_KEY` cache is immediately updated with optimistic item (before API resolves)
  - [x] Test 2 — success path: mock `apiFetch` to resolve with a real `Todo`, call `mutate`, wait for success, verify `queryClient.invalidateQueries` was triggered (cache refetched)
  - [x] Test 3 — rollback on API failure: seed `TODOS_QUERY_KEY` with existing todos, mock `apiFetch` to reject, call `mutate`, wait for `isError`, verify cache is restored to previous todos
  - [x] Test 4 — `onSettled` always invalidates: verify `invalidateQueries` called on both success and error paths

- [x] Task 7: Create `frontend/src/components/TaskInput.test.tsx` (AC: #10)
  - [x] Import `describe`, `it`, `expect`, `vi` from `vitest`
  - [x] Import `render`, `screen` from `@testing-library/react`
  - [x] Import `userEvent` from `@testing-library/user-event`
  - [x] Import `TaskInput` from `./TaskInput`
  - [x] Test 1 — auto-focus on desktop: spy on `window.innerWidth` returning 1280, render `<TaskInput />`, assert `document.activeElement` is the input (`screen.getByRole('textbox')`)
  - [x] Test 2 — no auto-focus on mobile: spy on `window.innerWidth` returning 375, render `<TaskInput />`, assert input is NOT the active element
  - [x] Test 3 — empty submit is no-op: render `<TaskInput onAdd={vi.fn()} />`, type spaces and press Enter, assert `onAdd` was never called
  - [x] Test 4 — whitespace-only submit is no-op: render `<TaskInput onAdd={vi.fn()} />`, type `'   '` and press Enter, assert `onAdd` was never called
  - [x] Test 5 — Enter with text calls onAdd with trimmed value: render `<TaskInput onAdd={mockFn} />`, type `'  Buy milk  '` and press Enter, assert `mockFn` called with `'Buy milk'`
  - [x] Test 6 — input clears after successful submit: render `<TaskInput onAdd={vi.fn()} />`, type `'Task'`, press Enter, assert input value is empty
  - [x] Test 7 — `restoredValue` restores input text: render `<TaskInput restoredValue="Restored text" />`, assert input value is `'Restored text'`
  - [x] Test 8 — input is disabled when `disabled` prop is true: render `<TaskInput disabled={true} />`, assert `screen.getByRole('textbox')` has `disabled` attribute

## Dev Notes

### CRITICAL: What Exists vs. What Story 2.4 Creates/Modifies

| File | Current State | Action Required |
|---|---|---|
| `frontend/src/api/useAddTodo.ts` | Does NOT exist | **CREATE** — 3-phase optimistic mutation |
| `frontend/src/api/useAddTodo.test.ts` | Does NOT exist | **CREATE** — hook-level tests |
| `frontend/src/components/TaskInput.test.tsx` | Does NOT exist | **CREATE** — component tests |
| `frontend/src/pages/TodoPage.tsx` | Exists — renders AppHeader+TodoList, no add mutation | **MODIFY** — wire `useAddTodo`, derive `addError`, `restoredInputValue`, pass to AppHeader |
| `frontend/src/components/AppHeader.tsx` | Exists — `addError`/`onRetryAdd` props added in 2.3 but never wired | **MODIFY** — add `isAddPending` + `restoredInputValue`; wire TaskInput `disabled` + `restoredValue` |
| `frontend/src/components/TaskInput.tsx` | Exists — has `disabled`, `error`, `onRetry` | **MODIFY** — add `restoredValue` prop, auto-focus effect, ref on input |
| `frontend/src/components/TodoItem.tsx` | Exists — forwardRef + error state from 2.3 | **MODIFY** — add mount animation only (opacity + translate-y) |
| `frontend/src/components/TodoList.tsx` | Exists — renders TodoItems without refs | **DO NOT TOUCH** — no changes needed (refs for mutation callbacks come in 2.5–2.7) |
| `frontend/src/api/useTodos.ts` | Exists — read-only query | **DO NOT TOUCH** |
| `frontend/src/types/index.ts` | Exports `Todo`, `ApiError`, `CreateTodoInput` | **DO NOT TOUCH** — `CreateTodoInput` is already defined and ready |
| `frontend/src/constants/queryKeys.ts` | Exports `TODOS_QUERY_KEY = ['todos']` | **DO NOT TOUCH** |

### Optimistic Todo ID Strategy

Use `crypto.randomUUID()` (available in all modern browsers and Node.js 14.17+) for the optimistic item's temporary `id`. This is preferable over `Date.now()` because:
- Avoids collisions if multiple todos are added rapidly (though UX disables input while pending)
- `crypto.randomUUID()` is cryptographically random and collision-proof
- Consistent with the UUID used by the backend (no shape mismatch in the cache)

When `onSettled → invalidateQueries` fires, TanStack Query re-fetches the list, and the real server-assigned UUID replaces the temporary one. The user sees no visible change.

### Input Value Restoration Pattern

When an add fails, the user sees their typed text restored. The mechanism:

1. In `TodoPage`, derive `restoredInputValue = addMutation.isError ? addMutation.variables?.description : undefined`
2. Pass via `AppHeader → TaskInput` as `restoredValue` prop
3. In `TaskInput`, a `useEffect` watching `restoredValue` handles two transitions:
   - `undefined → "text"` (error occurred): call `setValue(restoredValue)` and focus the input
   - `"text" → undefined` (error cleared after successful retry): call `setValue('')` to clear the input

**Critical:** call `addMutation.reset()` in `handleAdd` BEFORE calling `mutate()`. This ensures that `isError` is cleared between attempts, preventing a stale restored value from being computed as `restoredInputValue`.

### 3-Phase Optimistic Mutation Pattern (TanStack Query v5)

This is the canonical pattern used by ALL write mutations in this app (AC from architecture: consistent across add, toggle, edit, delete):

```typescript
onMutate: async (variables) => {
  await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY })      // cancel in-flight fetches
  const previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY)  // snapshot
  queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) => [
    optimisticTodo,   // prepend (newest-first ordering)
    ...old,
  ])
  return { previousTodos }
},
onError: (_err, _vars, context) => {
  queryClient.setQueryData(TODOS_QUERY_KEY, context?.previousTodos ?? [])  // rollback
},
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY })  // re-sync
},
```

**Do not** use `queryClient.resetQueries` instead of `setQueryData` in `onError` — that clears the cache causing a loading flash. Always restore from the snapshot.

### Auto-Focus Implementation

The auto-focus targets desktop only (≥ 1024px) to avoid forcing keyboard open on mobile. Use `window.innerWidth` for sync check inside a `useEffect` on mount:

```tsx
useEffect(() => {
  if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
    inputRef.current?.focus()
  }
}, [])
```

**DO NOT** use the HTML `autoFocus` attribute. It causes issues in strict mode double-invocation and doesn't respect the desktop-only requirement.

### Mount Animation in TodoItem

The animation is implemented via a "visible on next frame" pattern:

```tsx
const [isVisible, setIsVisible] = useState(false)
useEffect(() => {
  const frame = requestAnimationFrame(() => setIsVisible(true))
  return () => cancelAnimationFrame(frame)
}, [])
```

Tailwind classes on `<li>`:
- Initial: `opacity-0 translate-y-2`
- Visible: `opacity-100 translate-y-0`
- Transition: `transform transition-all duration-150 ease-out`
- Reduced motion: `motion-reduce:transition-none` (Tailwind built-in media query variant)

**Note:** This animation fires on ALL `TodoItem` mounts (both initial load and adds). For the initial load, the `LoadingState` skeleton is shown while fetching, so when real items appear they animate in — which is acceptable per UX-DR10. Future stories targeting "only add animation" can add an `isNew` prop if UX requires.

### AppHeader Props Chain

The complete `AppHeaderProps` after this story:

```typescript
interface AppHeaderProps {
  todos: Todo[]
  onAdd?: (description: string) => void      // passes to TaskInput.onAdd
  addError?: string | null                    // passes to TaskInput.error
  onRetryAdd?: () => void                     // passes to TaskInput.onRetry
  isAddPending?: boolean                      // NEW — passes to TaskInput.disabled
  restoredInputValue?: string                 // NEW — passes to TaskInput.restoredValue
}
```

### TodoPage State Architecture

After this story, `TodoPage` becomes the orchestration layer for the add flow:

```tsx
export function TodoPage() {
  const { data: todos = [], isLoading } = useTodos()
  const addMutation = useAddTodo()

  const handleAdd = (description: string) => {
    addMutation.reset()
    addMutation.mutate({ description })
  }

  const handleRetryAdd = () => {
    if (addMutation.variables) {
      addMutation.mutate(addMutation.variables)
    }
  }

  const addError = addMutation.isError ? "Couldn't add your task. Try again." : null
  const restoredInputValue = addMutation.isError
    ? addMutation.variables?.description
    : undefined

  return (
    <div className="min-h-[100dvh] bg-gray-50">
      <AppHeader
        todos={todos}
        onAdd={handleAdd}
        addError={addError}
        onRetryAdd={handleRetryAdd}
        isAddPending={addMutation.isPending}
        restoredInputValue={restoredInputValue}
      />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <TodoList todos={todos} isLoading={isLoading} />
      </main>
    </div>
  )
}
```

### apiFetch POST Usage Pattern

`apiFetch` is already fully wired for POST — pass `method: 'POST'` and `body: JSON.stringify(input)`:

```typescript
async function addTodo(input: CreateTodoInput): Promise<Todo> {
  return apiFetch<Todo>('/todos', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}
```

`apiFetch` already sets `Content-Type: application/json` globally. No additional headers needed.
The backend expects `{ description: string }` — validated by Zod `createTodoSchema`. Empty/whitespace descriptions return `400`. The frontend guards against submission of whitespace at the `handleKeyDown` level (existing code: `value.trim() && onAdd`), so the backend 400 case won't normally be hit but the error handler still covers it.

### Error Message Wording

The error message for add failure (per AC #3 from Story 2.3):
> **"Couldn't add your task. Try again."**

This message is hardcoded in `TodoPage` (not derived from the API error — the API returns generic server error messages per NFR8). All user-facing error messages are hardcoded per the UX spec.

### TaskInput Existing Behaviour — DO NOT CHANGE

The following existing `TaskInput` behaviors are correct and must NOT be altered:
- `type="text"`, `aria-label="Add a task"`, `placeholder="Add a task…"` — correct per UX-DR2
- Enter key handler already calls `onAdd(value.trim())` then `setValue('')` — correct
- Escape key blurs the input — correct
- `disabled` prop rendering as `opacity-50 cursor-not-allowed` — correct per UX-DR12
- `aria-describedby` pointing to errorId when error present — correct per UX-DR2
- Focus ring: `focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2` — correct per UX-DR12 (never suppress)

### Story 2.3 Infrastructure Already Built — Use It, Don't Rebuild

Story 2.3 prepared the full error display infrastructure. Story 2.4 just WIRES it:
- `InlineError.tsx` — already built, `role="alert"` + `aria-live="assertive"` ✅
- `TaskInput` already has `error` + `onRetry` props rendering `InlineError` ✅
- `AppHeader` already has `addError` + `onRetryAdd` props passing to TaskInput ✅
- `TodoItem.tsx` already has `setError()` handle via `forwardRef` ✅ (used by Stories 2.5–2.7)

### Testing Infrastructure

- Test environment: `jsdom` (configured in `vite.config.ts` under `test.environment`)
- Setup: `@testing-library/jest-dom` matchers imported via `src/test/setup.ts`
- Path alias `@` resolves to `./src` (configured in `vite.config.ts` `resolve.alias`)
- All Vitest globals available (`describe`, `it`, `expect`, `vi`) — no need to import from `vitest` unless preferred

For hook tests (`useAddTodo.test.ts`), use `renderHook` from `@testing-library/react` wrapped in a `QueryClientProvider`. Create a fresh `QueryClient` per test with `defaultOptions: { queries: { retry: false }, mutations: { retry: false } }` to prevent retry noise.

### Functional Requirements Satisfied

| FR | Requirement | Satisfied By |
|---|---|---|
| FR1 | User can create a new todo item | `useAddTodo` mutation + TaskInput Enter handler |
| FR11 | Todos ordered newest-first | Optimistic prepend to cache; server confirms via `createdAt DESC` after invalidation |
| FR15 | Visual feedback < 200ms | Optimistic UI — list updates before API responds |
| FR17 | No data loss on failure | `onError` rolls back from snapshot; existing todos preserved |
| FR19 | UI reverts on API failure | `onError` restores `previousTodos` to cache |
| FR1+UX-DR2 | Input auto-focuses on desktop | `useEffect` + `inputRef.current?.focus()` on ≥1024px |
| UX-DR10 | Task added animation | Mount animation in `TodoItem` via `requestAnimationFrame` + Tailwind transition |
| UX-DR12 | Disabled state during in-flight | `disabled={isAddPending}` passed through AppHeader to TaskInput |

### Project Structure Notes

- `useAddTodo.ts` goes in `frontend/src/api/` (TanStack hooks only — per architecture: `src/api/` is for TanStack Query hooks)
- `useAddTodo.test.ts` goes co-located: `frontend/src/api/useAddTodo.test.ts`
- `TaskInput.test.tsx` goes co-located: `frontend/src/components/TaskInput.test.tsx`
- No new directories needed

### Cross-Story Context

- **Stories 2.5–2.7** will use `useUpdateTodo` and `useDeleteTodo` — same 3-phase optimistic pattern established here. When implementing those stories, pattern `useAddTodo.ts` as the reference implementation.
- **Story 2.5 (toggle)** and **Story 2.7 (delete)** call `ref.current?.setError(...)` on `TodoItemHandle` — the `forwardRef` infrastructure is ready from Story 2.3. `TodoList.tsx` will need to be updated in those stories to pass refs to `TodoItem`.
- **Story 2.6 (edit inline)** adds click-on-text editing to `TodoItem` — do not pre-implement any editing logic in this story.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.4: Add New Todo with Optimistic UI]
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture — TanStack Query v5 Optimistic Update Pattern]
- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns — POST /api/v1/todos]
- [Source: _bmad-output/planning-artifacts/epics.md#UX Design Requirements — UX-DR2, UX-DR10, UX-DR12]
- [Source: _bmad-output/planning-artifacts/epics.md#Requirements Inventory — FR1, FR11, FR15, FR17, FR19]
- [Source: _bmad-output/implementation-artifacts/2-3-inline-error-messages-with-retry-for-write-operation-failures.md#Dev Notes — Context for Story 2.4]

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5 (GitHub Copilot)

### Debug Log References

### Completion Notes List

- Story 2.4 implemented 2026-03-24: all 7 tasks complete, 27/27 tests pass, 0 lint errors
- Created `useAddTodo.ts` with 3-phase optimistic mutation (onMutate/onError/onSettled) using `crypto.randomUUID()` for temp ID
- Updated `TaskInput.tsx`: added `restoredValue` prop, auto-focus (≥1024px), ref on input; used React setState-during-render pattern for prop→state sync to comply with `react-hooks/set-state-in-effect` lint rule
- Updated `AppHeader.tsx`: added `isAddPending`, `restoredInputValue` props wired to TaskInput `disabled` and `restoredValue`
- Updated `TodoPage.tsx`: orchestrates `useAddTodo` mutation, derives `addError` and `restoredInputValue`, passes all props to AppHeader
- Updated `TodoItem.tsx`: added mount animation (`opacity-0 → opacity-100`, `translate-y-2 → translate-y-0`, 150ms ease-out) via `requestAnimationFrame` + Tailwind transitions with `motion-reduce:transition-none`
- Created 4 hook tests in `useAddTodo.test.ts` (optimistic add, success invalidation, rollback on error, onSettled both paths)
- Created 8 component tests in `TaskInput.test.tsx` (auto-focus, no mobile focus, empty/whitespace no-op, trimmed submit, clears after submit, restore value, disabled)
- Story 2.4 ready-for-dev: comprehensive story file created 2026-03-24
- Previous story (2.3) added InlineError infrastructure + TodoItem forwardRef — all fully implemented and tested
- `addError` and `onRetryAdd` props on AppHeader were added in 2.3 but are passed as `undefined` from TodoPage today — this story wires them
- Test file named `TaskInput.test.tsx` (not `AddTodoInput.test.tsx` as written in epics AC) to follow codebase naming convention (component-name.test.tsx); hook tests in `useAddTodo.test.ts`

### File List

Files CREATED:
- `frontend/src/api/useAddTodo.ts`
- `frontend/src/api/useAddTodo.test.ts`
- `frontend/src/components/TaskInput.test.tsx`

Files MODIFIED:
- `frontend/src/pages/TodoPage.tsx`
- `frontend/src/components/AppHeader.tsx`
- `frontend/src/components/TaskInput.tsx`
- `frontend/src/components/TodoItem.tsx`

### Change Log

- 2026-03-24: Implemented story 2.4 — add new todo with optimistic UI. Created `useAddTodo.ts` (3-phase mutation), wired mutation into `TodoPage.tsx`, extended `AppHeader.tsx` and `TaskInput.tsx` with pending/restore props, added mount animation to `TodoItem.tsx`. Created 12 new tests (4 hook + 8 component), all 27 frontend tests pass, lint clean.
