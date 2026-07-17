import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { GITHUB_URL, REPO_URL, REPO_ISSUES_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Open source",
  description:
    "MK VisualVault is open source under the MIT license. How to read the code, run it locally, and contribute.",
  path: "/open-source",
});

const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;

export default function OpenSourcePage() {
  return (
    <PageShell
      title="Open source"
      intro="The whole tool is public and MIT-licensed. Read it, run it, fork it, or send a fix."
    >
      <div className="space-y-8 text-ink-muted">
        <Section title="The license">
          <p>
            VisualVault is released under the{" "}
            <a
              href={LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              MIT license
            </a>
            , copyright Kazi Musharraf. In short: you can use, copy, change, and redistribute it,
            including in commercial work, as long as you keep the copyright and license notice. It
            comes with no warranty.
          </p>
        </Section>

        <Section title="Run it yourself">
          <p>
            Because there is no backend, the tool is easy to host. Clone the repository, install
            dependencies with <code>pnpm install</code>, and start it with <code>pnpm dev</code>. A
            production build is <code>pnpm build</code> followed by <code>pnpm start</code>. Every
            feature works without any environment variables; the AI assists are the only part that
            needs a key, and they degrade cleanly without one.
          </p>
        </Section>

        <Section title="Contributing">
          <p>
            Bug reports and pull requests are welcome. A good bug report says what you did, what you
            expected, and what happened, plus your browser and the kind of file involved. For a
            change, open an{" "}
            <a
              href={REPO_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              issue
            </a>{" "}
            first so we can agree on the approach before you spend time on it.
          </p>
          <p>
            Please keep changes focused, match the existing TypeScript and Tailwind conventions, and
            make sure <code>pnpm typecheck</code>, <code>pnpm lint</code>, and the build all pass.
          </p>
        </Section>

        <Section title="Why it is open">
          <p>
            A tool that promises not to touch your files should let you check that claim. Open source
            makes the privacy statements on the{" "}
            <Link href="/privacy" className="font-medium text-accent hover:underline">
              privacy page
            </Link>{" "}
            verifiable instead of a matter of trust — you can read exactly where each byte goes.
          </p>
        </Section>

        <div className="flex flex-wrap gap-2">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-control bg-accent px-5 font-medium text-on-accent hover:bg-accent-strong"
          >
            View the repository
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-control border border-line-strong px-5 font-medium text-ink hover:bg-surface-sunken"
          >
            More projects by the author
          </a>
        </div>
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
