import type { ReactNode } from "react";

/**
 * Long-form article styling without a typography plugin. Applies the design
 * system's prose rules (65–75ch measure, spacing rhythm, mono for code/data)
 * to plain child elements via arbitrary child selectors.
 */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div
      className={[
        "max-w-prose text-lg leading-relaxed text-ink-muted",
        "[&>p]:mt-5 [&>p:first-child]:mt-0",
        "[&>h2]:mt-10 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2]:tracking-tight [&>h2]:text-ink",
        "[&>h3]:mt-8 [&>h3]:text-lg [&>h3]:font-semibold [&>h3]:text-ink",
        "[&>ul]:mt-4 [&>ul]:list-disc [&>ul]:space-y-2 [&>ul]:pl-6",
        "[&>ol]:mt-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:pl-6",
        "[&_a]:font-medium [&_a]:text-accent [&_a:hover]:underline",
        "[&_strong]:font-semibold [&_strong]:text-ink",
        "[&_code]:rounded [&_code]:bg-surface-sunken [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-ink",
        "[&>blockquote]:mt-5 [&>blockquote]:border-l-2 [&>blockquote]:border-accent [&>blockquote]:pl-4 [&>blockquote]:italic",
      ].join(" ")}
    >
      {children}
    </div>
  );
}
