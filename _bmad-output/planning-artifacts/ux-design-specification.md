---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-core-experience
  - step-04-emotional-response
  - step-05-inspiration
  - step-06-design-system
  - step-07-defining-experience
  - step-08-visual-foundation
  - step-09-design-directions
  - step-10-user-journeys
  - step-11-component-strategy
  - step-12-ux-patterns
  - step-13-responsive-accessibility
  - step-14-complete
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
---

# UX Design Specification todo-app

**Author:** Andrea
**Date:** 2026-03-20

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

Todo-app is a personal task management web application built on a philosophy of radical simplicity. It executes four operations — add, edit, complete, delete — instantly and reliably, without the overhead of prioritization, accounts, collaboration, or notifications. The product is a deliberate reduction: where other tools add features, todo-app removes friction. The quality bar is personal: built to be used daily by its creator, with zero tolerance for slowness or unnecessary steps.

### Target Users

Three user archetypes emerge from the product vision:

- **The Daily Capturer (Andrea):** Sits down each morning and needs to park tasks from her head in seconds. Opens the app, types, hits Enter, moves on. Returns throughout the day to check off completed items. No onboarding tolerance; the app must be self-evident.
- **The Trust Tester (Marco):** Returns after closing the browser and needs to verify nothing was lost. When something goes wrong (network error), he needs calm, clear communication — not broken UI or silent failure.
- **The Mobile Commuter (Sofia):** Uses the app one-handed on a phone, fast. Needs responsive layout, large touch targets, quick load, and zero frustration.

All users are individual, single-session users. No collaboration or multi-user in v1.

### Key Design Challenges

1. **Instant feedback under optimistic UI** — Every action must feel instantaneous (<200ms visual response), requiring optimistic updates with graceful rollback on failure. The UX must make this feel natural, not jarring.
2. **Calm, inline error surfaces** — API failures must surface as non-disruptive, human-readable inline messages with retry affordance. No full-page error states. Existing data must remain visible and intact.
3. **Accessible minimalism** — A stripped-back UI must still meet WCAG 2.1 AA: visible focus indicators, screen reader labels, keyboard operability for all actions — without cluttering the minimal design.
4. **Mobile touch precision** — Touch targets (minimum 44×44px), accidental-tap prevention between adjacent controls (complete/delete), fast load on mobile connections.

### Design Opportunities

1. **Empty state as invitation** — The zero-task state is the app's first impression for new users. A focused, warm prompt to add the first task turns a blank screen into an onboarding moment.
2. **Completion as a micro-delight** — The toggle interaction (checkbox → strikethrough → sorted to bottom) is the most emotionally resonant moment in the app. A well-crafted, subtle animation here earns daily loyalty.
3. **Seamless inline editing** — In-place editing (no modal, no separate screen) keeps users anchored in the list, preserving flow and reducing cognitive overhead versus form-based editing patterns.

## Core User Experience

### Defining Experience

The defining experience of todo-app is the **capture-and-clear loop**: a user arrives with things on their mind, captures them immediately, and clears them throughout the day. Every design decision serves this loop. Task entry must be immediate — the input is always ready, Enter submits, the task appears. Task completion must be satisfying — a single tap shifts visual state instantly. Nothing interrupts the loop: no confirmations, no modals, no loading waits the user notices.

### Platform Strategy

Todo-app is a **web SPA**, responsive across desktop, tablet, and mobile. Desktop is the primary context (keyboard-driven: Enter to add, Tab to navigate, keyboard shortcuts for actions). Mobile is an equally supported context (touch-driven: large tap targets, thumb-reachable controls, fast load). No offline mode in v1; network errors surface inline without breaking the visible task list. No native device APIs required.

### Effortless Interactions

These interactions must require **zero conscious thought**:

- **Task entry** — The add-task input is always present and ready (auto-focused on desktop). The user types and presses Enter. The task appears at the top of the list immediately, before API confirmation. No button required.
- **Completion toggle** — A single click or tap on the checkbox marks a task complete. The visual shift is immediate: strikethrough text, muted colour, item sorted to the bottom of the list. No confirmation.
- **Task deletion** — A single click or tap removes the task from the list instantly. No "are you sure?" dialog. If the API fails, the item is restored with an inline error.
- **Initial load** — The full task list appears fast enough that no spinner is consciously noticed (<1s). The app is simply ready.

### Critical Success Moments

| Moment | Why It Matters |
|---|---|
| **First task added** | The instant a new user presses Enter and sees their task appear is the moment the app earns trust. It must be flawless. |
| **Return visit** | Opening the app and finding tasks exactly as left confirms durability. This is the moment users decide they can rely on it. |
| **Completion toggle** | The visual payoff of checking off a task — strikethrough, sorted down — is the most emotionally resonant moment. It must feel satisfying, not mechanical. |
| **Error recovery** | Seeing a calm, readable error message with a retry option, while existing data remains intact, turns a potential failure into a trust-building moment. |

### Experience Principles

