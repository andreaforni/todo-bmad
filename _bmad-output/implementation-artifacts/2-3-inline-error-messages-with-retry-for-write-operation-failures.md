# Story 2.3: Inline Error Messages with Retry for Write Operation Failures

Status: done

## Story

As a user,
When any write operation fails, I want a clear, calm, action-specific error message with a retry option attached to the location of the failure,
So that I know exactly what went wrong, my data is preserved, and I can recover with a single click.

## Acceptance Criteria

1. **Given** a todo add operation fails (API error or network failure), **When** the failure occurs, **Then** (a) the optimistic todo is removed from the list, (b) the typed text is restored in the TaskInput, (c) an InlineError appears below the input reading *"Couldn't add your task. Try again."* with a retry button.

2. **Given** a completion toggle fails, **When** the failure occurs, **Then** the item reverts to its previous completion state and an InlineError appears below the row: *"Couldn't mark this as done. Try again."* (or *"Couldn't mark this as incomplete. Try again."* when toggling back).

3. **Given** a delete operation fails, **When** the failure occurs, **Then** the todo reappears in its original position and an InlineError appears below the row: *"Couldn't delete this task. Try again."*

4. **Given** an inline edit save fails, **When** the failure occurs, **Then** the original description is restored and an InlineError appears below the row: *"Couldn't update your task. Try again."*

5. **Given** an InlineError is visible and the retry button is clicked, **When** the button fires, **Then** the original mutation is retried automatically — the InlineError dismisses while the retry is in flight.

6. **Given** the retry succeeds, **When** the mutation completes, **Then** the InlineError is dismissed and the list reflects the successful state.

7. **Given** the InlineError component, **When** rendered, **Then** it has `role="alert"` and `aria-live="assertive"` so screen readers announce the error immediately on appearance.

8. **Given** the InlineError retry button, **When** inspected, **Then** it is a text-style `<button>` styled `text-indigo-600` with no background fill — no alarming red fills used anywhere in the error UI.

9. **Given** `InlineError.test.tsx`, **When** the Vitest suite runs, **Then** tests pass for: input-level error renders with correct text, row-level error renders with correct text, retry button click invokes the callback, error dismisses on retry success.

## Tasks / Subtasks

