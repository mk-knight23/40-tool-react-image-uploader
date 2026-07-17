import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { UseCaseShell } from "@/components/content/use-case-shell";
import { getUseCase } from "@/lib/content/use-cases";

const useCase = getUseCase("favicon-pipeline")!;

export const metadata: Metadata = pageMeta({
  title: useCase.title,
  description: useCase.description,
  path: `/use-cases/${useCase.slug}`,
});

export default function Page() {
  return (
    <UseCaseShell useCase={useCase}>
      <p>
        Setting up favicons is one of those small jobs that turns into a rabbit hole. A modern site
        does not want a single <code>favicon.ico</code>; it wants a handful of PNG sizes for browser
        tabs, an Apple touch icon for iOS home screens, and larger icons for Android and progressive
        web apps, all referenced from a manifest. This workflow turns one source image into that whole
        set in a single pass.
      </p>

      <h2>Start with one clean square</h2>
      <p>
        Favicons are tiny, so the source needs to read clearly at 16 pixels. Use a square image with a
        simple, high-contrast mark and a bit of padding around it. A detailed logo with fine text will
        turn to mush at favicon size — simplify it first if you need to. If your source is not square,
        crop it to 1:1 in the tool before generating.
      </p>

      <h2>Generate the full set</h2>
      <p>
        Open the favicon generator and point it at your source image. It produces the multi-image{" "}
        <code>.ico</code> (containing 16, 32, and 48 pixel versions), standalone PNGs at 16, 32, 48,
        180 (the Apple touch icon), 192, and 512 pixels, and a ready-to-paste manifest snippet. All of
        it comes back as a single zip.
      </p>

      <h2>Drop it into your project</h2>
      <p>
        Unzip the set into your site&apos;s public directory. Add the manifest snippet to your
        <code>site.webmanifest</code>, and reference the icons in your HTML head — the apple touch icon
        with its link tag, the PNGs as icon links, and the <code>.ico</code> as the classic fallback.
        Browsers pick the size they need from what you have provided.
      </p>

      <h2>Check it in a real tab</h2>
      <p>
        Load your site and look at the browser tab, then add it to a phone home screen to check the
        touch icon. The most common mistake is an icon that looks fine at 512 pixels but is
        illegible at 16 — which is exactly why starting from a simple mark matters.
      </p>

      <p>
        The step-by-step version, including which HTML tags to use, is in the{" "}
        <Link href="/guides/favicon-from-logo">favicon guide</Link>. To generate a set now,{" "}
        <Link href="/tool">open the tool</Link> and load your logo.
      </p>
    </UseCaseShell>
  );
}
