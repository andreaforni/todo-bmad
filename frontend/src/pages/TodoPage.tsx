import { useRef, useCallback } from "react";
import { useTodos } from "@/api/useTodos";
import { useAddTodo } from "@/api/useAddTodo";
import { useUpdateTodo } from "@/api/useUpdateTodo";
import { useDeleteTodo } from "@/api/useDeleteTodo";
import { AppHeader } from "@/components/AppHeader";
import { TodoList } from "@/components/TodoList";
import type { TodoListHandle } from "@/components/TodoList";

export function TodoPage() {
  const { data: todos = [], isLoading } = useTodos();
  const addMutation = useAddTodo();
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const todoListRef = useRef<TodoListHandle>(null);

  const handleAdd = (description: string) => {
    addMutation.reset();
    addMutation.mutate({ description });
  };

  const handleRetryAdd = () => {
    if (addMutation.variables) {
      addMutation.mutate(addMutation.variables);
    }
  };

  const handleToggle = useCallback(
    (id: string, completed: boolean) => {
      const newCompleted = !completed;
      const errorMsg = newCompleted
        ? "Couldn't mark this as done. Try again."
        : "Couldn't mark this as incomplete. Try again.";
      updateMutation.mutate(
        { id, completed: newCompleted },
        {
          onError: () => {
            todoListRef.current?.setItemError(id, errorMsg, () => {
              todoListRef.current?.setItemError(id, null);
              handleToggle(id, completed);
            });
          },
        },
      );
    },
    [updateMutation],
  );

  const handleEdit = useCallback(
    (id: string, newDescription: string) => {
      updateMutation.mutate(
        { id, description: newDescription },
        {
          onError: () => {
            todoListRef.current?.setItemError(
              id,
              "Couldn't update this task. Try again.",
              () => {
                todoListRef.current?.setItemError(id, null);
                handleEdit(id, newDescription);
              },
            );
          },
        },
      );
    },
    [updateMutation],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate(id, {
        onError: () => {
          todoListRef.current?.setItemError(
            id,
            "Couldn't delete this task. Try again.",
            () => {
              if (!todoListRef.current) return;
              todoListRef.current.setItemError(id, null);
              handleDelete(id);
            },
          );
        },
      });
    },
    [deleteMutation],
  );

  const addError = addMutation.isError
    ? "Couldn't add your task. Try again."
    : null;
  const restoredInputValue = addMutation.isError
    ? addMutation.variables?.description
    : undefined;

  return (
    <div className="min-h-[100dvh] bg-gray-50">
      <AppHeader
        todos={todos}
        onAdd={handleAdd}
        addError={addError}
        onRetryAdd={handleRetryAdd}
        isAddPending={addMutation.isPending}
        restoredInputValue={restoredInputValue}
      />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <TodoList
          todos={todos}
          isLoading={isLoading}
          ref={todoListRef}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
