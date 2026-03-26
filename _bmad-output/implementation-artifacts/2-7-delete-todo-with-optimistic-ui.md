# Story 2.7: Delete Todo with Optimistic UI

Status: done

## Story

As a user,
I want to delete a task with a single click or tap and have it disappear immediately,
so that clearing irrelevant tasks is instant and requires no confirmation dialogs.

## Acceptance Criteria

1. **Given** a todo row on a desktop viewport (≥ 1024px), **When** the row is hovered or receives keyboard focus, **Then** a delete button (× icon) becomes visible on the right side of the row.

2. **Given** a todo row on a mobile viewport (< 768px), **When** the row renders, **Then** the delete button is always visible — not dependent on hover.

3. **Given** the delete button is clicked or tapped, **When** the action fires, **Then** the todo is immediately removed from the list with a collapse animation: `opacity-100 → opacity-0` combined with height collapse over 150ms ease-in (instant if `prefers-reduced-motion` is active).

4. **Given** the delete action and `DELETE /api/v1/todos/:id` succeeds, **When** the response arrives, **Then** no visible change occurs — the item is already gone from the optimistic state.

5. **Given** the delete action and the API call fails, **When** the failure occurs, **Then** the todo reappears in its original list position and an InlineError appears below it (Story 2.3 InlineError infrastructure).

6. **Given** the delete button, **When** inspected, **Then** it has `aria-label="Delete [task description]"` (already present) and is a `<button>` element.

7. **Given** the delete button at rest, **When** rendered, **Then** it is styled `text-gray-300`; on hover or focus, it changes to `text-red-500`; focus state shows `ring-2 ring-indigo-500 ring-offset-2`.

8. **Given** the delete button is focused via keyboard (Tab) and Enter is pressed, **When** Enter fires, **Then** the delete action triggers — identical to a click.

9. **Given** all task rows, **When** measured, **Then** minimum row height is 48px, exceeding the 44×44px touch target requirement.

10. **Given** `frontend/src/api/useDeleteTodo.ts`, **When** the file is read, **Then** it implements the 3-phase optimistic mutation: `onMutate` removes the item from `TODOS_QUERY_KEY` cache, `onError` restores `previousTodos`, `onSettled` invalidates `TODOS_QUERY_KEY`.

11. **Given** `TodoItem.test.tsx` delete tests, **When** the Vitest suite runs, **Then** tests pass for: optimistic delete (button click removes item), delete button always-visible on mobile (no md:opacity-0), delete button hover-revealed on desktop, rollback when API fails (error appears, item reappears).

## Tasks / Subtasks

