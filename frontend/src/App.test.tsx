import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mockSatisfies = vi.fn();

vi.mock("bowser", () => ({
  default: {
    getParser: () => ({ satisfies: mockSatisfies }),
  },
}));

vi.mock("@/api/useTodos", () => ({
  useTodos: () => ({
    data: [],
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
}));

function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("App browser gating", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders BrowserWarning when bowser reports unsupported", async () => {
    mockSatisfies.mockReturnValue(false);
    const { default: App } = await import("./App");
    render(<App />, { wrapper: Providers });
    expect(
      screen.getByRole("heading", { name: /unsupported browser/i }),
    ).toBeInTheDocument();
  });

  it("renders normal app shell when bowser reports supported", async () => {
    mockSatisfies.mockReturnValue(true);
    const { default: App } = await import("./App");
    render(<App />, { wrapper: Providers });
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /unsupported browser/i }),
    ).not.toBeInTheDocument();
  });

  it("renders BrowserWarning when satisfies returns null (unknown browser)", async () => {
    mockSatisfies.mockReturnValue(null);
    const { default: App } = await import("./App");
    render(<App />, { wrapper: Providers });
    expect(
      screen.getByRole("heading", { name: /unsupported browser/i }),
    ).toBeInTheDocument();
  });
});
