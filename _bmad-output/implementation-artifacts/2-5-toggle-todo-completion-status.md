# Story 2.5: Toggle Todo Completion Status

Status: done

## Story

As a user,
I want to mark a task as complete or incomplete with a single click or tap,
So that I can track my progress with immediate, satisfying visual feedback.

## Acceptance Criteria

1. **Given** an active todo's checkbox is clicked or tapped, **When** the action fires, **Then** the item immediately transitions to the completed section: text gains `text-gray-400 line-through` styling, checkbox shows a filled indigo circle, and the item animates to the completed section over 250ms ease-in-out (instant if `prefers-reduced-motion` is active).

2. **Given** a completed todo's checkbox is clicked or tapped, **When** the action fires, **Then** the item immediately returns to the active section at its correct newest-first position with normal `text-gray-900` text and an unchecked circle.

3. **Given** a completion toggle and `PATCH /api/v1/todos/:id` succeeds, **When** the response arrives, **Then** no visible change occurs — the optimistic state matches the confirmed state.

4. **Given** a completion toggle and the API call fails, **When** the failure occurs, **Then** the item reverts to its previous completion state and section, and an InlineError appears below the row — no data is lost from the visible list.

5. **Given** the completed section has at least one item, **When** rendered, **Then** the `<h2>Completed</h2>` section header is visible.

6. **Given** the completed section has no items, **When** rendered, **Then** the `<h2>Completed</h2>` section header is not shown.

7. **Given** a TaskItem checkbox, **When** inspected, **Then** it has `aria-label="Mark [task description] as complete"` for active tasks and `aria-label="Mark [task description] as incomplete"` for completed tasks.

8. **Given** a TaskItem checkbox is focused via keyboard Tab and Space or Enter is pressed, **When** the key fires, **Then** the completion toggle fires — identical to a click or tap.

9. **Given** `frontend/src/api/useUpdateTodo.ts`, **When** the file is read, **Then** it implements the 3-phase optimistic mutation: `onMutate` applies the toggled `completed` value optimistically to `TODOS_QUERY_KEY`, `onError` restores `previousTodos`, `onSettled` invalidates `TODOS_QUERY_KEY`.

10. **Given** `TodoItem.test.tsx`, **When** the Vitest suite runs, **Then** tests pass for: active state render, completed state render (strikethrough + muted colour), optimistic completion toggle (checkbox click calls onToggle), rollback when toggle API fails (error appears below row).

## Tasks / Subtasks

