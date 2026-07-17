import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { UseCaseShell } from "@/components/content/use-case-shell";
import { getUseCase } from "@/lib/content/use-cases";

const useCase = getUseCase("web-performance-images")!;

export const metadata: Metadata = pageMeta({
  title: useCase.title,
  description: useCase.description,
  path: `/use-cases/${useCase.slug}`,
});

export default function Page() {
  return (
    <UseCaseShell useCase={useCase}>
      <p>
        Images are usually the heaviest thing on a web page. A single hero photo straight from a
        camera or a stock site can weigh more than all your code combined, and the browser has to
        pull those bytes before it can show the picture. This workflow gets your images down to a
        sensible weight before they ever reach your repository, so the page loads faster without you
        touching a build pipeline.
      </p>

      <h2>Start by matching the display size</h2>
      <p>
        The first cut is dimensions, not quality. Find the largest width the image is actually shown
        at in your layout. If a photo sits in an 800-pixel column, there is no point shipping it at
        4000 pixels wide. Open the resize panel, set the width to that display size, and double it if
        you want it to stay sharp on high-density screens. Lock the aspect ratio so the height
        follows. This one step often removes most of the file weight on its own.
      </p>

      <h2>Convert to a modern format</h2>
      <p>
        For photographs, WebP is the safe default: it is typically 25 to 35 percent smaller than JPEG
        at the same visual quality, and every current browser can display it. Switch the format in
        the export panel. Keep PNG only for screenshots, logos, and anything with sharp edges or
        transparency, where its lossless compression is the right tool.
      </p>

      <h2>Compress to a byte budget</h2>
      <p>
        Decide on a weight target before you touch the slider. A reasonable ceiling for a hero image
        is around 200 KB; images further down the page can go lower. Drag the quality slider while
        watching the live readout, which shows the new size and the change against the original. Stop
        at the point where the size stops dropping much but the picture still looks right, usually
        somewhere between quality 70 and 82. The before/after slider is there to confirm nothing
        important softened.
      </p>

      <h2>Do a whole folder at once</h2>
      <p>
        Most sites need this for many images, not one. Drop the whole set in, tick the ones you want
        in the contact sheet, and use batch export. They all take your current format and quality and
        come back as a single zip with clean filenames, ready to commit.
      </p>

      <h2>A repeatable recipe</h2>
      <ul>
        <li>Resize to display width (double for retina), aspect locked.</li>
        <li>Convert photos to WebP; keep graphics as PNG.</li>
        <li>Compress to your byte budget while watching the delta.</li>
        <li>Batch-export the set as one zip.</li>
      </ul>
      <p>
        The whole thing runs locally, so there is no upload queue slowing you down. For the reasoning
        behind each choice, the{" "}
        <Link href="/guides/compress-images-for-web">compression guide</Link> and the{" "}
        <Link href="/guides/png-vs-webp-vs-avif">format comparison</Link> go deeper. When you are
        ready, <Link href="/tool">open the tool</Link> and start with your heaviest image.
      </p>
    </UseCaseShell>
  );
}
