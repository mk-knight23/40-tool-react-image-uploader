import type { ReactNode } from "react";

interface PageShellProps {
  title: string;
  intro?: string;
  children: ReactNode;
  /** Wider content column for library/data grids. */
  wide?: boolean;
}

/** Standard marketing/data page frame: title, optional intro, content. */
export function PageShell({ title, intro, children, wide }: PageShellProps) {
  return (
    <div className={`mx-auto px-4 py-12 sm:px-6 lg:py-16 ${wide ? "max-w-6xl" : "max-w-4xl"}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-balance">{title}</h1>
        {intro ? <p className="mt-3 max-w-prose text-lg text-ink-muted">{intro}</p> : null}
      </header>
      <div className="mt-10">{children}</div>
    </div>
  );
}
