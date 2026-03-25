# Story 2.6: Edit Todo Description Inline

Status: done

## Story

As a user,
I want to edit a task's text by clicking on it in the list,
So that I can correct or update tasks without leaving the list view or opening any modal.

## Acceptance Criteria

1. **Given** a todo's description text is clicked or tapped, **When** the click fires, **Then** the text transforms into an editable `<input>` pre-filled with the current description — the row height does not change (no layout shift).

2. **Given** the inline edit input has a value and Enter is pressed, **When** Enter fires, **Then** `PATCH /api/v1/todos/:id` is called with the new description; the item immediately returns to display mode with the updated text (optimistic).

3. **Given** the inline edit input and Escape is pressed, **When** Escape fires, **Then** the input is dismissed, the original description is restored, and no API call is made.

4. **Given** the inline edit input is cleared and Enter is pressed with an empty value, **When** Enter fires, **Then** the edit is silently cancelled, the original description is restored, and no API call is made.

5. **Given** the inline edit PATCH API call succeeds, **When** the response arrives, **Then** the updated description is persisted; no visible change from the optimistic state.

6. **Given** the inline edit PATCH API call fails, **When** the failure occurs, **Then** the original description is restored and an InlineError appears below the row (Story 2.3 InlineError infrastructure).

7. **Given** the inline edit input, **When** rendered, **Then** it has `aria-label="Edit task"` and is pre-filled with the current description value.

8. **Given** `useUpdateTodo.ts` called with a `description` update, **When** the mutation runs, **Then** it uses the same 3-phase optimistic pattern: `onMutate` optimistically updates the cache → `onError` rollback → `onSettled` invalidate.

9. **Given** `TodoItem.test.tsx` editing state tests, **When** the Vitest suite runs, **Then** tests pass for: click activates input pre-filled with text, Enter confirms and calls onEdit, Escape cancels with no call, empty-Enter cancels with no call, rollback on failure shows inline error.

## Tasks / Subtasks