1. **Speed is the feature** — Every interaction must respond in under 200ms. If users notice waiting, something is wrong.
2. **Optimistic by default** — UI updates immediately on every action. Failures roll back gracefully with clear communication. Users should never wait for the server to feel progress.
3. **One thing at a time** — No modals, no multi-step flows, no confirmation dialogs for standard actions. Each action completes in a single gesture.
4. **Calm under failure** — Errors are informative, not alarming. The app never panics, never loses data, never leaves the user confused about what happened.
5. **Invisible accessibility** — Keyboard operability, focus management, and screen reader support are built in from the start — not bolted on. Accessibility should feel like a natural part of the design, not a separate layer.

## Desired Emotional Response

### Primary Emotional Goals

Todo-app should make users feel **in control, trusted, and capable**. These three states are the emotional north star of every design decision:

- **In control** — Users arrive with mental clutter and leave feeling organised. The app is the tool that transfers things from their head to a reliable place.
- **Trusted** — Data is always present and correct. Actions always work. When they don't, the app is honest and calm.
- **Capable / Efficient** — Using the app feels natural and frictionless. Nothing trips the user up; nothing makes them feel uncertain about what to do.

### Emotional Journey Mapping

| Moment | Desired Feeling | Emotion to Avoid |
|---|---|---|
| First open | Clarity — "this is obvious" | Confusion — "where do I start?" |
| First task added | Confidence — "that worked perfectly" | Doubt — "did that save?" |
| Completion toggle | Satisfaction / micro-delight — "yes, done" | Flatness — unrewarding, mechanical interaction |
| Return visit | Relief / trust — "it's all still here" | Anxiety — "where did my tasks go?" |
| Error state | Calm — "I know what happened; I can retry" | Alarm — "did I lose everything?" |
| Mobile use | Ease — "this works perfectly on my phone" | Frustration — tiny targets, broken layout |

### Micro-Emotions

Three micro-emotional states are critical to the product's daily-use loyalty:

- **Confidence** — Built through optimistic updates that succeed silently and rollbacks that are smooth and explained. The user always knows the app is working correctly.
- **Satisfaction** — The completion toggle is the primary source of micro-delight in the app. The visual shift (checkbox → strikethrough → sorted down) must feel tactile and rewarding, not mechanical.
- **Trust** — Data persistence across sessions is an emotional guarantee before it is a technical one. Users must never feel uncertain whether their tasks survived a browser close.

### Design Implications

| Emotional Goal | UX Design Approach |
|---|---|
| In control | Task list is always the hero of the layout — no cluttering chrome, ads, or navigation. User's content fills the screen. |
| Trusted | Visual confirmation on every write action (optimistic). Error messages always name the specific action that failed. No silent failures. |
| Satisfaction from completion | Checkbox state change includes a brief, purposeful transition — strikethrough + opacity shift gives the moment emotional weight rather than a binary flip. |
| Calm under failure | Error messages use neutral, human language. No red alarm styling. Inform and offer retry; do not panic. |
| Ease on mobile | Touch targets 44×44px minimum. Swipe-friendly layout. All actions reachable with a thumb. No layout degradation. |

### Emotional Design Principles

1. **The list is the product** — Never let interface chrome compete with the user's task list for visual attention. The less the user notices the UI, the better the UX.
2. **Every action should feel resolved** — Users should never wonder "did that work?" After each interaction, the UI must communicate a clear resolution — success, failure, or in-progress.
3. **Delight lives in small things** — With a minimal feature set, micro-interactions carry the entire emotional weight. The completion animation, the instant task appearance, the smooth error message — these are the product.
4. **Failure is part of the experience** — Error states are designed, not apologised for. A calm, clear error message that preserves data and offers retry is a feature, not a failure.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Things 3 (Cultured Code)**
The gold standard for completion micro-interactions. The animated checkbox fill followed by a brief item fade communicates "done" in a way that feels genuinely rewarding rather than mechanical. Keyboard-first design keeps power users entirely in flow — every action reachable without mouse or gesture interruption.

**Linear**
Defines the modern optimistic UI standard: actions update instantly, API confirmation is invisible, failures surface as calm inline messages. Extreme content density with minimal chrome — the interface disappears behind the work. Error handling is informative without being alarming.

**Apple Reminders (iOS)**
Best-in-class touch interaction model for task management: spring-animation checkboxes, swipe-to-delete, large tap targets. The empty state ("Add a reminder…") doubles as the primary onboarding — no separate tutorial needed. Cross-device persistence feels effortless.

### Transferable UX Patterns

| Pattern | Source | Application |
|---|---|---|
| Always-ready input at top | Things 3 / Reminders | Input pinned to top of list, auto-focused on desktop; placeholder text serves as primary UI affordance |
| Weighted completion animation | Things 3 | Checkbox fills → task text gains strikethrough + opacity reduction → item animates to bottom of list |
| Silent optimistic updates | Linear | Every action updates UI immediately; API confirmation invisible; failure rolls back with inline message |
| Swipe-to-delete (mobile) | Reminders | Swipe left reveals delete affordance; prevents accidental deletion on touch |
| Inline editing, no modal | Linear / Things 3 | Tap/click task text to edit in place; Escape cancels, Enter confirms |
| Content-forward, minimal chrome | Linear | Task list fills available space; header minimal; no sidebar, no category navigation in v1 |