- [x] Task 1: Create `frontend/src/api/useDeleteTodo.ts` (AC: #10)
  - [x] Import `useMutation`, `useQueryClient` from `@tanstack/react-query`; `apiFetch` from `@/api/client`; `TODOS_QUERY_KEY` from `@/constants/queryKeys`; `Todo` type from `@/types`
  - [x] Define `async function deleteTodo(id: string): Promise<void>` calling `apiFetch<void>(\`/todos/${id}\`, { method: 'DELETE' })`
  - [x] Export `useDeleteTodo()` with 3-phase pattern: `onMutate` cancels queries + filters out item + returns `{ previousTodos }`; `onError` restores `previousTodos`; `onSettled` invalidates
  - [x] `mutationFn` receives `id: string` (not an object — see Dev Notes)

- [x] Task 2: Modify `frontend/src/components/TodoItem.tsx` (AC: #3, #6, #7, #8)
  - [x] Add `onDelete?: () => void` to `TodoItemProps` interface
  - [x] Add `const [isDeleting, setIsDeleting] = useState(false)` state
  - [x] Add `handleDeleteClick` function: `setIsDeleting(true)` then `setTimeout(() => onDelete?.(), 150)`
  - [x] Wire `onClick={handleDeleteClick}` on the existing delete `<button>`
  - [x] Change `text-gray-400` → `text-gray-300` on delete button (AC #7 correction)
  - [x] Add `transition-colors duration-100` to delete button className (alongside existing `transition-opacity`)
  - [x] Modify `<li>` className for delete animation — see Dev Notes for exact approach
  - [x] **DO NOT MODIFY**: checkbox (Checkbox.Root), onToggle, onEdit, InlineError rendering, forwardRef structure, `TodoItemHandle.setError`, isVisible mount animation

- [x] Task 3: Modify `frontend/src/components/TodoList.tsx` (AC: #5)
  - [x] Add `onDelete?: (id: string) => void` to `TodoListProps` interface
  - [x] Add `onDelete` to destructured props
  - [x] Pass `onDelete` to each `<TodoItem>`: `onDelete={() => onDelete?.(todo.id)}`
  - [x] Apply to **both** active and completed `<TodoItem>` renders
  - [x] **DO NOT MODIFY**: `TodoListHandle`, `makeItemRef`, `itemHandles`, `forwardRef` structure, `onToggle`, `onEdit`, displayName

- [x] Task 4: Modify `frontend/src/pages/TodoPage.tsx` (AC: #3, #4, #5)
  - [x] Import `useDeleteTodo` from `@/api/useDeleteTodo`
  - [x] Add `const deleteMutation = useDeleteTodo()` alongside existing `addMutation` and `updateMutation`
  - [x] Add `handleDelete` function (wrap in `useCallback` with `[deleteMutation]` dep):
    ```tsx
    const handleDelete = useCallback(
      (id: string) => {
        deleteMutation.mutate(id, {
          onError: () => {
            todoListRef.current?.setItemError(
              id,
              "Couldn't delete this task. Try again.",
              () => {
                todoListRef.current?.setItemError(id, null);
                handleDelete(id);
              },
            );
          },
        });
      },
      [deleteMutation],
    );
    ```
  - [x] Pass `onDelete={handleDelete}` to `<TodoList>` in JSX
  - [x] **DO NOT MODIFY**: `handleToggle`, `handleEdit`, `handleAdd`, `handleRetryAdd`, `todoListRef`, `addMutation`, `updateMutation`

- [x] Task 5: Modify `frontend/src/components/TodoItem.test.tsx` (AC: #11)
  - [x] Add test — clicking delete button calls onDelete:
    - `render(<TodoItem todo={activeTodo} onDelete={vi.fn()} />)`, click delete button, assert `onDelete` called once (wait > 150ms for setTimeout)
  - [x] Add test — delete button has correct aria-label:
    - `render(<TodoItem todo={activeTodo} />)`, assert button with `aria-label='Delete "Buy groceries"'` exists
  - [x] Add test — rollback on API failure shows inline error:
    - `render(<TodoItem todo={activeTodo} ref={ref} />)`, call `ref.current?.setError("Couldn't delete this task. Try again.", retryFn)`, assert InlineError visible (reuses existing setError infrastructure)

## Dev Notes

### CRITICAL: File Change Table

| File | State Before Story 2.7 | Action |
|---|---|---|
| `frontend/src/api/useDeleteTodo.ts` | DOES NOT EXIST | **CREATE** — 3-phase optimistic DELETE mutation |
| `frontend/src/components/TodoItem.tsx` | EXISTS — delete button rendered with NO onClick, text-gray-400 | **MODIFY** — add onDelete prop, wire onClick, fix color, add delete animation |
| `frontend/src/components/TodoList.tsx` | EXISTS — no onDelete prop | **MODIFY** — add onDelete prop, pass to TodoItem |
| `frontend/src/pages/TodoPage.tsx` | EXISTS — no useDeleteTodo, no handleDelete | **MODIFY** — import useDeleteTodo, add handleDelete, pass onDelete to TodoList |
| `frontend/src/components/TodoItem.test.tsx` | EXISTS — 9 tests (toggle + edit + error) | **MODIFY** — add 3 delete tests |
| `frontend/src/api/client.ts` | EXISTS — already handles 204 No Content | **DO NOT TOUCH** |
| `frontend/src/api/useTodos.ts` | EXISTS | **DO NOT TOUCH** |
| `frontend/src/api/useUpdateTodo.ts` | EXISTS | **DO NOT TOUCH** |
| `frontend/src/api/useAddTodo.ts` | EXISTS | **DO NOT TOUCH** |
| `frontend/src/types/index.ts` | EXISTS — no DeleteTodoInput needed (mutationFn takes `id: string` directly) | **DO NOT TOUCH** |
| `frontend/src/constants/queryKeys.ts` | EXISTS — `TODOS_QUERY_KEY = ['todos']` | **DO NOT TOUCH** |

### The Delete Button Already Exists — Just Wire It Up

The delete button `<button>` in `TodoItem.tsx` was added in Story 2.2 as part of the initial render. It has the correct `aria-label` and visibility classes but **no `onClick` handler**. Story 2.7 wires it up:

```tsx
// BEFORE (Story 2.2 left it unwired):
<button
  className="text-gray-400 hover:text-red-500 opacity-100 md:opacity-0 ..."
  aria-label={`Delete "${todo.description}"`}
>

// AFTER (Story 2.7):
<button
  className="text-gray-300 hover:text-red-500 transition-colors duration-100 opacity-100 md:opacity-0 ..."
  aria-label={`Delete "${todo.description}"`}
  onClick={handleDeleteClick}
>
```

**Changes to the button:**
1. `text-gray-400` → `text-gray-300` (AC #7 specifies `text-gray-300` at rest)
2. Add `transition-colors duration-100` (UX-DR12 requires all interactive elements have color transition)
3. Add `onClick={handleDeleteClick}`

### useDeleteTodo — mutationFn Takes `id: string` Directly

Unlike `useUpdateTodo` where `mutationFn` takes an object `{ id, ...patch }`, delete only needs the ID. Pass the `id` string directly as the mutation variable:

```typescript
export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/todos/${id}`, { method: 'DELETE' }),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
      const previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY);
      queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) =>
        old.filter((t) => t.id !== id),
      );
      return { previousTodos };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(TODOS_QUERY_KEY, context?.previousTodos ?? []);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
    },
  });
}
```

**Why `apiFetch<void>`?** `DELETE /api/v1/todos/:id` returns 204 No Content. The `apiFetch` function already handles this case (see `client.ts` lines ~41-43: `if (response.status === 204) { return undefined as T; }`). This works correctly with `Promise<void>`.

### Delete Animation — max-h Collapse Approach

The delete animation (UX-DR11) requires `opacity-100 → opacity-0` + height collapse over 150ms. The technique: animate `max-height` from a known value to 0, combined with padding collapse:

```tsx
// Add isDeleting state:
const [isDeleting, setIsDeleting] = useState(false);

