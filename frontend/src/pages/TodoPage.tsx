import { useTodos } from "@/api/useTodos";
import { useAddTodo } from "@/api/useAddTodo";
import { AppHeader } from "@/components/AppHeader";
import { TodoList } from "@/components/TodoList";

export function TodoPage() {
  const { data: todos = [], isLoading } = useTodos();
  const addMutation = useAddTodo();

  const handleAdd = (description: string) => {
    addMutation.reset();
    addMutation.mutate({ description });
  };

  const handleRetryAdd = () => {
    if (addMutation.variables) {
      addMutation.mutate(addMutation.variables);
    }
  };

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
        <TodoList todos={todos} isLoading={isLoading} />
      </main>
    </div>
  );
}