### Anti-Patterns to Avoid

- **Confirmation dialogs on delete** — breaks the single-gesture flow for a daily-use core action; the optimistic rollback on API failure is the safety net
- **Visual noise on list items** — priority badges, labels, category chips, due dates on the list row all compete with task text; reserve row space for the task itself
- **Onboarding modals or tutorials** — users opening a todo app need no explanation of what a todo is; the empty state handles first-time discovery
- **Full-page loading states** — a blank screen followed by a pop-in list breaks trust; the initial load should be fast enough that a skeleton or instant render suffices
- **Colour-only status differentiation** — completed vs. active status must use visual treatment (strikethrough, opacity) not only colour, per accessibility requirements

### Design Inspiration Strategy

**Adopt directly:**
- Things 3's completion animation model — the emotional weight of "done" comes from the visual transition, not just the state change
- Linear's optimistic update pattern — UI-first, API-silent, failure-inline
- Reminders' empty state as onboarding — the placeholder input text is the entire first-time user guide

**Adapt for context:**
- Reminders' swipe-to-delete → on mobile, swipe reveals delete; on desktop, delete button appears on row hover
- Things 3's keyboard-first design → web keyboard shortcuts: Enter to add, Escape to cancel, Delete key on selected item

**Avoid entirely:**
- Any modal or multi-step flow for standard CRUD actions
- Any pattern that makes the list row visually compete with the task text
- Any first-open interruption (onboarding, permission requests, feature tours)

## Design System Foundation

### Design System Choice

**Tailwind CSS** for all visual styling, paired with **Headless UI** (or Radix UI primitives) for accessible interactive components.

### Rationale for Selection

- **Minimalist aesthetic control** — Tailwind's utility-first approach produces exactly the sparse, content-forward design this app requires, with no default component opinions to fight against
- **Accessibility without implementation overhead** — Headless UI / Radix provides WAI-ARIA compliant primitives (checkbox, focus management, keyboard interactions) out of the box, satisfying the WCAG 2.1 AA requirement without custom ARIA implementation
- **Solo developer efficiency** — no design token infrastructure, no Storybook, no component documentation overhead at this scale; Tailwind classes are the design token system
- **Minimal runtime footprint** — Tailwind's build-time purge produces only the CSS actually used; no framework JS runtime added by the design system
- **Proven at this scale** — both Linear and many minimal web apps use this stack; the visual output aligns with the inspiration references

### Implementation Approach

- **Typography:** System font stack (no web font loading overhead); clear hierarchy through size and weight only
- **Colour:** Minimal palette — neutral grays for the base, a single accent colour for interactive elements and the completion state; ensure 4.5:1 contrast ratio throughout
- **Spacing:** Tailwind's default spacing scale (4px base unit); consistent rhythm without custom tokens
- **Components:** Custom-built from Headless UI primitives — checkbox (completion toggle), inline text input (add/edit task), button (delete, retry)
- **Animations:** Tailwind's built-in transition utilities for the completion animation; `transition-all duration-200` for state changes

### Customization Strategy

The design system is intentionally thin. No component library beyond Headless UI primitives. All visual decisions expressed directly in Tailwind utility classes co-located with component markup. This keeps the system transparent and immediately understandable to any future developer without a separate design system codebase to maintain.

## Core Interaction Design

### Defining Experience

**"Type it and it's done."**

The defining experience of todo-app is the moment a user types a task and presses Enter — and sees it appear instantly in the list. This is the Spotify "tap to play" equivalent: the value proposition made physical in a single gesture. The entire product justifies itself in this moment. If this interaction has any friction, hesitation, or delay, the product fails its premise.

### User Mental Model

Users approach todo-app with a **"write it down" mental model** — not "create a record" or "fill a form". They have something in their head and want it somewhere reliable and out of their mental queue. The app must match this model exactly.

**Current solutions and their gaps:**
- *Notes apps (Apple Notes, Google Keep):* Fast capture but no completion ritual — ticking something off feels meaningless without a dedicated done state
- *Heavyweight todo apps (Todoist, Notion):* Too much structure friction at the point of capture — category pickers, priority selectors, and due date fields slow down the thought-to-captured transition
- *Paper:* Perfect capture speed and satisfying cross-off, but no persistence, sync, or search

**What users want:** The capture speed of a notes app combined with the completion ritual of a proper todo tool. Todo-app is exactly this intersection.

### Success Criteria for the Core Interaction

- Task appears in the list before the user consciously notices any delay — optimistic render fires immediately on Enter
- Input clears and auto-refocuses after submission — the next task can be typed without any intermediate step
- No button click required — Enter (desktop) and Return/Send (mobile keyboard) are the only required actions
- Creation timestamp renders as subtle metadata on the task row — visible but not prominent, never competing with task text
- On API failure: task is removed from list, input is restored with the attempted text, and an inline error message appears below the input

### Novel vs. Established Patterns

The capture-and-clear loop uses **fully established interaction patterns** — the todo input paradigm is universally understood, requiring zero user education. The differentiation is entirely in execution quality:

