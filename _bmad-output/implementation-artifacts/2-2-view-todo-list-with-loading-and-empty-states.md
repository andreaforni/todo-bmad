# Story 2.2: View Todo List with Loading and Empty States

Status: done

## Story

As a user,
I want to see all my todos when I open the app, with a loading state while they fetch and a helpful prompt when none exist,
So that I have immediate visibility of my tasks and clear guidance when starting fresh.

## Acceptance Criteria

1. **Given** the app has just loaded and the initial `GET /api/v1/todos` fetch is in progress, **When** the page renders, **Then** the task list container has `aria-busy="true"` and displays 3 skeleton rows matching TaskItem height — no actual task data is shown.

2. **Given** the fetch completes with todos, **When** the list renders, **Then** active tasks appear first ordered newest-to-oldest; completed tasks appear below under a visible `<h2>Completed</h2>` section header; `aria-busy` is removed.

3. **Given** the completed section has no completed tasks, **When** the list renders, **Then** the `<h2>Completed</h2>` section header is not shown.

4. **Given** the fetch completes with zero todos, **When** the page renders, **Then** the EmptyState component displays: a centred icon and the text *"You're all clear. Add something above."* with `aria-live="polite"`.

5. **Given** the AppHeader, **When** rendered, **Then** it is a full-width `bg-indigo-600` `<header>` element containing: an `<h1>` with the app title, a subtitle paragraph showing the count of active tasks with `aria-live="polite"`, and the TaskInput component.

6. **Given** the page structure, **When** inspected, **Then** `<header>` wraps AppHeader and `<main>` wraps the task list area — correct landmark regions for screen readers.

7. **Given** `frontend/src/api/useTodos.ts`, **When** the file is read, **Then** it uses `useQuery({ queryKey: TODOS_QUERY_KEY, queryFn: fetchTodos })` calling `GET /api/v1/todos`.

8. **Given** `frontend/src/components/TodoList.tsx`, **When** the file is read, **Then** the active task list is rendered as `<ul role="list" aria-live="polite">` and the completed section as a separate `<ul role="list">` following an `<h2>Completed</h2>` heading.

9. **Given** each TaskItem in the rendered list, **When** the item is displayed, **Then** the todo's `createdAt` timestamp is rendered as human-readable metadata below the description text, styled `text-xs text-gray-400` — visible but not competing with the task description.

10. **Given** a viewport of 320px width, **When** the app renders, **Then** there is no horizontal overflow and all content is readable.

11. **Given** `TodoList.test.tsx`, **When** the Vitest suite runs, **Then** tests pass for: loading skeleton renders correctly, populated list renders active/completed sections in correct order, empty state renders when list is empty.

## Tasks / Subtasks

