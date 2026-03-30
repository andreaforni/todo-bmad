import { test, expect } from "../fixtures/test-base";

test.describe("Todo CRUD operations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
  });

  // Test (a): Add task → verify it appears at top of active list
  test("add a task → task appears at top of active list", async ({ page }) => {
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.fill("My new task");
    await input.press("Enter");

    // Task should now be visible in the active list
    await expect(
      page.getByRole("button", { name: "Edit task: My new task" }),
    ).toBeVisible();

    // Verify it appears before the Completed heading (if heading exists) — i.e. in active section
    const completedHeading = page.getByRole("heading", { name: "Completed" });
    const taskButton = page.getByRole("button", {
      name: "Edit task: My new task",
    });

    const headingCount = await completedHeading.count();
    if (headingCount > 0) {
      await expect(completedHeading).toBeVisible();
      const headingBox = await completedHeading.boundingBox();
      const taskBox = await taskButton.boundingBox();
      expect(taskBox!.y).toBeLessThan(headingBox!.y);
    }
  });

  // Test (b): Click task text → inline edit input appears → type updated text → press Enter → updated text displayed
  test("click task description → inline edit → update text", async ({
    page,
  }) => {
    // Add a task first
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.fill("Original task");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Original task" }),
    ).toBeVisible();

    // Click the task description to enter edit mode
    await page
      .getByRole("button", { name: "Edit task: Original task" })
      .click();

    // Edit input should now be visible
    const editInput = page.getByRole("textbox", { name: "Edit task" });
    await expect(editInput).toBeVisible();

    // Fill new text and confirm with Enter
    await editInput.fill("Updated task");
    await editInput.press("Enter");

    // Updated text should be displayed
    await expect(
      page.getByRole("button", { name: "Edit task: Updated task" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Edit task: Original task" }),
    ).not.toBeVisible();
  });

  // Test (c): Click checkbox of active task → task moves to completed section with line-through styling
  test("click checkbox of active task → task moves to completed section with line-through", async ({
    page,
  }) => {
    // Add a task
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.fill("Task to complete");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Task to complete" }),
    ).toBeVisible();

    // Click the checkbox to mark as complete
    await page
      .getByRole("checkbox", { name: 'Mark "Task to complete" as complete' })
      .click();

    // Completed heading should now be visible
    const completedHeading = page.getByRole("heading", { name: "Completed" });
    await expect(completedHeading).toBeVisible();

    // Task description should have line-through styling
    const taskDescription = page.getByRole("button", {
      name: "Edit task: Task to complete",
    });
    await expect(taskDescription).toHaveClass(/line-through/);

    // Task should be below the Completed heading in DOM
    const headingBox = await completedHeading.boundingBox();
    const taskBox = await taskDescription.boundingBox();
    expect(taskBox!.y).toBeGreaterThan(headingBox!.y);
  });

  // Test (d): Click same checkbox again → task returns to active section with normal style
  test("click completed checkbox → task returns to active section, strikethrough removed", async ({
    page,
  }) => {
    // Add a task and complete it
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.fill("Task to toggle");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Task to toggle" }),
    ).toBeVisible();

    await page
      .getByRole("checkbox", { name: 'Mark "Task to toggle" as complete' })
      .click();
    await expect(
      page.getByRole("heading", { name: "Completed" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Edit task: Task to toggle" }),
    ).toHaveClass(/line-through/);

    // Click the completed checkbox again to toggle back to active
    await page
      .getByRole("checkbox", { name: 'Mark "Task to toggle" as incomplete' })
      .click();

    // Task description should no longer have line-through
    const taskDescription = page.getByRole("button", {
      name: "Edit task: Task to toggle",
    });
    await expect(taskDescription).not.toHaveClass(/line-through/);

    // Task should be in the active section (above the Completed heading if it exists)
    const completedHeading = page.getByRole("heading", { name: "Completed" });
    const headingCount = await completedHeading.count();
    if (headingCount > 0) {
      await expect(completedHeading).toBeVisible();
      const headingBox = await completedHeading.boundingBox();
      const taskBox = await taskDescription.boundingBox();
      expect(taskBox!.y).toBeLessThan(headingBox!.y);
    }
  });

  // Test (e): Click delete button → task removed from list
  test("click delete button → task disappears from DOM", async ({ page }) => {
    // Add a task
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.fill("Task to delete");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Task to delete" }),
    ).toBeVisible();

    // Click the delete button
    await page.getByRole("button", { name: 'Delete "Task to delete"' }).click();

    // Task should be removed from DOM (Playwright retries until timeout)
    await expect(
      page.getByRole("button", { name: "Edit task: Task to delete" }),
    ).not.toBeVisible();
  });
});
