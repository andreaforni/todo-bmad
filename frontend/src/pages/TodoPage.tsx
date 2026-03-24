import { useTodos } from "@/api/useTodos";
import { AppHeader } from "@/components/AppHeader";
import { TodoList } from "@/components/TodoList";

export function TodoPage() {
  const { data: todos = [], isLoading } = useTodos();

  return (
    <div className="min-h-[100dvh] bg-gray-50">
      <AppHeader todos={todos} />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <TodoList todos={todos} isLoading={isLoading} />
      </main>
    </div>
  );
}