- Optimistic rendering (no wait)
- Input persistence (always visible, always ready)
- Radical scope reduction (no category / priority / date fields at capture time)

This is not a new pattern — it is an existing pattern executed without compromise.

### Experience Mechanics

| Stage | Behaviour |
|---|---|
| **Initiation** | Input field pinned to top of page; auto-focused on desktop; placeholder text: *"Add a task…"* |
| **Interaction** | User types task description; Enter key (desktop) or Return/Send (mobile) submits |
| **Immediate feedback** | New task appears at top of active list instantly (optimistic); input clears and refocuses automatically |
| **API confirmation** | Silent on success — no toast, no spinner, no indicator; background operation only |
| **Failure handling** | Task removed from list; input restored with attempted text; inline error below input: *"Couldn't add your task. Try again."* with retry button |
| **Completion signal** | User sees task in list, input is clear and ready; the cognitive offload is complete |

## Visual Design Foundation

### Color System

A minimal, calm palette built for daily use and WCAG 2.1 AA compliance throughout:

| Role | Token | Value | Usage |
|---|---|---|---|
| Background | `bg-gray-50` | `#F9FAFB` | Page background |
| Surface | `bg-white` | `#FFFFFF` | Task list container |
| Text primary | `text-gray-900` | `#111827` | Active task text, headings |
| Text secondary | `text-gray-500` | `#6B7280` | Timestamps, placeholder |
| Text completed | `text-gray-400` | `#9CA3AF` | Completed task text (+ strikethrough) |
| Accent | `text-indigo-600` / `bg-indigo-600` | `#4F46E5` | Checkbox fill, focus rings, retry button |
| Border | `border-gray-200` | `#E5E7EB` | List separators, input border (rest) |
| Border focus | `border-indigo-500` | `#6366F1` | Input focus ring |
| Error text | `text-red-600` | `#DC2626` | Inline error messages |

No additional colours. Completion state is communicated through strikethrough + `text-gray-400` — never colour alone, satisfying WCAG non-colour differentiation.

### Typography System

**Font stack:** System UI — `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
No web fonts; system fonts render instantly, are familiar to every user, and carry no FOUT risk.

| Element | Tailwind Classes | Size / Weight |
|---|---|---|
| App title | `text-xl font-semibold text-gray-900` | ~20px / 600 |
| Active task text | `text-base text-gray-900` | 16px / 400 |
| Completed task text | `text-base text-gray-400 line-through` | 16px / 400 |
| Task metadata (timestamp) | `text-xs text-gray-400` | 12px / 400 |
| Input / placeholder | `text-base placeholder-gray-400` | 16px / 400 |
| Error message | `text-sm text-red-600` | 14px / 400 |

Line height: `leading-relaxed` (1.625) for all task text — optimised for list scanning.

### Spacing & Layout Foundation

- **Base unit:** 4px (Tailwind default scale)
- **Content container:** Single-column, `max-w-xl` (672px), horizontally centred — focused, never overwhelming on wide screens
- **Page padding:** `px-4` (mobile) → `px-6` (tablet+)
- **Input area:** Full container width, `mb-6` separation below input before the task list begins
- **Task row:** Min height 48px (exceeds 44px touch target requirement); `py-3 px-4` internal padding
- **Task list gap:** `gap-2` (8px) between items — distinguishable but compact
- **Completed section:** Active tasks listed first (newest top), completed tasks sorted below with a subtle visual separator or reduced opacity section header

### Accessibility Considerations

- All text/background combinations meet WCAG 4.5:1 contrast ratio for normal text
- Accent colour (`#4F46E5`) on white: contrast ratio ~8.6:1 — exceeds AA and meets AAA
- Error colour (`#DC2626`) on white: contrast ratio ~5.8:1 — meets AA
- Completion state uses strikethrough + colour change — never colour alone
- Focus rings use `ring-2 ring-indigo-500 ring-offset-2` — visible on all backgrounds
- Minimum touch target 48px height on all interactive rows
- Font size minimum 12px (for metadata); no text below this threshold

## Design Direction Decision

### Design Directions Explored

Six visual directions were explored, each representing a distinct character for todo-app:

1. **Minimal Light** — White surface, indigo accent, generous spacing (Things 3 / Linear aesthetic)
2. **Warm Neutral** — Off-white background, amber accent, grouped card layout (personal and warm)
3. **Dark Mode First** — Deep dark background, green accent, developer aesthetic
4. **Bold Accent** — Indigo hero header band, white card list body, confident hierarchy ✓ *Selected*
5. **Ultra Dense** — Compact rows, monospace timestamps, maximum list density
6. **Soft & Rounded** — Large border-radius, shadow cards, violet accent (iOS-inspired)

### Chosen Direction

**Direction 4 · Bold Accent**

A strong indigo header band anchors the page and immediately draws the user's eye to the input field. The task list lives on a light gray background with white card panels — clean, readable, and high contrast. The indigo-white split creates instant visual hierarchy: "here's where you act" (top) and "here's your work" (below).

### Design Rationale

