interface InlineErrorProps {
  message: string;
  onRetry?: () => void;
  id?: string;
}

export function InlineError({ message, onRetry, id }: InlineErrorProps) {
  return (
    <p
      id={id}
      role="alert"
      aria-live="assertive"
      className="text-sm text-red-600 mt-1 flex items-center gap-1 flex-wrap"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          tabIndex={0}
          onClick={onRetry}
          className="text-indigo-600 underline underline-offset-2 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1"
        >
          Try again.
        </button>
      )}
    </p>
  );
}
