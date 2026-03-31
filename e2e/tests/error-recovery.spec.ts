import { test, expect } from "../fixtures/test-base";
import type { Page } from "@playwright/test";

// ---------------------------------------------------------------------------
// Shared mock responses
// ---------------------------------------------------------------------------

/** 500 error body returned by all error-intercepting route handlers */
const ERR_500 = JSON.stringify({
  error: "Internal Server Error",
  statusCode: 500,
});

/**
 * Pre-seeded fake todos used by tests that need an existing item.
 * These never hit the database — all API calls are intercepted by page.route().
 */
const TOGGLE_TODO = {
  id: "test-toggle-001",
  description: "Task to toggle with failure",
  completed: false,
  createdAt: "2026-01-01T00:00:00.000Z",
};

const DELETE_TODO = {
  id: "test-delete-001",
  description: "Task to delete with failure",
  completed: false,
  createdAt: "2026-01-01T00:00:00.000Z",
};

const EDIT_TODO = {
  id: "test-edit-001",
  description: "Task to edit with failure",
  completed: false,
  createdAt: "2026-01-01T00:00:00.000Z",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type PageParam = Page;

/**
 * Mock GET /api/v1/todos to return the given list.
 * Must be set up BEFORE page.goto() so the initial load sees the seeded data.
 */
async function mockTodoList(page: PageParam, todos: object[]) {
  await page.route("**/api/v1/todos", (route) => {
    if (route.request().method() === "GET") {
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(todos),
      });
    } else {
      route.continue();
    }
  });
}

/**
 * Intercept a specific HTTP method on a URL pattern and force a 500 response.
 */
async function intercept500(
  page: PageParam,
  urlPattern: string,
  method: string,
) {
  await page.route(urlPattern, (route) => {
    if (route.request().method() === method) {
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: ERR_500,
      });
    } else {
      route.continue();
    }
  });
}

