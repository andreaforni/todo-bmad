import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { TodoPage } from "./TodoPage";

vi.mock("@/api/useTodos", () => ({
  useTodos: () => ({ data: [], isLoading: false }),
}));

function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("TodoPage", () => {
  it("renders without throwing", () => {
    render(<TodoPage />, { wrapper: Providers });
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("renders header landmark", () => {
    render(<TodoPage />, { wrapper: Providers });
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("renders without error when todos loaded", () => {
    render(<TodoPage />, { wrapper: Providers });
    expect(screen.getByText(/you're all clear/i)).toBeInTheDocument();
  });

  it("outer wrapper has min-h-[100dvh] and bg-gray-100", () => {
    const { container } = render(<TodoPage />, { wrapper: Providers });
    const outerDiv = container.firstChild as HTMLElement;
    expect(outerDiv.className.includes("min-h-[100dvh]")).toBe(true);
    expect(outerDiv).toHaveClass("bg-gray-100");
  });

  it("main element has px-4 and md:px-6 classes", () => {
    render(<TodoPage />, { wrapper: Providers });
    const main = screen.getByRole("main");
    expect(main).toHaveClass("px-4");
    expect(main.className.includes("md:px-6")).toBe(true);
  });
});
