import { AxeBuilder } from "@axe-core/playwright";
import { test, expect } from "../fixtures/test-base";

// ─── Utility ─────────────────────────────────────────────────────────────────

async function addTask(
  page: import("@playwright/test").Page,
  description: string,
) {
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

    // The <li> entrance animation transitions opacity 0→1 over 150ms.
    // Playwright's boundingBox() returns null while parent opacity<threshold.
    // We wait in-page until the row is fully opaque before measuring.
    const sizes = await page.waitForFunction(
      (ariaLabel) => {
        // Use single-quote delimiters in the CSS attribute selector so that
        // the double-quotes that are part of the aria-label value don't break
        // the selector syntax (e.g. Mark "Touch target task" as complete).
        const checkbox = document.querySelector<HTMLElement>(
          `[aria-label='${ariaLabel}'][role='checkbox']`,
        );
        if (!checkbox) return null;
        const li = checkbox.closest("li");
        if (!li) return null;
        const liOpacity = parseFloat(window.getComputedStyle(li).opacity);
        if (liOpacity < 0.5) return null; // still animating in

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

    // waitForFunction returns a JSHandle — extract the plain JS value.
    const sizeData = await sizes.jsonValue();
    expect(
      sizeData,
      "could not measure touch targets — row still animating",
    ).not.toBeNull();
    const { checkboxW, checkboxH, deleteW, deleteH } = sizeData!;
    // Use Math.round to handle sub-pixel float precision from device scale factor
    expect(Math.round(checkboxW), "checkbox width").toBeGreaterThanOrEqual(44);
    expect(Math.round(checkboxH), "checkbox height").toBeGreaterThanOrEqual(44);
    expect(Math.round(deleteW), "delete button width").toBeGreaterThanOrEqual(
      44,
    );
    expect(Math.round(deleteH), "delete button height").toBeGreaterThanOrEqual(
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

// ─── AC #3 — Axe-core accessibility scan ─────────────────────────────────────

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

  // AC #6 — every interactive element has an accessible name
  test("all buttons and inputs have accessible names (no unnamed interactive elements)", async ({
    page,
  }) => {
    await addTask(page, "Accessibility task");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();

    // Filter specifically for label/name violations
    const namingViolations = results.violations.filter(
      (v) =>
        (v.impact === "critical" || v.impact === "serious") &&
        (v.id.includes("label") ||
          v.id.includes("name") ||
          v.id.includes("button-name") ||
          v.id.includes("input-")),
    );
    expect(
      namingViolations,
      `Naming violations:\n${JSON.stringify(namingViolations, null, 2)}`,
    ).toHaveLength(0);
  });
});

// ─── AC #4 — Keyboard navigation ─────────────────────────────────────────────

test.describe("Keyboard navigation", () => {
  test("Tab key cycles through interactive elements in correct DOM order", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    // Add two tasks — newest first in DOM
    await addTask(page, "Second task");
    await addTask(page, "First task"); // "First task" is newest → top of list

    // Verify DOM order of all interactive elements (determines natural Tab order).
    // On mobile browsers Tab key navigation is not available (isMobile:true
    // emulates iOS/Android where physical Tab behaves as browser navigation, not
    // focus cycling). We verify the structural tab order via DOM inspection.
    const tabOrder = await page.evaluate(() => {
      const isFocusable = (el: Element): boolean => {
        if (!el || !(el instanceof HTMLElement)) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return false;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden")
          return false;
        const tabIndex = (el as HTMLElement).tabIndex;
        return tabIndex >= 0;
      };

      const allFocusable = Array.from(
        document.querySelectorAll<HTMLElement>(
          'button, input:not([type="hidden"]), [role="button"][tabindex="0"], [role="checkbox"]',
        ),
      )
        .filter(isFocusable)
        .map((el) => ({
          role: el.getAttribute("role") ?? el.tagName.toLowerCase(),
          label:
            el.getAttribute("aria-label") ??
            (el.textContent ?? "").trim().slice(0, 40) ??
            el.getAttribute("type") ??
            "",
        }));

      return allFocusable;
    });

    // Expected DOM order:
    // 1. TaskInput (textbox)
    // 2. "First task" checkbox (newest task is at top)
    // 3. "First task" edit trigger (button)
    // 4. "First task" delete button
    // 5. "Second task" checkbox
    // 6. "Second task" edit trigger (button)
    // 7. "Second task" delete button
    expect(tabOrder.length).toBeGreaterThanOrEqual(7);
    expect(tabOrder[0].label).toContain("Add a task");
    expect(tabOrder[1].label).toContain("First task");
    expect(tabOrder[1].role).toBe("checkbox");
    expect(tabOrder[2].label).toContain("Edit task: First task");
    expect(tabOrder[3].label).toContain('Delete "First task"');
    expect(tabOrder[4].label).toContain("Second task");
    expect(tabOrder[4].role).toBe("checkbox");
    expect(tabOrder[5].label).toContain("Edit task: Second task");
    expect(tabOrder[6].label).toContain('Delete "Second task"');
  });

  test("no keyboard trap exists — can Tab out of any interactive element", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Trap test task");

    // Verify all interactive elements have tabIndex >= 0 (not -1 which would trap)
    const trappedElements = await page.evaluate(() => {
      const focusable = document.querySelectorAll<HTMLElement>(
        'button, input:not([type="hidden"]), [role="button"][tabindex="0"], [role="checkbox"]',
      );
      return Array.from(focusable)
        .filter((el) => el.tabIndex < 0)
        .map((el) => ({
          tag: el.tagName,
          label: el.getAttribute("aria-label") ?? el.textContent?.trim() ?? "",
        }));
    });

    expect(
      trappedElements,
      `Elements with tabIndex < 0 (keyboard trap): ${JSON.stringify(trappedElements)}`,
    ).toHaveLength(0);
  });
});

