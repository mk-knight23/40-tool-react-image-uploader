import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { UseCaseShell } from "@/components/content/use-case-shell";
import { getUseCase } from "@/lib/content/use-cases";

const useCase = getUseCase("marketplace-listings")!;

export const metadata: Metadata = pageMeta({
  title: useCase.title,
  description: useCase.description,
  path: `/use-cases/${useCase.slug}`,
});

export default function Page() {
  return (
    <UseCaseShell useCase={useCase}>
      <p>
        Marketplace photos have to look consistent and load fast, and most platforms are fussy about
        dimensions and file size. If you sell more than a handful of items, prepping each photo by
        hand is a chore. This workflow gets a batch of product shots into a clean, uniform state ready
        to upload.
      </p>

      <h2>Crop to a consistent square</h2>
      <p>
        A listing gallery looks tidy when every image is the same shape. Most marketplaces default to
        a square, so crop each photo to 1:1 with the product centered and a little breathing room
        around it. Using the same crop across the set means the thumbnails line up neatly instead of
        jumping between portrait and landscape.
      </p>

      <h2>Resize to the platform&apos;s sweet spot</h2>
      <p>
        Marketplaces usually recommend a size — often around 1000 to 1600 pixels on the long edge.
        Bigger than that is wasted, since the platform will downscale it anyway. Use the resize panel
        to land on that size so you control the quality of the downscale instead of leaving it to
        their server.
      </p>

      <h2>Compress under the upload limit</h2>
      <p>
        Many platforms cap the file size per image. The live size readout lets you compress to just
        under that cap while keeping the photo sharp, so uploads do not get rejected or heavily
        re-compressed. For product photos, a quality around 80 in WebP or JPEG holds detail well.
      </p>

      <h2>Give files sensible names</h2>
      <p>
        Batch export writes clean, slugified filenames and de-duplicates them, so you are not
        uploading <code>IMG_4821.jpg</code> next to <code>IMG_4822.jpg</code>. Clear names make it far
        easier to match a file to the right listing when you have a dozen items open.
      </p>

      <h2>Optional: draft the copy</h2>
      <p>
        If you want a first draft of a listing description or a caption, that is an optional AI assist
        you run per photo. It gives you editable text to start from — never posted anywhere for you,
        and never stored. Treat it as a draft to refine, not a finished listing.
      </p>

      <p>
        The batch resize mechanics are covered in the{" "}
        <Link href="/guides/batch-resize-for-social">batch-resize guide</Link>, and format choices in
        the <Link href="/guides/png-vs-webp-vs-avif">format comparison</Link>. To prep a batch now,{" "}
        <Link href="/tool">open the tool</Link>.
      </p>
    </UseCaseShell>
  );
}
