import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { UseCaseShell } from "@/components/content/use-case-shell";
import { getUseCase } from "@/lib/content/use-cases";

const useCase = getUseCase("social-media-kit")!;

export const metadata: Metadata = pageMeta({
  title: useCase.title,
  description: useCase.description,
  path: `/use-cases/${useCase.slug}`,
});

export default function Page() {
  return (
    <UseCaseShell useCase={useCase}>
      <p>
        One shoot usually has to serve several platforms at once, each with its own shape. An
        Instagram square, a vertical story, a wide post, a video thumbnail — the same photo, cut four
        ways. Doing that by hand for every image is tedious and easy to get slightly wrong. This
        workflow turns a folder of photos into a consistent set of sized images you can export
        together.
      </p>

      <h2>Bring the whole shoot in</h2>
      <p>
        Drop all the photos onto the workspace at once, or paste them in. They land in the contact
        sheet as thumbnails so you can see the set at a glance and pick the frames worth keeping. You
        can favorite or tag the keepers if the shoot is large.
      </p>

      <h2>Crop to each platform&apos;s shape</h2>
      <p>
        The crop tool has the aspect presets you need: 1:1 for a square post, 9:16 for a story or
        reel, 16:9 for a wide post or a YouTube thumbnail, and 4:5 for the taller feed format. Pick a
        preset and the crop frame locks to that ratio, so you are composing inside the exact shape the
        platform will show. Move the frame to keep the subject in view; arrow keys nudge it a pixel at
        a time when you need to be precise.
      </p>

      <h2>Resize to the target pixels</h2>
      <p>
        After cropping to the right shape, use the resize presets to hit the standard sizes: 1080 by
        1080 for a square, 1080 by 1920 for a story, 1280 by 720 for a thumbnail. These are the
        dimensions each platform expects, so your image is not re-compressed on upload more than it
        has to be.
      </p>

      <h2>Keep quality consistent</h2>
      <p>
        Set a single export format and quality so the whole kit looks the same. WebP or JPEG at a
        quality around 80 is a good balance for social photos. The live size readout tells you what
        each file will weigh, which matters when a platform has an upload limit.
      </p>

      <h2>Export the kit as one zip</h2>
      <p>
        Tick everything you have prepared in the contact sheet and use batch export. You get a single
        zip with sensible, de-duplicated filenames, so the square, story, and thumbnail versions are
        all in one download instead of scattered across your downloads folder.
      </p>

      <p>
        For the batch mechanics in more detail, see the{" "}
        <Link href="/guides/batch-resize-for-social">batch-resize guide</Link>. When you want to add
        captions or alt text, that is an optional AI assist you trigger per image — see{" "}
        <Link href="/guides/alt-text-that-works">writing alt text</Link>. Or just{" "}
        <Link href="/tool">open the tool</Link> and drop your shoot in.
      </p>
    </UseCaseShell>
  );
}
