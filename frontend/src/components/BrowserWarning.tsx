export function BrowserWarning() {
  return (
    <div
      role="alert"
      className="min-h-[100dvh] bg-gray-50 flex items-center justify-center p-6"
    >
      <div className="max-w-md text-center">
        <h1 className="text-lg font-semibold text-gray-900 mb-2">
          Unsupported Browser
        </h1>
        <p className="text-base text-gray-900">
          This app requires a modern browser. Please use the latest version of
          Chrome, Firefox, Safari, or Edge.
        </p>
      </div>
    </div>
  );
}
