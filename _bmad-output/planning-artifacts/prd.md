---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain-skipped
  - step-06-innovation-skipped
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
  - step-12-complete
inputDocuments:
  - 'user-provided-product-vision (inline)'
workflowType: 'prd'
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Product Requirements Document - todo-app

**Author:** Andrea
**Date:** 2026-03-20

## Executive Summary

Todo-app is a personal task management web application built for speed, reliability, and zero-friction interaction. It targets individual users who want a fast, no-nonsense way to track daily tasks without the overhead of feature-heavy productivity tools. The core problem it solves: existing todo applications have become bloated and complex, trading immediacy for configurability. Todo-app strips task management back to its essential operations — add, edit, complete, and delete — and executes them instantly and reliably.

The application is a full-stack web app with a responsive frontend that works across desktop and mobile, backed by a persistent API. Users see their tasks immediately on load, interact without onboarding, and experience instant feedback on every action. The first version intentionally excludes accounts, collaboration, prioritization, deadlines, and notifications — the minimal scope is a deliberate product decision, not a compromise.

### What Makes This Special

Radical simplicity is the product, not a limitation. Where competitors add features, todo-app removes friction. The quality bar is personal: this is built to be used daily by its creator, which means zero tolerance for slowness, confusion, or unnecessary steps. If a user can open the app, manage their tasks, and close it in seconds — without thinking about the tool itself — the product succeeds.

## Success Criteria

### User Success

- A brand new user can add, edit, complete, and delete a task within their first 60 seconds of use, with zero onboarding or guidance required
- The experience feels invisible — users think about their tasks, not the tool; no interaction requires conscious thought about how to use the app
- Tasks are always present and correct across page refreshes and browser sessions; data never disappears or appears inconsistent
- The interface clearly communicates task status (active vs. completed) at a glance, requiring no interpretation

### Business Success

- Demonstrates clean, well-structured full-stack engineering — the codebase serves as a portfolio artifact showcasing sound architecture and professional implementation quality
- Becomes a daily-use personal productivity tool for the creator — the ultimate dogfooding test: if it gets used every day without friction, it succeeded
- Future-ready for public release: architecture does not block adding user accounts or multi-user support when the app is shared publicly

### Technical Success

- UI interactions (add, edit, complete, delete) complete in under 200ms with visual feedback
- API responses return in under 500ms under normal conditions
- Todo data persists durably across sessions — no data loss on refresh, tab close, or network interruption
- Application loads and displays the full task list in under 1 second on a standard connection
- Codebase is clean, understandable, and extensible — a future developer (or future self) can add features without significant rework

### Measurable Outcomes

- Core CRUD flow completable in under 60 seconds by a first-time user with no guidance
- Zero data loss across normal usage patterns (refresh, tab close, re-open)
- All user interactions feel instantaneous (<200ms UI response, <500ms API)
- Works correctly on desktop and mobile browsers without layout or usability issues

## User Journeys

### Journey 1: The Task Capture Moment *(Primary User — Happy Path)*

**Meet Andrea.** It's 9am. She's just sat down with her coffee and three things are already rattling around in her head — a meeting to prep, an email to send, a grocery run to remember. She doesn't want to open a complex app. She doesn't want to create a project or pick a priority. She just needs to park these thoughts somewhere reliable so her brain can stop holding them.

She opens the todo app. Her existing tasks are already there — no loading spinner long enough to notice. She types the first task and hits Enter. It appears instantly. She adds the second, then the third. Thirty seconds in, her list is there and her head is clear.

Later that afternoon, she comes back. She taps the checkbox next to the meeting prep task — it visually shifts to completed, crossed out, moved to the bottom of the list. She deletes the grocery item because she handled it. The list updates immediately; no confirmation dialog, no delay.

**What she feels:** In control. The app did exactly what she needed it to, exactly when she needed it, with no friction.

### Journey 2: The "Did I Lose Everything?" Moment *(Primary User — Trust Test & Error Recovery)*

**Meet Marco.** He added six tasks yesterday — work items, personal reminders, a mix. He closed the browser tab and went on with his day. Today he reopens the app.

His six tasks are all there. Exactly as he left them. He exhales — this is a tool he can trust.

*But what if something goes wrong?* Marco tries to add a new task, but the backend is temporarily unreachable. Instead of a silent failure or a broken UI, he sees a clear, calm message: *"Couldn't save your task — please check your connection and try again."* The app doesn't crash. His existing tasks are still visible. He knows exactly what happened and what to do next. He retries a minute later and it works.

**What he feels:** Even when something breaks, the app doesn't panic — and neither does he. It communicates clearly, doesn't lose his data, and lets him recover without stress.

### Journey 3: The Mobile Commute Check *(Primary User — Alternate Context)*

