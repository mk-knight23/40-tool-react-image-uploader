import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { REPO_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Terms of use",
  description:
    "Plain terms for using MK VisualVault: it is free, open-source software provided as-is, and you keep full rights to your own images.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PageShell
      title="Terms of use"
      intro="MK VisualVault is free and open source. These terms are short on purpose."
    >
      <div className="space-y-8 text-ink-muted">
        <Section title="What you are agreeing to">
          <p>
            By using this site you accept the terms below. If you do not agree with them, do not use
            the tool. These terms cover the hosted version at this domain and the source code, which
            is separately governed by the MIT license in the{" "}
            <a
              href={`${REPO_URL}/blob/main/LICENSE`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              repository
            </a>
            .
          </p>
        </Section>

        <Section title="The software is provided as-is">
          <p>
            VisualVault is offered without warranty of any kind. It does image work in your browser,
            and browsers vary in what they can encode and how much memory they give a tab. A very
            large file or an unusual format may fail on your device. Keep your original files; treat
            an export as a copy, not a replacement.
          </p>
        </Section>

        <Section title="Your images stay yours">
          <p>
            You keep every right to the images you open here. The tool claims no license over your
            files and never receives them — processing happens on your device and files are stored in
            your own browser. See the{" "}
            <Link href="/privacy" className="font-medium text-accent hover:underline">
              privacy page
            </Link>{" "}
            for the details.
          </p>
          <p>
            You are responsible for having the right to edit the images you use, and for how you use
            the files you export.
          </p>
        </Section>

        <Section title="Acceptable use">
          <ul className="list-disc space-y-1 pl-5">
            <li>Do not use the tool to process content you have no right to handle.</li>
            <li>Do not attempt to break, overload, or probe the site for vulnerabilities outside the responsible-disclosure process.</li>
            <li>Do not misrepresent the tool as your own product or imply an endorsement that does not exist.</li>
          </ul>
        </Section>

        <Section title="Limitation of liability">
          <p>
            To the extent the law allows, the author is not liable for lost data, damaged files, or
            any other loss arising from using the tool. Because your files never leave your device,
            the most important safeguard is in your hands: keep backups of anything you care about.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            These terms may change as the tool changes. Material changes are noted on the{" "}
            <Link href="/changelog" className="font-medium text-accent hover:underline">
              changelog
            </Link>
            . Continuing to use the site after a change means you accept the updated terms.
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
