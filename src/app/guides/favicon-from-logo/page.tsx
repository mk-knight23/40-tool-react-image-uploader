import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("favicon-from-logo")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        A favicon is the little icon in a browser tab, a bookmark, and a phone home screen. Getting one
        right used to mean exporting half a dozen sizes by hand and remembering a pile of HTML tags.
        This guide turns a single logo into the full set of icons a modern site needs, and shows you
        where each file goes.
      </p>

      <h2>Start with the right source</h2>
      <p>
        The smallest place your icon appears is a 16-pixel browser tab. That is tiny, so the source
        image has to survive being shrunk that far. Use a square image with a simple, bold mark and a
        little padding around the edges. A detailed logo with a tagline will be an unreadable smudge at
        16 pixels; if that is your logo, make a simplified mark just for the icon, using a single
        letter or symbol.
      </p>
      <p>
        If your source is not square, crop it to 1:1 in the tool first. An icon squeezed from a
        rectangle looks distorted in the exact places people notice.
      </p>

      <h2>What a modern site actually needs</h2>
      <p>
        Different platforms want different files. Browsers read a classic <code>.ico</code> and modern
        PNG icons. iOS uses a 180-pixel &ldquo;apple touch icon&rdquo; for the home screen. Android and
        installable web apps read 192 and 512-pixel PNGs from a manifest. Covering all of them by hand
        is fiddly, which is where the generator helps.
      </p>

      <h2>Generate the set</h2>
      <p>
        Open the favicon generator and give it your square source. It produces a multi-image{" "}
        <code>.ico</code> that contains the 16, 32, and 48-pixel versions in one file, standalone PNGs
        at 16, 32, 48, 180, 192, and 512 pixels, and a manifest snippet you can paste straight into
        your project. Everything comes back as a single zip, so there is nothing to assemble
        afterwards.
      </p>

      <h2>Wire it into your HTML</h2>
      <p>
        Unzip the files into your site&apos;s public folder, then add a few lines to the head of your
        pages. Reference the <code>.ico</code> as the classic fallback, the 16 and 32-pixel PNGs as
        standard icons, the 180-pixel PNG as the apple touch icon, and point a manifest link at your{" "}
        <code>site.webmanifest</code>. Drop the generated manifest snippet into that manifest file so
        the 192 and 512-pixel icons are declared for installable apps. Browsers then pick the size they
        need from what you have offered.
      </p>

      <h2>Why the .ico still matters</h2>
      <p>
        You might wonder why a decades-old format is still in the set. The <code>.ico</code> file can
        hold several sizes in one file, and some browsers and tools still look for it by default at the
        site root. Including it costs almost nothing and avoids a stray broken-icon request. The
        generator builds a proper multi-image ICO rather than just renaming a PNG, so it behaves the way
        older software expects.
      </p>

      <h2>Check it in the real world</h2>
      <p>
        Generating the files is only half the job. Load your site and look at the browser tab, in both
        light and dark themes if your browser has them. Then add the site to a phone home screen to
        check the touch icon looks right at that size. The usual failure is an icon that is crisp at
        512 pixels but muddy at 16, which comes straight back to starting with a simple mark.
      </p>

      <h2>Dark mode and safe margins</h2>
      <p>
        Two details trip people up. First, browser tabs come in light and dark themes, and an icon
        that is dark on a transparent background can vanish against a dark tab. If your mark is a
        single dark colour, give it a small solid or lightly tinted backing so it stays visible either
        way. Second, leave a margin. Icons are often shown inside a rounded square or a circle,
        especially on phone home screens, and anything pushed to the very edge of the image can get
        clipped. A little padding around the mark keeps the whole thing on screen whatever shape the
        platform crops it to.
      </p>

      <h2>A quick recipe</h2>
      <ul>
        <li>Simplify the logo to a bold mark; crop to a square.</li>
        <li>Run the favicon generator and download the zip.</li>
        <li>Unzip into your public folder and add the head tags.</li>
        <li>Paste the manifest snippet into your web manifest.</li>
        <li>Check a real tab and a phone home screen.</li>
      </ul>
      <p>
        For the end-to-end project setup, see the{" "}
        <Link href="/use-cases/favicon-pipeline">favicon pipeline use case</Link>. To make a set now,{" "}
        <Link href="/tool">open the tool</Link> and load your logo.
      </p>
    </ArticleShell>
  );
}
