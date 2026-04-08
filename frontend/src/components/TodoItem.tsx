import {
  forwardRef,
  useState,
  useImperativeHandle,
  useEffect,
  useRef,
} from "react";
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
  onDelete?: () => void;
}

export const TodoItem = forwardRef<TodoItemHandle, TodoItemProps>(
  ({ todo, onToggle, onEdit, onDelete }, ref) => {
    const [rowError, setRowError] = useState<string | null>(null);
    const [retryFn, setRetryFn] = useState<(() => void) | undefined>(undefined);
    const [isVisible, setIsVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(todo.description);
    const [isDeleting, setIsDeleting] = useState(false);
    const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      const frame = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(frame);
    }, []);

    useEffect(() => {
      return () => {
        if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
      };
    }, []);

    useImperativeHandle(ref, () => ({
      setError: (message, retry) => {
        if (message) {
          setIsDeleting(false);
          if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
        }
        setRowError(message);
        setRetryFn(retry ? () => retry : undefined);
      },
    }));

    const descClass = todo.completed
      ? "text-base text-gray-400 line-through leading-relaxed cursor-text rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none"
      : "text-base text-gray-900 leading-relaxed cursor-text rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none";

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

    const handleDeleteClick = () => {
      if (isDeleting || !onDelete) return;
      if (isEditing) {
        setIsEditing(false);
        setEditValue(todo.description);
      }
      setIsDeleting(true);
      const prefersReduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        onDelete();
      } else {
        deleteTimerRef.current = setTimeout(() => {
          onDelete();
        }, 150);
      }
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
        className={[
          "group flex flex-wrap items-start gap-3 px-4 bg-white overflow-hidden",
          "transform transition-all motion-reduce:transition-none",
          isDeleting
            ? "opacity-0 max-h-0 py-0 duration-150 ease-in"
            : `max-h-40 py-3 duration-150 ease-out ${
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-2"
              }`,
        ].join(" ")}
      >
        <Checkbox.Root
          checked={todo.completed}
          onCheckedChange={() => onToggle?.()}
          tabIndex={0}
          className="shrink-0 flex items-center justify-center min-w-[44px] min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded"
          aria-label={`Mark "${todo.description}" as ${todo.completed ? "incomplete" : "complete"}`}
        >
          <span
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center pointer-events-none shrink-0 transition-colors duration-[250ms] ease-in-out motion-reduce:transition-none ${
              todo.completed
                ? "bg-indigo-600 border-indigo-600"
                : "border-gray-300"
            }`}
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
          </span>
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
              className="w-full min-h-[44px] text-base text-gray-900 leading-relaxed bg-transparent border-0 border-b-2 border-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 p-0 m-0"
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
            className={`text-xs text-gray-500${isEditing ? " invisible" : ""}`}
          >
            {formattedDate}
          </time>
        </div>

        <button
          tabIndex={0}
          className="shrink-0 flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-300 hover:text-red-500 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 transition-[opacity,color] duration-100 motion-reduce:transition-none"
          aria-label={`Delete "${todo.description}"`}
          onClick={handleDeleteClick}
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
