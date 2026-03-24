import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { TODOS_QUERY_KEY } from "@/constants/queryKeys";
import type { Todo, CreateTodoInput } from "@/types";

async function addTodo(input: CreateTodoInput): Promise<Todo> {
  return apiFetch<Todo>("/todos", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function useAddTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addTodo,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
      const previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY);
      const optimisticTodo: Todo = {
        id: crypto.randomUUID(),
        description: variables.description,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) => [
        optimisticTodo,
        ...old,
      ]);
      return { previousTodos };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(TODOS_QUERY_KEY, context?.previousTodos ?? []);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
    },
  });
}
