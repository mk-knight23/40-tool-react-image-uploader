export default function Loading() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-8 w-56 animate-pulse rounded-control bg-surface-sunken" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded-control bg-surface-sunken" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-surface bg-surface-sunken" />
        ))}
      </div>
    </div>
  );
}
