import type { Page } from "@playwright/test";
import { expect } from "./test-base";

/** Add a task via the input field and wait for the API confirm + visible edit button. */
export async function addTask(page: Page, description: string) {
  const input = page.getByRole("textbox", { name: "Add a task" });
  const addResponse = page.waitForResponse(
    (r) =>
      r.url().includes("/api/v1/todos") &&
      r.request().method() === "POST" &&
      r.status() === 201,
  );
  await input.fill(description);
  await input.press("Enter");
  await addResponse;
  await expect(
    page.getByRole("button", { name: `Edit task: ${description}` }),
  ).toBeVisible();
}

/**
 * Wait until the last (most-recently-added) `<li>` in the task list is fully
 * opaque, indicating the entrance animation has completed.
 */
export async function waitForRowAnimation(page: Page) {
  await page.waitForFunction(
    () => {
      const items = document.querySelectorAll("ul[role='list'] li");
      if (items.length === 0) return false;
      const last = items[items.length - 1];
      const opacity = parseFloat(window.getComputedStyle(last).opacity);
      return !Number.isNaN(opacity) && opacity >= 0.99;
    },
    undefined,
    { timeout: 3000 },
  );
}
