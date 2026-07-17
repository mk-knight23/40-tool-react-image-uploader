import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("strip-exif-before-sharing")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        Every photo you take carries a hidden layer of data alongside the picture. Your phone or
        camera writes it automatically, and most people never see it. It can include the exact place
        the photo was taken, the date and time, the device, and the camera settings. Share the file
        without thinking, and you may be handing over more than you meant to. This guide explains what
        that data is, why re-encoding removes it, and how to confirm a file is actually clean.
      </p>

      <h2>What your camera writes into the file</h2>
      <p>
        The technical name for most of it is EXIF, short for Exchangeable Image File Format. It is a
        block of tags tucked inside JPEG and some other formats. Common tags include the camera make
        and model, the lens, the aperture and shutter speed, and a timestamp. The one that matters
        most for privacy is GPS: if location services were on, many phones record the latitude and
        longitude of where you were standing.
      </p>
      <p>
        There are related blocks too. XMP holds editing and copyright information, and IPTC holds
        captions and keywords. Between them, a single photo can quietly describe where you live, when
        you were home, and what gear you own.
      </p>

      <h2>Why this matters</h2>
      <p>
        The risk is not theoretical. A photo posted from your garden can pin your home address to the
        metre. A picture of an item for sale can reveal where you keep it. Some websites strip this
        data when you upload, but not all of them do, and you cannot see which is which from the
        outside. The safe habit is to clean the file yourself before it leaves your control, so you
        are never relying on someone else&apos;s policy.
      </p>

      <h2>See what is in the file first</h2>
      <p>
        Add a photo to VisualVault and open the metadata panel. It parses the original file and lists
        what it finds, so before you do anything you can see the real GPS coordinates, the camera
        model, and the timestamp sitting in your photo. This matters because it turns a vague worry
        into a concrete fact. You know exactly what you are removing.
      </p>

      <h2>Why re-encoding is the reliable fix</h2>
      <p>
        There are two ways to remove metadata. One is to edit the tags out one by one, which risks
        missing something in an unusual block. The other, which VisualVault uses, is to draw the
        image onto a canvas and export a brand-new file from the pixels alone. Metadata is not carried
        through the canvas, so the new file simply has none of it. There is no tag to miss, because the
        export starts fresh.
      </p>
      <p>
        A useful side effect: because you are re-encoding anyway, this is also the moment to convert
        the format or compress the file. Cleaning and optimising happen in the same step.
      </p>

      <h2>Confirm it is clean, do not assume</h2>
      <p>
        This is the part most tools skip. After you export, the metadata panel shows a
        &ldquo;no metadata&rdquo; state for the new file, and that state comes from parsing the export
        again rather than assuming the job worked. If you want to be certain, re-open the exported file
        and check that the GPS and camera fields are empty. Trust the check, not the claim.
      </p>

      <h2>It happens on your device</h2>
      <p>
        There is one more reason this approach fits the privacy goal: none of it involves an upload.
        The cleaning runs in your browser, so you are not sending a location-tagged photo to a server
        in order to strip its location, which would defeat the point. Once the page has loaded, you can
        even do it offline.
      </p>

      <h2>What re-encoding does not remove</h2>
      <p>
        It is worth being precise about the limits. Re-encoding removes metadata, but it does not
        remove information that is part of the picture itself. If a street sign, a house number, or a
        reflection is visible in the frame, stripping EXIF does nothing about that — the pixels still
        show it. Cleaning metadata handles the hidden data; you still have to look at the actual image
        and decide whether the visible content is safe to share.
      </p>

      <h2>Cleaning a whole batch</h2>
      <p>
        If you are about to share a set of photos, drop them all in and export the batch as a zip.
        Every file comes out re-encoded and metadata-free, so a folder of location-tagged photos
        becomes a folder that is safe to post in one pass.
      </p>

      <p>
        For the privacy model behind all of this, see the{" "}
        <Link href="/privacy">privacy page</Link>, and for the end-to-end workflow the{" "}
        <Link href="/use-cases/privacy-exif-cleaning">EXIF-cleaning use case</Link> walks through it.
        To clean a photo now, <Link href="/tool">open the tool</Link>.
      </p>
    </ArticleShell>
  );
}
