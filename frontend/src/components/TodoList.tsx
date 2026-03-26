import { forwardRef, useImperativeHandle, useRef, useCallback } from "react";
import type { Todo } from "@/types";
import { EmptyState } from "./EmptyState";
import { LoadingState } from "./LoadingState";
import { TodoItem } from "./TodoItem";
import type { TodoItemHandle } from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  onToggle?: (id: string, completed: boolean) => void;
  onEdit?: (id: string, newDescription: string) => void;
  onDelete?: (id: string) => void;
}

export interface TodoListHandle {
  setItemError: (
    id: string,
    message: string | null,
    retry?: () => void,
  ) => void;
}

export const TodoList = forwardRef<TodoListHandle, TodoListProps>(
  ({ todos, isLoading, onToggle, onEdit, onDelete }, ref) => {
    const itemHandles = useRef<Map<string, TodoItemHandle>>(new Map());
    const itemRefCallbacks = useRef<
      Map<string, (handle: TodoItemHandle | null) => void>
    >(new Map());

    const makeItemRef = useCallback((id: string) => {
      if (!itemRefCallbacks.current.has(id)) {
        itemRefCallbacks.current.set(id, (handle: TodoItemHandle | null) => {
          if (handle) {
            itemHandles.current.set(id, handle);
          } else {
            itemHandles.current.delete(id);
            itemRefCallbacks.current.delete(id);
          }
        });
      }
      return itemRefCallbacks.current.get(id)!;
    }, []);

    useImperativeHandle(ref, () => ({
      setItemError: (id, message, retry) => {
        itemHandles.current.get(id)?.setError(message, retry);
      },
    }));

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
        {active.length > 0 && (
          <ul
            role="list"
            aria-label="Active tasks"
            aria-live="polite"
            className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden"
          >
            {active.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                ref={makeItemRef(todo.id)}
                onToggle={() => onToggle?.(todo.id, todo.completed)}
                onEdit={(newDesc) => onEdit?.(todo.id, newDesc)}
                onDelete={() => onDelete?.(todo.id)}
              />
            ))}
          </ul>
        )}

        {completed.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-medium text-gray-500 tracking-wide mb-2">
              Completed
            </h2>
            <ul
              role="list"
              aria-label="Completed tasks"
              aria-live="polite"
              className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm overflow-hidden"
            >
              {completed.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  ref={makeItemRef(todo.id)}
                  onToggle={() => onToggle?.(todo.id, todo.completed)}
                  onEdit={(newDesc) => onEdit?.(todo.id, newDesc)}
                  onDelete={() => onDelete?.(todo.id)}
                />
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  },
);

TodoList.displayName = "TodoList";