// Handler — animate first, then call onDelete after animation completes:
const handleDeleteClick = () => {
  setIsDeleting(true);
  setTimeout(() => {
    onDelete?.();
  }, 150);
};

// <li> className — integrate isDeleting with existing isVisible animation:
<li
  className={[
    "group flex flex-wrap items-start gap-3 px-4 bg-white overflow-hidden",
    "transform transition-all motion-reduce:transition-none",
    isDeleting
      ? "opacity-0 max-h-0 py-0 duration-150 ease-in"
      : `max-h-[72px] py-3 duration-150 ease-out ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`,
  ].join(" ")}
>
```

**CRITICAL: Remove `min-h-[48px]` from `<li>` base classes.** The CSS `min-height` property takes precedence over `max-height`, which would prevent the max-h collapse animation from working. Row height is maintained by `py-3` padding (24px) + task content (~24px) ≈ 48px naturally without needing an explicit min-h.

**Why `max-h-[72px]`?** Each task row is `py-3` (24px padding) + ~24px text line + `<time>` text + gap = approximately 56–72px. Using 72px gives comfortable headroom. The exact value only affects animation smoothness, not correctness.

**Why animate then call `onDelete`?** If we called `onDelete` immediately (which fires `deleteMutation.mutate`), TanStack Query's `onMutate` synchronously removes the item from the cache, causing React to immediately unmount the `TodoItem` component — the animation would never play. The 150ms delay ensures the animation completes before the item is removed from cache.

### Error Handling Pattern — Identical to handleToggle and handleEdit

```tsx
const handleDelete = useCallback(
  (id: string) => {
    deleteMutation.mutate(id, {
      onError: () => {
        todoListRef.current?.setItemError(
          id,
          "Couldn't delete this task. Try again.",
          () => {
            todoListRef.current?.setItemError(id, null); // clear error first
            handleDelete(id);                            // retry
          },
        );
      },
    });
  },
  [deleteMutation],
);
```

**How rollback works for delete:**
1. `useDeleteTodo`'s built-in `onError` runs first → **restores cache** (reinserts item at original position via `previousTodos`)
2. Per-call `onError` runs second → **sets InlineError** on the specific row via `todoListRef.current?.setItemError`

The item reappears in the list (from step 1) and shows an error (from step 2). The retry re-calls `handleDelete(id)` which resets the `isDeleting` animation state? **No — because `isDeleting` is in the component that will be remounted after rollback restores the cache.** When the item is removed and restored (new mount), `isDeleting` starts as `false` — this is correct behavior.

### API Contract — DELETE Endpoint

```
DELETE /api/v1/todos/:id
→ 200 OK: 204 No Content (no body)
→ 404: { "error": "Todo not found", "statusCode": 404 }
```

The DELETE endpoint was implemented in Story 2.1. No backend changes are needed for Story 2.7.

### Testing Notes

For the delete timeout in tests, use `vi.useFakeTimers()` / `vi.advanceTimersByTime(150)`:

```tsx
it("clicking delete button calls onDelete after animation delay", async () => {
  vi.useFakeTimers();
  const onDelete = vi.fn();
  render(<TodoItem todo={activeTodo} onDelete={onDelete} />);
  const deleteBtn = screen.getByRole("button", { name: /Delete "Buy groceries"/ });
  await userEvent.click(deleteBtn);
  expect(onDelete).not.toHaveBeenCalled(); // not called yet
  vi.advanceTimersByTime(150);
  expect(onDelete).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});