**Meet Sofia.** She's on a train, phone in one hand, bag in the other. She opens the app to see what she needs to do before tonight. The list loads fast — no waiting. She reads through it, taps to complete two tasks she handled this morning. The checkboxes respond immediately under her thumb; no missed taps, no tiny targets.

She remembers something she needs to add. She taps the input field, types a short task, submits. It appears at the top of her list. She closes the app. Forty-five seconds total.

**What she feels:** The app works on her phone just as well as on her laptop. She didn't have to pinch-zoom, scroll awkwardly, or deal with a desktop-only layout crammed onto a small screen.

### Journey Requirements Summary

| Journey | Capabilities Revealed |
|---|---|
| Task Capture | Fast initial load, inline task entry (Enter to submit), instant list update, task editing, task deletion, completion toggle with visual state change |
| Trust & Error Recovery | Durable persistence across sessions, meaningful error messages on API failure, non-destructive failure (existing data remains visible), retry affordance |
| Mobile Commute | Responsive touch-friendly layout, adequately sized tap targets, fast load on mobile connections, no mobile-specific UX degradation |

## Web Application Specific Requirements

### Browser Matrix

- **Supported:** Modern evergreen browsers — Chrome, Firefox, Safari, Edge (latest 2 major versions)
- **Unsupported browsers:** Display a clear, friendly message informing the user their browser is not supported and directing them to upgrade (e.g., *"This app requires a modern browser. Please use the latest version of Chrome, Firefox, Safari, or Edge."*)
- **No support required for:** Internet Explorer, legacy mobile browsers, or browsers more than 2 major versions behind current

### Responsive Design

- Fully responsive layout supporting desktop (1024px+), tablet (768px–1023px), and mobile (320px–767px) breakpoints
- Touch-friendly interaction targets (minimum 44×44px tap targets on mobile)
- No horizontal scrolling on any supported viewport
- Consistent functionality across all screen sizes — no features degraded or hidden on mobile

### Technical Architecture Considerations

- SPA frontend served as static assets (HTML/CSS/JS bundle)
- Backend API: RESTful, JSON request/response, standard HTTP status codes
- Frontend communicates exclusively with the backend API — no direct database access from client
- API design must not preclude adding authentication headers in future (auth is post-MVP)
- SEO not required for v1 — semantic HTML maintained for accessibility correctness only
- v1 uses request-response model — no WebSockets or SSE; real-time sync is post-MVP
- UI reflects the latest server state on each user-initiated action

### Implementation Considerations

- Error states displayed inline, non-disruptively — no full-page error screens for recoverable failures
- Network errors surface a human-readable message with retry affordance (per Journey 2)
- Empty state (no tasks yet) handled gracefully with a clear prompt to add the first task
- Loading state shown only on initial app load; subsequent interactions use optimistic UI

### Data Architecture Constraints

These constraints are architectural and not directly user-visible, but are listed here as they shape the data model and API contract:

- **FR13:** The system supports adding user authentication in a future release without requiring changes to the todo data storage structure
- **FR14:** Each todo item records an immutable creation timestamp at the moment it is created — the creation time is never modified after initial storage

