import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserWarning } from "./BrowserWarning";

// BrowserWarning is a pure display component — gating is done in App.tsx.
// These tests verify the rendered content and accessibility attributes.
describe("BrowserWarning", () => {
  it("renders the unsupported browser heading", () => {
    render(<BrowserWarning />);
    expect(
      screen.getByRole("heading", { name: /unsupported browser/i }),
    ).toBeInTheDocument();
  });

  it("renders the warning message", () => {
    render(<BrowserWarning />);
    expect(screen.getByText(/requires a modern browser/i)).toBeInTheDocument();
  });

  it("has role=alert for screen reader announcement", () => {
    render(<BrowserWarning />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
