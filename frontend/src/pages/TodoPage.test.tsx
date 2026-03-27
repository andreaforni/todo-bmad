import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { TodoPage } from "./TodoPage";

const mockUseTodos = vi.fn();

vi.mock("@/api/useTodos", () => ({
  useTodos: (...args: unknown[]) => mockUseTodos(...args),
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
  beforeEach(() => {
    mockUseTodos.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });
  });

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

describe("TodoPage load error state", () => {
  it("shows error banner with correct message when isError is true and data is empty", () => {
    mockUseTodos.mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      isFetching: false,
      refetch: vi.fn(),
    });
    render(<TodoPage />, { wrapper: Providers });
    expect(screen.getByText(/couldn't load your tasks/i)).toBeInTheDocument();
  });

  it("does NOT show error banner when isError is true but data has todos (stale)", () => {
    mockUseTodos.mockReturnValue({
      data: [{ id: "1", description: "Task one", completed: false }],
      isLoading: false,
      isError: true,
      isFetching: false,
      refetch: vi.fn(),
    });
    render(<TodoPage />, { wrapper: Providers });
    expect(
      screen.queryByText(/couldn't load your tasks/i),
    ).not.toBeInTheDocument();
  });

  it("retry button in banner calls refetch", async () => {
    const mockRefetch = vi.fn();
    mockUseTodos.mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      isFetching: false,
      refetch: mockRefetch,
    });
    render(<TodoPage />, { wrapper: Providers });
    const retryButton = screen.getByRole("button", { name: /try again/i });
    await userEvent.click(retryButton);
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it("does not show error banner when isError is false", () => {
    mockUseTodos.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });
    render(<TodoPage />, { wrapper: Providers });
    expect(
      screen.queryByText(/couldn't load your tasks/i),
    ).not.toBeInTheDocument();
  });

  it("hides error banner while retry is in-flight (isFetching: true)", () => {
    mockUseTodos.mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      isFetching: true,
      refetch: vi.fn(),
    });
    render(<TodoPage />, { wrapper: Providers });
    expect(
      screen.queryByText(/couldn't load your tasks/i),
    ).not.toBeInTheDocument();
  });
});
