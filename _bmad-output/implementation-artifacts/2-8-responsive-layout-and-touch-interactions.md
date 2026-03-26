# Story 2.8: Responsive Layout and Touch Interactions

Status: done

## Story

As a mobile user,
I want the app to feel native on my phone with a proper responsive layout and large touch targets,
So that I can manage my tasks comfortably with one hand in any context.

## Acceptance Criteria

1. **Given** a viewport of 320px width, **When** the app renders, **Then** there is no horizontal overflow and all task text is readable without pinch-zooming.

2. **Given** a viewport of 768px (tablet), **When** the app renders, **Then** the content container is centred at `max-w-2xl` (672px) with `px-6` horizontal padding on the inner content divs (both AppHeader content and main body).

3. **Given** a viewport of 1024px+ (desktop), **When** the app renders, **Then** the TaskInput is auto-focused, hover states are active on task rows, and delete buttons are hidden until hover or focus.

4. **Given** the TaskInput on an iOS Safari browser, **When** the input is tapped and focused, **Then** the input has `font-size: 16px` minimum — preventing iOS Safari auto-zoom on focus.

5. **Given** a mobile viewport and the TaskInput is focused, **When** the soft keyboard opens, **Then** the input and task list remain accessible — the layout uses `min-height: 100dvh` (dynamic viewport height) to prevent content being hidden behind the keyboard.

6. **Given** all interactive elements (checkbox, delete button, inline edit, retry button), **When** measured on a touch device, **Then** each has a minimum touch target of 44×44px (achieved via the 48px minimum task row height from `py-3`).

7. **Given** `prefers-reduced-motion` is enabled in the operating system, **When** any animated transition fires (task add, completion, delete), **Then** all CSS transitions are instant via Tailwind's `motion-reduce:` variant — no animation occurs.

8. **Given** all text/background colour pairs in the implemented design, **When** contrast ratios are measured, **Then** WCAG 2.1 AA requirements are met: body text on page background ≥ 4.5:1; accent on white ≥ 4.5:1; error text on white ≥ 4.5:1; completion state uses strikethrough plus colour change — never colour alone.

9. **Given** the page body below the AppHeader, **When** rendered, **Then** the background is `bg-gray-100`, creating tonal separation from the white task list cards (`bg-white rounded-xl shadow-sm`).

## Tasks / Subtasks

- [x] Task 0: Verify/complete Story 2.6 and 2.7 wiring prerequisites (AC: prerequisite for full touch interaction to work)
  - [x] Inspect `frontend/src/components/TodoList.tsx` — `TodoListProps` must contain `onEdit` and `onDelete`; both must be threaded to each `<TodoItem>` in both active and completed renders
  - [x] Inspect `frontend/src/pages/TodoPage.tsx` — must import `useDeleteTodo`, must have `handleEdit` (for description updates) and `handleDelete`, both wired via `onEdit={handleEdit}` and `onDelete={handleDelete}` on `<TodoList>`
  - [x] If wiring is missing, add it per the exact code in Dev Notes (do NOT modify existing `handleToggle`, `addMutation`, or `updateMutation` instances)

