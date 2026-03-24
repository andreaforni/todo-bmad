import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { useAddTodo } from "./useAddTodo";
import { TODOS_QUERY_KEY } from "@/constants/queryKeys";
import type { Todo } from "@/types";

vi.mock("@/api/client");

import { apiFetch } from "@/api/client";
const mockApiFetch = vi.mocked(apiFetch);

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return {
    queryClient,
    wrapper: ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: queryClient }, children),
  };
}

const fakeTodo: Todo = {
  id: "server-uuid",
  description: "Test",
  completed: false,
  createdAt: "2026-03-24T00:00:00.000Z",
};

describe("useAddTodo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("optimistically adds item to cache before API resolves", async () => {
    let resolveAdd!: (value: Todo) => void;
    mockApiFetch.mockReturnValue(
      new Promise<Todo>((res) => {
        resolveAdd = res;
      }),
    );

    const { queryClient, wrapper } = createWrapper();
    queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, []);

    const { result } = renderHook(() => useAddTodo(), { wrapper });

    result.current.mutate({ description: "Test" });

    // Optimistic item should appear before the promise resolves
    await waitFor(() => {
      const cache = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY);
      expect(cache).toHaveLength(1);
      expect(cache![0].description).toBe("Test");
      expect(cache![0].completed).toBe(false);
    });

    resolveAdd(fakeTodo);
  });

  it("invalidates queries after successful add", async () => {
    mockApiFetch.mockResolvedValue(fakeTodo);

    const { queryClient, wrapper } = createWrapper();
    queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, []);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useAddTodo(), { wrapper });

    result.current.mutate({ description: "Test" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: TODOS_QUERY_KEY,
    });
  });

  it("rolls back cache when API fails", async () => {
    const existingTodo: Todo = {
      id: "existing-id",
      description: "Existing",
      completed: false,
      createdAt: "2026-03-23T00:00:00.000Z",
    };
    mockApiFetch.mockRejectedValue(new Error("Network error"));

    const { queryClient, wrapper } = createWrapper();
    queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, [existingTodo]);

    const { result } = renderHook(() => useAddTodo(), { wrapper });

    result.current.mutate({ description: "New todo" });

    await waitFor(() => expect(result.current.isError).toBe(true));

    const cache = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY);
    expect(cache).toEqual([existingTodo]);
  });

  it("always calls invalidateQueries on settled (success and error)", async () => {
    // Error path
    mockApiFetch.mockRejectedValue(new Error("fail"));

    const { queryClient: qcErr, wrapper: wrapErr } = createWrapper();
    qcErr.setQueryData<Todo[]>(TODOS_QUERY_KEY, []);
    const invalidateSpyErr = vi.spyOn(qcErr, "invalidateQueries");

    const { result: resultErr } = renderHook(() => useAddTodo(), {
      wrapper: wrapErr,
    });

    resultErr.current.mutate({ description: "fail" });

    await waitFor(() => expect(resultErr.current.isError).toBe(true));

    expect(invalidateSpyErr).toHaveBeenCalledWith({
      queryKey: TODOS_QUERY_KEY,
    });

    // Success path
    mockApiFetch.mockResolvedValue(fakeTodo);

    const { queryClient: qcOk, wrapper: wrapOk } = createWrapper();
    qcOk.setQueryData<Todo[]>(TODOS_QUERY_KEY, []);
    const invalidateSpyOk = vi.spyOn(qcOk, "invalidateQueries");

    const { result: resultOk } = renderHook(() => useAddTodo(), {
      wrapper: wrapOk,
    });

    resultOk.current.mutate({ description: "ok" });

    await waitFor(() => expect(resultOk.current.isSuccess).toBe(true));

    expect(invalidateSpyOk).toHaveBeenCalledWith({
      queryKey: TODOS_QUERY_KEY,
    });
  });
});
