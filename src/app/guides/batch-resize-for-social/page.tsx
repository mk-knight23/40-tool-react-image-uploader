import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("batch-resize-for-social")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        Posting one shoot across several platforms means making the same photos in several shapes and
        sizes. Do it one image at a time and it eats an afternoon. This guide shows how to prepare a
        whole folder at once using aspect presets and batch export, so a set of photos becomes a set of
        platform-ready files in one pass.
      </p>

      <h2>Bring the whole set in first</h2>
      <p>
        Start by adding every photo you might use. Drag the folder onto the workspace, use the file
        picker, or paste images in. They appear in the contact sheet as thumbnails, which lets you see
        the set together and pick the frames worth keeping. If the shoot is large, favorite or tag the
        keepers so you can find them again without scrolling.
      </p>

      <h2>Understand the shapes you need</h2>
      <p>
        Most platforms come down to a few aspect ratios. A square (1:1) suits a standard feed post. A
        tall 9:16 fits stories and vertical video. A wide 16:9 works for a landscape post or a video
        thumbnail. A 4:5 gives you the taller portrait format that takes up more room in a feed.
        Deciding which shapes you actually need before you start saves you from cropping the same photo
        five times.
      </p>

      <h2>Crop to the shape, then resize to the pixels</h2>
      <p>
        These are two separate steps and it helps to keep them straight. First, crop to the aspect
        ratio using a preset, which locks the crop frame to that shape so you compose inside the exact
        area the platform shows. Move the frame to keep the subject in view; the arrow keys nudge it a
        pixel at a time for fine adjustments.
      </p>
      <p>
        Then resize to the target pixel dimensions. Common targets are 1080 by 1080 for a square, 1080
        by 1920 for a story, and 1280 by 720 for a thumbnail. Resizing to the size the platform expects
        means the image is not re-compressed on upload any more than it has to be, so it stays sharp.
      </p>

      <h2>Set one format and quality for the whole kit</h2>
      <p>
        Consistency is what makes a set look deliberate. Pick a single export format and quality so
        every image matches. WebP or JPEG at a quality around 80 is a solid balance for social photos.
        Keep an eye on the live size readout: several platforms enforce an upload limit, and the readout
        tells you what each file will weigh before you try to post it.
      </p>

      <h2>Export the batch as one zip</h2>
      <p>
        Once your images are cropped, resized, and set to the same format, tick everything in the
        contact sheet and use batch export. VisualVault builds the zip in a background worker, so the
        interface stays responsive even with a large set, and it writes clean, de-duplicated filenames.
        You get one download instead of a scattered pile of files.
      </p>

      <h2>Keep your originals</h2>
      <p>
        Every crop and resize works from a copy; the original bytes stay in your library. That matters
        because social sizes change, and platforms add new formats. When they do, you can go back to the
        untouched original and make a new size, rather than re-cropping a photo you already squashed.
      </p>

      <h2>Where the subject sits in each shape</h2>
      <p>
        The same photo cropped to different shapes needs different framing, and this is the step that
        separates a careful kit from a lazy one. A landscape shot cropped to a tall 9:16 story loses
        most of its sides, so the subject has to be centred or it falls out of frame. A wide 16:9
        thumbnail cuts the top and bottom, which is bad news for a photo where the important part is
        someone&apos;s face near the top. Look at each crop on its own rather than trusting one framing
        to work everywhere. The numeric crop inputs and arrow-key nudging are there for exactly this
        kind of small, deliberate adjustment.
      </p>

      <h2>Check before you commit the batch</h2>
      <p>
        Before you export a large set, glance through the contact sheet at the crops together. It is
        much faster to catch a subject that got clipped or a wrong aspect ratio here than to notice it
        after everything is posted. Fixing one tile now beats redoing a platform&apos;s worth of
        uploads later.
      </p>

      <h2>A repeatable recipe</h2>
      <ul>
        <li>Add the whole shoot; pick the keepers in the contact sheet.</li>
        <li>Crop each keeper to the aspect ratios you need.</li>
        <li>Resize to the platform&apos;s pixel dimensions.</li>
        <li>Set one format and quality across the set.</li>
        <li>Batch-export to a single zip.</li>
      </ul>
      <p>
        For the full workflow with the person doing the job in mind, see the{" "}
        <Link href="/use-cases/social-media-kit">social media kit use case</Link>. To get lighter files
        along the way, the{" "}
        <Link href="/guides/compress-images-for-web">compression guide</Link> helps. Ready to try it?{" "}
        <Link href="/tool">Open the tool</Link>.
      </p>
    </ArticleShell>
  );
}
