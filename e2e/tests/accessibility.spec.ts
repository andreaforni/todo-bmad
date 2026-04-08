import type { Locator } from "@playwright/test";
import { test, expect } from "../fixtures/test-base";
import { addTask } from "../fixtures/helpers";

/**
 * Check whether a focused element has a visible focus indicator by inspecting
 * outline and box-shadow computed styles. Validates that outline has a non-zero
 * width with a non-transparent color, OR that box-shadow contains a visible
 * (non-zero, non-transparent) shadow (Tailwind ring utilities use box-shadow).
 */
async function expectVisibleFocusRing(locator: Locator, label: string) {
  const hasFocusRing = await locator.evaluate((el) => {
    const style = window.getComputedStyle(el);

    // Check outline: parse width and color separately.
    const outlineStyle = style.outlineStyle;
    const outlineWidth = parseFloat(style.outlineWidth);
    const outlineColor = style.outlineColor;
    const hasVisibleOutline =
      outlineStyle !== "none" &&
      outlineWidth > 0 &&
      outlineColor !== "transparent" &&
      !outlineColor.includes("rgba(0, 0, 0, 0)");

    // Check box-shadow: Tailwind ring utilities compile to multi-layer shadows
    // like "rgb(255, 255, 255) 0px 0px 0px 1px, rgb(99, 102, 241) 0px 0px 0px 3px, rgba(0, 0, 0, 0) 0px 0px 0px 0px".
    // Look for at least one ring-style layer with a non-zero spread value.
    const shadow = style.boxShadow;
    const hasVisibleShadow =
      shadow !== "none" && shadow !== "" && /0px 0px 0px [1-9]/.test(shadow);

    return hasVisibleOutline || hasVisibleShadow;
  });
  expect(hasFocusRing, `${label} has no visible focus indicator`).toBe(true);
}

/**
 * Cross-browser focus assertion. WebKit (macOS) reports focused button-type
 * elements as "inactive" (not "focused") when the page window lacks OS-level
 * activation, even though the element IS document.activeElement. Checking
 * activeElement directly gives the correct result in all browsers.
 */
async function expectFocused(locator: Locator) {
  await expect
    .poll(
      async () =>
        locator.evaluate((el) => el === el.ownerDocument.activeElement),
      { timeout: 5000 },
    )
    .toBe(true);
}

// ─── AC #4 — Keyboard navigation (Tab/Shift+Tab require desktop browser) ─────

