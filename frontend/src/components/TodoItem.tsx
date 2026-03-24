import * as Checkbox from "@radix-ui/react-checkbox";
import type { Todo } from "@/types";

interface TodoItemProps {
  todo: Todo;
}

export function TodoItem({ todo }: TodoItemProps) {
  const descClass = todo.completed
    ? "text-base text-gray-400 line-through leading-relaxed"
    : "text-base text-gray-900 leading-relaxed";

  const formattedDate = new Date(todo.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <li className="group flex items-start gap-3 py-3 px-4 bg-white min-h-[48px]">
      <Checkbox.Root
        checked={todo.completed}
        className="mt-0.5 w-5 h-5 rounded-full border-2 border-gray-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        aria-label={`Mark "${todo.description}" as ${todo.completed ? "incomplete" : "complete"}`}
      >
        <Checkbox.Indicator className="flex items-center justify-center text-white">
          <svg
            className="w-3 h-3"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M2 6l3 3 5-5"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Checkbox.Indicator>
      </Checkbox.Root>

      <div className="flex-1 min-w-0">
        <p className={descClass}>{todo.description}</p>
        <time dateTime={todo.createdAt} className="text-xs text-gray-400">
          {formattedDate}
        </time>
      </div>

      <button
        className="text-gray-400 hover:text-red-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-opacity shrink-0"
        aria-label={`Delete "${todo.description}"`}
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 4l8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </svg>
      </button>
    </li>
  );
}