> These constraints are elaborated in [MVP Feature Set — Data Architecture](#mvp-feature-set-phase-1).

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Experience MVP — deliver a complete, polished core experience for a single user. The bar is not "minimum viable prototype" but "minimum viable product that feels finished and is usable daily."

**Resource Requirements:** Solo developer. Scope and implementation complexity should remain manageable for a single engineer to build, test, and maintain.

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**
- Task Capture (happy path — add, edit, complete, delete)
- Trust & Error Recovery (persistence across sessions, graceful error handling)
- Mobile Commute (responsive, touch-friendly, fast)

**Must-Have Capabilities:**
- View all todos on load (no login required)
- Add a new todo item with a text description
- Edit an existing todo item's description
- Toggle todo completion status (complete / incomplete)
- Delete a todo item
- Visual distinction between active and completed tasks
- Responsive layout: desktop, tablet, and mobile (320px+)
- Empty state, loading state, and inline error states
- Meaningful error messages on API failure with retry affordance
- Durable data persistence via backend API
- WCAG 2.1 AA accessibility compliance
- Unsupported browser detection with a helpful upgrade message

**Data Architecture:**
- A single default user is seeded in the database at startup
- All todo items are associated with this default user's `user_id`
- The `user_id` foreign key is present in the data model from day one, making future multi-user support a matter of adding authentication rather than restructuring data
- Each todo item stores: `id`, `user_id`, `description` (text), `completed` (boolean), `created_at` (timestamp)
- `created_at` is set server-side at creation time and is immutable — never modified by client
- The frontend has no awareness of user identity in v1 — the backend resolves the default user transparently

### Post-MVP Features

**Phase 2 — Growth (Post-MVP):**
- User authentication and personal accounts (the default user gives way to real user records)
- Task prioritization (high / medium / low)
- Due dates and deadline management
- Labels or tags for task organisation
- Notifications and reminders
- Real-time sync across tabs/devices (WebSockets or SSE)

**Phase 3 — Expansion (Vision):**
- Public release as a hosted multi-user service
- Task sharing and collaboration
- The v1 data model and API require no breaking changes to support this phase

### Risk Mitigation Strategy

**Technical Risks:**
- *Optimistic UI complexity:* Keep v1 optimistic updates simple — update UI immediately on action, roll back on API failure with an error message. No complex conflict resolution needed.
- *Data model future-proofing:* Mitigated by the default user pattern described above.

**Resource Risks (Solo Developer):**
- Scope is deliberately minimal — this is by design
- If development stalls, the MVP remains shippable without any Growth or Vision features
- Prioritise working software over polish; accessibility and error states are non-negotiable but visual polish can iterate

## Functional Requirements

### Todo Management

- **FR1:** User can create a new todo item by providing a text description
- **FR2:** User can edit the text description of an existing todo item
- **FR3:** User can mark a todo item as complete
- **FR4:** User can mark a completed todo item as incomplete (toggle)
- **FR5:** User can delete a todo item
- **FR6:** User can view all their todo items in a single list

### Task Display & Status

- **FR7:** The system displays active and completed todo items with a clear visual distinction — completed items are immediately distinguishable from active items at a glance without relying on colour alone
- **FR8:** The system displays a todo item's creation time as metadata, enabling users to recall when a task was added
- **FR9:** The system presents an empty state when no todo items exist, with a prompt to add the first task
- **FR10:** The system displays a loading state while the initial todo list is being fetched
- **FR11:** Todo items are ordered by creation time, newest first

### Data Persistence

- **FR12:** The system persists all todo items durably across browser sessions and page refreshes

### Error Handling & Feedback

- **FR15:** The system provides visual feedback within 200ms when a user performs an action (add, edit, complete, delete)
- **FR16:** When an API operation fails, the system displays an error message that (a) names the failed action, (b) states that the operation did not complete, and (c) includes a visible retry affordance
- **FR17:** When an API operation fails, the system does not lose or corrupt existing todo data already displayed
- **FR18:** The system provides a retry mechanism following a failed API operation
- **FR19:** The system reverts UI changes if the corresponding API call fails

### Browser & Platform Support

- **FR20:** The system detects unsupported browsers and displays a message informing the user their browser is not supported and directing them to upgrade
- **FR21:** The system is fully functional on desktop, tablet, and mobile screen sizes
- **FR22:** All interactive elements are operable via touch on mobile devices

### Accessibility

- **FR23:** All user interactions (add, edit, complete, delete) are fully operable via keyboard alone
- **FR24:** The system is compatible with screen readers through appropriate accessibility markup and ARIA attributes where native semantics are insufficient
- **FR25:** All text and interactive elements meet WCAG 2.1 AA colour contrast requirements (minimum 4.5:1 for normal text)
- **FR26:** All interactive elements have visible focus indicators
- **FR27:** All form inputs and action buttons have accessible labels

## Non-Functional Requirements

### Performance

- UI interactions (add, edit, complete, delete) complete with visual feedback in under 200ms
- API responses return in under 500ms for a single active user under standard load (no concurrent users in v1)
- Initial page load with full todo list visible in under 1 second on a standard broadband connection
- Subsequent user actions (add, edit, complete, delete) reflect visually in under 200ms regardless of API response time

### Security

- All user-provided text (todo descriptions) is sanitised before storage to prevent XSS and injection attacks
- Content is escaped before rendering to prevent stored XSS
- Application is served exclusively over HTTPS — no HTTP access permitted in production
- API does not expose internal error details or stack traces to the client — generic error messages only
- Rate limiting is a post-MVP consideration; not required for v1

### Scalability

- The system must function correctly for a single active user with up to 500 todo items without performance degradation beyond stated targets
- Data model and API design must not preclude multi-user support — adding user authentication in a future release must not require changes to the todo data structure or existing API contract
- Backend architecture must support deployment to a horizontally scalable hosting environment without architectural rework when transitioning to public release (Phase 3)

### Accessibility

- WCAG 2.1 AA compliance across all user-facing functionality
- Full keyboard operability for all todo actions (add, edit, complete, delete)
- Screen reader compatibility via appropriate accessibility markup and ARIA attributes where native semantics are insufficient
- Minimum colour contrast ratio of 4.5:1 for normal text, 3:1 for large text and UI components
- Visible focus indicators on all interactive elements
- No reliance on colour alone to convey information (e.g. completion status indicated by both colour and visual treatment such as strikethrough)

### Reliability

- Todo data must persist durably — zero data loss across page refresh, tab close, and browser restart as verified by retrieving all previously created items after each event
- Failed API operations must not corrupt or discard existing client-side data
- The application must remain usable (read-only at minimum) when the API is temporarily unavailable — existing loaded todos remain visible with a clear error message
