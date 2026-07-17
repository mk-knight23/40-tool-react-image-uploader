import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { CookiesClient } from "./cookies-client";

export const metadata: Metadata = pageMeta({
  title: "Cookies and analytics",
  description:
    "What VisualVault stores in your browser, why there are no tracking cookies by default, and how to change your analytics choice.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <PageShell
      title="Cookies and analytics"
      intro="The tool sets no tracking cookies by default. Here is exactly what is stored and how to change it."
    >
      <div className="space-y-8 text-ink-muted">
        <section>
          <h2 className="text-xl font-semibold text-ink">Your choice</h2>
          <p className="mt-2 leading-relaxed">
            Analytics are off until you turn them on. Change your mind here at any time.
          </p>
          <div className="mt-4">
            <CookiesClient />
          </div>
        </section>

        <Section title="What is stored on your device">
          <p>
            VisualVault uses your browser&apos;s own storage, not cookies, for how it works:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <span className="font-medium text-ink">localStorage</span> holds tiny preferences: your
              theme, default export format and quality, and your analytics choice. A few hundred
              bytes, never sent anywhere.
            </li>
            <li>
              <span className="font-medium text-ink">IndexedDB</span> holds your images, albums, and
              activity log. This is the library itself, and it stays on your device.
            </li>
          </ul>
        </Section>

        <Section title="If you enable analytics">
          <p>
            Accepting loads Google Tag Manager, which then sets its own cookies to count visits. Even
            then, VisualVault only ever sends counts, bucketed file sizes, feature names, and
            durations — never your images, file names, or any text you type. The full event list is
            in the{" "}
            <Link href="/docs" className="font-medium text-accent hover:underline">
              docs
            </Link>
            .
          </p>
          <p>
            Analytics also require a build that has an analytics ID configured and that is running in
            production. In this build, if no ID is set, nothing loads no matter what you choose.
          </p>
        </Section>

        <Section title="Turning it back off">
          <p>
            Declining stops all future events straight away. A tracking script that was already
            loaded this session fully unloads the next time the page loads. You can also manage this
            from{" "}
            <Link href="/settings" className="font-medium text-accent hover:underline">
              settings
            </Link>
            .
          </p>
        </Section>
      </div>
    </PageShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2 leading-relaxed">{children}</div>
    </section>
  );
}
