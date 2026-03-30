import { test, expect } from "../fixtures/test-base";

test.describe("Data persistence across page reloads", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
  });

  // Test (a): Add 3 tasks → reload page → verify all 3 tasks in newest-first order
  test("add 3 tasks → reload → all 3 appear in newest-first order", async ({
    page,
  }) => {
    const input = page.getByRole("textbox", { name: "Add a task" });

    // Add tasks sequentially
    await input.fill("Task 1");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Task 1" }),
    ).toBeVisible();

    await input.fill("Task 2");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Task 2" }),
    ).toBeVisible();

    await input.fill("Task 3");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Task 3" }),
    ).toBeVisible();

    // Reload the page to simulate reopening the browser tab
    await page.reload();
    await page.waitForLoadState("networkidle");

    // All 3 tasks should still be visible
    const items = page.getByRole("button", { name: /^Edit task:/ });
    await expect(items).toHaveCount(3);

    // Backend orders by createdAt DESC → Task 3 first (index 0), Task 1 last (index 2)
    await expect(items.nth(0)).toContainText("Task 3");
    await expect(items.nth(1)).toContainText("Task 2");
    await expect(items.nth(2)).toContainText("Task 1");
  });

  // Test (b): Add a task → toggle completion → reload → task still in completed section with line-through
  test("add task → toggle complete → reload → task persists in completed section", async ({
    page,
  }) => {
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.fill("Persistent task");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Edit task: Persistent task" }),
    ).toBeVisible();

    // Toggle the task to completed
    await page
      .getByRole("checkbox", { name: 'Mark "Persistent task" as complete' })
      .click();
    await expect(
      page.getByRole("heading", { name: "Completed" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Edit task: Persistent task" }),
    ).toHaveClass(/line-through/);

    // Reload the page
    await page.reload();
    await page.waitForLoadState("networkidle");

    // Task should still be in the completed section with line-through styling
    const completedHeading = page.getByRole("heading", { name: "Completed" });
    await expect(completedHeading).toBeVisible();

    const taskDescription = page.getByRole("button", {
      name: "Edit task: Persistent task",
    });
    await expect(taskDescription).toBeVisible();
    await expect(taskDescription).toHaveClass(/line-through/);

    // Confirm it appears below the Completed heading
    const headingBox = await completedHeading.boundingBox();
    const taskBox = await taskDescription.boundingBox();
    expect(taskBox!.y).toBeGreaterThan(headingBox!.y);
  });
});
