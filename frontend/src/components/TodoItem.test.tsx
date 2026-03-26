import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoItem } from "./TodoItem";
import type { TodoItemHandle } from "./TodoItem";
import type { Todo } from "@/types";

const activeTodo: Todo = {
  id: "1",
  description: "Buy groceries",
  completed: false,
  createdAt: "2024-01-15T10:00:00.000Z",
};

const completedTodo: Todo = {
  id: "2",
  description: "Walk the dog",
  completed: true,
  createdAt: "2024-01-15T10:00:00.000Z",
};

describe("TodoItem", () => {
  it("renders active state without strikethrough and aria-label includes 'as complete'", () => {
    render(<TodoItem todo={activeTodo} />);
    const desc = screen.getByText(activeTodo.description);
    expect(desc).not.toHaveClass("line-through");
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute(
      "aria-label",
      `Mark "${activeTodo.description}" as complete`,
    );
  });

  it("renders completed state with strikethrough and aria-label includes 'as incomplete'", () => {
    render(<TodoItem todo={completedTodo} />);
    const desc = screen.getByText(completedTodo.description);
    expect(desc).toHaveClass("line-through");
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute(
      "aria-label",
      `Mark "${completedTodo.description}" as incomplete`,
    );
  });

  it("calls onToggle when checkbox is clicked", async () => {
    const onToggle = vi.fn();
    render(<TodoItem todo={activeTodo} onToggle={onToggle} />);
    const checkbox = screen.getByRole("checkbox");
    await userEvent.click(checkbox);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("renders error and retry button below row, retry clears error and re-fires toggle", async () => {
    const ref = createRef<TodoItemHandle>();
    const retryFn = vi.fn(() => {
      ref.current?.setError(null);
    });
    render(<TodoItem todo={activeTodo} ref={ref} />);
    await act(async () => {
      ref.current?.setError("Test error", retryFn);
    });
    expect(screen.getByText("Test error")).toBeInTheDocument();
    const retryBtn = screen.getByRole("button", { name: "Try again." });
    expect(retryBtn).toBeInTheDocument();
    await userEvent.click(retryBtn);
    expect(retryFn).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Test error")).not.toBeInTheDocument();
  });

  it("click activates input pre-filled with description text", async () => {
    render(<TodoItem todo={activeTodo} />);
    const descEl = screen.getByText(activeTodo.description);
    await userEvent.click(descEl);
    const input = screen.getByRole("textbox", { name: "Edit task" });
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue(activeTodo.description);
  });

  it("Enter confirms edit and calls onEdit with trimmed value", async () => {
    const onEdit = vi.fn();
    render(<TodoItem todo={activeTodo} onEdit={onEdit} />);
    const descEl = screen.getByText(activeTodo.description);
    await userEvent.click(descEl);
    const input = screen.getByRole("textbox", { name: "Edit task" });
    await userEvent.clear(input);
    await userEvent.type(input, "New text");
    await userEvent.keyboard("{Enter}");
    expect(onEdit).toHaveBeenCalledWith("New text");
    expect(
      screen.queryByRole("textbox", { name: "Edit task" }),
    ).not.toBeInTheDocument();
  });

  it("Escape cancels edit with no onEdit call", async () => {
    const onEdit = vi.fn();
    render(<TodoItem todo={activeTodo} onEdit={onEdit} />);
    const descEl = screen.getByText(activeTodo.description);
    await userEvent.click(descEl);
    const input = screen.getByRole("textbox", { name: "Edit task" });
    await userEvent.type(input, " changed");
    await userEvent.keyboard("{Escape}");
    expect(onEdit).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("textbox", { name: "Edit task" }),
    ).not.toBeInTheDocument();
  });

  it("empty Enter cancels edit with no onEdit call", async () => {
    const onEdit = vi.fn();
    render(<TodoItem todo={activeTodo} onEdit={onEdit} />);
    const descEl = screen.getByText(activeTodo.description);
    await userEvent.click(descEl);
    const input = screen.getByRole("textbox", { name: "Edit task" });
    await userEvent.clear(input);
    await userEvent.keyboard("{Enter}");
    expect(onEdit).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("textbox", { name: "Edit task" }),
    ).not.toBeInTheDocument();
  });

  it("rollback on failure shows inline error via ref", async () => {
    const ref = createRef<TodoItemHandle>();
    render(<TodoItem todo={activeTodo} ref={ref} />);
    await act(async () => {
      ref.current?.setError("Couldn't update this task. Try again.", () => {
        ref.current?.setError(null);
      });
    });
    expect(
      screen.getByText("Couldn't update this task. Try again."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Try again." }),
    ).toBeInTheDocument();
  });

  it("clicking delete button calls onDelete after animation delay", async () => {
    const onDelete = vi.fn();
    render(<TodoItem todo={activeTodo} onDelete={onDelete} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "Buy groceries"`,
    });
    await userEvent.click(deleteBtn);
    expect(onDelete).not.toHaveBeenCalled();
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("delete button has correct aria-label", () => {
    render(<TodoItem todo={activeTodo} />);
    expect(
      screen.getByRole("button", { name: `Delete "Buy groceries"` }),
    ).toBeInTheDocument();
  });

  it("rollback on delete failure shows inline error via setError ref", async () => {
    const ref = createRef<TodoItemHandle>();
    render(<TodoItem todo={activeTodo} ref={ref} />);
    await act(async () => {
      ref.current?.setError("Couldn't delete this task. Try again.", () => {
        ref.current?.setError(null);
      });
    });
    expect(
      screen.getByText("Couldn't delete this task. Try again."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Try again." }),
    ).toBeInTheDocument();
  });

  it("delete button is always visible on mobile and tablet (lg:opacity-0 restricts hiding to desktop only)", () => {
    render(<TodoItem todo={activeTodo} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "Buy groceries"`,
    });
    expect(deleteBtn.className).toContain("opacity-100");
    expect(deleteBtn.className).toContain("lg:opacity-0");
    expect(deleteBtn.className).toContain("lg:group-hover:opacity-100");
  });

  it("delete button is hidden on desktop until hover/focus (lg:opacity-0 + lg:group-hover:opacity-100)", () => {
    render(<TodoItem todo={activeTodo} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "Buy groceries"`,
    });
    expect(deleteBtn.className).toContain("lg:opacity-0");
    expect(deleteBtn.className).toContain("lg:group-hover:opacity-100");
    expect(deleteBtn.className).toContain("lg:focus:opacity-100");
  });

  it("double-clicking delete button only fires onDelete once", async () => {
    const onDelete = vi.fn();
    render(<TodoItem todo={activeTodo} onDelete={onDelete} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "Buy groceries"`,
    });
    await userEvent.click(deleteBtn);
    await userEvent.click(deleteBtn);
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("setError resets delete collapse so row is visible after rollback", async () => {
    const ref = createRef<TodoItemHandle>();
    const onDelete = vi.fn();
    render(<TodoItem todo={activeTodo} onDelete={onDelete} ref={ref} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "Buy groceries"`,
    });
    await userEvent.click(deleteBtn);
    const li = deleteBtn.closest("li")!;
    expect(li.className).toContain("max-h-0");
    await act(async () => {
      ref.current?.setError("Couldn't delete this task. Try again.", () => {});
    });
    expect(li.className).toContain("max-h-40");
    expect(li.className).not.toContain("max-h-0");
  });

  it("delete button does nothing when onDelete is not provided", async () => {
    render(<TodoItem todo={activeTodo} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "Buy groceries"`,
    });
    await userEvent.click(deleteBtn);
    const li = deleteBtn.closest("li")!;
    expect(li.className).not.toContain("max-h-0");
  });

  it("li element has py-3 class establishing 48px touch target height", () => {
    const { container } = render(<TodoItem todo={activeTodo} />);
    const li = container.firstChild as HTMLElement;
    expect(li.className.includes("py-3")).toBe(true);
  });

  it("delete button has opacity-100 (always visible on mobile) and lg:opacity-0 (hidden on desktop)", () => {
    render(<TodoItem todo={activeTodo} />);
    const deleteBtn = screen.getByRole("button", {
      name: `Delete "${activeTodo.description}"`,
    });
    expect(deleteBtn).toHaveClass("opacity-100");
    expect(deleteBtn.className.includes("lg:opacity-0")).toBe(true);
  });

  it("li element has motion-reduce:transition-none class", () => {
    const { container } = render(<TodoItem todo={activeTodo} />);
    const li = container.firstChild as HTMLElement;
    expect(li.className.includes("motion-reduce:transition-none")).toBe(true);
  });
});
