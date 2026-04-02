import type { Todo } from "@/types";
import { TaskInput } from "./TaskInput";

interface AppHeaderProps {
  todos: Todo[];
  onAdd?: (description: string) => void;
  addError?: string | null;
  onRetryAdd?: () => void;
  isAddPending?: boolean;
  restoredInputValue?: string;
}

export function AppHeader({
  todos,
  onAdd,
  addError,
  onRetryAdd,
  isAddPending,
  restoredInputValue,
}: AppHeaderProps) {
  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <header className="bg-indigo-600 py-6 w-full">
      <div className="max-w-2xl mx-auto px-4 md:px-6">
        <h1 className="text-xl font-semibold text-white">Your todos</h1>
        <p className="text-indigo-100 text-sm mt-1" aria-live="polite">
          {activeCount} active task{activeCount !== 1 ? "s" : ""}
        </p>
        <div className="mt-4">
          <TaskInput
            onAdd={onAdd}
            error={addError}
            onRetry={onRetryAdd}
            disabled={isAddPending}
            restoredValue={restoredInputValue}
          />
        </div>
      </div>
    </header>
  );
}
