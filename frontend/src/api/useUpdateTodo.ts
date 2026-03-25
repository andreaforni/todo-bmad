import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { TODOS_QUERY_KEY } from "@/constants/queryKeys";
import type { Todo } from "@/types";

interface UpdateTodoInput {
  id: string;
  completed?: boolean;
  description?: string;
}

async function updateTodo({ id, ...patch }: UpdateTodoInput): Promise<Todo> {
  return apiFetch<Todo>(`/todos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTodo,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
      const previousTodos = queryClient.getQueryData<Todo[]>(TODOS_QUERY_KEY);
      const { id, ...patch } = variables;
      queryClient.setQueryData<Todo[]>(TODOS_QUERY_KEY, (old = []) =>
        old.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      );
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