test.describe("Error recovery and resilience", () => {
  // Guarantee route intercepts are torn down even when an assertion throws mid-test,
  // preventing leaked handlers from affecting subsequent tests.
  test.afterEach(async ({ page }) => {
    await page.unroute("**/api/v1/todos");
    await page.unroute("**/api/v1/todos/*");
  });

  // Task 2: Add todo API failure (AC: #1, #5)
  test("add todo API failure → optimistic rollback, inline error below input, retry succeeds", async ({
    page,
  }) => {
    const taskDescription = "Task that will fail to add";

    // Seed empty list so the page loads without waiting on a real backend
    await mockTodoList(page, []);
    await page.goto("/");

    const input = page.getByRole("textbox", { name: "Add a task" });
    await expect(input).toBeVisible();
    await input.fill(taskDescription);

    // Intercept the add mutation → 500 before pressing Enter
    await intercept500(page, "**/api/v1/todos", "POST");
    await input.press("Enter");

    // Optimistic rollback confirmed by the add InlineError appearing below TaskInput
    const addError = page.locator("#task-input-error");
    await expect(addError).toContainText("Couldn't add your task");

    // Optimistic item must be gone after rollback
    await expect(
      page.getByRole("button", { name: `Edit task: ${taskDescription}` }),
    ).not.toBeVisible();

    // Retry button must be visible
    const retryButton = addError.getByRole("button", { name: "Try again." });
    await expect(retryButton).toBeVisible();

    // Remove error intercept for POST and add a success mock for the retry.
    // Without mocking the retry POST, the request goes to the Vite proxy which
    // has no backend and immediately returns ECONNREFUSED — the optimistic item
    // appears and disappears in ~1-5ms, too fast for Playwright to catch.
    await page.unroute("**/api/v1/todos");
    const addedTodo = {
      id: "test-add-retry-001",
      description: taskDescription,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    await page.route("**/api/v1/todos", (route) => {
      if (route.request().method() === "POST") {
        route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify(addedTodo),
        });
      } else if (route.request().method() === "GET") {
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([addedTodo]),
        });
      } else {
        route.continue();
      }
    });
    await retryButton.click();
    await expect(
      page.getByRole("button", { name: `Edit task: ${taskDescription}` }),
    ).toBeVisible({ timeout: 10_000 });
    // Error banner must clear after a successful retry
    await expect(addError).not.toBeVisible({ timeout: 10_000 });
  });

  // Task 3: Toggle completion API failure (AC: #2, #5)
  test("toggle completion API failure → reverts to active state, per-row inline error, retry succeeds", async ({
    page,
  }) => {
    // Pre-seed the todo via GET mock — no real backend POST needed
    await mockTodoList(page, [TOGGLE_TODO]);
    await page.goto("/");
    await expect(
      page.getByRole("button", {
        name: `Edit task: ${TOGGLE_TODO.description}`,
      }),
    ).toBeVisible();

    // Intercept PATCH (toggle mutation) → 500
    await intercept500(page, "**/api/v1/todos/*", "PATCH");

    // Click the checkbox to mark as complete
    await page
      .getByRole("checkbox", {
        name: `Mark "${TOGGLE_TODO.description}" as complete`,
      })
      .click();

    // Task must revert to active state (no line-through, unchecked) after rollback
    const taskButton = page.getByRole("button", {
      name: `Edit task: ${TOGGLE_TODO.description}`,
    });
    await expect(taskButton).not.toHaveClass(/line-through/);
    // Also assert the ARIA checked state — the canonical completion state
    const toggleCheckbox = page.getByRole("checkbox", {
      name: `Mark "${TOGGLE_TODO.description}" as complete`,
    });
    await expect(toggleCheckbox).not.toBeChecked();

    // Per-row InlineError must appear (setItemError is deferred via setTimeout
    // so it fires after React commits the rollback render, ensuring the active-
    // section TodoItem handle is in itemHandles when setError is called)
    const todoItem = page
      .getByRole("listitem")
      .filter({ hasText: TOGGLE_TODO.description });
    const itemError = todoItem.getByRole("alert");
    await expect(itemError).toContainText("Couldn't mark this as done");

    const retryButton = itemError.getByRole("button", { name: "Try again." });
    await expect(retryButton).toBeVisible();

    // Remove PATCH error intercept and set up PATCH success + updated GET mock
    await page.unroute("**/api/v1/todos/*");
    await page.unroute("**/api/v1/todos");

    const completedTodo = { ...TOGGLE_TODO, completed: true };
    await page.route("**/api/v1/todos/*", (route) => {
      if (route.request().method() === "PATCH") {
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(completedTodo),
        });
      } else {
        route.continue();
      }
    });
    await mockTodoList(page, [completedTodo]);

    await retryButton.click();
    await expect(page.getByRole("heading", { name: "Completed" })).toBeVisible({
      timeout: 10_000,
    });
    await expect(taskButton).toHaveClass(/line-through/, { timeout: 10_000 });
  });

  // Task 4: Delete API failure (AC: #3, #5)
  test("delete API failure → item reappears in list, per-row inline error, retry succeeds", async ({
    page,
  }) => {
    // Pre-seed the todo via GET mock
    await mockTodoList(page, [DELETE_TODO]);
    await page.goto("/");
    await expect(
      page.getByRole("button", {
        name: `Edit task: ${DELETE_TODO.description}`,
      }),
    ).toBeVisible();

    // Intercept DELETE → 500
    await intercept500(page, "**/api/v1/todos/*", "DELETE");

    // Click the delete button
    await page
      .getByRole("button", { name: `Delete "${DELETE_TODO.description}"` })
      .click();

    // Item must reappear after optimistic rollback
    const taskButton = page.getByRole("button", {
      name: `Edit task: ${DELETE_TODO.description}`,
    });
    await expect(taskButton).toBeVisible();

    // Per-row InlineError must appear
    const todoItem = page
      .getByRole("listitem")
      .filter({ hasText: DELETE_TODO.description });
    const itemError = todoItem.getByRole("alert");
    await expect(itemError).toContainText("Couldn't delete this task");

    const retryButton = itemError.getByRole("button", { name: "Try again." });
    await expect(retryButton).toBeVisible();

    // Remove error intercepts and set up DELETE success + empty GET mock
    await page.unroute("**/api/v1/todos/*");
    await page.unroute("**/api/v1/todos");

    await page.route("**/api/v1/todos/*", (route) => {
      if (route.request().method() === "DELETE") {
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(DELETE_TODO),
        });
      } else {
        route.continue();
      }
    });
    await mockTodoList(page, []);

    await retryButton.click();
    await expect(taskButton).not.toBeVisible({ timeout: 10_000 });
  });

  // Task 5: Initial page load failure (AC: #4, #5)
  test("initial page load failure → page-level error banner, retry clears the error", async ({
    page,
  }) => {
    // Intercept ALL GET requests (including TanStack Query retries) → 500 BEFORE navigating
    await page.route("**/api/v1/todos", (route) => {
      if (route.request().method() === "GET") {
        route.fulfill({
          status: 500,
          contentType: "application/json",
          body: ERR_500,
        });
      } else {
        route.continue();
      }
    });

    await page.goto("/");

    // TanStack Query retries the GET 3× with exponential back-off (~7s total)
    // before setting isError=true; use an extended timeout to accommodate this
    const loadError = page.locator("main").getByRole("alert");
    await expect(loadError).toContainText("Couldn't load your tasks", {
      timeout: 15_000,
    });

    const retryButton = loadError.getByRole("button", { name: "Try again." });
    await expect(retryButton).toBeVisible();

    // Remove the GET intercept and add a success mock before clicking retry.
    // When retry fires: isFetching becomes true → !isFetching = false →
    // the InlineError's condition evaluates to false → banner disappears.
    await page.unroute("**/api/v1/todos");
    await mockTodoList(page, []);
    await retryButton.click();
    await expect(loadError).not.toBeVisible({ timeout: 10_000 });
  });

  // Task 6: Edit API failure (AC: #2, #5)
  test("edit API failure → reverts to original description, per-row inline error with retry button", async ({
    page,
  }) => {
    const newDescription = "This edit will fail";

    // Pre-seed the todo via GET mock
    await mockTodoList(page, [EDIT_TODO]);
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: `Edit task: ${EDIT_TODO.description}` }),
    ).toBeVisible();

    // Click task description to enter inline edit mode
    await page
      .getByRole("button", { name: `Edit task: ${EDIT_TODO.description}` })
      .click();
    const editInput = page.getByRole("textbox", { name: "Edit task" });
    await expect(editInput).toBeVisible();
    await editInput.fill(newDescription);

    // Intercept PATCH (edit mutation) → 500 BEFORE pressing Enter
    await intercept500(page, "**/api/v1/todos/*", "PATCH");
    await editInput.press("Enter");

    // Task must revert to original description after optimistic rollback
    await expect(
      page.getByRole("button", { name: `Edit task: ${EDIT_TODO.description}` }),
    ).toBeVisible();

    // Per-row InlineError must appear
    const todoItem = page
      .getByRole("listitem")
      .filter({ hasText: EDIT_TODO.description });
    const itemError = todoItem.getByRole("alert");
    await expect(itemError).toContainText("Couldn't update this task");

    const retryButton = itemError.getByRole("button", { name: "Try again." });
    await expect(retryButton).toBeVisible();

    // Set up retry: remove 500 intercept, add PATCH success + GET updated mock
    await page.unroute("**/api/v1/todos/*");
    await page.unroute("**/api/v1/todos");
    const editedTodo = { ...EDIT_TODO, description: newDescription };
    await page.route("**/api/v1/todos/*", (route) => {
      if (route.request().method() === "PATCH") {
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(editedTodo),
        });
      } else {
        route.continue();
      }
    });
    await mockTodoList(page, [editedTodo]);

    await retryButton.click();

    // Retry succeeds: item shows new description, error alert is dismissed
    await expect(
      page.getByRole("button", { name: `Edit task: ${newDescription}` }),
    ).toBeVisible({ timeout: 10_000 });
    await expect(itemError).not.toBeVisible({ timeout: 10_000 });
  });
});