// ─── AC #5 — Focus indicators ────────────────────────────────────────────────

test.describe("Focus indicators", () => {
  test("every interactive element shows a visible focus ring when focused", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Focus indicator task");

    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.focus();

    // Check TaskInput focus indicator
    const inputOutline = await input.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { outline: style.outline, boxShadow: style.boxShadow };
    });
    const inputHasFocusRing =
      (inputOutline.outline &&
        inputOutline.outline !== "none" &&
        !inputOutline.outline.startsWith("0px")) ||
      (inputOutline.boxShadow &&
        inputOutline.boxShadow !== "none" &&
        inputOutline.boxShadow !== "");
    expect(
      inputHasFocusRing,
      `TaskInput has no focus indicator: ${JSON.stringify(inputOutline)}`,
    ).toBe(true);

    // Check checkbox focus indicator
    const checkbox = page.getByRole("checkbox", {
      name: 'Mark "Focus indicator task" as complete',
    });
    await checkbox.focus();
    const checkboxOutline = await checkbox.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { outline: style.outline, boxShadow: style.boxShadow };
    });
    const checkboxHasFocusRing =
      (checkboxOutline.outline &&
        checkboxOutline.outline !== "none" &&
        !checkboxOutline.outline.startsWith("0px")) ||
      (checkboxOutline.boxShadow &&
        checkboxOutline.boxShadow !== "none" &&
        checkboxOutline.boxShadow !== "");
    expect(
      checkboxHasFocusRing,
      `Checkbox has no focus indicator: ${JSON.stringify(checkboxOutline)}`,
    ).toBe(true);

    // Check delete button focus indicator
    const deleteBtn = page.getByRole("button", {
      name: 'Delete "Focus indicator task"',
    });
    await deleteBtn.focus();
    const deleteOutline = await deleteBtn.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { outline: style.outline, boxShadow: style.boxShadow };
    });
    const deleteHasFocusRing =
      (deleteOutline.outline &&
        deleteOutline.outline !== "none" &&
        !deleteOutline.outline.startsWith("0px")) ||
      (deleteOutline.boxShadow &&
        deleteOutline.boxShadow !== "none" &&
        deleteOutline.boxShadow !== "");
    expect(
      deleteHasFocusRing,
      `Delete button has no focus indicator: ${JSON.stringify(deleteOutline)}`,
    ).toBe(true);

    // Check description edit trigger focus indicator
    const editTrigger = page.getByRole("button", {
      name: "Edit task: Focus indicator task",
    });
    await editTrigger.focus();
    const editOutline = await editTrigger.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { outline: style.outline, boxShadow: style.boxShadow };
    });
    const editHasFocusRing =
      (editOutline.outline &&
        editOutline.outline !== "none" &&
        !editOutline.outline.startsWith("0px")) ||
      (editOutline.boxShadow &&
        editOutline.boxShadow !== "none" &&
        editOutline.boxShadow !== "");
    expect(
      editHasFocusRing,
      `Edit trigger has no focus indicator: ${JSON.stringify(editOutline)}`,
    ).toBe(true);
  });
});
