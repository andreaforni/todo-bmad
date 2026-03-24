export function LoadingState() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <li
          key={i}
          className="flex items-center gap-3 py-3 px-4 bg-white animate-pulse"
        >
          <div className="w-5 h-5 rounded-full bg-gray-200 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/4" />
          </div>
        </li>
      ))}
    </>
  );
}
