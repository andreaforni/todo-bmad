import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskInput } from "./TaskInput";

describe("TaskInput", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("auto-focuses input on desktop (width >= 1024)", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1280);
    render(<TaskInput />);
    expect(document.activeElement).toBe(screen.getByRole("textbox"));
  });

  it("does not auto-focus input on mobile (width < 1024)", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(375);
    render(<TaskInput />);
    expect(document.activeElement).not.toBe(screen.getByRole("textbox"));
  });

  it("does not call onAdd when Enter pressed with empty value", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TaskInput onAdd={onAdd} />);
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.keyboard("{Enter}");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("does not call onAdd when Enter pressed with whitespace-only value", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TaskInput onAdd={onAdd} />);
    const input = screen.getByRole("textbox");
    await user.type(input, "   ");
    await user.keyboard("{Enter}");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("calls onAdd with trimmed value when Enter pressed", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TaskInput onAdd={onAdd} />);
    const input = screen.getByRole("textbox");
    await user.type(input, "  Buy milk  ");
    await user.keyboard("{Enter}");
    expect(onAdd).toHaveBeenCalledWith("Buy milk");
  });

  it("clears input after successful submit", async () => {
    const user = userEvent.setup();
    render(<TaskInput onAdd={vi.fn()} />);
    const input = screen.getByRole("textbox");
    await user.type(input, "Task");
    await user.keyboard("{Enter}");
    expect(input).toHaveValue("");
  });

  it("restores input text when restoredValue prop is set", () => {
    render(<TaskInput restoredValue="Restored text" />);
    expect(screen.getByRole("textbox")).toHaveValue("Restored text");
  });

  it("disables input when disabled prop is true", () => {
    render(<TaskInput disabled={true} />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });
});
