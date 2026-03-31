import { useRef, useCallback } from "react";
import { useTodos } from "@/api/useTodos";
import { useAddTodo } from "@/api/useAddTodo";
import { useUpdateTodo } from "@/api/useUpdateTodo";
import { useDeleteTodo } from "@/api/useDeleteTodo";
import { AppHeader } from "@/components/AppHeader";
import { InlineError } from "@/components/InlineError";
import { TodoList } from "@/components/TodoList";
import type { TodoListHandle } from "@/components/TodoList";

export function TodoPage() {
  const {
    data: todos = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useTodos();
  const addMutation = useAddTodo();
  const updateMutation = useUpdateTodo();
  const editMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const todoListRef = useRef<TodoListHandle>(null);
  // Tracks pending deferred-error timers per item to prevent duplicate callbacks
  // on rapid repeat actions (e.g. double-click delete). Keys: "delete:{id}", "toggle:{id}"
  const pendingTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  const handleAdd = (description: string) => {
    addMutation.reset();
    addMutation.mutate({ description });
  };

  const handleRetryAdd = () => {
    if (addMutation.variables) {
      addMutation.mutate(addMutation.variables);
    }
  };

  const handleEdit = useCallback(
    (id: string, description: string) => {
      editMutation.mutate(
        { id, description },
        {
          onError: () => {
            todoListRef.current?.setItemError(
              id,
              "Couldn't update this task. Try again.",
              () => {
                if (!todoListRef.current) return;
                todoListRef.current.setItemError(id, null);
                handleEdit(id, description);
              },
            );
          },
        },
      );
    },
    [editMutation],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate(id, {
        onError: () => {
          // Defer to after React commits the rollback render: the optimistic
          // delete removes the TodoItem from the DOM (unmounting it and its
          // handle from itemHandles). setItemError must fire AFTER the rollback
          // remount so the id is available again in itemHandles.
          // clearTimeout prevents duplicate callbacks on rapid repeat clicks.
          const timerKey = `delete:${id}`;
          clearTimeout(pendingTimers.current[timerKey]);
          pendingTimers.current[timerKey] = setTimeout(() => {
            delete pendingTimers.current[timerKey];
            todoListRef.current?.setItemError(
              id,
              "Couldn't delete this task. Try again.",
              () => {
                if (!todoListRef.current) return;
                todoListRef.current.setItemError(id, null);
                handleDelete(id);
              },
            );
          }, 0);
        },
      });
    },
    [deleteMutation],
  );

  const handleToggle = useCallback(
    (id: string, completed: boolean) => {
      if (updateMutation.isPending) return;
      const newCompleted = !completed;
      const errorMsg = newCompleted
        ? "Couldn't mark this as done. Try again."
        : "Couldn't mark this as incomplete. Try again.";
      updateMutation.mutate(
        { id, completed: newCompleted },
        {
          onError: () => {
            // Defer to after React commits the rollback render: the optimistic
            // update moves the TodoItem between sections (active ↔ completed),
            // causing it to unmount and remount. setItemError must fire AFTER
            // the remount so it lands on the newly-mounted active-section handle.
            // clearTimeout prevents duplicate callbacks on rapid repeat clicks.
            const timerKey = `toggle:${id}`;
            clearTimeout(pendingTimers.current[timerKey]);
            pendingTimers.current[timerKey] = setTimeout(() => {
              delete pendingTimers.current[timerKey];
              todoListRef.current?.setItemError(id, errorMsg, () => {
                if (!todoListRef.current) return;
                todoListRef.current.setItemError(id, null);
                handleToggle(id, completed);
              });
            }, 0);
          },
        },
      );
    },
    [updateMutation],
  );

  const addError = addMutation.isError
    ? "Couldn't add your task. Try again."
    : null;
  const restoredInputValue = addMutation.isError
    ? addMutation.variables?.description
    : undefined;

  return (
    <div className="min-h-[100dvh] bg-gray-100">
      <AppHeader
        todos={todos}
        onAdd={handleAdd}
        addError={addError}
        onRetryAdd={handleRetryAdd}
        isAddPending={addMutation.isPending}
        restoredInputValue={restoredInputValue}
      />
      <main className="max-w-2xl mx-auto px-4 md:px-6 py-6">
        {isError && !isFetching && todos.length === 0 && (
          <InlineError
            message="Couldn't load your tasks. Check your connection and try again."
            onRetry={refetch}
          />
        )}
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
