export function EmptyState() {
  return (
    <div
      aria-live="polite"
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      <svg
        className="w-12 h-12 text-gray-300 mb-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
      <p className="text-gray-600 text-base">
        You're all clear. Add something above.
      </p>
    </div>
  );
}