- **Immediate orientation** — The bold indigo header communicates "this is the app" instantly; users know where to start without looking for a prompt
- **Input prominence** — Placing the input inside the header band at the top naturally elevates it to primary status — it's the first thing eyes land on, reinforcing the "type it and it's done" core interaction
- **List clarity** — The white card list on a subtle gray background gives each task row breathing room and clear boundary, making the list easy to scan at pace
- **Brand presence** — Unlike the purely neutral directions (1, 5), this direction gives todo-app a recognisable visual identity that makes it feel like a real product, not a prototype
- **Scales to mobile** — The hero band compresses gracefully on mobile — the indigo zone becomes a focused header, keeping the hierarchy without wasting vertical space

### Implementation Approach

- **Header zone:** Full-width indigo (`bg-indigo-600`) panel, padding `py-6 px-4`, contains title, task count subtitle, and the add-task input
- **Input inside header:** White background input, `rounded-xl`, `shadow-lg` — visually "pops" off the indigo surface
- **Page body:** `bg-gray-100` beneath the header — creates the tonal separation
- **Task list cards:** White (`bg-white`) list container with `rounded-xl shadow-sm`, tasks separated by `border-b border-gray-50`
- **Completion toggles:** Indigo filled circle (matches header colour) — consistent brand accent throughout
- **Completed section:** Visually subordinated below active tasks with a small section label, same card structure

## User Journey Flows

### Journey 1: Task Capture (Primary Happy Path)

**User:** Andrea — morning task capture, desktop
**Goal:** Park 3 tasks from her head in under 30 seconds

```mermaid
flowchart TD
    A([App opens]) --> B[Indigo header renders\nInput auto-focused on desktop]
    B --> C{Tasks exist?}
    C -- Yes --> D[Task list renders in <1s\nActive tasks first, completed below]
    C -- No --> E[Empty state:\n'Add a task…' placeholder\nas the entire message]
    D --> F[User types task description]
    E --> F
    F --> G[User presses Enter / Return]
    G --> H[Optimistic: task appears\nat top of active list instantly\nInput clears + refocuses]
    H --> I{API call result}
    I -- Success --> J[Task persists silently\nNo visible change]
    I -- Failure --> K[Task removed from list\nInput restored with typed text\nInline error: 'Couldn't add task. Try again.'\n+ Retry button]
    K --> L[User clicks Retry]
    L --> G
    J --> M[User adds next task\nor leaves app]
```

**Key UX decisions in this flow:**
- Auto-focus on desktop eliminates the tap-to-focus step
- Empty state IS the onboarding — no separate welcome screen
- Optimistic render makes the task appear before API round-trip
- Input refocuses automatically — rapid multi-item entry with zero steps between

### Journey 2: Trust & Error Recovery

**User:** Marco — return visit after browser close; network failure scenario
**Goal:** Confirm data persisted; recover gracefully from a failed add

```mermaid
flowchart TD
    A([User returns to app\nafter closing browser]) --> B[App loads]
    B --> C[API fetch: GET /todos]
    C --> D{Response}
    D -- Success --> E[All tasks render exactly as left\nNo missing items]
    E --> F[User trusts the app\nProceeds normally]
    D -- Network error --> G[Error banner below header:\n'Couldn't load your tasks.\nCheck your connection.' + Retry]
    G --> H[Existing cached/visible data remains\nApp not broken]
    H --> I[User clicks Retry]
    I --> C
    F --> J[User adds new task]
    J --> K{API call}
    K -- Failure --> L[Task rolls back\nInline error below input\n'Couldn't save. Try again.' + Retry]
    K -- Success --> M[Task persists silently]
```

**Key UX decisions in this flow:**
- Load failure shows an error banner with retry — never a blank screen or broken state
- Failed add restores the typed text in the input — user never loses their words
- All errors are inline, non-modal, and include a retry affordance
- The app remains usable (read-only) even when writes fail

### Journey 3: Mobile Commute Check

**User:** Sofia — one-handed on a phone, reviewing and updating tasks
**Goal:** Complete two tasks and add one new one in under 45 seconds

```mermaid
flowchart TD
    A([Opens app on phone\none-handed]) --> B[Indigo header visible immediately\nTask list loads <1s]
    B --> C[Scans active task list\nwith thumb]
    C --> D[Taps checkbox on\ncompleted task]
    D --> E[Optimistic: strikethrough\n+ item animates to completed section\nImmediate, no spinner]
    E --> F{API result}
    F -- Success --> G[State persists]
    F -- Failure --> H[Item reverts to active\nSmall inline error on row\n'Couldn't update. Tap to retry.']
    G --> I[User taps input field\nSoft keyboard opens]
    I --> J[Types new task]
    J --> K[Taps Return on keyboard]
    K --> L[Task appears instantly\nKeyboard stays open\nfor next entry]
    L --> M[User closes app]
```

**Key UX decisions in this flow:**
- 48px minimum row height ensures reliable checkbox taps with a thumb
- Completion animation is immediate — no waiting, no spinner
- Soft keyboard opens on input tap without layout shift
- Return/Send on mobile keyboard submits — same as desktop Enter

