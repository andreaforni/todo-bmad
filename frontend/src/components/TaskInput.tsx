import { useState, useRef, useEffect } from "react";
import { InlineError } from "./InlineError";

interface TaskInputProps {
  onAdd?: (description: string) => void;
  disabled?: boolean;
  error?: string | null;
  onRetry?: () => void;
  restoredValue?: string;
}

export function TaskInput({
  onAdd,
  disabled = false,
  error,
  onRetry,
  restoredValue,
}: TaskInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = "task-input-error";

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      inputRef.current?.focus();
    }
  }, []);

  // Sync internal value with restoredValue prop (React-idiomatic setState-during-render pattern)
  const [prevRestoredValue, setPrevRestoredValue] = useState<
    string | undefined
  >(undefined);
  if (restoredValue !== prevRestoredValue) {
    setPrevRestoredValue(restoredValue);
    if (restoredValue !== undefined) {
      // Error occurred — restore the failed description
      setValue(restoredValue);
    } else if (prevRestoredValue !== undefined) {
      // Error was cleared (retry succeeded) — clear the input
      setValue("");
    }
  }

  // Focus the input only when a new restoredValue arrives (DOM side effect)
  const prevRestoredForFocusRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (
      restoredValue !== undefined &&
      restoredValue !== prevRestoredForFocusRef.current
    ) {
      inputRef.current?.focus();
    }
    prevRestoredForFocusRef.current = restoredValue;
  }, [restoredValue]);

  // Refocus after pending state clears (disabled transitions true → false)
  const prevDisabledRef = useRef(disabled);
  useEffect(() => {
    if (prevDisabledRef.current && !disabled) {
      inputRef.current?.focus();
    }
    prevDisabledRef.current = disabled;
  }, [disabled]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && value.trim() && onAdd) {
      onAdd(value.trim());
      setValue("");
    }
    if (e.key === "Escape") {
      e.currentTarget.blur();
    }
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add a task…"
        aria-label="Add a task"
        disabled={disabled}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded-xl shadow-lg bg-white px-4 py-3 text-base placeholder-gray-400
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                   disabled:opacity-50 disabled:cursor-not-allowed"
      />
      {error && <InlineError id={errorId} message={error} onRetry={onRetry} />}
    </div>
  );
}
