import type { Todo } from "@/types";
import { EmptyState } from "./EmptyState";
import { LoadingState } from "./LoadingState";
import { TodoItem } from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
}

export function TodoList({ todos, isLoading }: TodoListProps) {
  const active = todos.filter((t) => !t.completed);
  const completed = todos.filter((t) => t.completed);

  if (isLoading) {
    return (
      <ul
        role="list"
        aria-busy="true"
        className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden"
      >
        <LoadingState />
      </ul>
    );
  }

  if (todos.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      <ul
        role="list"
        aria-live="polite"
        className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden"
      >
        {active.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </ul>

      {completed.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
            Completed
          </h2>
          <ul
            role="list"
            className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden"
          >
            {completed.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