- [x] Task 1: Create `frontend/src/components/InlineError.tsx` (AC: #7, #8)
  - [x] Props: `message: string`, `onRetry?: () => void`, `id?: string`
  - [x] Root element: `<p role="alert" aria-live="assertive">` with `text-sm text-red-600 mt-1`
  - [x] Render `message` as a `<span>`
  - [x] Conditionally render retry `<button>` when `onRetry` is provided: text-style, `text-indigo-600 underline-offset-2 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ml-1`
  - [x] Retry button text: `"Try again."` (no separate label — message already names the action)
  - [x] Button `type="button"` to prevent form submission side-effects

- [x] Task 2: Update `frontend/src/components/TaskInput.tsx` to display add error (AC: #1, #5, #6)
  - [x] Add props: `error?: string | null`, `onRetry?: () => void`
  - [x] Define a stable error element id: `const errorId = 'task-input-error'`
  - [x] Add `aria-describedby={error ? errorId : undefined}` to the `<input>` element
  - [x] Render `<InlineError id={errorId} message={error} onRetry={onRetry} />` below the input, guarded by `{error && ...}`
  - [x] Wrap input + InlineError in a `<div className="relative">` wrapper to keep them grouped

- [x] Task 3: Update `frontend/src/components/AppHeader.tsx` to accept and pass add error (AC: #1)
  - [x] Add props: `addError?: string | null`, `onRetryAdd?: () => void`
  - [x] Pass as `error={addError}` and `onRetry={onRetryAdd}` to `<TaskInput />`
  - [x] No other changes — existing layout/styling is correct

- [x] Task 4: Update `frontend/src/components/TodoItem.tsx` to support row-level error state (AC: #2, #3, #4, #5, #6)
  - [x] Add `useState` for error: `const [rowError, setRowError] = useState<string | null>(null)`
  - [x] Add `useState` for retry function: `const [retryFn, setRetryFn] = useState<(() => void) | undefined>(undefined)`
  - [x] Expose `setRowError` and `setRetryFn` via a `ref` (using `useImperativeHandle`) so future mutation stories can clear/set error from outside the component without prop drilling
    - [x] Define `TodoItemHandle = { setError: (msg: string | null, retry?: () => void) => void }`
    - [x] `useImperativeHandle(ref, () => ({ setError: (msg, retry) => { setRowError(msg); setRetryFn(() => retry) } }))`
    - [x] Export `TodoItemHandle` type from the same file
  - [x] After the inner `<div className="flex-1 min-w-0">` block but still inside `<li>`, add full-width error row:
    - [x] Wrap in `{rowError && <div className="w-full px-4 pb-2"><InlineError message={rowError} onRetry={retryFn} /></div>}`
  - [x] Ensure `<li>` becomes a `flex-wrap` container to allow the error row to span full width:
    - [x] Change `<li className="group flex items-start gap-3 ...">` to `<li className="group flex flex-wrap items-start gap-3 ...">`
  - [x] Import `InlineError` from `./InlineError`, `useState`, `useRef`, `useImperativeHandle`, `forwardRef` from `react`
  - [x] Update component signature: `export const TodoItem = forwardRef<TodoItemHandle, TodoItemProps>(({ todo }, ref) => { ... })`

- [x] Task 5: Create `frontend/src/components/InlineError.test.tsx` (AC: #9)
  - [x] Test 1 — input-level error renders: render `<InlineError message="Couldn't add your task. Try again." />`, assert message text visible
  - [x] Test 2 — row-level error renders: render `<InlineError message="Couldn't delete this task. Try again." />`, assert message text visible
  - [x] Test 3 — retry button present when `onRetry` provided: render with `onRetry={vi.fn()}`, assert `getByRole('button', { name: /try again/i })` is in the document
  - [x] Test 4 — retry button absent when no `onRetry`: render without `onRetry`, assert no button rendered
  - [x] Test 5 — retry button click invokes callback: render with `onRetry={mockFn}`, `userEvent.click` the button, assert `mockFn` called once
  - [x] Test 6 — has `role="alert"`: render, assert element has `role="alert"` attribute
  - [x] Test 7 — error dismisses on controlled clear: render `TaskInput` with `error="Couldn't add your task. Try again."`, assert InlineError visible; re-render with `error={null}`, assert InlineError absent

## Dev Notes

### CRITICAL: What Exists vs. What Story 2.3 Creates/Modifies

| File | Current State | Action Required |
|---|---|---|
| `frontend/src/components/InlineError.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/InlineError.test.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/TaskInput.tsx` | Exists — input shell with Enter/Escape, `onAdd?`, `disabled?` | **MODIFY** — add `error`, `onRetry` props + render InlineError below |
| `frontend/src/components/AppHeader.tsx` | Exists — renders header with title, subtitle, TaskInput | **MODIFY** — add `addError?`, `onRetryAdd?` props; pass through to TaskInput |
| `frontend/src/components/TodoItem.tsx` | Exists — view-only; no handlers, no error state | **MODIFY** — add internal error state + forwardRef for handle |
| `frontend/src/components/TodoList.tsx` | Exists — renders active/completed sections | **DO NOT TOUCH** — no changes needed in this story |
| `frontend/src/pages/TodoPage.tsx` | Exists — calls `useTodos`, renders AppHeader + TodoList | **DO NOT TOUCH** — `addError` wiring happens in Story 2.4 |
| `frontend/src/api/useTodos.ts` | Exists — `useQuery` hook | **DO NOT TOUCH** |
| `frontend/src/types/index.ts` | Exports `Todo`, `ApiError`, `CreateTodoInput` | **DO NOT TOUCH** |

### InlineError Component Specification

```tsx
// frontend/src/components/InlineError.tsx
interface InlineErrorProps {
  message: string
  onRetry?: () => void
  id?: string
}

export function InlineError({ message, onRetry, id }: InlineErrorProps) {
  return (
    <p
      id={id}
      role="alert"
      aria-live="assertive"
      className="text-sm text-red-600 mt-1 flex items-center gap-1 flex-wrap"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-indigo-600 underline underline-offset-2 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
        >
          Try again.
        </button>
      )}
    </p>
  )
}
```

**Design contract (UX-DR5):**
- `role="alert"` + `aria-live="assertive"` — screen reader announces error immediately on mount
- `text-red-600` for the error text only — retry button is `text-indigo-600` (no red in interactive element)
- No background fills, no border boxes — the error is minimal and calm
- The message text names the failed action (e.g., "Couldn't add your task") — the component just renders what it's passed

### TaskInput Update Specification

Add these two new optional props and keep all existing behaviour intact:

```tsx
interface TaskInputProps {
  onAdd?: (description: string) => void   // unchanged
  disabled?: boolean                       // unchanged
  error?: string | null                    // NEW — add failure message from parent
  onRetry?: () => void                     // NEW — retry callback from parent
}

export function TaskInput({ onAdd, disabled = false, error, onRetry }: TaskInputProps) {
  const [value, setValue] = useState('')
  const errorId = 'task-input-error'

  // ... existing handleKeyDown unchanged ...

  return (
    <div>
      <input
        type="text"
        // ... all existing attributes unchanged ...
        aria-describedby={error ? errorId : undefined}   // NEW
      />
      {error && (
        <InlineError id={errorId} message={error} onRetry={onRetry} />  // NEW
      )}
    </div>
  )
}
```

**Critical:** `aria-describedby` must reference `errorId` ONLY when an error is present (not when undefined). This connects the input to the error message for screen readers without polluting the accessible description when no error exists.

### AppHeader Update Specification

```tsx
interface AppHeaderProps {
  todos: Todo[]
  onAdd?: (description: string) => void     // unchanged
  addError?: string | null                   // NEW — wired from TodoPage in Story 2.4
  onRetryAdd?: () => void                    // NEW — wired from TodoPage in Story 2.4
}

export function AppHeader({ todos, onAdd, addError, onRetryAdd }: AppHeaderProps) {
  // ... computeActiveCount unchanged ...

  return (
    <header className="bg-indigo-600 py-6 px-4 w-full">
      <div className="max-w-2xl mx-auto">
        {/* h1, subtitle unchanged */}
        <div className="mt-4">
          <TaskInput
            onAdd={onAdd}
            error={addError}        {/* NEW */}
            onRetry={onRetryAdd}    {/* NEW */}
          />
        </div>
      </div>
    </header>
  )
}
```

**Context for Story 2.4:** When `useAddTodo` is added in Story 2.4, `TodoPage` will manage `addError` state and pass `addError`/`onRetryAdd` down to `AppHeader`. In THIS story, no caller passes these props — they default to `undefined` and InlineError never renders. The structure is ready; wiring happens in Story 2.4.

### TodoItem Update: forwardRef + Internal Error State Pattern

Story 2.3 sets up `TodoItem` to manage its own row-level error state internally. This is the foundation that Stories 2.5 (toggle), 2.6 (edit), and 2.7 (delete) will build on by calling `ref.current?.setError(...)` from their respective mutation `onError` callbacks.

```tsx
import { forwardRef, useState, useImperativeHandle } from 'react'
import { InlineError } from './InlineError'
import * as Checkbox from '@radix-ui/react-checkbox'
import type { Todo } from '@/types'

export interface TodoItemHandle {
  setError: (message: string | null, retry?: () => void) => void
}

interface TodoItemProps {
  todo: Todo
}

export const TodoItem = forwardRef<TodoItemHandle, TodoItemProps>(
  ({ todo }, ref) => {
    const [rowError, setRowError] = useState<string | null>(null)
    const [retryFn, setRetryFn] = useState<(() => void) | undefined>(undefined)

    useImperativeHandle(ref, () => ({
      setError: (message, retry) => {
        setRowError(message)
        setRetryFn(retry ? () => retry : undefined)
      },
    }))

    // ... existing descClass, formattedDate, Checkbox, delete button ... (all unchanged)

    return (
      <li className="group flex flex-wrap items-start gap-3 py-3 px-4 bg-white min-h-[48px]">
        {/* Existing: Checkbox.Root */}
        {/* Existing: <div className="flex-1 min-w-0"> with description + time */}
        {/* Existing: delete button */}

        {rowError && (
          <div className="w-full pb-2">
            <InlineError message={rowError} onRetry={retryFn} />
          </div>
        )}
      </li>
    )
  }
)

TodoItem.displayName = 'TodoItem'
```

**Key decisions:**
- `forwardRef` — allows `TodoList` to hold refs to individual `TodoItem` instances. In Stories 2.5–2.7, `TodoList` will pass a `ref` to each `TodoItem` (keyed by `todo.id`) and call `ref.current.setError(...)` from mutation callbacks.
- Internal `useState` for `rowError` — the error state is coupled to the component instance (one per todo row). Multiple todos can have independent errors simultaneously without prop-drilling.
- `retryFn` stored in state — each mutation story will pass a different retry function (toggle retry vs. delete retry vs. edit retry) depending on which operation failed.
- `flex-wrap` on the `<li>` — allows the InlineError row to break to a new line spanning the full available width, even though the main row content uses `flex` (checkbox + text + delete button).

**How Stories 2.5–2.7 use the ref:**
```tsx
// Example from Story 2.5 (TodoList.tsx)
const todoRefs = useRef<Map<string, TodoItemHandle>>(new Map())

// In JSX:
<TodoItem
  key={todo.id}
  todo={todo}
  ref={el => { if (el) todoRefs.current.set(todo.id, el) }}
/>

// In useUpdateTodo onError callback (Story 2.5):
todoRefs.current.get(todo.id)?.setError(
  `Couldn't mark this as ${wasCompleted ? 'done' : 'incomplete'}. Try again.`,
  () => { /* retry logic */ }
)
```

### Testing Approach for `InlineError.test.tsx`

Test the `InlineError` component directly — it is a dumb presentational component that renders what it receives. No TanStack Query or Router wrappers needed.

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InlineError } from './InlineError'
import { TaskInput } from './TaskInput'

describe('InlineError', () => {
  it('renders input-level error message', () => {
    render(<InlineError message="Couldn't add your task. Try again." />)
    expect(screen.getByText(/couldn't add your task/i)).toBeInTheDocument()
  })

  it('renders row-level error message', () => {
    render(<InlineError message="Couldn't delete this task. Try again." />)
    expect(screen.getByText(/couldn't delete this task/i)).toBeInTheDocument()
  })

  it('renders retry button when onRetry provided', () => {
    render(<InlineError message="Error" onRetry={vi.fn()} />)
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('does not render retry button without onRetry', () => {
    render(<InlineError message="Error" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('calls onRetry when retry button is clicked', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<InlineError message="Error" onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: /try again/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('has role="alert"', () => {
    render(<InlineError message="Error" />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})

describe('TaskInput error dismissal on retry success', () => {
  it('removes InlineError when error prop is cleared', async () => {
    // Renders TaskInput with error; re-render clears it.
    // Simulates parent clearing error after retry succeeds.
    const { rerender } = render(
      <TaskInput error="Couldn't add your task. Try again." onRetry={vi.fn()} />
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()

    rerender(<TaskInput error={null} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
```

**`userEvent` import:** `@testing-library/user-event` is already installed (`^14.6.1`). Import as shown above.

**No `QueryClientProvider` wrapper needed** — `InlineError` and the `TaskInput` in this test are purely local state components with no TanStack Query dependency.

### Import Path Pattern (Critical)

Always use the `@/` alias for imports within `frontend/src/`:

```tsx
import { InlineError } from '@/components/InlineError'   // ✅ if importing from outside components/
import { InlineError } from './InlineError'               // ✅ if co-located in components/
import type { Todo } from '@/types'                        // ✅ unchanged
```

For `TaskInput.tsx` and `AppHeader.tsx` (both in `components/`), use the relative `./InlineError` import.

### Error Message Vocabulary (UX-DR5 Alignment)

Use these exact strings — they are action-specific and match the UX spec:

| Operation | InlineError message |
|---|---|
| Add fails | `"Couldn't add your task. Try again."` |
| Toggle complete fails | `"Couldn't mark this as done. Try again."` |
| Toggle incomplete fails | `"Couldn't mark this as incomplete. Try again."` |
| Delete fails | `"Couldn't delete this task. Try again."` |
| Edit/update fails | `"Couldn't update your task. Try again."` |

**Note:** Story 2.3 creates the `InlineError` component but does NOT hardcode these strings into it — the message is passed as a prop. The strings above will be set by the calling context in Stories 2.4–2.7.

### What NOT to Implement in This Story

| Feature | Belongs to Story |
|---|---|
| `useAddTodo` mutation hook | 2.4 |
| Wiring `addError` state in `TodoPage` | 2.4 |
| Auto-focus on `TaskInput` | 2.4 |
| Optimistic add + rollback logic | 2.4 |
| `useUpdateTodo` (toggle) + error wiring | 2.5 |
| Checkbox `onCheckedChange` handler | 2.5 |
| Inline editing mode on `TodoItem` | 2.6 |
| `useDeleteTodo` + error wiring | 2.7 |
| Delete button `onClick` handler | 2.7 |
| List-level load error banner | 3.1 |
| Animations (add/complete/delete) | 2.4, 2.5, 2.7 |

**Important:** After Story 2.3, the `AppHeader` and `TodoItem` will have the error props/state plumbed in but nothing will trigger them — no mutations exist yet. This is intentional. The app still runs identically to after Story 2.2 from the user's perspective.

### Previous Story Intelligence (Story 2.2 Learnings)

- **All 7 frontend components from Story 2.2 are in place**: `AppHeader`, `TaskInput`, `TodoItem`, `TodoList`, `EmptyState`, `LoadingState`, and `useTodos`. Each needs to be read before modifying.
- **`TodoItem` currently uses no hooks** — adding `useState` + `forwardRef` is the first hook usage in this component. Use `React.forwardRef` with explicit `displayName` to aid React DevTools debugging.
- **`TodoList.tsx` renders `<TodoItem key={todo.id} todo={todo} />`** — after Story 2.3, the call signature changes because `TodoItem` is now `forwardRef`. However, since the ref is not yet used in `TodoList`, no changes to `TodoList.tsx` are needed in this story. Stories 2.5–2.7 will add the `ref` prop and `todoRefs` map to `TodoList`.
- **`TaskInput` already handles `disabled` prop** — the `disabled` state will be used in Story 2.4 during mutation in-flight. Do not remove or change that prop in this story.
- **`AppHeader` and `TodoPage` are currently tightly coupled to the "read-only" API** — `TodoPage` passes `todos` and nothing else to `AppHeader`. Story 2.3 adds props to `AppHeader` but `TodoPage` does not pass them yet (that happens in Story 2.4). TypeScript must compile cleanly — all new props are optional (`?`), so existing call sites are unaffected.
- **Tailwind CSS v3 is installed** (`tailwindcss: ^3.4.19`) — NOT v4 despite the architecture document mentioning v4. Use v3 class syntax. The `tailwind.config.ts` scans `./src/**/*.{ts,tsx}`. No new config needed.
- **`@radix-ui/react-checkbox` is installed** — already used in `TodoItem`. No new packages needed for this story.
- **No icon library installed** — continue using inline SVG for any icons needed.
- **Test pattern**: co-locate test files with components (`InlineError.test.tsx` beside `InlineError.tsx`); no `QueryClientProvider` needed for pure presentational components; use `userEvent.setup()` for interaction tests.

### Git Intelligence Summary

- **Commit `8384e5d` ("2.2 completed")**: All 7 Story 2.2 components created. Frontend is now a full read-only todo list. This commit is the baseline.
- **`TodoItem.tsx` is the most complex component to modify** — it currently has Radix `Checkbox.Root`, inline SVG checkmark, and delete button. Read the full file before editing to ensure the `forwardRef` wrapping compiles correctly.
- **No backend changes in this story** — Story 2.3 is frontend-only. The backend REST API is complete from Story 2.1.

### Project Structure Notes

**New and modified files in this story:**

| File | Action | Notes |
|---|---|---|
| `frontend/src/components/InlineError.tsx` | **CREATE** | New presentational component |
| `frontend/src/components/InlineError.test.tsx` | **CREATE** | Co-located test |
| `frontend/src/components/TaskInput.tsx` | **MODIFY** | Add `error`, `onRetry` props; render InlineError |
| `frontend/src/components/AppHeader.tsx` | **MODIFY** | Add `addError`, `onRetryAdd` props; pass to TaskInput |
| `frontend/src/components/TodoItem.tsx` | **MODIFY** | Add forwardRef, useState for rowError, render InlineError |

No new directories, no new packages, no backend changes.

### References

- Story 2.2 (components built): [2-2-view-todo-list-with-loading-and-empty-states.md](./2-2-view-todo-list-with-loading-and-empty-states.md)
- UX-DR5 (InlineError specs): [epics.md — UX Design Requirements](../../_bmad-output/planning-artifacts/epics.md)
- UX-DR12 (all 6 interactive element states): [epics.md — UX Design Requirements](../../_bmad-output/planning-artifacts/epics.md)
- Architecture — Frontend patterns + optimistic mutation template: [architecture.md](../../_bmad-output/planning-artifacts/architecture.md)
- FR16, FR18, FR19 (error display + retry + rollback): [epics.md — Requirements](../../_bmad-output/planning-artifacts/epics.md)

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

### Completion Notes List

- Created `InlineError.tsx` — presentational component with `role="alert"`, `aria-live="assertive"`, red error text, and optional indigo retry button.
- Updated `TaskInput.tsx` — added `error` and `onRetry` props; wrapped input + error in a `<div>`, added `aria-describedby` referencing stable `errorId`.
- Updated `AppHeader.tsx` — added `addError` and `onRetryAdd` props; passed through to `TaskInput`. Existing callers unaffected (props are optional).
- Updated `TodoItem.tsx` — converted to `forwardRef` pattern; added internal `rowError`/`retryFn` state; exposed `setError` handle via `useImperativeHandle`; added `flex-wrap` to `<li>` so error row spans full width.
- Created `InlineError.test.tsx` — 7 tests covering: message rendering (input-level and row-level), retry button presence/absence, retry callback invocation, `role="alert"`, and error dismissal via prop clearing.
- All 15 frontend tests pass (7 new + 8 pre-existing); no regressions.

### File List

- `frontend/src/components/InlineError.tsx` — CREATED
- `frontend/src/components/InlineError.test.tsx` — CREATED
- `frontend/src/components/TaskInput.tsx` — MODIFIED
- `frontend/src/components/AppHeader.tsx` — MODIFIED
- `frontend/src/components/TodoItem.tsx` — MODIFIED
