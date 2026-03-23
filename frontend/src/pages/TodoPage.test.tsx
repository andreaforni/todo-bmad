import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { TodoPage } from "./TodoPage";

const queryClient = new QueryClient();

function Providers({ children }: { children: React.ReactNode }) {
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
});
