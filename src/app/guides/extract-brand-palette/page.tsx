import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("extract-brand-palette")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        Sometimes the colours you want are already sitting in an image: a photo whose mood you like, a
        product shot, a piece of reference art. Pulling those colours out by eye with a dropper is slow
        and imprecise. This guide shows how VisualVault extracts a palette from any image, what the
        method actually does, and how to copy the result straight into a design system.
      </p>

      <h2>What palette extraction is</h2>
      <p>
        An image can contain thousands of distinct colours, most of them tiny variations you would
        never pick out by hand. Palette extraction reduces all of that to a small set of representative
        colours, usually five to eight, that together capture the feel of the image. The result is a
        row of swatches with their hex codes, ready to use.
      </p>

      <h2>How the tool picks the colours</h2>
      <p>
        VisualVault uses a quantization method in the median-cut family. The idea is simple to picture:
        it takes the full cloud of colours in the image, repeatedly splits that cloud along its widest
        axis, and keeps splitting until it has the number of buckets you asked for. Each bucket becomes
        one swatch, based on the colours it contains. Because the method is deterministic, the same
        image gives you the same palette every time, which matters when you want a stable result rather
        than a random one on each run.
      </p>
      <p>
        The work runs in a background worker, so even a large photo does not freeze the interface while
        it computes. You get the swatches back without the page stalling.
      </p>

      <h2>Reading the result</h2>
      <p>
        The swatches are shown as paint chips with the hex code in a monospace label underneath, so you
        can read the exact value. They tend to come out ordered by how much of the image each colour
        represents, which means the first chips are the dominant tones and the later ones are accents.
        A landscape might give you a sky blue, two or three greens, and a warm highlight; a product
        shot might give you the product colour, a background neutral, and a shadow tone.
      </p>

      <h2>Copying colours out</h2>
      <p>
        Click a chip to copy its hex code to your clipboard, ready to paste into a stylesheet or a
        design tool. When you want the whole set, you can copy the full palette at once, either as CSS
        custom properties you can drop into a stylesheet or as JSON for a design token file. That turns
        a reference image into usable variables in a few clicks, instead of typing hex codes by hand.
      </p>

      <h2>Turning a palette into a usable scheme</h2>
      <p>
        An extracted palette is a starting point, not a finished colour system. A few practical notes.
        Photos are rarely accessible on their own: two colours pulled from the same image often do not
        have enough contrast to use as text on a background, so check any text-and-background pair
        against a contrast target before you commit. Pick one or two colours as your main brand tones
        and treat the rest as accents rather than using all eight everywhere. And remember the palette
        reflects that one image, so a different photo of the same subject can yield different colours.
      </p>

      <h2>Choosing a good source image</h2>
      <p>
        The palette is only as good as the image you feed it. A photo shot in flat, even light gives
        cleaner, more usable colours than one with heavy shadows or a strong colour cast from indoor
        lighting, because the tool reports the colours that are actually present, cast and all. If you
        want the palette of a specific object rather than the whole scene, crop to that object first so
        the background does not dominate the result. And a reminder on rights: extracting colours from
        someone else&apos;s photograph gives you colours, which are not protected, but it does not give
        you any rights to the image itself.
      </p>

      <h2>A quick workflow</h2>
      <ul>
        <li>Load a reference image whose colours you like.</li>
        <li>Extract the palette and read the swatches.</li>
        <li>Click a chip to copy one hex, or copy the whole set as CSS variables or JSON.</li>
        <li>Choose one or two brand tones; keep the rest as accents.</li>
        <li>Check any text-on-background pair for contrast before using it.</li>
      </ul>
      <p>
        The palette chips are the only saturated part of the interface on purpose, so the colours you
        pull out are easy to judge against a neutral background. To try it on your own reference image,{" "}
        <Link href="/tool">open the tool</Link>, or read how the tool thinks about colour on the{" "}
        <Link href="/about">about page</Link>.
      </p>
    </ArticleShell>
  );
}
