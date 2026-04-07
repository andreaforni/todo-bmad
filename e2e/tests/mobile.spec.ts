import { AxeBuilder } from "@axe-core/playwright";
import { test, expect } from "../fixtures/test-base";
import { addTask, waitForRowAnimation } from "../fixtures/helpers";

// ─── AC #1 — Mobile layout tests (iPhone 14 viewport) ────────────────────────

test.describe("Mobile layout (iPhone 14)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
  });

  // AC #1a — no horizontal overflow
  test("app renders without horizontal overflow at 390px width", async ({
    page,
  }) => {
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.viewportWidth);
  });

  // AC #1b — delete button visible without hover
  test("delete button is always visible on mobile (no hover required)", async ({
    page,
  }) => {
    await addTask(page, "Mobile test task");
    const deleteBtn = page.getByRole("button", {
      name: 'Delete "Mobile test task"',
    });
    await expect(deleteBtn).toBeVisible();
  });

  // AC #1c — checkbox and delete button bounding boxes ≥ 44×44px
  test("checkbox and delete button meet 44×44px touch target minimum", async ({
    page,
  }) => {
    await addTask(page, "Touch target task");

    // Wait for <li> entrance animation (opacity 0→1 over 150ms) to settle.
    const sizes = await page.waitForFunction(
      (ariaLabel: string) => {
        // Escape backslashes and single-quotes for safe CSS attribute selector
        const escaped = ariaLabel.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        const checkbox = document.querySelector<HTMLElement>(
          `[aria-label='${escaped}'][role='checkbox']`,
        );
        if (!checkbox) return null;
        const li = checkbox.closest("li");
        if (!li) return null;
        const rawOpacity = window.getComputedStyle(li).opacity;
        const liOpacity = parseFloat(rawOpacity);
        if (Number.isNaN(liOpacity) || liOpacity < 0.5) return null;

        const checkboxRect = checkbox.getBoundingClientRect();
        const deleteBtn = li.querySelector<HTMLElement>(
          '[aria-label^="Delete"]',
        );
        if (!deleteBtn) return null;
        const deleteRect = deleteBtn.getBoundingClientRect();

        if (checkboxRect.width === 0 || deleteRect.width === 0) return null;
        return {
          checkboxW: checkboxRect.width,
          checkboxH: checkboxRect.height,
          deleteW: deleteRect.width,
          deleteH: deleteRect.height,
        };
      },
      'Mark "Touch target task" as complete',
      { timeout: 5000 },
    );

    const sizeData = await sizes.jsonValue();
    expect(
      sizeData,
      "could not measure touch targets — row still animating",
    ).not.toBeNull();
    const { checkboxW, checkboxH, deleteW, deleteH } = sizeData!;
    expect(Math.round(checkboxW), "checkbox width").toBeGreaterThanOrEqual(44);
    expect(Math.round(checkboxH), "checkbox height").toBeGreaterThanOrEqual(44);
    expect(Math.round(deleteW), "delete button width").toBeGreaterThanOrEqual(
      44,
    );
    expect(Math.round(deleteH), "delete button height").toBeGreaterThanOrEqual(
      44,
    );
  });

  // AC #1c (extended) — inline edit input touch target ≥ 44px height
  test("inline edit input meets 44px touch target height", async ({ page }) => {
    await addTask(page, "Edit target task");
    await page
      .getByRole("button", { name: "Edit task: Edit target task" })
      .click();
    const editInput = page.getByRole("textbox", { name: "Edit task" });
    await expect(editInput).toBeVisible();
    const box = await editInput.boundingBox();
    expect(box, "edit input has no bounding box").not.toBeNull();
    expect(Math.round(box!.height), "edit input height").toBeGreaterThanOrEqual(
      44,
    );
  });

  // AC #1d — add task by filling input and pressing Return
  test("can add a task by filling input and pressing Return", async ({
    page,
  }) => {
    await addTask(page, "Return key task");
    await expect(
      page.getByRole("button", { name: "Edit task: Return key task" }),
    ).toBeVisible();
  });
});

// ─── AC #3 & AC #6 — Axe-core accessibility scan ─────────────────────────────

test.describe("Accessibility (axe-core)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
  });

  test("zero critical or serious WCAG 2.1 AA violations on load (empty state)", async ({
    page,
  }) => {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();

    const blocking = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );
    expect(
      blocking,
      `Violations:\n${JSON.stringify(blocking, null, 2)}`,
    ).toHaveLength(0);
  });

  // AC #6 — every interactive element has an accessible name (with tasks present)
  test("zero critical or serious WCAG 2.1 AA violations with tasks present", async ({
    page,
  }) => {
    await addTask(page, "Accessibility task");
    // Wait for row entrance animation to complete so computed colors stabilize
    await waitForRowAnimation(page);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();

    const blocking = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );
    expect(
      blocking,
      `Violations:\n${JSON.stringify(blocking, null, 2)}`,
    ).toHaveLength(0);
  });
});