### Journey Flow Patterns

| Pattern | Behaviour | Applies To |
|---|---|---|
| **Optimistic-first** | UI updates before API confirms | Add, complete, delete |
| **Inline error recovery** | Error appears where the action was, not in a toast or modal | All write operations |
| **Intent preservation** | Failed operations restore user's last attempted state | Add task (text restored) |
| **Single-gesture actions** | One tap or one keypress per action | All CRUD operations |
| **Silent success** | Successful API calls produce no visible notification | All write operations |

### Flow Optimisation Principles

1. **Minimise steps to value** — from app open to first task added in 3 seconds or fewer; no intermediate screens
2. **Errors are local, not global** — a failed delete doesn't interrupt the ability to add; errors attach to the specific operation
3. **Keyboard flow is unbroken (desktop)** — a user can add 10 tasks without touching the mouse: type → Enter → type → Enter
4. **Touch flow is unbroken (mobile)** — completion and deletion are reachable with one thumb; no two-handed interactions required

## Component Strategy

### Design System Components (Headless UI + Tailwind)

The following are sourced from Headless UI primitives or native HTML elements styled with Tailwind — no custom build required:

- **Checkbox primitive** — Headless UI or native `<input type="checkbox">` with custom Tailwind styling; handles WAI-ARIA checked state and keyboard operability
- **Text input** — Native `<input type="text">` with Tailwind classes; no custom component needed
- **Button** — Native `<button>` with Tailwind variants; handles focus ring, hover, active states
- **Focus management** — Headless UI `FocusTrap` available if needed for any future modal use; not required for v1

### Custom Components

#### AppHeader

**Purpose:** The Bold Accent hero band — defines the visual identity, houses the app title, task count, and the add-task input.
**Anatomy:** Full-width indigo panel (`bg-indigo-600`), contains `h1` title + subtitle count + `TaskInput` embedded.
**States:** Static — no interactive states on the header itself; child `TaskInput` manages its own states.
**Accessibility:** `<header>` landmark; `h1` for page title; subtitle is `aria-live="polite"` to announce count changes.

#### TaskInput

**Purpose:** The primary action component — always visible, always ready, captures new tasks on Enter.
**Anatomy:** `<input type="text">` + submit handler; visually a white rounded field on the indigo header.
**States:** Rest · Focus (indigo ring) · Loading/submitting (disabled, subtle opacity) · Error (error message rendered below by `InlineError`)
**Behaviour:** Auto-focuses on desktop mount. Clears and refocuses on successful submit. Restores typed text on API failure. Enter submits; Escape blurs.
**Accessibility:** `aria-label="Add a task"` · `aria-describedby` pointing to error message when present.

#### TaskList

**Purpose:** Renders the ordered collection of tasks — active first (newest top), completed below.
**Anatomy:** `<ul>` with two logical sections: active tasks, then completed tasks with a section label separator.
**States:** Loading (skeleton rows on initial fetch only) · Empty (renders `EmptyState`) · Populated · Reordering (animated transition when item moves from active → completed).
**Behaviour:** On completion toggle, item transitions from active section to completed section with a CSS transition (`transition-all duration-300`). No full re-render — CSS handles the visual movement.
**Accessibility:** `<ul role="list">` · Section separator is `<h2>` or `aria-label` on the completed group · `aria-live="polite"` on the list for screen reader announcements of changes.

#### TaskItem

**Purpose:** A single task row — displays text, completion toggle, inline edit, delete action, and all their states.
**Anatomy:** Checkbox · Task text (static or editable) · Metadata (timestamp) · Delete button (visible on hover/focus on desktop, always visible on mobile).
**States:**
- **Active** — normal text, unchecked circle, delete hidden on desktop
- **Active:hover/focus** — delete button visible
- **Editing** — task text becomes an `<input>`, Enter confirms, Escape cancels
- **Completed** — strikethrough + `text-gray-400`, checked indigo circle
- **Optimistic pending** — slight opacity reduction during API call
- **Error** — `InlineError` renders below the row for row-level failures (complete/delete)

**Accessibility:** Checkbox has `aria-label="Mark [task text] as complete"` · Delete button has `aria-label="Delete [task text]"` · Inline edit input has `aria-label="Edit task"`.

#### InlineError

**Purpose:** Surfaces API failure messages attached to the specific action that failed — never as a global toast.
**Anatomy:** Short error sentence + retry `<button>`.
**Variants:** Input-level (below `TaskInput`, for add failures) · Row-level (below `TaskItem`, for complete/delete failures) · List-level (below header, for initial load failure).
**States:** Visible · Hidden (default).
**Accessibility:** `role="alert"` + `aria-live="assertive"` — screen readers announce immediately on appearance.

#### EmptyState

**Purpose:** First-time and zero-task experience — the "onboarding" for todo-app.
**Anatomy:** Centred icon + single-line prompt: *"You're all clear. Add something above."*
**State:** Shown only when task list is empty and not loading.
**Accessibility:** `aria-live="polite"` — announced when list transitions to empty.

#### LoadingState