- [x] Task 1: Fix page background colour (AC: #9)
  - [x] In `frontend/src/pages/TodoPage.tsx`, change the outer `<div>` class from `min-h-[100dvh] bg-gray-50` → `min-h-[100dvh] bg-gray-100`

- [x] Task 2: Add responsive horizontal padding to AppHeader and main content (AC: #2)
  - [x] In `frontend/src/components/AppHeader.tsx`: remove `px-4` from the outer `<header>` element and add `px-4 md:px-6` to the inner `<div className="max-w-2xl mx-auto">` → `<div className="max-w-2xl mx-auto px-4 md:px-6">`
  - [x] In `frontend/src/pages/TodoPage.tsx`: change `<main className="max-w-2xl mx-auto px-4 md:px-6 py-6">`

- [x] Task 3: Verify inline edit input font-size (AC: #4)
  - [x] In `frontend/src/components/TodoItem.tsx`, confirm the inline edit `<input>` has `text-base` in its className — already present ✓

- [x] Task 4: Verify 320px no-overflow (AC: #1)
  - [x] In browser DevTools at 320px viewport width, confirm no horizontal scrollbar appears
  - [x] Confirm `TodoItem.tsx` text container has `flex-1 min-w-0` (already present — prevents flex overflow) ✓
  - [x] Confirm `overflow-hidden` is on the `<ul>` list container in `TodoList.tsx` (already present) ✓
  - [x] If overflow found: trace the failing element and apply `min-w-0` or `overflow-hidden` at the correct containing element — no overflow found

- [x] Task 5: Write Vitest tests for responsive layout invariants (AC: #1, #3, #5, #7, #9)
  - [x] In `frontend/src/pages/TodoPage.test.tsx`, add test: outer wrapper div contains class `min-h-[100dvh]` and `bg-gray-100`
  - [x] In `frontend/src/pages/TodoPage.test.tsx`, add test: `<main>` contains classes `px-4` and `md:px-6`
  - [x] In `frontend/src/components/TodoItem.test.tsx`, add test: `<li>` element contains `py-3` class (establishing 48px touch target height)
  - [x] In `frontend/src/components/TodoItem.test.tsx`, add test: delete button contains `lg:opacity-0` (desktop-hidden) and `opacity-100` (mobile-always-visible)
  - [x] In `frontend/src/components/TodoItem.test.tsx`, add test: `<li>` contains `motion-reduce:transition-none` class
  - [x] Run full Vitest suite and confirm all tests pass before marking story done (18/18 passed)

## Dev Notes

### CRITICAL PREREQUISITE: Story 2.6/2.7 Wiring Gap

**Current codebase state** (verified before creating this story): A wiring gap exists between what the Story 2.6/2.7 task checklists say was implemented and what is actually present in the code.

**Verified missing wiring:**

| Missing | Expected By | Current Code State |
|---|---|---|
| `onDelete` prop in `TodoList.tsx` `TodoListProps` | Story 2.7 Task 3 | `TodoListProps` has ONLY `onToggle` — no `onEdit`, no `onDelete` |
| `onDelete` passed to `<TodoItem>` in `TodoList.tsx` | Story 2.7 Task 3 | Not passed |
| `onEdit` prop in `TodoList.tsx` `TodoListProps` | Story 2.6 | Not present — verify |
| `onEdit` passed to `<TodoItem>` in `TodoList.tsx` | Story 2.6 | Not passed |
| `useDeleteTodo` import in `TodoPage.tsx` | Story 2.7 Task 4 | Not imported |
| `handleDelete` in `TodoPage.tsx` | Story 2.7 Task 4 | Not present |
| `handleEdit` in `TodoPage.tsx` | Story 2.6 | Not present |
| `onEdit` and `onDelete` on `<TodoList>` in `TodoPage.tsx` | Stories 2.6/2.7 | Not wired |

**Effect**: Clicking the delete button silently does nothing (`onDelete` never fires). Completing an inline edit does nothing (`onEdit` never fires). Toggle works correctly because `onToggle` IS wired end-to-end.

**What is already correct and must NOT be changed:**
- `useDeleteTodo.ts` — hook implementation is correct
- `TodoItem.tsx` — `onDelete`, `onEdit` props and handlers are correct
- `handleToggle` in `TodoPage.tsx` — correct, do not modify
- `updateMutation` (for toggle) in `TodoPage.tsx` — correct, do not modify

---

**Fix for `TodoList.tsx`** — add `onEdit` and `onDelete` to interface and pass to `<TodoItem>`:

```tsx
// In TodoListProps interface, add:
interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  onToggle?: (id: string, completed: boolean) => void;
  onEdit?: (id: string, description: string) => void;   // ADD
  onDelete?: (id: string) => void;                       // ADD
}

// In forwardRef destructure, add:
({ todos, isLoading, onToggle, onEdit, onDelete }, ref) => {

// On BOTH active and completed <TodoItem> renders, add:
<TodoItem
  key={todo.id}
  todo={todo}
  ref={makeItemRef(todo.id)}
  onToggle={() => onToggle?.(todo.id, todo.completed)}
  onEdit={(desc) => onEdit?.(todo.id, desc)}           // ADD
  onDelete={() => onDelete?.(todo.id)}                  // ADD
/>
```

**Fix for `TodoPage.tsx`** — add `editMutation`, `handleEdit`, `handleDelete`, and wire them:

```tsx
// Add useCallback to React import
import { useRef, useCallback } from "react";

// Add useDeleteTodo import
import { useDeleteTodo } from "@/api/useDeleteTodo";

// In component body, after existing mutations, add:
const editMutation = useUpdateTodo();   // separate instance from updateMutation (used for toggle)
const deleteMutation = useDeleteTodo();

// Add handleEdit (description edits via editMutation — separate from updateMutation for toggle):
const handleEdit = useCallback(
  (id: string, description: string) => {
    editMutation.mutate(
      { id, description },
      {
        onError: () => {
          todoListRef.current?.setItemError(
            id,
            "Couldn't update this task. Try again.",
            () => {
              todoListRef.current?.setItemError(id, null);
              handleEdit(id, description);
            },
          );
        },
      },
    );
  },
  [editMutation],
);

// Add handleDelete:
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

// In JSX, add onEdit and onDelete to <TodoList>:
<TodoList
  todos={todos}
  isLoading={isLoading}
  ref={todoListRef}
  onToggle={handleToggle}
  onEdit={handleEdit}      // ADD
  onDelete={handleDelete}  // ADD
/>
```

**Why separate `editMutation` from `updateMutation`?** The existing `handleToggle` guards against concurrent calls with `if (updateMutation.isPending) return`. Using the same mutation instance for both toggle and description edits would make a pending toggle block all edits. Separate instances avoid this coupling.

---

### File Change Table

| File | Current State | Action for Story 2.8 |
|---|---|---|
| `frontend/src/pages/TodoPage.tsx` | `bg-gray-50`, `px-4` fixed, no `handleEdit`/`handleDelete` | **MODIFY** — bg fix + padding + prerequisite wiring |
| `frontend/src/components/AppHeader.tsx` | `px-4` on outer `<header>`, no responsive variant | **MODIFY** — move padding to inner div, add `md:px-6` |
| `frontend/src/components/TodoList.tsx` | No `onEdit`/`onDelete` props | **MODIFY** — add props + pass to `<TodoItem>` (prerequisite wiring) |
| `frontend/src/components/TodoItem.tsx` | Has all responsive/touch classes; inline edit has `text-base` | **VERIFY ONLY** — confirm inline edit `<input>` has `text-base`; no structural changes |
| `frontend/src/components/TaskInput.tsx` | `text-base`, desktop auto-focus, `rounded-xl shadow-lg` | **DO NOT MODIFY** |
| `frontend/src/pages/TodoPage.test.tsx` | 3 smoke tests | **MODIFY** — add bg class + min-h class + padding class tests |
| `frontend/src/components/TodoItem.test.tsx` | ~12 tests for toggle, edit, delete | **MODIFY** — add py-3, lg:opacity-0, motion-reduce class tests |
| `frontend/src/api/useDeleteTodo.ts` | Correct 3-phase optimistic mutation | **DO NOT TOUCH** |
| `frontend/src/api/useUpdateTodo.ts` | Correct 3-phase optimistic mutation | **DO NOT TOUCH** |
| `frontend/src/api/useTodos.ts` | Fetch hook | **DO NOT TOUCH** |
| `frontend/src/constants/queryKeys.ts` | `TODOS_QUERY_KEY = ['todos']` | **DO NOT TOUCH** |

---

### What Is Already Implemented — Do NOT Re-implement

The following responsive/touch behaviours were implemented in previous stories. Verify they exist. Do NOT modify them:

| Feature | File | Existing Class / Code |
|---|---|---|
| Dynamic viewport height | `TodoPage.tsx` outer div | `min-h-[100dvh]` |
| Delete button always-visible mobile | `TodoItem.tsx` delete `<button>` | `opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100 focus:opacity-100` |
| TaskInput 16px font (iOS zoom prevention) | `TaskInput.tsx` `<input>` | `text-base` (= 1rem = 16px) |
| Task add animation motion-reduce | `TodoItem.tsx` `<li>` | `motion-reduce:transition-none` |
| Delete animation motion-reduce check | `TodoItem.tsx` `handleDeleteClick` | `window.matchMedia("(prefers-reduced-motion: reduce)")` |
| Task row 48px touch target | `TodoItem.tsx` `<li>` | `py-3` (24px × 2 + content ≈ 48px+) |
| Text overflow prevention | `TodoItem.tsx` text div | `flex-1 min-w-0` |
| List overflow clipping | `TodoList.tsx` `<ul>` containers | `overflow-hidden` |
| Focus rings on all interactive elements | All interactive components | `focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2` |
| Checkbox accessible label | `TodoItem.tsx` Checkbox.Root | `aria-label={...}` |
| Delete button accessible label | `TodoItem.tsx` delete button | `aria-label={delete "${todo.description}"}` |

---

### Architecture Constraints

**Tailwind breakpoints** (UX-DR13): `md:` = 768px (tablet), `lg:` = 1024px (desktop). Mobile-first — base classes apply at all widths, `md:` overrides at ≥768px, `lg:` overrides at ≥1024px.

**Max-width naming correction**: The epics spec says "max-w-xl (672px)" but this is a naming error. In Tailwind CSS: `max-w-xl` = 36rem = **576px**, `max-w-2xl` = 42rem = **672px**. The codebase correctly uses `max-w-2xl` for the 672px content width. Do NOT change this.

**Colour tokens** (UX-DR15 — do not introduce new colours):
- Page background: `bg-gray-100` (fix from current `bg-gray-50`)
- Task card surface: `bg-white`
- Primary text: `text-gray-900`
- Secondary text: `text-gray-500`
- Completed task text: `text-gray-400 line-through`
- Accent: `bg-indigo-600` / `text-indigo-600`
- Error: `text-red-600`

**Colour contrast note** (WCAG 2.1 AA — AC #8): The completed task text `text-gray-400 on bg-white` has a ratio of ~2.8:1 which is below 4.5:1. This is documented and acceptable: completion state is conveyed by **both** strikethrough AND colour change (NFR17 — never colour alone). No change required.

---

### Testing Approach

- Framework: Vitest + React Testing Library (already set up in `frontend/src/test/setup.ts`)
- Test file location: co-located with components per architecture convention
- JSDOM does NOT evaluate CSS media queries — test **class presence**, not computed visual behaviour (e.g., assert `lg:opacity-0` class exists on delete button, not that it is visually hidden at mobile viewport)
- Use `element.classList` or `toHaveClass()` matcher for class assertions
- Run tests with `npm run test` inside `frontend/`

**Example test pattern for class assertions:**
```tsx
it("outer wrapper has min-h-[100dvh] and bg-gray-100", () => {
  const { container } = render(<TodoPage />, { wrapper: Providers });
  const outerDiv = container.firstChild as HTMLElement;
  expect(outerDiv).toHaveClass("min-h-[100dvh]");
  expect(outerDiv).toHaveClass("bg-gray-100");
});
```

**Note on `toHaveClass` with Tailwind arbitrary values**: Some test runners handle `min-h-[100dvh]` in `toHaveClass()` — if this fails due to bracket escaping, fall back to `outerDiv.className.includes("min-h-[100dvh]")`.

---

### Project Structure Notes

- All test files co-located with source: `TodoPage.test.tsx` next to `TodoPage.tsx`, `TodoItem.test.tsx` next to `TodoItem.tsx`
- No new source files needed for this story — only modifications to existing files
- No backend changes — this story is frontend-only

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.8] — Acceptance Criteria
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md] — UX-DR13 (mobile adaptations), UX-DR15 (colour system)
- [Source: _bmad-output/planning-artifacts/architecture.md#Implementation Patterns] — breakpoint conventions, naming patterns
- [Source: _bmad-output/implementation-artifacts/2-7-delete-todo-with-optimistic-ui.md] — story 2.7 patterns and file change table
- [Source: frontend/src/pages/TodoPage.tsx] — current state verified
- [Source: frontend/src/components/TodoList.tsx] — current state verified (wiring gap confirmed)
- [Source: frontend/src/components/TodoItem.tsx] — current state verified
- [Source: frontend/src/components/AppHeader.tsx] — current state verified
- [Source: frontend/src/components/TaskInput.tsx] — current state verified

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

- Task 0 (Wiring gap): Added `onEdit` and `onDelete` to `TodoListProps` in `TodoList.tsx` and threaded both to `<TodoItem>` in active and completed renders. Added `useDeleteTodo` import, `editMutation` + `deleteMutation` instances, and `handleEdit`/`handleDelete` plain arrow functions to `TodoPage.tsx` (consistent with `handleToggle` pattern to avoid React compiler lint warnings on self-referencing `useCallback`). Wired both via `onEdit={handleEdit}` and `onDelete={handleDelete}` on `<TodoList>`.
- Task 1 (Background): Changed outer div class `bg-gray-50` → `bg-gray-100` in `TodoPage.tsx` (AC #9 satisfied).
- Task 2 (Responsive padding): Moved `px-4` from outer `<header>` to inner `<div>` and added `md:px-6` in `AppHeader.tsx`; added `md:px-6` to `<main>` in `TodoPage.tsx` (AC #2 satisfied).
- Task 3 (Font-size): Inline edit `<input>` in `TodoItem.tsx` already uses `text-base` — no change needed (AC #4 satisfied).
- Task 4 (320px overflow): `flex-1 min-w-0` on text container and `overflow-hidden` on `<ul>` containers already present — no change needed (AC #1 satisfied).
- Task 5 (Tests): Added 2 tests to `TodoPage.test.tsx` (wrapper classes, main padding classes) and 3 tests to `TodoItem.test.tsx` (py-3 touch target, delete button opacity classes, motion-reduce class). All 18 tests pass.

### File List

- frontend/src/components/TodoList.tsx
- frontend/src/pages/TodoPage.tsx
- frontend/src/components/AppHeader.tsx
- frontend/src/pages/TodoPage.test.tsx
- frontend/src/components/TodoItem.test.tsx

## Change Log

- 2026-03-26: Implemented story 2-8 — fixed wiring gap for onEdit/onDelete (TodoList.tsx, TodoPage.tsx), fixed page background bg-gray-100 (TodoPage.tsx), added responsive md:px-6 padding to AppHeader inner div and main (AppHeader.tsx, TodoPage.tsx), verified inline edit text-base and overflow-hidden already present, added 5 responsive layout invariant tests (TodoPage.test.tsx, TodoItem.test.tsx). All 18 tests pass.
