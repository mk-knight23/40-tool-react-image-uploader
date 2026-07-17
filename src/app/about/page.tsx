import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: "Why MK VisualVault is local-first: the design idea, the constraints, and what it deliberately does not do.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PageShell title="About MK VisualVault" intro="A private image workbench that treats your files as yours.">
      <div className="space-y-8 text-ink-muted">
        <section>
          <h2 className="text-xl font-semibold text-ink">Why local-first</h2>
          <p className="mt-2 leading-relaxed">
            Most online image tools upload your file to a server to resize or compress it. That is
            unnecessary — browsers can do this work themselves. VisualVault keeps everything on your
            device: images are processed with canvas and stored in your browser&apos;s IndexedDB. No
            upload, no account, and it keeps working offline after the first load.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">The design idea</h2>
          <p className="mt-2 leading-relaxed">
            The interface is called &ldquo;The Darkroom &amp; The Studio.&rdquo; The chrome is quiet,
            warm monochrome so your image is the only thing with color. One accent — a darkroom
            safelight amber — marks everything interactive: crop handles, the before/after divider,
            focus rings. The saturation on screen should come from your photos and their extracted
            palettes, not from the app.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">What it does not do</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>No cloud sync, accounts, or public gallery.</li>
            <li>No AI upscaling or generation — no invented pixels.</li>
            <li>No video, RAW, or PDF; no layers or freehand painting.</li>
          </ul>
          <p className="mt-3 leading-relaxed">
            Read the{" "}
            <Link href="/privacy" className="font-medium text-accent hover:underline">privacy details</Link>{" "}
            or open the{" "}
            <Link href="/tool" className="font-medium text-accent hover:underline">tool</Link>.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