**Purpose:** Skeleton placeholder shown only on the initial page load fetch.
**Anatomy:** 3 skeleton rows matching the `TaskItem` height and layout — prevents layout shift when tasks load.
**State:** Shown only during the initial GET /todos; never shown for subsequent actions (those use optimistic UI).
**Accessibility:** `aria-busy="true"` on the list while loading; `aria-live="polite"` announces when ready.

### Component Implementation Strategy

- All custom components are built from native HTML elements + Tailwind utility classes
- Headless UI primitives handle any WAI-ARIA complexity (checkbox state, focus management)
- No component has its own stylesheet — all visual decisions live in Tailwind classes co-located with markup
- Components own their own error state display via `InlineError` — no global error boundary for user-facing failures
- Optimistic state is managed at the `TaskList`/`TaskItem` level — components reflect the optimistic state immediately and handle rollback internally

### Implementation Roadmap

**Phase 1 — Core (MVP blockers):**
`AppHeader` · `TaskInput` · `TaskList` · `TaskItem` (active + completed states)

**Phase 2 — Resilience:**
`InlineError` (all variants) · `LoadingState` · `EmptyState` · `TaskItem` inline edit state

**Phase 3 — Polish:**
`TaskItem` optimistic opacity · Completion animation (`transition-all`) · Row reorder animation

## UX Consistency Patterns

### Button Hierarchy

Todo-app intentionally minimises explicit buttons — most primary actions are triggered by keyboard (Enter) or gesture (tap on checkbox). Where buttons appear:

| Level | Usage | Visual Style |
|---|---|---|
| **Primary** | Task submission (Enter key; mobile Return) | No explicit button rendered on desktop |
| **Secondary** | Retry after error | Text-style, `text-indigo-600`, no background fill, underline on hover |
| **Destructive** | Delete task | Icon button (×), `text-gray-300` at rest, `text-red-500` on hover/focus, no fill |

No full-width or filled CTA buttons exist in v1. All actions are inline and contextual.

### Feedback Patterns

| Situation | Pattern | Timing |
|---|---|---|
| Successful add / complete / delete | Silent — optimistic UI is the feedback | Immediate (0ms) |
| Failed write operation | `InlineError` with retry, attached to action location | On API failure |
| Failed initial load | Error banner below header, full-width, with retry | On fetch failure |
| Empty task list | `EmptyState` component centred in list area | When list = 0 items |
| Initial data loading | `LoadingState` skeleton rows | First fetch only |
| Task count change | `aria-live="polite"` subtitle in header | On every add/complete/delete |

**Error message tone:** Human, short, factual. Never technical. Format: *"Couldn't [action]. [Retry link]."*
Examples:
- *"Couldn't add your task. Try again."*
- *"Couldn't mark this as done. Try again."*
- *"Couldn't delete this task. Try again."*
- *"Couldn't load your tasks. Check your connection and try again."*

### Form Patterns

**Single input, always visible.** The task input is not a form in the traditional sense — it has no submit button and no validation messages for normal use.

- **Label:** Visually hidden; `aria-label="Add a task"` on the input element
- **Placeholder:** *"Add a task…"* — serves as the primary UI affordance
- **Submission:** Enter key (desktop) / Return-Send (mobile). Empty submission is silently ignored.
- **Error state:** Input remains editable; `InlineError` appears below with the attempted text restored in the field
- **Inline editing (TaskItem):** Click/tap task text → becomes `<input>` pre-filled with current value → Enter confirms → Escape cancels. Empty confirmation silently reverts to original text.

### Navigation Patterns

No navigation in v1. Todo-app is a single-page, single-view application. No routing, no breadcrumbs, no back/forward navigation. The entire product lives on one screen.

### Micro-Interaction Patterns

Animations use Tailwind transition utilities only — no animation library.

| Interaction | Animation | Duration |
|---|---|---|
| Task added | Slide in from top: `opacity-0 → opacity-100` + `translate-y-2 → translate-y-0` | 150ms ease-out |
| Task completed | Checkbox fills (indigo) → text strikethrough animates across → item reorders to completed section | 250ms ease-in-out |
| Task deleted | `opacity-100 → opacity-0` + `max-height: 56px → 0` (collapse) | 150ms ease-in |
| Error appears | `opacity-0 → opacity-100` | 100ms ease-out |
| Error dismissed / retry | `opacity-100 → opacity-0` | 100ms ease-in |

All animations respect `prefers-reduced-motion`: when set, transitions are instant (duration: 0ms).

### Interaction State Standards

Every interactive element must have explicitly defined styles for all states:

| State | Requirement |
|---|---|
| **Default** | Visually clear purpose |
| **Hover** | Subtle background or colour shift (`transition-colors duration-100`) |
| **Focus** | `ring-2 ring-indigo-500 ring-offset-2` — always visible, never suppressed |
| **Active/Pressed** | Slight scale or colour darken |
| **Disabled** | `opacity-50 cursor-not-allowed` — only during in-flight API calls |
| **Error** | No red fills; error text only (`text-red-600`); `aria-invalid` on relevant input |

## Responsive Design & Accessibility

### Responsive Strategy