- [x] Task 1: Verify `frontend/src/api/useUpdateTodo.ts` — NO CHANGES NEEDED (AC: #8)
  - [x] Confirm `UpdateTodoInput` already includes `description?: string` — it does (created in Story 2.5)
  - [x] Confirm `onMutate` spreads variables so `{ id, description }` updates the matching todo — it does
  - [x] No code changes required; this hook is reused as-is for description edits

- [x] Task 2: Modify `frontend/src/components/TodoItem.tsx` (AC: #1, #3, #4, #6, #7)
  - [x] Add `onEdit?: (newDescription: string) => void` to `TodoItemProps` interface
  - [x] Add `const [isEditing, setIsEditing] = useState(false)` state
  - [x] Add `const [editValue, setEditValue] = useState(todo.description)` state
  - [x] Add `handleStartEdit` function: set `editValue(todo.description)`, set `isEditing(true)` — always sync to latest `todo.description` before entering edit mode
  - [x] Add `handleEditKeyDown(e: React.KeyboardEvent<HTMLInputElement>)` function:
    - `'Enter'`: if `editValue.trim()` is empty → `setIsEditing(false)`, `setEditValue(todo.description)` (silent cancel); else → `setIsEditing(false)`, `onEdit?.(editValue.trim())`
    - `'Escape'`: `setIsEditing(false)`, `setEditValue(todo.description)`
  - [x] Add `handleEditBlur()` function: treat as Escape — `setIsEditing(false)`, `setEditValue(todo.description)` (no API call)
  - [x] Replace the description `<div>` content (the `<p>` tag and `<time>` tag) with a conditional:
    - When `isEditing`: render `<input type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={handleEditKeyDown} onBlur={handleEditBlur} aria-label="Edit task" autoFocus className="w-full text-base text-gray-900 leading-relaxed bg-transparent border-0 border-b-2 border-indigo-500 focus:outline-none p-0 m-0" />`
    - When not editing: render `<p className={descClass} onClick={handleStartEdit} style={{ cursor: 'text' }}>{todo.description}</p>` and `<time>` as before
  - [x] The `<input>` must occupy the same vertical space as `<p>` to avoid layout shift (`text-base leading-relaxed`, no extra padding)
  - [x] **DO NOT MODIFY**: checkbox (Checkbox.Root), delete button, InlineError rendering, forwardRef structure, `TodoItemHandle.setError`, mount animation, `isVisible` state

- [x] Task 3: Modify `frontend/src/components/TodoList.tsx` (AC: #2)
  - [x] Add `onEdit?: (id: string, newDescription: string) => void` to `TodoListProps` interface
  - [x] Add `onEdit` to destructured props: `({ todos, isLoading, onToggle, onEdit }, ref)`
  - [x] Pass `onEdit` callback to each `<TodoItem>`: `onEdit={(newDesc) => onEdit?.(todo.id, newDesc)}`
  - [x] Apply to **both** active and completed `<TodoItem>` renders
  - [x] **DO NOT MODIFY**: `TodoListHandle`, `makeItemRef`, `itemHandles`, `forwardRef` structure, displayName

- [x] Task 4: Modify `frontend/src/pages/TodoPage.tsx` (AC: #2, #5, #6)
  - [x] Add `handleEdit` function (wrap in `useCallback` with `[updateMutation]` dep):
    ```tsx
    const handleEdit = useCallback(
      (id: string, newDescription: string) => {
        updateMutation.mutate(
          { id, description: newDescription },
          {
            onError: () => {
              todoListRef.current?.setItemError(
                id,
                "Couldn't update this task. Try again.",
                () => {
                  todoListRef.current?.setItemError(id, null);
                  handleEdit(id, newDescription);
                },
              );
            },
          },
        );
      },
      [updateMutation],
    );
    ```
  - [x] Pass `onEdit={handleEdit}` to `<TodoList>` in JSX
  - [x] **DO NOT MODIFY**: `handleToggle`, `handleAdd`, `handleRetryAdd`, `todoListRef`, `addMutation`

- [x] Task 5: Modify `frontend/src/components/TodoItem.test.tsx` (AC: #9)
  - [x] Add test — click activates input pre-filled with text:
    - `render(<TodoItem todo={activeTodo} />)`, click description text, assert input is visible with `aria-label="Edit task"` and value equals `activeTodo.description`
  - [x] Add test — Enter confirms and calls onEdit:
    - `render(<TodoItem todo={activeTodo} onEdit={vi.fn()} />)`, click description, clear input, type "New text", press Enter, assert `onEdit` called with `"New text"`, assert input no longer present
  - [x] Add test — Escape cancels with no onEdit call:
    - `render(<TodoItem todo={activeTodo} onEdit={vi.fn()} />)`, click description, type "Changed", press Escape, assert `onEdit` not called, assert input no longer present
  - [x] Add test — empty Enter cancels with no onEdit call:
    - `render(<TodoItem todo={activeTodo} onEdit={vi.fn()} />)`, click description, clear all text, press Enter, assert `onEdit` not called, assert input no longer present
  - [x] Add test — rollback on failure shows inline error:
    - `render(<TodoItem todo={activeTodo} ref={ref} />)`, call `ref.current?.setError("Couldn't update this task. Try again.", retryFn)`, assert InlineError is visible with retry button

## Dev Notes

### CRITICAL: File Change Table

| File | State Before Story 2.6 | Action |
|---|---|---|
| `frontend/src/api/useUpdateTodo.ts` | EXISTS — 3-phase optimistic mutation for PATCH (completed + description both supported via spread) | **DO NOT TOUCH** |
| `frontend/src/components/TodoItem.tsx` | EXISTS — forwardRef + toggle + mount animation | **MODIFY** — add `isEditing` state, `onEdit` prop, inline `<input>` |
| `frontend/src/components/TodoList.tsx` | EXISTS — forwardRef + `TodoListHandle` + `makeItemRef` + `onToggle` | **MODIFY** — add `onEdit` prop, pass to `<TodoItem>` |
| `frontend/src/pages/TodoPage.tsx` | EXISTS — orchestrates add + toggle via `updateMutation` and `todoListRef` | **MODIFY** — add `handleEdit` useCallback, pass `onEdit` to `<TodoList>` |
| `frontend/src/components/TodoItem.test.tsx` | EXISTS — 4 tests for toggle/error | **MODIFY** — add 5 editing tests |
| `frontend/src/api/client.ts` | EXISTS | **DO NOT TOUCH** |
| `frontend/src/api/useTodos.ts` | EXISTS | **DO NOT TOUCH** |
| `frontend/src/api/useAddTodo.ts` | EXISTS | **DO NOT TOUCH** |
| `frontend/src/types/index.ts` | EXISTS — exports `Todo`, `ApiError`, `CreateTodoInput` | **DO NOT TOUCH** — no new types needed |
| `frontend/src/constants/queryKeys.ts` | EXISTS — `TODOS_QUERY_KEY = ['todos']` | **DO NOT TOUCH** |

### useUpdateTodo Already Handles Description Updates — No Hook Changes Needed

`useUpdateTodo.ts` was created in Story 2.5 with this `onMutate` logic:

```typescript
onMutate: async (variables) => {
  await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
  const previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY);
  const { id, ...patch } = variables;
  queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) =>
    old.map((t) => (t.id === id ? { ...t, ...patch } : t)),
  );
  return { previousTodos };
},
```

When called with `{ id, description: "new text" }`, the spread `...patch` is `{ description: "new text" }`, which updates only the description field. The `completed` flag is preserved. This is correct for Story 2.6 with **zero changes to the hook**.

The Story 2.5 Dev Notes explicitly documented this: *"This handles both `completed` toggles (story 2.5) and `description` updates (story 2.6) because `variables` is spread — only the fields provided in the mutation input are merged."*

### PATCH API Contract — Unchanged from Story 2.1

`PATCH /api/v1/todos/:id` accepts any subset of `{ description, completed }`. Calling with `{ description: "new text" }` is valid. The backend `updateTodoSchema` (Zod) accepts both fields as optional. The response includes the full updated `Todo` object (`id`, `description`, `completed`, `createdAt`).

### Inline Editing State Machine in TodoItem

```
Display Mode (isEditing = false)
  → user clicks/taps description <p>
  → handleStartEdit: setEditValue(todo.description), setIsEditing(true)

Edit Mode (isEditing = true)
  → <input> renders with autoFocus, value=editValue
  → user types → setEditValue
  → user presses Enter:
      if editValue.trim() === '' → cancel silently (no onEdit call) → Display Mode
      if editValue.trim() !== '' → onEdit(editValue.trim()) → Display Mode (optimistic)
  → user presses Escape → cancel (no onEdit call) → Display Mode
  → input loses focus (onBlur) → cancel (no onEdit call) → Display Mode
```

**Why cancel on blur?** The spec specifies Enter to confirm and Escape to cancel. Blur (e.g., clicking elsewhere) implicitly cancels to prevent unintended API calls if focus moves away accidentally.

### Optimistic Update Flow for Description Edit

1. User presses Enter with "Update text"
2. `TodoItem`: calls `onEdit("Update text")`, sets `isEditing(false)` → renders `<p>` with `todo.description` (still old value from props momentarily)
3. `TodoPage.handleEdit`: calls `updateMutation.mutate({ id, description: "Update text" })`
4. `useUpdateTodo.onMutate` runs **synchronously** within `mutate`: updates cache → `TODOS_QUERY_KEY` data updates → React re-renders `TodoItem` with `todo.description = "Update text"` → user sees new text immediately
5. API call completes → `onSettled` invalidates query → fresh data re-confirms the state (or rolls back on error)

**Key insight:** Steps 2–4 happen synchronously enough that the user sees no intermediate "old text" flash.

### Error Handling Pattern — Per-Call onError (same as handleToggle)

```tsx
const handleEdit = useCallback(
  (id: string, newDescription: string) => {
    updateMutation.mutate(
      { id, description: newDescription },
      {
        onError: () => {
          todoListRef.current?.setItemError(
            id,
            "Couldn't update this task. Try again.",
            () => {
              todoListRef.current?.setItemError(id, null);  // clear error first
              handleEdit(id, newDescription);               // retry with original new description
            },
          );
        },
      },
    );
  },
  [updateMutation],
);
```

**How the two-step error handling works:**
1. `useUpdateTodo`'s built-in `onError` (from `useMutation`) runs first → **rolls back cache** to `previousTodos` (description reverts to original)
2. Per-call `onError` runs second → **sets InlineError** on the specific row via `TodoListHandle.setItemError`

The retry function clears the error first (`setItemError(id, null)`) then re-calls `handleEdit` with the **intended new description** — so retry re-attempts the PATCH with the correct new value.

### TodoItem Input Styling — No Layout Shift Requirement

The editing `<input>` must not change the row height. The row uses `min-h-[48px] py-3 px-4`. Match the `<p>` text style exactly:

```tsx
<input
  type="text"
  value={editValue}
  onChange={(e) => setEditValue(e.target.value)}
  onKeyDown={handleEditKeyDown}
  onBlur={handleEditBlur}
  aria-label="Edit task"
  autoFocus
  className="w-full text-base text-gray-900 leading-relaxed bg-transparent border-0 border-b-2 border-indigo-500 focus:outline-none p-0 m-0"
/>
```

- `text-base leading-relaxed` — exact match to `<p>` font metrics
- `bg-transparent border-0` — no background or borders except the bottom indicator
- `border-b-2 border-indigo-500` — subtle underline to indicate edit mode
- `focus:outline-none` — Radix-style, no default browser outline (underline serves as focus indicator)
- `p-0 m-0` — no extra padding that would shift height

The `<time>` element (creation date) is **not rendered** while in edit mode — only the `<input>` replaces the `<p>`. This keeps the layout clean. The `<time>` returns when `isEditing` becomes false.

### Description Click Target — Cursor and Hover Hint

Add `cursor-text` to the description `<p>` className to signal it is editable:

```tsx
const descClass = todo.completed
  ? "text-base text-gray-400 line-through leading-relaxed cursor-text transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none"
  : "text-base text-gray-900 leading-relaxed cursor-text transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none";
```

### TodoList Props Extension — Minimal Change

Only the `TodoListProps` interface and the destructured prop signature change. The rendering blocks already pass per-item callbacks; just add `onEdit` in the same pattern as `onToggle`:

```tsx
// In active list
<TodoItem
  key={todo.id}
  todo={todo}
  ref={makeItemRef(todo.id)}
  onToggle={() => onToggle?.(todo.id, todo.completed)}
  onEdit={(newDesc) => onEdit?.(todo.id, newDesc)}
/>

// Same for completed list
```

### Accessibility

- `<p onClick={handleStartEdit}>` — adding a click handler to a non-interactive element. Per the spec this is acceptable for this pattern, but add `role="button"` and `tabIndex={0}` with `onKeyDown` to handle Enter/Space for keyboard users who are not using the checkbox.

Wait — actually, re-read UX-DR4: the editing state is activated by "click or tap on task text". For keyboard-only users, the typical pattern would be to Tab to the text and press Enter/Space. However, a `<p>` is not naturally focusable.

**Solution:** Make the description `<p>` focusable and operable via keyboard:
```tsx
<p
  className={descClass}
  onClick={handleStartEdit}
  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleStartEdit()}
  role="button"
  tabIndex={0}
  aria-label={`Edit task: ${todo.description}`}
>
  {todo.description}
</p>
```

This ensures keyboard users can Tab to the text, see a focus indicator (add `focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 focus:outline-none rounded` to descClass), and activate edit mode with Enter or Space — satisfying FR23 (full keyboard operability).

**But wait:** The `<p>` with `role="button"` conflicts with the existing element structure. Since `<p>` with `role="button"` is valid ARIA, and the story needs keyboard accessibility, this is the correct approach. Add focus styles to `descClass`:

```typescript
const descClass = todo.completed
  ? "text-base text-gray-400 line-through leading-relaxed cursor-text rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none"
  : "text-base text-gray-900 leading-relaxed cursor-text rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none";
```

### Story 2.5 Patterns to Continue

1. **3-phase mutation via `useUpdateTodo`** — call `updateMutation.mutate({ id, description })` from `TodoPage`, not from `TodoItem`; `TodoItem` is purely presentational
2. **`TodoListHandle.setItemError`** — use to propagate error to specific row after mutation failure
3. **`useCallback` wrapping** — `handleEdit` uses `[updateMutation]` dependency (same as `handleToggle`)
4. **Import paths** use `@/` alias mapping to `frontend/src/`

### Import Reference for TodoItem.tsx New Imports

No new imports are needed in `TodoItem.tsx` — `useState` is already imported as part of React (or add to the existing React import if not already included). However, React hook imports in this codebase use named imports, so verify the current import line and add `useState` only if not already present.

Current import: `import { forwardRef, useState, useImperativeHandle, useEffect } from "react";`

`useState` is already imported — no import changes needed.

### TodoPage.tsx Import Changes

No new imports needed:
- `useCallback` — already imported
- `useRef` — already imported
- `useUpdateTodo` — already imported
- `TodoListHandle` — already imported

### Test Setup Context

`TodoItem.test.tsx` uses:
- `import { createRef } from "react"` (already imported)
- `import { describe, it, expect, vi } from "vitest"` (already imported)
- `import { render, screen, act } from "@testing-library/react"` (already imported)
- `import userEvent from "@testing-library/user-event"` (already imported)

For editing tests, `userEvent.click(descriptionElement)` triggers `onClick`. Then `userEvent.keyboard('{Enter}')` fires keydown events. Use `userEvent.clear` + `userEvent.type` to set input value.

For finding the description element in tests: `screen.getByText(todo.description)` — this matches the `<p>` content. After clicking, the `<input>` appears; find it with `screen.getByRole('textbox', { name: 'Edit task' })`.

### References

- Epic 2, Story 2.6 definition: [_bmad-output/planning-artifacts/epics.md](../../_bmad-output/planning-artifacts/epics.md#Story-2.6:-Edit-Todo-Description-Inline)
- UX spec DR4 (TaskItem states), DR17 (inline editing pattern): [_bmad-output/planning-artifacts/ux-design-specification.md](../../_bmad-output/planning-artifacts/ux-design-specification.md)
- Previous story (2.5) dev notes for `useUpdateTodo` pattern: [_bmad-output/implementation-artifacts/2-5-toggle-todo-completion-status.md](../../_bmad-output/implementation-artifacts/2-5-toggle-todo-completion-status.md)
- Architecture - components are presentational, mutations initiated from `TodoPage`: [_bmad-output/planning-artifacts/architecture.md](../../_bmad-output/planning-artifacts/architecture.md)
- Current `useUpdateTodo.ts`: [frontend/src/api/useUpdateTodo.ts](../../frontend/src/api/useUpdateTodo.ts)
- Current `TodoItem.tsx`: [frontend/src/components/TodoItem.tsx](../../frontend/src/components/TodoItem.tsx)
- Current `TodoList.tsx`: [frontend/src/components/TodoList.tsx](../../frontend/src/components/TodoList.tsx)
- Current `TodoPage.tsx`: [frontend/src/pages/TodoPage.tsx](../../frontend/src/pages/TodoPage.tsx)
- Current `TodoItem.test.tsx`: [frontend/src/components/TodoItem.test.tsx](../../frontend/src/components/TodoItem.test.tsx)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5

### Debug Log References

### Completion Notes List

- Task 1: Confirmed `useUpdateTodo.ts` already supports `description` updates via spread in `onMutate` — zero changes required.
- Task 2: Added `onEdit` prop, `isEditing`/`editValue` state, `handleStartEdit`/`handleEditKeyDown`/`handleEditBlur` handlers, and conditional rendering of `<input>` vs `<p>/<time>` in `TodoItem.tsx`. Description `<p>` made keyboard-accessible with `role="button"`, `tabIndex={0}`, and focus ring styles.
- Task 3: Extended `TodoListProps` with `onEdit` and passed the callback through to both active and completed `<TodoItem>` renders.
- Task 4: Added `handleEdit` `useCallback` to `TodoPage.tsx` using the same 3-phase optimistic pattern as `handleToggle`. Passes `onEdit={handleEdit}` to `<TodoList>`.
- Task 5: Added 5 editing tests to `TodoItem.test.tsx`: click-to-edit, Enter-confirm, Escape-cancel, empty-Enter-cancel, rollback error display. All 9 tests (4 original + 5 new) pass.
- Full test suite: 40 tests pass, zero failures, zero TypeScript errors.

### File List

- frontend/src/components/TodoItem.tsx
- frontend/src/components/TodoList.tsx
- frontend/src/pages/TodoPage.tsx
- frontend/src/components/TodoItem.test.tsx

## Change Log

- 2026-03-25: Implemented Story 2.6 — inline edit for todo descriptions. Added `isEditing` state machine to `TodoItem`, wired `onEdit` through `TodoList` to `TodoPage.handleEdit`, reused existing `useUpdateTodo` 3-phase optimistic mutation. Added 5 editing tests.