```

Alternatively, use `waitFor` with real timers (less fragile but slightly slower).

### Visibility Breakpoints — Existing Behavior Confirmed

The current delete button visibility classes are correct and DO NOT need to change:
- `opacity-100` (base/mobile) — always visible below `md:` breakpoint (< 768px) ✓ meets AC #2
- `md:opacity-0` — hidden at ≥ 768px ✓
- `md:group-hover:opacity-100` — visible on hover at ≥ 768px ✓ meets AC #1
- `md:focus:opacity-100` — visible on focus at ≥ 768px ✓

Note: The AC specifies desktop ≥ 1024px for hover-gate. The existing code uses `md:` (768px+), which means tablet also uses hover-gate. This is intentional per the project's existing breakpoint decisions from Story 2.4.

### Project Structure Notes

- New file follows established hook naming pattern: `use${Action}${Resource}.ts` → `useDeleteTodo.ts` in `frontend/src/api/`
- Test for the new hook is NOT required (pattern established by other hooks having no separate hook test — the integration through `TodoPage` is tested in `TodoPage.test.tsx` pattern)
- All mutation hooks follow identical 3-phase optimistic pattern; see `useAddTodo.ts` and `useUpdateTodo.ts` as reference [Source: frontend/src/api/useAddTodo.ts, useUpdateTodo.ts]

### References

- Story 2.3: InlineError infrastructure (setItemError, TodoListHandle) [Source: _bmad-output/implementation-artifacts/2-3-inline-error-messages-with-retry-for-write-operation-failures.md]
- Story 2.4: Optimistic UI 3-phase pattern + mount animation (isVisible) [Source: _bmad-output/implementation-artifacts/2-4-add-new-todo-with-optimistic-ui.md]
- Story 2.5: useUpdateTodo 3-phase pattern reference [Source: frontend/src/api/useUpdateTodo.ts]
- Story 2.6: handleEdit pattern in TodoPage (per-call onError identical to handleDelete) [Source: _bmad-output/implementation-artifacts/2-6-edit-todo-description-inline.md]
- UX-DR4: TaskItem delete button visibility states [Source: _bmad-output/planning-artifacts/epics.md#UX-DR4]
- UX-DR11: Task deleted animation specification [Source: _bmad-output/planning-artifacts/epics.md#UX-DR11]
- UX-DR12: Interactive element state styles [Source: _bmad-output/planning-artifacts/epics.md#UX-DR12]
- UX-DR13(a): Mobile delete button always visible [Source: _bmad-output/planning-artifacts/epics.md#UX-DR13]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

- Fixed fake timer conflict: `vi.useFakeTimers()` in delete test timed out because `requestAnimationFrame` (used in mount animation) was also faked. Resolved by switching to real timers with `waitFor` instead.
- Code review fixes: (1) `max-h-[72px]` clipped InlineError on delete rollback — changed to `max-h-40` (160px), (2) `transition-opacity transition-colors` CSS conflict on delete button — replaced with `transition-[opacity,color]`, (3) `setTimeout` in `handleDeleteClick` leaked on unmount — added `useRef` + cleanup `useEffect`, (4) no double-click guard — added `isDeleting` early return in handler, (5) missing AC11 tests for mobile/desktop visibility — added class-based assertions.
- Code review re-review fixes: (1) `isDeleting` never reset on rollback — `setError` in `useImperativeHandle` now calls `setIsDeleting(false)` when error message is set, ensuring row re-expands after failed delete. (2) `handleDeleteClick` guarded against undefined `onDelete` — prevents permanent collapse when prop not provided.
- Post-review code-review fixes: (1) F1 — `setError` now also calls `clearTimeout(deleteTimerRef.current)` alongside `setIsDeleting(false)` to prevent a second `onDelete` call firing after rollback. (2) F2 — retry closure in `handleDelete` now guards with `if (!todoListRef.current) return` before calling `setItemError(id, null)` and `handleDelete(id)`. (3) F3 — removed dead `?.` optional-chain on `onDelete()` inside `setTimeout` (guard at top of `handleDeleteClick` already ensures it's defined). (4) F4 — removed explicit `timeout: 500` magic numbers from `waitFor` calls, relying on default. (5) F5 — `handleDeleteClick` now checks `window.matchMedia('(prefers-reduced-motion: reduce)')` and calls `onDelete()` synchronously (no 150ms delay) when active. (6) F6 — changed `md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100` to `lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100` on delete button (AC1 specifies ≥1024px = `lg:` in Tailwind); updated test names and class assertions accordingly.

### Completion Notes List

- Created `useDeleteTodo.ts` implementing 3-phase optimistic mutation: `onMutate` removes item from cache, `onError` restores `previousTodos`, `onSettled` invalidates queries. `mutationFn` takes `id: string` directly (not an object).
- Modified `TodoItem.tsx`: added `onDelete` prop, `isDeleting` state, `handleDeleteClick` (sets `isDeleting=true` then calls `onDelete` after 150ms delay), updated `<li>` to use `max-h-[72px]` / `max-h-0` collapse animation (removed `min-h-[48px]` to allow height collapse), fixed delete button color from `text-gray-400` to `text-gray-300`, added `transition-colors duration-100`.
- Modified `TodoList.tsx`: added `onDelete?: (id: string) => void` to props, passed `onDelete={() => onDelete?.(todo.id)}` to both active and completed `<TodoItem>` renders.
- Modified `TodoPage.tsx`: imported `useDeleteTodo`, added `deleteMutation`, added `handleDelete` (wrapped in `useCallback`) with per-call `onError` that displays InlineError and wires retry. Passed `onDelete={handleDelete}` to `<TodoList>`.
- Added 3 delete tests to `TodoItem.test.tsx`: (1) clicking delete calls `onDelete` after 150ms delay (using `waitFor`), (2) delete button has correct `aria-label`, (3) rollback on API failure displays InlineError via `setError` ref.
- All 43 frontend tests pass, zero TypeScript errors.
- Code review fixes applied: increased `max-h` to prevent InlineError clipping, fixed CSS transition conflict (`transition-[opacity,color]`), added `setTimeout` cleanup via `useRef`, added double-click guard, added 3 new tests (mobile visibility, desktop hover-reveal, double-click protection). All 46 frontend tests pass.
- Re-review fixes applied: (1) `setError` now resets `isDeleting` to `false` so the row re-expands on delete failure rollback (AC #5), (2) `handleDeleteClick` guards against undefined `onDelete` to prevent permanent collapse. Added 2 new tests: rollback visibility reset, no-op when `onDelete` absent. All 48 frontend tests pass, zero TypeScript errors.
- Post-code-review fixes applied (6 items): F1 timer cancel in `setError`, F2 null-guard in retry closure, F3 dead `?.` removal, F4 magic timeout removal, F5 `prefers-reduced-motion` respected in delay (instant call when active), F6 breakpoint corrected `md:` → `lg:` (≥1024px per AC1). Updated test assertions to match `lg:` classes. All 17 `TodoItem.test.tsx` tests pass.- Re-review patch fix: renamed misleading test `"delete button is always visible on mobile (no lg:opacity-0 without group hover)"` → `"delete button is always visible on mobile and tablet (lg:opacity-0 restricts hiding to desktop only)"` — the old name contradicted its own assertion body. All 18 frontend tests pass.
### File List

- `frontend/src/api/useDeleteTodo.ts` (created)
- `frontend/src/components/TodoItem.tsx` (modified)
- `frontend/src/components/TodoList.tsx` (modified)
- `frontend/src/pages/TodoPage.tsx` (modified)
- `frontend/src/components/TodoItem.test.tsx` (modified)

## Change Log

- 2026-03-25: Implemented Story 2.7 — delete todo with optimistic UI. Created `useDeleteTodo` hook (3-phase mutation), wired delete button in `TodoItem` with 150ms collapse animation, propagated `onDelete` through `TodoList` to `TodoPage`, added `handleDelete` with rollback error handling. Added 3 delete tests. All 43 frontend tests pass.
- 2026-03-26: Addressed code review findings — 5 items resolved: fixed `max-h` clipping InlineError (72px→160px), fixed CSS transition conflict on delete button, added setTimeout cleanup on unmount, added double-click guard, added 3 AC11 tests (mobile visibility, desktop hover-reveal, double-click). All 46 frontend tests pass.
- 2026-03-26: Addressed re-review findings — 2 items resolved: `isDeleting` reset on rollback (AC #5 fix), `handleDeleteClick` guarded against undefined `onDelete`. Added 2 tests. All 48 frontend tests pass.
- 2026-03-26: Applied 6 post-code-review patch fixes: F1 (timer cancel on rollback), F2 (null-guard in retry closure), F3 (dead optional-chain removal), F4 (magic timeout removal from tests), F5 (prefers-reduced-motion: instant delete when active), F6 (breakpoint corrected to `lg:` matching AC1 ≥1024px). All 17 TodoItem tests pass.
- 2026-03-26: Re-review patch fix — renamed misleading test description that contradicted its assertion body. All 18 frontend tests pass.