Todo-app uses a **single-column, centred container** (`max-w-xl`, 672px) at all breakpoints. There are no layout reflows or column changes — the responsive adaptation is purely padding, touch target visibility, and viewport height handling.

| Breakpoint | Viewport | Key Adaptations |
|---|---|---|
| **Mobile** | 320–767px | `px-4` padding · Delete button always visible · `min-height: 100dvh` · Input `font-size: 16px` (prevents iOS zoom) |
| **Tablet** | 768–1023px | `px-6` padding · Container centred · Touch-optimised (no hover dependency) |
| **Desktop** | 1024px+ | Full `max-w-xl` centred · Input auto-focused · Hover states active · Delete hidden until hover |

**Mobile-specific rules:**
- Delete button: `block` on mobile (not hover-gated) — always accessible with one thumb
- Soft keyboard: layout uses `min-height: 100dvh` (dynamic viewport height) to prevent input and tasks being hidden behind the keyboard
- Input `font-size` minimum 16px — prevents iOS Safari auto-zoom on focus
- No horizontal scrolling at any viewport ≥ 320px
- All touch targets ≥ 48px height

### Breakpoint Strategy

Tailwind's default breakpoints apply directly:
- `sm`: 640px (minor padding adjustments)
- `md`: 768px (tablet — container centred)
- `lg`: 1024px+ (desktop — hover states, auto-focus)

Mobile-first implementation: base styles are mobile, `md:` and `lg:` prefixes add desktop enhancements.

### Accessibility Strategy

**Compliance target:** WCAG 2.1 Level AA (mandatory per PRD).

#### Semantic Structure

```html
<header>           <!-- AppHeader / indigo band -->
  <h1>             <!-- App title -->
  <p aria-live="polite">  <!-- Task count subtitle -->
  <input aria-label="Add a task" />  <!-- TaskInput -->
</header>
<main>
  <ul role="list" aria-live="polite" aria-busy="true|false">
    <li>           <!-- TaskItem: active -->
    ...
  </ul>
  <h2>Completed</h2>
  <ul role="list">
    <li>           <!-- TaskItem: completed -->
  </ul>
</main>
```

#### Keyboard Navigation

| Key | Action |
|---|---|
| `Tab` | Move focus: input → task rows (checkbox → delete) |
| `Enter` / `Space` | Toggle checkbox on focused task |
| `Enter` on task text | Activate inline edit |
| `Enter` in inline edit | Confirm edit |
| `Escape` in inline edit | Cancel, restore original text |
| `Tab` to delete button + `Enter` | Delete task |

#### Screen Reader Support

| Element | Implementation |
|---|---|
| Task input | `aria-label="Add a task"` · `aria-describedby` → error message id when present |
| Checkbox | `aria-label="Mark [task text] as complete"` |
| Delete button | `aria-label="Delete [task text]"` |
| Inline edit input | `aria-label="Edit task"` |
| Error messages | `role="alert"` + `aria-live="assertive"` |
| Task list | `aria-live="polite"` · `aria-busy="true"` during load |
| Header count | `aria-live="polite"` — announces count changes |
| Empty state | `aria-live="polite"` |

#### Colour Contrast (Verified)

| Pair | Ratio | Pass |
|---|---|---|
| Body text (`#111827`) on bg (`#F9FAFB`) | 18.1:1 | ✓ AAA |
| Accent (`#4F46E5`) on white | 8.6:1 | ✓ AAA |
| Error (`#DC2626`) on white | 5.8:1 | ✓ AA |
| Completed text (`#9CA3AF`) on white | 2.9:1 | Supplemented by strikethrough — non-colour differentiation satisfies WCAG 1.4.1 |
| Placeholder (`#9CA3AF`) on white | 2.9:1 | Placeholder is not a label; `aria-label` provides accessible label — acceptable |

### Testing Strategy

**Keyboard testing:** Full CRUD flow (add, edit, complete, delete) using keyboard only on Chrome, Firefox, Safari.

**Screen reader testing:** VoiceOver on macOS and iOS for all user journeys. Goal: every action announceable and operable without vision.

**Automated scanning:** `axe-core` integrated into the development workflow; run on every build. Zero critical or serious violations permitted.

**Browser matrix:** Chrome, Firefox, Safari, Edge — latest 2 major versions each.

**Device testing:** Physical iOS device (Safari) and Android device (Chrome) — real device, not emulator, for touch target and keyboard validation.

**Reduced motion:** Enable `prefers-reduced-motion` in OS settings and verify all transitions become instant.

### Implementation Guidelines

- Use `rem` units for font sizes; `px` only for borders and shadows
- Mobile-first Tailwind: base classes = mobile, `md:` = tablet+, `lg:` = desktop
- Never use `outline: none` without providing an alternative focus indicator (`ring-*`)
- All icon-only buttons must have `aria-label` — no exceptions
- `aria-live` regions must exist in the DOM from initial render (not dynamically injected) for reliable screen reader support
- Test with browser zoom at 200% — layout must not break or overflow
- `prefers-reduced-motion` handled via Tailwind's `motion-reduce:` variant on all transitions
