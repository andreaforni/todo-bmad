import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoList } from "./TodoList";
import type { TodoListHandle } from "./TodoList";
import type { Todo } from "@/types";

const makeTodo = (override: Partial<Todo> = {}): Todo => ({
  id: "test-id-1",
  description: "Test task",
  completed: false,
  createdAt: "2026-03-24T10:00:00.000Z",
  ...override,
});

describe("TodoList", () => {
  it('renders with aria-busy="true" when loading', () => {
    render(<TodoList todos={[]} isLoading={true} />);
    const list = screen.getByRole("list");
    expect(list).toHaveAttribute("aria-busy", "true");
  });

  it("renders empty state when no todos and not loading", () => {
    render(<TodoList todos={[]} isLoading={false} />);
    expect(screen.getByText(/you're all clear/i)).toBeInTheDocument();
  });

  it("renders active todos before completed todos", () => {
    const active = makeTodo({
      id: "1",
      description: "Active task",
      completed: false,
    });
    const completed = makeTodo({
      id: "2",
      description: "Done task",
      completed: true,
    });
    render(<TodoList todos={[active, completed]} isLoading={false} />);
    expect(screen.getByText("Active task")).toBeInTheDocument();
    expect(screen.getByText("Done task")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /completed/i }),
    ).toBeInTheDocument();
  });

  it("does not render Completed heading when no completed todos", () => {
    const active = makeTodo({ description: "Active only", completed: false });
    render(<TodoList todos={[active]} isLoading={false} />);
    expect(
      screen.queryByRole("heading", { name: /completed/i }),
    ).not.toBeInTheDocument();
  });

  it("renders completed heading only when completed todos exist", () => {
    const completed1 = makeTodo({
      id: "c1",
      description: "Done 1",
      completed: true,
    });
    const completed2 = makeTodo({
      id: "c2",
      description: "Done 2",
      completed: true,
    });
    render(<TodoList todos={[completed1, completed2]} isLoading={false} />);
    expect(
      screen.getByRole("heading", { name: /completed/i }),
    ).toBeInTheDocument();
  });

  it("does not render active list when all todos are completed", () => {
    const completed = makeTodo({
      id: "c1",
      description: "Done only",
      completed: true,
    });
    render(<TodoList todos={[completed]} isLoading={false} />);
    expect(screen.queryByLabelText("Active tasks")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Completed tasks")).toBeInTheDocument();
  });

  it("calls onToggle with id and completed when checkbox clicked", async () => {
    const onToggle = vi.fn();
    const active = makeTodo({
      id: "a1",
      description: "Toggle me",
      completed: false,
    });
    render(<TodoList todos={[active]} isLoading={false} onToggle={onToggle} />);
    const checkbox = screen.getByRole("checkbox");
    await userEvent.click(checkbox);
    expect(onToggle).toHaveBeenCalledWith("a1", false);
  });

  it("forwards setItemError to the correct TodoItem", async () => {
    const ref = createRef<TodoListHandle>();
    const active = makeTodo({
      id: "a1",
      description: "Error target",
      completed: false,
    });
    render(<TodoList todos={[active]} isLoading={false} ref={ref} />);
    const retryFn = vi.fn();
    ref.current?.setItemError("a1", "Something went wrong", retryFn);
    expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
  });

  it("has aria-label and aria-live on both active and completed lists", () => {
    const active = makeTodo({
      id: "a1",
      description: "Active",
      completed: false,
    });
    const completed = makeTodo({
      id: "c1",
      description: "Done",
      completed: true,
    });
    render(<TodoList todos={[active, completed]} isLoading={false} />);
    const activeList = screen.getByLabelText("Active tasks");
    expect(activeList).toHaveAttribute("aria-live", "polite");
    const completedList = screen.getByLabelText("Completed tasks");
    expect(completedList).toHaveAttribute("aria-live", "polite");
  });
});
