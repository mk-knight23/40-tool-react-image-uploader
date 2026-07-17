import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "How MK VisualVault keeps your images on your device: local-first processing, no uploads, no accounts.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PageShell
      title="Privacy"
      intro="Short version: your images stay in your browser. There is no upload endpoint and no account."
    >
      <div className="space-y-8 text-ink-muted">
        <Section title="Where your images go">
          <p>
            Nowhere. When you add an image it is decoded and edited using your browser&apos;s canvas
            APIs, and stored in your browser&apos;s own IndexedDB database. The app has no server that
            receives image data. If you close the tab, the files remain in this browser until you
            delete them.
          </p>
        </Section>

        <Section title="What we never do">
          <ul className="list-disc space-y-1 pl-5">
            <li>No uploading of your files to any server or cloud storage.</li>
            <li>No account, sign-in, or profile.</li>
            <li>No public gallery or sharing infrastructure — exporting means you download a file.</li>
            <li>No selling or sharing of data, because there is no data to collect.</li>
          </ul>
        </Section>

        <Section title="Metadata">
          <p>
            Photos often carry EXIF data such as GPS coordinates and camera model. Any file you
            export from this tool is re-encoded through canvas, which drops that metadata. The
            metadata panel parses the original file so you can see what was there before.
          </p>
        </Section>

        <Section title="Analytics">
          <p>
            Analytics are off by default. If a measurement ID is ever configured and you opt in, the
            only things sent are counts, bucketed file sizes, feature names, and durations — never
            image data, file names, or any text you enter. You can change this in{" "}
            <Link href="/settings" className="font-medium text-accent hover:underline">settings</Link>.
          </p>
        </Section>

        <Section title="Optional AI assists">
          <p>
            AI features are not enabled in this build. When they ship, an image will only be sent for
            an assist you explicitly trigger, it will be downscaled and stripped of metadata first,
            and it will not be stored on the server that processes it.
          </p>
        </Section>

        <Section title="Your controls">
          <p>
            In settings you can export your whole library as a zip, import it back, and clear every
            byte with a typed confirmation. Clearing removes all images, albums, exports, and log
            entries from this browser.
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
