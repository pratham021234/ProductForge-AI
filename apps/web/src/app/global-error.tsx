'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen bg-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">Fatal Error</h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    A critical error crashed the application shell.
                </p>
                <button
                    onClick={() => reset()}
                    className="mt-6 inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                    Hard Reset
                </button>
            </div>
        </div>
      </body>
    </html>
  );
}
