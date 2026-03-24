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
});
