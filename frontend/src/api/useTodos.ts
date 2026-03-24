import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { TODOS_QUERY_KEY } from "@/constants/queryKeys";
import type { Todo } from "@/types";

export async function fetchTodos(): Promise<Todo[]> {
  return apiFetch<Todo[]>("/todos");
}

export function useTodos() {
  return useQuery({
    queryKey: TODOS_QUERY_KEY,
    queryFn: fetchTodos,
  });
}