test.describe("Keyboard navigation", () => {
  test("Tab key cycles through active task elements in correct order and Shift+Tab reverses", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Second task");
    await addTask(page, "First task"); // newest → top of list

    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.click();
    await expectFocused(input);

    // Tab → first task checkbox
    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("checkbox", { name: 'Mark "First task" as complete' }),
    );

    // Tab → edit trigger
    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("button", { name: "Edit task: First task" }),
    );

    // Tab → delete
    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("button", { name: 'Delete "First task"' }),
    );

    // Tab → second task checkbox
    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("checkbox", { name: 'Mark "Second task" as complete' }),
    );

    // Tab → second edit trigger
    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("button", { name: "Edit task: Second task" }),
    );

    // Tab → second delete
    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("button", { name: 'Delete "Second task"' }),
    );

    // Shift+Tab reversal back through second task
    await page.keyboard.press("Shift+Tab");
    await expectFocused(
      page.getByRole("button", { name: "Edit task: Second task" }),
    );

    await page.keyboard.press("Shift+Tab");
    await expectFocused(
      page.getByRole("checkbox", { name: 'Mark "Second task" as complete' }),
    );

    // Shift+Tab → back to first task delete
    await page.keyboard.press("Shift+Tab");
    await expectFocused(
      page.getByRole("button", { name: 'Delete "First task"' }),
    );
  });

  test("completed task row includes checkbox, description, and delete in tab order", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Complete me");

    // Toggle to completed
    const toggleResponse = page.waitForResponse(
      (r) =>
        r.url().includes("/api/v1/todos/") &&
        r.request().method() === "PATCH" &&
        r.ok(),
    );
    await page
      .getByRole("checkbox", { name: 'Mark "Complete me" as complete' })
      .click();
    await toggleResponse;
    await expect(
      page.getByRole("checkbox", { name: 'Mark "Complete me" as incomplete' }),
    ).toBeVisible();

    // Tab from input through completed task row
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.click();

    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("checkbox", { name: 'Mark "Complete me" as incomplete' }),
    );

    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("button", { name: "Edit task: Complete me" }),
    );

    await page.keyboard.press("Tab");
    await expectFocused(
      page.getByRole("button", { name: 'Delete "Complete me"' }),
    );
  });

  test("no keyboard trap exists — all visible interactive elements are tab-reachable", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Trap test task");

    // Query ALL visible interactive elements (including role="button" at any
    // tabindex) and check none have tabIndex < 0.
    const trappedElements = await page.evaluate(() => {
      const all = document.querySelectorAll<HTMLElement>(
        'button, input:not([type="hidden"]), [role="button"], [role="checkbox"]',
      );
      return Array.from(all)
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return false;
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden")
            return false;
          return el.tabIndex < 0;
        })
        .map((el) => ({
          tag: el.tagName,
          role: el.getAttribute("role") ?? "",
          label: el.getAttribute("aria-label") ?? el.textContent?.trim() ?? "",
        }));
    });

    expect(
      trappedElements,
      `Elements with tabIndex < 0 (keyboard trap): ${JSON.stringify(trappedElements)}`,
    ).toHaveLength(0);
  });

  test("InlineError retry button is reachable via Tab", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Error task");

    // Intercept DELETE to force an error
    await page.route("**/api/v1/todos/**", (route) => {
      if (route.request().method() === "DELETE") {
        return route.fulfill({ status: 500, body: "Server Error" });
      }
      return route.continue();
    });

    await page.getByRole("button", { name: 'Delete "Error task"' }).click();

    // Wait for the retry button to appear
    const retryBtn = page.getByRole("button", { name: "Try again." });
    await expect(retryBtn).toBeVisible({ timeout: 5000 });

    // Tab from the input to verify retry button is reachable
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.click();

    // Tab through: checkbox → edit trigger → delete → retry
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
    }
    await expectFocused(retryBtn);

    // Clean up route intercepts
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });
});

// ─── AC #5 — Focus indicators (Tab to each element to trigger focus-visible) ─

test.describe("Focus indicators", () => {
  test("every interactive element shows a visible focus ring when focused via Tab", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Focus indicator task");

    // Tab to TaskInput (it starts focused, but re-focus via Tab for focus-visible)
    const input = page.getByRole("textbox", { name: "Add a task" });
    await input.click();
    // Blur first, then Tab back to trigger focus-visible
    await page.keyboard.press("Tab"); // → checkbox
    await page.keyboard.press("Shift+Tab"); // → back to input
    await expectFocused(input);
    await expectVisibleFocusRing(input, "TaskInput");

    // Tab → Checkbox
    await page.keyboard.press("Tab");
    const checkbox = page.getByRole("checkbox", {
      name: 'Mark "Focus indicator task" as complete',
    });
    await expectFocused(checkbox);
    await expectVisibleFocusRing(checkbox, "Checkbox");

    // Tab → Edit trigger
    await page.keyboard.press("Tab");
    const editTrigger = page.getByRole("button", {
      name: "Edit task: Focus indicator task",
    });
    await expectFocused(editTrigger);
    await expectVisibleFocusRing(editTrigger, "Edit trigger");

    // Tab → Delete button
    await page.keyboard.press("Tab");
    const deleteBtn = page.getByRole("button", {
      name: 'Delete "Focus indicator task"',
    });
    await expectFocused(deleteBtn);
    await expectVisibleFocusRing(deleteBtn, "Delete button");
  });

  test("inline edit input shows focus indicator when editing", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();

    await addTask(page, "Edit focus task");

    // Click to enter edit mode — autoFocus on the input gives it focus
    await page
      .getByRole("button", { name: "Edit task: Edit focus task" })
      .click();

    const editInput = page.getByRole("textbox", { name: "Edit task" });
    await expect(editInput).toBeVisible();
    await expectFocused(editInput);
    await expectVisibleFocusRing(editInput, "Inline edit input");
  });
});
