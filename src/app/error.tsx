"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log locally for debugging; nothing is sent anywhere.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center">
      <AlertTriangle size={32} strokeWidth={1.75} className="text-danger" aria-hidden="true" />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 max-w-prose text-ink-muted">
        The page hit an unexpected error. Your images are safe — they only live in this
        browser&apos;s local storage.
      </p>
      {error.digest ? (
        <p className="text-data mt-2 text-sm text-ink-faint">ref {error.digest}</p>
      ) : null}
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex h-11 items-center rounded-control bg-ink px-5 font-medium text-canvas hover:opacity-90 active:scale-[0.98]"
      >
        Try again
      </button>
    </div>
  );
}
