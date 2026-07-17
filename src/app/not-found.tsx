import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center">
      <p className="text-data text-sm text-ink-faint">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        This frame is empty
      </h1>
      <p className="mt-2 max-w-prose text-ink-muted">
        The page you&apos;re looking for doesn&apos;t exist or was moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-control bg-ink px-5 font-medium text-canvas hover:opacity-90"
        >
          Go home
        </Link>
        <Link
          href="/tool"
          className="inline-flex h-11 items-center rounded-control border border-line-strong px-5 font-medium text-ink hover:bg-surface-sunken"
        >
          Open the tool
        </Link>
      </div>
    </div>
  );
}
