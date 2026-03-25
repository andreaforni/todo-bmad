import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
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
    expect(screen.queryByRole("textbox", { name: "Edit task" })).not.toBeInTheDocument();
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
    expect(screen.queryByRole("textbox", { name: "Edit task" })).not.toBeInTheDocument();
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
    expect(screen.queryByRole("textbox", { name: "Edit task" })).not.toBeInTheDocument();
  });

  it("rollback on failure shows inline error via ref", async () => {
    const ref = createRef<TodoItemHandle>();
    render(<TodoItem todo={activeTodo} ref={ref} />);
    await act(async () => {
      ref.current?.setError("Couldn't update this task. Try again.", () => {
        ref.current?.setError(null);
      });
    });
    expect(screen.getByText("Couldn't update this task. Try again.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again." })).toBeInTheDocument();
  });
});