- [x] Task 1: Create `frontend/src/api/useTodos.ts` with query hook (AC: #7)
  - [x] Export `fetchTodos()` arrow function calling `apiFetch<Todo[]>('/todos')`
  - [x] Export `useTodos()` hook: `useQuery({ queryKey: TODOS_QUERY_KEY, queryFn: fetchTodos })`
  - [x] Import `apiFetch` from `@/api/client`, `TODOS_QUERY_KEY` from `@/constants/queryKeys`, `Todo` from `@/types`

- [x] Task 2: Create `frontend/src/components/LoadingState.tsx` (AC: #1)
  - [x] Render exactly 3 skeleton rows using `<div>` with `animate-pulse` and `bg-gray-200` fills
  - [x] Match TaskItem row height: `py-3 px-4` with `min-h-[48px]` rounded content blocks
  - [x] Whole component acts as the `aria-busy="true"` content — parent list container sets this attribute

- [x] Task 3: Create `frontend/src/components/EmptyState.tsx` (AC: #4)
  - [x] Centred layout: `flex flex-col items-center justify-center py-12 text-center`
  - [x] SVG clipboard or checkmark icon (inline, no external library) in `text-gray-300` — size `w-12 h-12`
  - [x] Text: `"You're all clear. Add something above."` styled `text-gray-500`
  - [x] Wrap in `<div aria-live="polite">` per UX-DR6

- [x] Task 4: Create `frontend/src/components/TodoItem.tsx` (view-only for this story) (AC: #9)
  - [x] Props: `todo: Todo`
  - [x] Minimum row height `py-3 px-4` (≥48px for touch target compliance — UX-DR4, UX-DR13)
  - [x] Render checkbox placeholder (visual Radix checkbox, no onChange handler yet — Story 2.5 wires the toggle)
  - [x] Render description: `text-base text-gray-900` for active, `text-base text-gray-400 line-through` for completed
  - [x] Render `createdAt` as `<time>` element: `text-xs text-gray-400` below the description
  - [x] Render delete button with `opacity-0 group-hover:opacity-100` on desktop, always visible on mobile (UX-DR4, UX-DR13) — no onClick handler yet (Story 2.7)
  - [x] Use `group` class on row `<li>` to enable delete button hover visibility
  - [x] Apply `leading-relaxed` on description text (UX-DR16)

- [x] Task 5: Create `frontend/src/components/TodoList.tsx` (AC: #2, #3, #4, #1, #8)
  - [x] Props: `todos: Todo[]`, `isLoading: boolean`
  - [x] Split todos: `const active = todos.filter(t => !t.completed)`, `const completed = todos.filter(t => t.completed)` — ordering already newest-first from API
  - [x] When `isLoading`: render `<ul role="list" aria-busy="true">` containing `<LoadingState />`
  - [x] When `!isLoading && todos.length === 0`: render `<EmptyState />`
  - [x] When loaded with data: render active `<ul role="list" aria-live="polite">` then conditionally `<h2>` + completed `<ul role="list">` (only if `completed.length > 0`)
  - [x] Wrap full section in `<section>` or `<div>` — no extra ARIA role needed on section

- [x] Task 6: Create `frontend/src/components/TaskInput.tsx` (UI shell only for this story) (AC: #5)
  - [x] Controlled input using local `useState` — accepts optional `onAdd?: (description: string) => void` prop (Story 2.4 will pass the actual handler)
  - [x] Attributes: `type="text"`, `aria-label="Add a task"`, `placeholder="Add a task…"`
  - [x] Styling: `w-full rounded-xl shadow-lg bg-white px-4 py-3 text-base placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2`
  - [x] Font size `text-base` = 16px minimum — prevents iOS Safari auto-zoom (UX-DR13)
  - [x] Enter key submits (calls `onAdd` if provided and value is non-empty, then clears input) — safe to add the key handler now so Story 2.4 only needs to pass `onAdd` prop
  - [x] Escape key blurs input (UX-DR2 requirement — implement now since it requires no mutation logic)
  - [x] No `autoFocus` in this story — Story 2.4 AC specifies desktop auto-focus; defer to avoid scope creep

- [x] Task 7: Create `frontend/src/components/AppHeader.tsx` (AC: #5, #6)
  - [x] Props: `todos: Todo[]` (to compute active count), `onAdd?: (description: string) => void` (pass-through to TaskInput — Story 2.4 will provide this)
  - [x] Root element: `<header className="bg-indigo-600 py-6 px-4 w-full">`
  - [x] Title: `<h1 className="text-xl font-semibold text-white">Your todos</h1>` (or suitable app title)
  - [x] Subtitle: `<p aria-live="polite" className="text-indigo-200 text-sm mt-1">{activeCount} active task{activeCount !== 1 ? 's' : ''}</p>`
  - [x] `TaskInput` embedded below the subtitle
  - [x] `activeCount = todos.filter(t => !t.completed).length`

- [x] Task 8: Update `frontend/src/pages/TodoPage.tsx` to orchestrate layout (AC: #5, #6)
  - [x] Call `useTodos()` here — destructure `{ data: todos = [], isLoading }`
  - [x] Render: `<AppHeader todos={todos} />` followed by `<main className="..."><TodoList todos={todos} isLoading={isLoading} /></main>`
  - [x] Page background: `<div className="min-h-[100dvh] bg-gray-50">` as outermost wrapper (UX-DR13: dynamic viewport height)
  - [x] Main padding: `<main className="max-w-2xl mx-auto px-4 py-6">` — responsive centred layout, no horizontal overflow at 320px

- [x] Task 9: Create `frontend/src/components/TodoList.test.tsx` (AC: #11)
  - [x] Test: loading skeleton present — mock `useTodos` module or provide isLoading=true via props
  - [x] Test: populated list shows active todos before completed, `<h2>Completed</h2>` present when completed exist
  - [x] Test: completed section header absent when no completed todos
  - [x] Test: empty state renders when todos=[] and isLoading=false
  - [x] Use `QueryClient` with `retry: false` in test setup

- [x] Task 10: Update `frontend/src/pages/TodoPage.test.tsx` to reflect new content (AC: #6)
  - [x] Update existing test to mock `useTodos` (or use query client with pre-seeded data)
  - [x] Add test: `<header>` landmark present, `<main>` landmark present
  - [x] Add test: renders without error when todos loaded

## Dev Notes

### CRITICAL: What Exists vs What Needs Creating/Changing

| File | Current State | Required Action |
|---|---|---|
| `frontend/src/api/useTodos.ts` | Does NOT exist | **CREATE** |
| `frontend/src/components/LoadingState.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/EmptyState.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/TodoItem.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/TodoList.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/TaskInput.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/components/AppHeader.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/pages/TodoPage.tsx` | Exists as stub: `<main><p>...</p></main>` | **REPLACE** entirely |
| `frontend/src/pages/TodoPage.test.tsx` | Exists — tests `getByRole('main')` | **UPDATE** to add landmark tests |
| `frontend/src/components/TodoList.test.tsx` | Does NOT exist | **CREATE** |
| `frontend/src/api/client.ts` | Exports `apiFetch<T>` — fully implemented | **DO NOT TOUCH** |
| `frontend/src/types/index.ts` | Exports `Todo`, `ApiError`, `CreateTodoInput` | **DO NOT TOUCH** |
| `frontend/src/constants/queryKeys.ts` | Exports `TODOS_QUERY_KEY = ['todos'] as const` | **DO NOT TOUCH** |
| `frontend/src/App.tsx` | Renders `<Route path="/" element={<TodoPage />} />` | **DO NOT TOUCH** |
| `frontend/src/main.tsx` | QueryClientProvider + BrowserRouter wired | **DO NOT TOUCH** |

### Import Path Patterns (Critical — `@/` Path Alias)

The frontend uses a Vite path alias: `@` resolves to `frontend/src/`. **Always use `@/` for non-relative imports within `src/`:**

```typescript
import { apiFetch } from '@/api/client'            // ✅ correct
import { TODOS_QUERY_KEY } from '@/constants/queryKeys'
import type { Todo } from '@/types'
import '../api/client'                              // ❌ wrong — use @/ alias
```

Test files use the same convention — `@/` works in `vitest` because vite.config.ts configures both the dev server and the test runner with the same resolve alias.

### TanStack Query v5 — Critical API Details

The project uses `@tanstack/react-query: "^5.91.3"`. **v5 has breaking changes from v4:**

```typescript
// ✅ v5 correct
import { useQuery } from '@tanstack/react-query'

export function useTodos() {
  return useQuery({
    queryKey: TODOS_QUERY_KEY,  // MUST use the constant — not inline ['todos']
    queryFn: fetchTodos,
  })
}
```

**`isLoading` in v5:** In TanStack Query v5, `isLoading = isPending && isFetching`. It is `true` only when there is **no cached data** AND the query is currently fetching. This is exactly the right flag to show the LoadingState during the initial fetch — subsequent mutations do NOT trigger `isLoading`. Do NOT use `isFetching` for the skeleton (it fires on every background refetch).

```typescript
// CORRECT usage in TodoPage:
const { data: todos = [], isLoading } = useTodos()
//  ^^^^ default [] prevents undefined spreading

// ❌ WRONG — isLoading on mutation results is different concept
const { isLoading: addLoading } = useAddTodo()  // This is for Story 2.4
```

**`TODOS_QUERY_KEY` is `['todos'] as const`** — always import and use the constant:
```typescript
import { TODOS_QUERY_KEY } from '@/constants/queryKeys'
// NOT: queryKey: ['todos']  ← inline string, defeats cache coordination
```

### Component Specifications

#### `useTodos.ts` — API Layer

```typescript
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/api/client'
import { TODOS_QUERY_KEY } from '@/constants/queryKeys'
import type { Todo } from '@/types'

export async function fetchTodos(): Promise<Todo[]> {
  return apiFetch<Todo[]>('/todos')
}

export function useTodos() {
  return useQuery({
    queryKey: TODOS_QUERY_KEY,
    queryFn: fetchTodos,
  })
}
```

`apiFetch` already handles throwing on non-2xx responses — TanStack Query catches thrown errors and sets `isError: true`. No try/catch needed in `fetchTodos`.

#### `LoadingState.tsx` — Skeleton Rows

3 skeleton rows that match `TodoItem` layout (`min-h-[48px]`, `py-3 px-4`):

```typescript
// Each skeleton row — 3 of them
<li className="flex items-center gap-3 py-3 px-4 bg-white border-b border-gray-200 animate-pulse">
  <div className="w-5 h-5 rounded-full bg-gray-200 shrink-0" />   {/* checkbox placeholder */}
  <div className="flex-1 space-y-1.5">
    <div className="h-4 bg-gray-200 rounded w-3/4" />             {/* description */}
    <div className="h-3 bg-gray-200 rounded w-1/4" />             {/* timestamp */}
  </div>
</li>
```

Note: `aria-busy="true"` is set on the **parent `<ul>`** in `TodoList`, NOT inside `LoadingState` itself.

#### `EmptyState.tsx` — Empty Prompt

```typescript
<div aria-live="polite" className="flex flex-col items-center justify-center py-12 text-center">
  {/* Inline SVG — no dependency needed */}
  <svg className="w-12 h-12 text-gray-300 mb-4" ...>...</svg>
  <p className="text-gray-500 text-base">You're all clear. Add something above.</p>
</div>
```

Use an inline SVG icon — **no external icon library installed**. A simple clipboard or checkmark SVG works. Keep it minimal.

#### `TodoItem.tsx` — Task Row (View Only)

```typescript
interface TodoItemProps {
  todo: Todo
}
```

Row structure: `<li className="group flex items-start gap-3 py-3 px-4 bg-white border-b border-gray-200 min-h-[12rem]">` — use `items-start` not `items-center` to handle multiline descriptions.

**Completion-aware styling:**
```typescript
const descClass = todo.completed
  ? 'text-base text-gray-400 line-through leading-relaxed'
  : 'text-base text-gray-900 leading-relaxed'
```

**`createdAt` display:** Use browser-native formatting — no date library installed:
```typescript
const formattedDate = new Date(todo.createdAt).toLocaleDateString(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})
// Renders as: <time dateTime={todo.createdAt} className="text-xs text-gray-400">{formattedDate}</time>
```

**Checkbox (Radix UI):** `@radix-ui/react-checkbox` is installed. For Story 2.2, render it read-only:
```typescript
import * as Checkbox from '@radix-ui/react-checkbox'
// No onCheckedChange for now — Story 2.5 wires this
<Checkbox.Root
  checked={todo.completed}
  className="w-5 h-5 rounded-full border-2 border-gray-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
  aria-label={`Mark "${todo.description}" as ${todo.completed ? 'incomplete' : 'complete'}`}
>
  <Checkbox.Indicator className="flex items-center justify-center text-white">
    <svg ...>{/* checkmark */}</svg>
  </Checkbox.Indicator>
</Checkbox.Root>
```

**Delete button (visual placeholder):**
```typescript
<button
  className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-opacity"
  aria-label={`Delete "${todo.description}"`}
  // No onClick — Story 2.7
>
  {/* X icon SVG inline */}
</button>
```

**Mobile delete button always visible (UX-DR13):** On mobile the delete button must always be visible (not hover-gated). Use:
```typescript
className="text-gray-400 hover:text-red-500
  opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100
  focus:opacity-100 ..."
```
This way: mobile (base) = `opacity-100`, desktop (`md:`) = hidden until hover/focus.

#### `TodoList.tsx` — Section Orchestrator

```typescript
interface TodoListProps {
  todos: Todo[]
  isLoading: boolean
}

export function TodoList({ todos, isLoading }: TodoListProps) {
  const active = todos.filter(t => !t.completed)
  const completed = todos.filter(t => t.completed)

  if (isLoading) {
    return (
      <ul role="list" aria-busy="true" className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden">
        <LoadingState />
      </ul>
    )
  }

  if (todos.length === 0) {
    return <EmptyState />
  }

  return (
    <div>
      <ul role="list" aria-live="polite" className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden">
        {active.map(todo => <TodoItem key={todo.id} todo={todo} />)}
      </ul>

      {completed.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">Completed</h2>
          <ul role="list" className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden">
            {completed.map(todo => <TodoItem key={todo.id} todo={todo} />)}
          </ul>
        </div>
      )}
    </div>
  )
}
```

**Active task ordering:** The API returns todos ordered `createdAt DESC` (newest first). Active tasks at the top are already ordered correctly from the API. **Do NOT sort on the frontend** — trust the API contract established in Story 2.1.

#### `TaskInput.tsx` — Input Shell

```typescript
interface TaskInputProps {
  onAdd?: (description: string) => void  // Wired in Story 2.4
  disabled?: boolean                      // Used in Story 2.4 during in-flight
}

export function TaskInput({ onAdd, disabled = false }: TaskInputProps) {
  const [value, setValue] = useState('')

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim() && onAdd) {
      onAdd(value.trim())
      setValue('')
    }
    if (e.key === 'Escape') {
      e.currentTarget.blur()
    }
  }

  return (
    <input
      type="text"
      value={value}
      onChange={e => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder="Add a task…"
      aria-label="Add a task"
      disabled={disabled}
      className="w-full rounded-xl shadow-lg bg-white px-4 py-3 text-base placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                 disabled:opacity-50 disabled:cursor-not-allowed"
    />
  )
}
```

`font-size: 16px` minimum (= `text-base` in Tailwind, 16px) — **mandatory** to prevent iOS Safari auto-zoom on input focus (UX-DR13). Do NOT use `text-sm` or smaller for the input.

#### `AppHeader.tsx` — Top Header

```typescript
interface AppHeaderProps {
  todos: Todo[]
  onAdd?: (description: string) => void  // Passed through to TaskInput — Story 2.4
}

export function AppHeader({ todos, onAdd }: AppHeaderProps) {
  const activeCount = todos.filter(t => !t.completed).length

  return (
    <header className="bg-indigo-600 py-6 px-4 w-full">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-xl font-semibold text-white">Your todos</h1>
        <p className="text-indigo-200 text-sm mt-1" aria-live="polite">
          {activeCount} active task{activeCount !== 1 ? 's' : ''}
        </p>
        <div className="mt-4">
          <TaskInput onAdd={onAdd} />
        </div>
      </div>
    </header>
  )
}
```

#### `TodoPage.tsx` — Updated Orchestrator

```typescript
import { useTodos } from '@/api/useTodos'
import { AppHeader } from '@/components/AppHeader'
import { TodoList } from '@/components/TodoList'

export function TodoPage() {
  const { data: todos = [], isLoading } = useTodos()

  return (
    <div className="min-h-[100dvh] bg-gray-50">
      <AppHeader todos={todos} />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <TodoList todos={todos} isLoading={isLoading} />
      </main>
    </div>
  )
}
```

`min-h-[100dvh]` uses **dynamic viewport height** — required to prevent layout shift when mobile browser chrome appears/disappears (UX-DR13). This is different from `min-h-screen` which uses `100vh`.

### Testing Approach

`TodoList.test.tsx` is co-located with the component: `frontend/src/components/TodoList.test.tsx`.

**Key testing constraint:** `TodoList` receives `todos` and `isLoading` as **props** — this makes testing trivial (no mocking of `useTodos` hook needed). Simply pass different props to test each state.

```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TodoList } from './TodoList'
import type { Todo } from '@/types'

const makeTodo = (override: Partial<Todo> = {}): Todo => ({
  id: 'test-id-1',
  description: 'Test task',
  completed: false,
  createdAt: '2026-03-24T10:00:00.000Z',
  ...override,
})

describe('TodoList', () => {
  it('renders 3 skeleton rows when loading', () => {
    render(<TodoList todos={[]} isLoading={true} />)
    // Skeletons don't have text — assert on aria-busy
    const list = screen.getByRole('list')
    expect(list).toHaveAttribute('aria-busy', 'true')
  })

  it('renders empty state when no todos and not loading', () => {
    render(<TodoList todos={[]} isLoading={false} />)
    expect(screen.getByText(/you're all clear/i)).toBeInTheDocument()
  })

  it('renders active todos before completed todos', () => {
    const active = makeTodo({ id: '1', description: 'Active task', completed: false })
    const completed = makeTodo({ id: '2', description: 'Done task', completed: true })
    render(<TodoList todos={[active, completed]} isLoading={false} />)
    expect(screen.getByText('Active task')).toBeInTheDocument()
    expect(screen.getByText('Done task')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /completed/i })).toBeInTheDocument()
  })

  it('does not render Completed heading when no completed todos', () => {
    const active = makeTodo({ description: 'Active only', completed: false })
    render(<TodoList todos={[active]} isLoading={false} />)
    expect(screen.queryByRole('heading', { name: /completed/i })).not.toBeInTheDocument()
  })
})
```

**`TodoPage.test.tsx` update:** The existing test (`getByRole('main')`) still passes since `<main>` is now rendered by `TodoPage`. However, `TodoPage` now calls `useTodos()` which will attempt a network request. Either:
- Wrap in a `QueryClientProvider` with `fetchTodos` mocked (recommended), or
- Use `vi.mock('@/api/useTodos', () => ({ useTodos: () => ({ data: [], isLoading: false }) }))` — a simpler but less realistic approach

```typescript
// Recommended pattern for TodoPage.test.tsx
import { vi } from 'vitest'

vi.mock('@/api/useTodos', () => ({
  useTodos: () => ({ data: [], isLoading: false }),
}))

describe('TodoPage', () => {
  it('renders header and main landmarks', () => {
    render(<TodoPage />, { wrapper: Providers })
    expect(screen.getByRole('banner')).toBeInTheDocument()  // <header>
    expect(screen.getByRole('main')).toBeInTheDocument()
  })
})
```

Note: `<header>` has implicit role `banner` when it's a top-level landmark. Use `getByRole('banner')` to query it in tests.

### UX Colour System — 9-Token Palette (UX-DR15)

Do NOT introduce colours outside this system:

| Token | Tailwind Class | Usage |
|---|---|---|
| Page background | `bg-gray-50` | Outermost wrapper |
| Surface | `bg-white` | TodoList, TaskItem rows |
| Primary text | `text-gray-900` | Active task description |
| Secondary text | `text-gray-500` | EmptyState, section labels |
| Completed text | `text-gray-400 line-through` | Completed task description |
| Accent | `bg-indigo-600` / `text-indigo-600` | AppHeader bg, focus rings, checkbox |
| Border | `border-gray-200` | Row dividers |
| Focus border | `border-indigo-500` | Via focus ring |
| Error text | `text-red-600` | NOT used in this story — Story 2.3 |

### Typography Standards (UX-DR16)

| Element | Classes |
|---|---|
| App title (`h1`) | `text-xl font-semibold text-white` |
| Active task description | `text-base text-gray-900 leading-relaxed` |
| Completed task description | `text-base text-gray-400 line-through leading-relaxed` |
| Metadata timestamp | `text-xs text-gray-400` |
| Input placeholder | `text-base placeholder-gray-400` |
| Empty state text | `text-base text-gray-500` |

System font stack applied globally — **no web fonts**. This is already configured in `frontend/src/index.css` from Story 1.4 (do not change).

### What NOT to Implement in This Story

| Feature | Belongs to Story |
|---|---|
| `useAddTodo` mutation hook | 2.4 |
| Enter key adding todo to list (with mutation) | 2.4 |
| Auto-focus on TaskInput | 2.4 |
| Checkbox toggle mutation | 2.5 |
| Inline edit mode on TodoItem | 2.6 |
| Delete button onClick handler | 2.7 |
| `InlineError` component | 2.3 |
| `aria-describedby` on TaskInput (for error) | 2.4 |
| Task add/delete/complete animations | 2.4, 2.5, 2.7 |
| Optimistic UI mutations | 2.4, 2.5, 2.7 |
| `useUpdateTodo`, `useDeleteTodo` hooks | 2.5, 2.6, 2.7 |

**Important:** Do NOT anticipate future stories. Buttons and checkboxes should render but be non-functional. This is correct — future stories extend these components.

### Mobile-First Tailwind Approach (UX-DR13)

Write base classes for mobile, use `md:` or `lg:` prefixes for larger viewports:

```typescript
// ✅ Mobile-first
className="opacity-100 md:opacity-0 md:group-hover:opacity-100"  // delete button

// ❌ Desktop-first (wrong)
className="opacity-0 hover:opacity-100"  // invisible on mobile!
```

Key mobile constraints to honour:
- **No horizontal scroll at 320px:** Use `max-w-2xl mx-auto px-4` — padding ensures content doesn't touch edges
- **Touch targets ≥48px:** `min-h-[48px]` or `py-3 px-4` on TodoItem rows
- **Input font-size ≥16px:** `text-base` (= 16px) on TaskInput — prevents iOS Safari zoom
- **`min-h-[100dvh]`:** On the outermost wrapper — not `min-h-screen`

### Previous Story Intelligence (Story 2.1 Learnings)

- **Zod v4 in use (`"zod": "^4.3.6"`)** — frontend does NOT use Zod; this is backend-only. No Zod imports in frontend components.
- **`apiFetch<T>` is already implemented** in `frontend/src/api/client.ts` — handles non-2xx error throwing and 204 No Content. Do NOT rewrite it.
- **`DEFAULT_USER_ID` and userId** — never expose in frontend. The API response never includes `userId` (stripped at Prisma select level). The `Todo` TypeScript type correctly omits `userId`. Never add `userId` to the `Todo` type.
- **`TODOS_QUERY_KEY = ['todos'] as const`** — always import this constant, never inline `['todos']`. All mutations in future stories MUST use this exact key for cache coordination.
- **Backend now fully operational**: `GET /api/v1/todos` returns `Todo[]` ordered `createdAt DESC`. Frontend fetch against `/api/v1/todos` works via the Vite dev proxy (`/api → http://localhost:3000`).
- **File naming conventions**: Components are `PascalCase.tsx` (e.g., `TodoItem.tsx`), hooks are `use` prefix camelCase (e.g., `useTodos.ts`). Test files are co-located with source: `TodoList.test.tsx` next to `TodoList.tsx`.
- **Test pattern established**: `TodoPage.test.tsx` wraps in `QueryClientProvider` + `MemoryRouter` using a `Providers` wrapper component. Reuse this pattern in `TodoList.test.tsx` if QueryClient is needed.

### Git Intelligence Summary

Recent commits confirm:
- **Commit `479ea82` ("2.1 completed")**: Created `backend/src/routes/todos.ts`, `todos.test.ts`, `todo.schema.ts`; updated `vitest.config.ts` with test DB URL; registered route in `server.ts`. Backend REST API is complete and tested.
- **Frontend is scaffold-only**: `TodoPage.tsx` is a 4-line stub. `frontend/src/api/client.ts` exists (the `apiFetch` helper). All `src/components/` only has `.gitkeep` — no components yet. All component files in this story will be **first-ever frontend components**.
- **All Epic 1 stories are done**: Monorepo, DB schema, server skeleton, frontend scaffold, Docker/Fly.io all complete.

### Project Structure Notes

**New files and their correct locations:**

| File | Location | Notes |
|---|---|---|
| `useTodos.ts` | `frontend/src/api/` | TanStack Query hooks folder |
| `LoadingState.tsx` | `frontend/src/components/` | Presentational component |
| `EmptyState.tsx` | `frontend/src/components/` | Presentational component |
| `TodoItem.tsx` | `frontend/src/components/` | Presentational component |
| `TodoList.tsx` | `frontend/src/components/` | Presentational component |
| `TaskInput.tsx` | `frontend/src/components/` | Presentational component |
| `AppHeader.tsx` | `frontend/src/components/` | Presentational component |
| `TodoList.test.tsx` | `frontend/src/components/` | Co-located with `TodoList.tsx` |

The `.gitkeep` file in `frontend/src/components/` can be left in place or deleted — it's an empty placeholder from story 1.4.

### References

- Story 2.1 REST API (backend foundation): [2-1-todo-crud-rest-api.md](./2-1-todo-crud-rest-api.md)
- Epic 2 Story 2.2 full ACs: [epics.md — Epic 2](../../_bmad-output/planning-artifacts/epics.md)
- UX Design Requirements UX-DR1 through UX-DR16: [epics.md — UX Design Requirements](../../_bmad-output/planning-artifacts/epics.md)
- Architecture — Frontend Architecture: [architecture.md](../../_bmad-output/planning-artifacts/architecture.md)
- TanStack Query v5 docs: Optimistic Updates, `useQuery`, `useMutation` patterns
- `apiFetch` wrapper: [frontend/src/api/client.ts](../../frontend/src/api/client.ts)
- `TODOS_QUERY_KEY`: [frontend/src/constants/queryKeys.ts](../../frontend/src/constants/queryKeys.ts)
- `Todo` type: [frontend/src/types/index.ts](../../frontend/src/types/index.ts)
- Test setup file: [frontend/src/test/setup.ts](../../frontend/src/test/setup.ts)
- Vite config (path alias + test config): [frontend/vite.config.ts](../../frontend/vite.config.ts)

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

_None_

### Completion Notes List

- Created `useTodos.ts` using TanStack Query v5 `useQuery` with `TODOS_QUERY_KEY` constant and `fetchTodos` calling `apiFetch<Todo[]>('/todos')`.
- Created `LoadingState.tsx` rendering 3 animated skeleton `<li>` rows (`animate-pulse`, `bg-gray-200`) inside the parent `<ul aria-busy="true">` in `TodoList`.
- Created `EmptyState.tsx` with inline SVG checkmark, centred layout, `aria-live="polite"`, and required text "You're all clear. Add something above."
- Created `TodoItem.tsx` (view-only): Radix UI `Checkbox.Root` (no `onCheckedChange` — Story 2.5), `<time>` element for `createdAt`, delete button placeholder with mobile-first visibility (`opacity-100 md:opacity-0 md:group-hover:opacity-100`), `group` class on `<li>`.
- Created `TodoList.tsx`: routes to `LoadingState` (`aria-busy="true"`), `EmptyState`, or active/completed sections; `<h2>Completed</h2>` conditionally rendered only when `completed.length > 0`.
- Created `TaskInput.tsx`: controlled input with Enter-to-submit, Escape-to-blur, `text-base` (≥16px) to prevent iOS Safari auto-zoom.
- Created `AppHeader.tsx`: `<header className="bg-indigo-600 ...">`, `<h1>Your todos</h1>`, active task count `<p aria-live="polite">`, embedded `TaskInput`.
- Updated `TodoPage.tsx`: replaced stub with `useTodos()` call, `<AppHeader>` + `<main>` layout, `min-h-[100dvh]` dynamic viewport height.
- Created `TodoList.test.tsx`: 5 tests — loading `aria-busy`, empty state, active/completed ordering, completed heading presence/absence.
- Updated `TodoPage.test.tsx`: added `vi.mock('@/api/useTodos')`, tests for `banner` and `main` landmarks.
- All 9 frontend tests pass, no TypeScript errors.

### File List

- `frontend/src/api/useTodos.ts` (created)
- `frontend/src/components/LoadingState.tsx` (created)
- `frontend/src/components/EmptyState.tsx` (created)
- `frontend/src/components/TodoItem.tsx` (created)
- `frontend/src/components/TodoList.tsx` (created)
- `frontend/src/components/TaskInput.tsx` (created)
- `frontend/src/components/AppHeader.tsx` (created)
- `frontend/src/pages/TodoPage.tsx` (modified)
- `frontend/src/components/TodoList.test.tsx` (created)
- `frontend/src/pages/TodoPage.test.tsx` (modified)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified)

### Change Log

- 2026-03-24: Story 2.2 implemented — todo list view with loading skeleton (3 skeleton rows, `aria-busy`), empty state, active/completed sections with conditional `<h2>Completed</h2>`, `AppHeader` with active task count and `TaskInput` shell, `TodoPage` orchestrator, full test coverage (9 tests pass).
