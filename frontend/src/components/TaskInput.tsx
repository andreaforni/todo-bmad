import { useState } from "react";

interface TaskInputProps {
  onAdd?: (description: string) => void;
  disabled?: boolean;
}

export function TaskInput({ onAdd, disabled = false }: TaskInputProps) {
  const [value, setValue] = useState("");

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
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder="Add a task…"
      aria-label="Add a task"
      disabled={disabled}
      className="w-full rounded-xl shadow-lg bg-white px-4 py-3 text-base placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                 disabled:opacity-50 disabled:cursor-not-allowed"
    />
  );
}
