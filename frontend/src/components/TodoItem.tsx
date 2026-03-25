import { forwardRef, useState, useImperativeHandle, useEffect } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import type { Todo } from "@/types";
import { InlineError } from "./InlineError";

export interface TodoItemHandle {
  setError: (message: string | null, retry?: () => void) => void;
}

interface TodoItemProps {
  todo: Todo;
  onToggle?: () => void;
  onEdit?: (newDescription: string) => void;
}

export const TodoItem = forwardRef<TodoItemHandle, TodoItemProps>(
  ({ todo, onToggle, onEdit }, ref) => {
    const [rowError, setRowError] = useState<string | null>(null);
    const [retryFn, setRetryFn] = useState<(() => void) | undefined>(undefined);
    const [isVisible, setIsVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(todo.description);

    useEffect(() => {
      const frame = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(frame);
    }, []);

    useImperativeHandle(ref, () => ({
      setError: (message, retry) => {
        setRowError(message);
        setRetryFn(retry ? () => retry : undefined);
      },
    }));

    const descClass = todo.completed
      ? "text-base text-gray-400 line-through leading-relaxed cursor-text rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none"
      : "text-base text-gray-900 leading-relaxed cursor-text rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none";

    const handleStartEdit = () => {
      setEditValue(todo.description);
      setIsEditing(true);
    };

    const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        if (editValue.trim() === "") {
          setIsEditing(false);
          setEditValue(todo.description);
        } else {
          setIsEditing(false);
          if (editValue.trim() !== todo.description) {
            onEdit?.(editValue.trim());
          }
        }
      } else if (e.key === "Escape") {
        setIsEditing(false);
        setEditValue(todo.description);
      }
    };

    const handleEditBlur = () => {
      setIsEditing(false);
      setEditValue(todo.description);
    };

    const formattedDate = new Date(todo.createdAt).toLocaleDateString(
      undefined,
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
    );

    return (
      <li
        className={`group flex flex-wrap items-start gap-3 py-3 px-4 bg-white min-h-[48px]
        transform transition-all duration-150 ease-out motion-reduce:transition-none
        ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
      >
        <Checkbox.Root
          checked={todo.completed}
          onCheckedChange={() => onToggle?.()}
          className="mt-0.5 w-5 h-5 rounded-full border-2 border-gray-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none"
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
          {isEditing ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleEditKeyDown}
              onBlur={handleEditBlur}
              aria-label="Edit task"
              autoFocus
              className="w-full text-base text-gray-900 leading-relaxed bg-transparent border-0 border-b-2 border-indigo-500 focus:outline-none p-0 m-0"
            />
          ) : (
            <p
              className={descClass}
              onClick={handleStartEdit}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") && handleStartEdit()
              }
              role="button"
              tabIndex={0}
              aria-label={`Edit task: ${todo.description}`}
            >
              {todo.description}
            </p>
          )}
          <time
            dateTime={todo.createdAt}
            className={`text-xs text-gray-400${isEditing ? " invisible" : ""}`}
          >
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

        {rowError && (
          <div className="w-full pb-2">
            <InlineError message={rowError} onRetry={retryFn} />
          </div>
        )}
      </li>
    );
  },
);

TodoItem.displayName = "TodoItem";
