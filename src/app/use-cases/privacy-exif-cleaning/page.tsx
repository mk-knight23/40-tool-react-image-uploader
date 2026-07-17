import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { UseCaseShell } from "@/components/content/use-case-shell";
import { getUseCase } from "@/lib/content/use-cases";

const useCase = getUseCase("privacy-exif-cleaning")!;

export const metadata: Metadata = pageMeta({
  title: useCase.title,
  description: useCase.description,
  path: `/use-cases/${useCase.slug}`,
});

export default function Page() {
  return (
    <UseCaseShell useCase={useCase}>
      <p>
        A photo carries more than the picture. Cameras and phones write hidden metadata into the file:
        the make and model, the exact settings, the date and time, and often the GPS coordinates of
        where the shot was taken. Post that photo as-is and you may be sharing your home address
        without realising it. This workflow removes that data before a file leaves your hands, and
        lets you confirm it is gone rather than hoping.
      </p>

      <h2>See what is actually in the file</h2>
      <p>
        Add the photo and open the metadata panel. It parses the original file and shows what is
        there — commonly GPS latitude and longitude, the camera model, and a timestamp. Seeing the
        real data first is the point: you know exactly what you are about to remove, instead of
        trusting a tool that just claims it cleaned the file.
      </p>

      <h2>Why re-encoding removes it</h2>
      <p>
        VisualVault does not try to surgically edit metadata tags. It draws the image onto a canvas
        and exports a completely fresh file from the pixels. Metadata is not carried through that
        process, so the exported copy simply has none. This is more reliable than a tag editor,
        because there is no chance of missing a tag in an obscure block.
      </p>

      <h2>Confirm the export is clean</h2>
      <p>
        After you export, the metadata panel shows a &ldquo;no metadata&rdquo; state for the new file,
        verified by parsing it again — not assumed. That is the step most tools skip. If you want to
        be extra sure, you can re-open the exported file and check that the GPS and camera fields are
        empty.
      </p>

      <h2>It never leaves your device</h2>
      <p>
        The reason this matters for privacy: the cleaning happens entirely in your browser. There is
        no upload, so you are not handing a location-tagged photo to a server in order to strip its
        location. That would defeat the purpose. You can even do this offline once the page has
        loaded.
      </p>

      <h2>Do a batch before an event dump</h2>
      <p>
        If you are about to share a whole set — say, photos from a trip — drop them all in, and export
        the batch as a zip. Every file comes out re-encoded and metadata-free, so a folder of
        location-tagged holiday photos becomes a folder safe to post.
      </p>

      <p>
        The full explanation of what each metadata block contains is in the{" "}
        <Link href="/guides/strip-exif-before-sharing">strip-EXIF guide</Link>, and the{" "}
        <Link href="/privacy">privacy page</Link> covers how local-first processing works. To clean a
        photo now, <Link href="/tool">open the tool</Link>.
      </p>
    </UseCaseShell>
  );
}