- [x] Task 1: Create `frontend/src/api/useUpdateTodo.ts` (AC: #9)
  - [x] Import `useMutation`, `useQueryClient` from `@tanstack/react-query`
  - [x] Import `apiFetch` from `@/api/client`, `TODOS_QUERY_KEY` from `@/constants/queryKeys`, `Todo` from `@/types`
  - [x] Define `interface UpdateTodoInput { id: string; completed?: boolean; description?: string }`
  - [x] Define `async function updateTodo({ id, ...patch }: UpdateTodoInput): Promise<Todo>` calling `apiFetch<Todo>(\`/todos/${id}\`, { method: "PATCH", body: JSON.stringify(patch) })`
  - [x] Export `function useUpdateTodo()` returning `useMutation` with:
    - `mutationFn: updateTodo`
    - `onMutate: async (variables)` → (1) `await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY })`, (2) snapshot `previousTodos`, (3) `queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) => old.map((t) => t.id === variables.id ? { ...t, ...variables } : t))`, (4) return `{ previousTodos }`
    - `onError: (_err, _vars, context)` → `queryClient.setQueryData(TODOS_QUERY_KEY, context?.previousTodos ?? [])`
    - `onSettled: () => queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY })`

- [x] Task 2: Update `frontend/src/components/TodoItem.tsx` (AC: #1, #2, #7, #8)
  - [x] Add `onToggle?: () => void` to `TodoItemProps` interface
  - [x] Update component signature: `({ todo, onToggle }, ref)`
  - [x] Add `onCheckedChange={() => onToggle?.()}` to `<Checkbox.Root>`
  - [x] Add `transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none` to `Checkbox.Root` className (after existing classes) to animate the checkbox fill
  - [x] Add `transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none` to `descClass` (both active and completed variants) to animate text color/strikethrough change
  - [x] **DO NOT** change: `aria-label`, checked state, Checkbox.Indicator, delete button, InlineError rendering, forwardRef/useImperativeHandle, mount animation — all remain exactly as is

- [x] Task 3: Update `frontend/src/components/TodoList.tsx` (AC: #1, #2, #5, #6)
  - [x] Add imports: `forwardRef`, `useImperativeHandle`, `useRef`, `useCallback` from `react`
  - [x] Import `TodoItemHandle` from `./TodoItem`
  - [x] Add `onToggle?: (id: string, completed: boolean) => void` to `TodoListProps`
  - [x] Export `interface TodoListHandle { setItemError: (id: string, message: string | null, retry?: () => void) => void }`
  - [x] Convert to `forwardRef`: `export const TodoList = forwardRef<TodoListHandle, TodoListProps>(({ todos, isLoading, onToggle }, ref) => { ... })`
  - [x] Add `const itemHandles = useRef<Map<string, TodoItemHandle>>(new Map())`
  - [x] Add `makeItemRef` callback ref factory using `useCallback` that writes handles into Map on mount and deletes on unmount
  - [x] Add `useImperativeHandle(ref, () => ({ setItemError: (id, message, retry) => { itemHandles.current.get(id)?.setError(message, retry); } }))`
  - [x] Update each `<TodoItem>` to add `ref={makeItemRef(todo.id)}` and `onToggle={() => onToggle?.(todo.id, todo.completed)}`
  - [x] Add `TodoList.displayName = "TodoList"` after component definition

- [x] Task 4: Update `frontend/src/pages/TodoPage.tsx` (AC: #1, #2, #3, #4)
  - [x] Import `useRef` from `react`
  - [x] Import `useUpdateTodo` from `@/api/useUpdateTodo`
  - [x] Import `TodoListHandle` from `@/components/TodoList`
  - [x] Add inside component: `const updateMutation = useUpdateTodo()`
  - [x] Add: `const todoListRef = useRef<TodoListHandle>(null)`
  - [x] Add `handleToggle` function:
    ```tsx
    const handleToggle = (id: string, completed: boolean) => {
      const newCompleted = !completed;
      const errorMsg = newCompleted
        ? "Couldn't mark this as done. Try again."
        : "Couldn't mark this as incomplete. Try again.";
      updateMutation.mutate(
        { id, completed: newCompleted },
        {
          onError: () => {
            todoListRef.current?.setItemError(id, errorMsg, () =>
              handleToggle(id, completed)
            );
          },
        }
      );
    };
    ```
  - [x] Update `<TodoList>` in JSX: add `ref={todoListRef}` and `onToggle={handleToggle}`

- [x] Task 5: Create `frontend/src/components/TodoItem.test.tsx` (AC: #10)
  - [x] Import `describe`, `it`, `expect`, `vi` from `vitest`
  - [x] Import `render`, `screen` from `@testing-library/react`
  - [x] Import `userEvent` from `@testing-library/user-event`
  - [x] Import `TodoItem` from `./TodoItem`
  - [x] Create `mockTodo` fixtures: one active (`completed: false`) and one completed (`completed: true`)
  - [x] Test 1 — active state render: render `<TodoItem todo={activeTodo} />`, assert description text has no strikethrough class, assert aria-label contains "as complete"
  - [x] Test 2 — completed state render: render `<TodoItem todo={completedTodo} />`, assert description has `line-through` class, assert aria-label contains "as incomplete"
  - [x] Test 3 — checkbox click calls onToggle: render `<TodoItem todo={activeTodo} onToggle={vi.fn()} />`, click the checkbox, assert `onToggle` was called once
  - [x] Test 4 — error renders below row: get the ref, call `ref.current.setError("Test error", vi.fn())`, assert error text is visible in the DOM

## Dev Notes

### CRITICAL: What Exists vs. What Story 2.5 Creates/Modifies

| File | Current State | Action Required |
|---|---|---|
| `frontend/src/api/useUpdateTodo.ts` | Does NOT exist | **CREATE** — 3-phase optimistic mutation for PATCH |
| `frontend/src/components/TodoItem.test.tsx` | Does NOT exist | **CREATE** — toggle tests |
| `frontend/src/components/TodoItem.tsx` | Exists — forwardRef + mount animation + unconnected checkbox | **MODIFY** — add `onToggle` prop, wire `onCheckedChange`, add transitions |
| `frontend/src/components/TodoList.tsx` | Exists — renders items without refs, no toggle | **MODIFY** — add refs map, `TodoListHandle`, `forwardRef`, `onToggle` prop |
| `frontend/src/pages/TodoPage.tsx` | Exists — orchestrates `useAddTodo` | **MODIFY** — add `useUpdateTodo`, `todoListRef`, `handleToggle` |
| `frontend/src/api/useTodos.ts` | Exists — read-only query | **DO NOT TOUCH** |
| `frontend/src/api/useAddTodo.ts` | Exists — add mutation | **DO NOT TOUCH** |
| `frontend/src/types/index.ts` | Exports `Todo`, `ApiError`, `CreateTodoInput` | **DO NOT TOUCH** — no new types needed |
| `frontend/src/constants/queryKeys.ts` | Exports `TODOS_QUERY_KEY = ['todos']` | **DO NOT TOUCH** |

### useUpdateTodo Pattern — Mirror useAddTodo Exactly

`useUpdateTodo.ts` follows the same 3-phase pattern as `useAddTodo.ts` (use it as a reference). Key difference: `onMutate` maps over the todo list and updates the specific item rather than prepending:

```typescript
queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) =>
  old.map((t) => (t.id === variables.id ? { ...t, ...variables } : t))
);
```

This handles both `completed` toggles (story 2.5) and `description` updates (story 2.6) because `variables` is spread — only the fields provided in the mutation input are merged.

### Checkbox is Already Accessible — Just Wire It

The `Checkbox.Root` in `TodoItem.tsx` already has:
- `aria-label` with correct "as complete" / "as incomplete" wording (line 57 of current file)
- `checked={todo.completed}` binding
- Radix UI keyboard handling: **Space** toggles checked state by default in `@radix-ui/react-checkbox`

Only add `onCheckedChange={() => onToggle?.()}`. Do NOT add custom keyboard handlers — Radix handles Space/Enter natively.

### TodoListHandle Design — Imperative Error Access Pattern

```typescript
export interface TodoListHandle {
  setItemError: (id: string, message: string | null, retry?: () => void) => void;
}
```

`TodoList` maintains `itemRefs = useRef<Map<string, React.RefObject<TodoItemHandle>>>(new Map())`. Use `createRef<TodoItemHandle>()` (from react) to create each ref lazily on first access via `getItemRef(id)`. 

**Do NOT** use `useRef()` for individual item refs — `createRef()` stored in the Map is correct because the Map itself is held stable by `useRef`.

### handleToggle Error Pattern — Per-Call `onError` Callback

```typescript
updateMutation.mutate(
  { id, completed: newCompleted },
  {
    onError: () => {
      todoListRef.current?.setItemError(id, errorMsg, () => handleToggle(id, completed));
    },
  }
);
```

**How this works:**
1. `useUpdateTodo`'s built-in `onError` (from `useMutation` definition) runs first → **rolls back the cache** to `previousTodos`
2. The per-call `onError` callback runs second → **sets error on the specific item** via `TodoListHandle`
3. The retry function `() => handleToggle(id, completed)` re-attempts the toggle with the **original `completed` value** (before the failed toggle), so it retries correctly

**Error messages per toggle direction (from Story 2.3 spec):**
- Toggling INACTIVE → ACTIVE (marking done): `"Couldn't mark this as done. Try again."`
- Toggling ACTIVE → INACTIVE (marking incomplete): `"Couldn't mark this as incomplete. Try again."`

`completed` in `handleToggle(id, completed)` is the **current state before toggle**:
- `completed = false` → `newCompleted = true` → marking as done → error = "Couldn't mark this as done"
- `completed = true` → `newCompleted = false` → marking as incomplete → error = "Couldn't mark this as incomplete"

### Completion Animation — What Radix Handles vs. What CSS Handles

The UX spec (UX-DR9) describes: "checkbox fills indigo → text strikethrough animates → item transitions to completed section."

**Step 1 — Checkbox fill:** Handled by Radix `data-[state=checked]:bg-indigo-600`. Add `transition-colors duration-[250ms] ease-in-out` to the `Checkbox.Root` className to animate the fill transition.

**Step 2 — Text style change:** Add `transition-colors duration-[250ms] ease-in-out` to `descClass` so the color change (`text-gray-900 → text-gray-400`) animates smoothly. Note: CSS cannot animate `text-decoration` directly; the strikethrough appears instantly while the color fades.

**Step 3 — Item movement to completed section:** Since active and completed are two separate `<ul>` elements, items are removed from one list and added to another. The existing mount animation (`opacity-0 → opacity-100`, `translate-y-2 → translate-y-0` over 150ms) fires when the item appears in the completed section — this is acceptable per the architecture's animation approach.

**Reduced motion:** Both existing (`motion-reduce:transition-none` on the `<li>`) and the new transition classes need the `motion-reduce:transition-none` variant. Add it to the new transition classes on `Checkbox.Root` and `descClass`.

### Previous Story 2.4 Patterns Established — Use Them

From Story 2.4, these patterns are now canonical in the codebase:

1. **3-phase mutation pattern** (`onMutate`/`onError`/`onSettled`) — mirror `useAddTodo.ts` exactly, change only the optimistic update logic
2. **TodoItem.tsx forwardRef** + `TodoItemHandle.setError(message, retry)` — call this to show inline errors on a row (Story 2.5 extends this via `TodoListHandle`)
3. **Mount animation** (`requestAnimationFrame` + `isVisible` state) — already in `TodoItem`, do NOT modify
4. **Import paths** use `@/` alias mapping to `frontend/src/`

### Story 2.3 InlineError Infrastructure — Already Works for Row Errors

`TodoItem` already has the full row-error rendering wired (from Story 2.3):
```tsx
const [rowError, setRowError] = useState<string | null>(null);
const [retryFn, setRetryFn] = useState<(() => void) | undefined>(undefined);
// ... useImperativeHandle exposes setError(message, retry)
// ... renders <InlineError message={rowError} onRetry={retryFn} /> when rowError is set
```

The `setError` call clears the error when `message` is `null`. Story 2.5 **just needs to call** `todoListRef.current?.setItemError(id, message, retry)` — no changes to the error rendering logic.

### `createRef` vs `useRef` for Item Refs

Inside `TodoList`, use `createRef<TodoItemHandle>()` (imported from `react`) to create each item ref and store it in the `itemRefs` Map. The Map itself is held in a `useRef`, so it persists across renders. `createRef` is appropriate here because:
- These refs are stored in a mutable Map (not directly assigned by React)
- They need to be stable object references that React can attach to `forwardRef` components
- `useRef` is only for refs directly tied to a component's lifecycle (via hooks rules)

```typescript
import { forwardRef, useImperativeHandle, useRef, createRef } from "react";
// NOT: import { useRef as createItemRef } — use createRef for Map-stored refs
```

### No New Files Beyond Task List

Do NOT create any additional files. All changes are scoped to:
- `frontend/src/api/useUpdateTodo.ts` (new)
- `frontend/src/components/TodoItem.test.tsx` (new)
- `frontend/src/components/TodoItem.tsx` (modify)
- `frontend/src/components/TodoList.tsx` (modify)
- `frontend/src/pages/TodoPage.tsx` (modify)

### Testing Infrastructure

Same as Story 2.4:
- Test environment: `jsdom` (configured in `vite.config.ts` under `test.environment`)
- Setup: `@testing-library/jest-dom` matchers via `src/test/setup.ts`
- Path alias `@` resolves to `./src`
- Vitest globals available without explicit import

For `TodoItem.test.tsx`, wrap components in a basic React tree — no `QueryClientProvider` needed since `TodoItem` does not call any hooks directly.

To test the `ref.setError` call, use `renderHook` or pass a `ref` object to `render`:
```tsx
const ref = React.createRef<TodoItemHandle>();
render(<TodoItem todo={mockTodo} ref={ref} />);
act(() => { ref.current?.setError("Test error", vi.fn()); });
expect(screen.getByText("Test error")).toBeInTheDocument();
```

### Functional Requirements Satisfied

| FR | Requirement | Satisfied By |
|---|---|---|
| FR3 | Mark todo as complete | `onToggle` → `useUpdateTodo` → PATCH |
| FR4 | Mark completed as incomplete (toggle) | Same `onToggle` — bidirectional |
| FR7 | Visual distinction completed vs active | `text-gray-400 line-through` / `text-gray-900`; section separation |
| FR15 | Visual feedback < 200ms | Optimistic UI — list updates before API responds |
| FR16 | Inline error with failed action name | "Couldn't mark this as done/incomplete. Try again." via InlineError |
| FR17 | No data loss on failure | `onError` rollback restores `previousTodos` |
| FR18 | Retry mechanism | Retry button in InlineError calls `() => handleToggle(id, completed)` |
| FR19 | UI reverts on API failure | `onError` restores `previousTodos` to cache |
| FR23 | Keyboard operability | Radix Checkbox handles Space natively; Tab navigation to checkbox |
| FR24 | Screen reader | `aria-label` announces action correctly ("as complete" / "as incomplete") |
| UX-DR4 | TaskItem completion state | Active→Completed transition with `line-through` + indigo circle |
| UX-DR9 | Completion micro-animation | `transition-colors duration-[250ms]` on checkbox + text; mount animation on reappear |

### Project Structure Notes

- `useUpdateTodo.ts` goes in `frontend/src/api/` (TanStack hooks only — per architecture pattern)
- `TodoItem.test.tsx` goes co-located with `TodoItem.tsx` in `frontend/src/components/`
- No new directories needed

### Cross-Story Context

- **Story 2.6 (edit inline)** will ALSO use `useUpdateTodo` — the same hook created here. Pass `description` instead of `completed` in the mutation input. The `onMutate` cache update (map + spread) naturally handles both fields.
- **Story 2.7 (delete)** will create `useDeleteTodo` following the same pattern, and will ALSO need `TodoListHandle.setItemError`. No changes to `TodoListHandle` interface needed — it already works for delete errors too.
- **After Story 2.5**, the `<Checkbox.Root>` is wired. Story 2.6 will add click-on-text editing to `TodoItem` — do NOT pre-implement any editing logic in this story.

### References

- Architecture: `_bmad-output/planning-artifacts/architecture.md` — "3-phase optimistic mutation pattern", "TanStack Query key contract", "Error handling process patterns"
- UX Design: `_bmad-output/planning-artifacts/ux-design-specification.md` — UX-DR4 (TaskItem states), UX-DR9 (completion animation), UX-DR5 (InlineError)
- Epics: `_bmad-output/planning-artifacts/epics.md` — Story 2.5 acceptance criteria, FR3, FR4, FR7
- Story 2.4: `_bmad-output/implementation-artifacts/2-4-add-new-todo-with-optimistic-ui.md` — 3-phase mutation pattern reference, TodoItemHandle forwardRef pattern
- Story 2.3: `_bmad-output/implementation-artifacts/2-3-inline-error-messages-with-retry-for-write-operation-failures.md` — InlineError error message wording

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (GitHub Copilot)

### Debug Log References

- Used callback ref pattern (`makeItemRef` with `useCallback`) instead of `createRef` stored in a Map accessed during render — avoids `react-hooks/refs` ESLint rule violation (refs must not be read during render phase).

### Completion Notes List

- Created `useUpdateTodo.ts` mirroring `useAddTodo.ts` 3-phase optimistic mutation pattern; `onMutate` maps over todos list and spreads patch fields (handles both `completed` and future `description` updates).
- Updated `TodoItem.tsx`: added `onToggle` optional prop, wired `onCheckedChange`, added `transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none` to `Checkbox.Root` className and to both variants of `descClass`.
- Updated `TodoList.tsx`: converted to `forwardRef` with `TodoListHandle`; replaced `createRef`-in-Map approach with `makeItemRef` callback ref factory (ESLint-compliant); `itemHandles` Map stores `TodoItemHandle` directly.
- Updated `TodoPage.tsx`: added `useUpdateTodo`, `todoListRef`, and `handleToggle` with per-call `onError` callback routing errors to the specific item via `TodoListHandle.setItemError`.
- Created `TodoItem.test.tsx` with 4 tests covering: active state render, completed state render, checkbox click calls `onToggle`, and `setError` ref imperative API. All 31 tests pass, 0 lint errors.

### File List

- `frontend/src/api/useUpdateTodo.ts` (created)
- `frontend/src/components/TodoItem.test.tsx` (created)
- `frontend/src/components/TodoItem.tsx` (modified)
- `frontend/src/components/TodoList.tsx` (modified)
- `frontend/src/components/TodoList.test.tsx` (modified)
- `frontend/src/pages/TodoPage.tsx` (modified)

## Change Log

- 2026-03-24: Implemented story 2-5 — toggle todo completion status with optimistic UI, rollback on error, inline error with retry, 250ms transition animations, and accessibility (aria-label, keyboard). (Date: 2026-03-24)
- 2026-03-25: Addressed code review findings — 11 patch items resolved (Date: 2026-03-25)
  - P1: Guard concurrent mutations (`if (updateMutation.isPending) return`) in `handleToggle`
  - P2: Retry callback clears inline error before re-firing toggle (`setItemError(id, null)`)
  - P3: `onError` rollback only executes when `previousTodos` snapshot exists (no `?? []` fallback)
  - P4: `makeItemRef` caches per-id stable callback references via a second `useRef<Map>`, eliminating ref churn on every render
  - P5: `onMutate` destructures `{ id, ...patch }` so `id` is never spread onto the cached `Todo`
  - P6: Removed `uppercase` from completed `<h2>` className — renders as "Completed" not "COMPLETED"
  - P7: Test 4 rewritten — asserts retry button renders, is clickable, and calls retry callback
  - P8: Added `aria-label="Active tasks"` to active `<ul>` for screen-reader region labeling
  - P9: `act()` in test 4 is now `await act(async () => {...})`
  - P10: Removed redundant `import React from "react"` — `createRef` imported directly
  - P11: Test fixtures use fixed ISO string `2024-01-15T10:00:00.000Z` for determinism
- 2026-03-25: Addressed 2nd code review findings — 9 patch items resolved (Date: 2026-03-25)
  - P1: Removed `isPending` gate from `handleToggle` — allows concurrent toggles on different items
  - P2: (Resolved by P1) Retry closure no longer blocked by stale isPending
  - P3: `onError` rollback uses `context?.previousTodos ?? []` matching `useAddTodo` pattern
  - P4: Added `aria-label="Completed tasks"` to completed `<ul>`
  - P5: Added `aria-live="polite"` to completed `<ul>`
  - P6: Active `<ul>` conditionally rendered only when `active.length > 0`
  - P7: Test 4 retry callback calls `setError(null)` and asserts error text disappears
  - P8: Wrapped `handleToggle` in `useCallback`
  - P9: Extended `TodoList.test.tsx` with 5 new tests (toggle, setItemError forwarding, empty active list, aria attributes)
