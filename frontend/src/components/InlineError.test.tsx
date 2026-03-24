import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InlineError } from "./InlineError";
import { TaskInput } from "./TaskInput";

describe("InlineError", () => {
  it("renders input-level error message", () => {
    render(<InlineError message="Couldn't add your task. Try again." />);
    expect(screen.getByText(/couldn't add your task/i)).toBeInTheDocument();
  });

  it("renders row-level error message", () => {
    render(<InlineError message="Couldn't delete this task. Try again." />);
    expect(screen.getByText(/couldn't delete this task/i)).toBeInTheDocument();
  });

  it("renders retry button when onRetry provided", () => {
    render(<InlineError message="Error" onRetry={vi.fn()} />);
    expect(
      screen.getByRole("button", { name: /try again/i }),
    ).toBeInTheDocument();
  });

  it("does not render retry button without onRetry", () => {
    render(<InlineError message="Error" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("calls onRetry when retry button is clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<InlineError message="Error" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('has role="alert"', () => {
    render(<InlineError message="Error" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("TaskInput error dismissal on retry success", () => {
  it("removes InlineError when error prop is cleared", async () => {
    const { rerender } = render(
      <TaskInput
        error="Couldn't add your task. Try again."
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    rerender(<TaskInput error={null} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
