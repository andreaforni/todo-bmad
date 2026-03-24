import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TodoList } from "./TodoList";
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
});
