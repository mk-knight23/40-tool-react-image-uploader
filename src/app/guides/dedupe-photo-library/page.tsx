import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("dedupe-photo-library")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        Photo libraries fill up with duplicates almost on their own. You import the same folder twice,
        save a file you already had, or pull in a batch that overlaps with an older one. Duplicates
        waste space and make the library harder to search. This guide explains how VisualVault catches
        duplicates the moment they arrive, and how to use the storage dashboard to clear space with real
        numbers instead of guesswork.
      </p>

      <h2>How duplicates are detected</h2>
      <p>
        When you import an image, VisualVault computes a SHA-256 hash of its contents. A hash is a short
        fingerprint derived from every byte of the file: two files with identical contents always
        produce the same fingerprint, and any difference produces a different one. By comparing the
        fingerprint of a new import against what is already stored, the tool can tell whether you are
        adding a file it already has.
      </p>
      <p>
        This is exact-match detection. It reliably catches the same file imported again, which is by far
        the most common kind of duplicate. It is worth being clear about the limit: it compares file
        contents, not what the photo looks like, so a resized or re-saved copy of the same picture has a
        different fingerprint and is treated as a separate image. That is a deliberate trade-off for
        being fast and certain rather than fuzzy and occasionally wrong.
      </p>

      <h2>What happens when you import a duplicate</h2>
      <p>
        If a new file matches something already in your library, VisualVault flags it rather than
        silently adding a second copy. You get a clear choice: skip the duplicate and keep what you
        have, or bring it in anyway if you have a reason to. Nothing is decided behind your back, so you
        stay in control of what ends up stored.
      </p>

      <h2>Finding duplicates you already have</h2>
      <p>
        For copies that got in before you started paying attention, there is a dedicated view that
        surfaces duplicates already sitting in your library. It groups files that share a fingerprint so
        you can see the redundant copies together and remove the ones you do not need, reclaiming the
        space they were taking.
      </p>

      <h2>Reading the storage dashboard</h2>
      <p>
        The dashboard shows real figures, not estimates: the total bytes your library is using, a
        breakdown per album, and the number of items stored. It also reads your browser&apos;s storage
        quota through the standard estimate the browser provides, so you can see how much room you have
        left. These are actual measurements of what is on your device, which is the point: you clear
        space based on facts, not a vague sense that things are getting full.
      </p>

      <h2>Clearing space safely</h2>
      <p>
        When you delete a single item, VisualVault shows an undo toast, so a misclick is easy to
        reverse. For a fresh start, the clear-all-data control in settings removes every image, album,
        export, and log entry from the browser, and it requires you to type a confirmation first so it
        cannot happen by accident. After clearing, the dashboard confirms the library is empty.
      </p>

      <h2>Why exact-match, not look-alike</h2>
      <p>
        It is fair to ask why the tool does not catch visually similar photos, like the same picture
        saved at two sizes or two shots from a burst. Look-alike detection exists, but it is slower,
        needs judgement calls about how similar counts as a match, and gets things wrong often enough
        to be risky when the penalty is deleting a photo. Exact content hashing never has a false
        positive: if two fingerprints match, the files are genuinely identical, byte for byte. For the
        most common problem, the same file imported twice, that certainty is worth more than catching
        every near-duplicate.
      </p>

      <h2>Keeping the library tidy over time</h2>
      <p>
        The easiest duplicate to deal with is the one that never gets in. Because the tool flags a
        repeat at import, the habit that keeps a library clean is simply to trust that prompt and skip
        rather than force the copy in. Combined with albums and tags, that keeps the storage dashboard
        showing a number that reflects real, distinct images.
      </p>

      <h2>A tidy-up routine</h2>
      <ul>
        <li>Import as normal; skip the duplicates the tool flags.</li>
        <li>Open the find-duplicates view to catch older copies.</li>
        <li>Remove the redundant files; use undo if you slip.</li>
        <li>Check the dashboard to see the space you reclaimed.</li>
      </ul>
      <p>
        Because everything lives in your browser&apos;s IndexedDB, this housekeeping is private and
        instant, with no sync waiting on a server. To organise a batch of imports first, the{" "}
        <Link href="/library">library</Link> handles albums and tags, and the{" "}
        <Link href="/dashboard">dashboard</Link> shows the numbers. Ready to tidy up?{" "}
        <Link href="/tool">Open the tool</Link>.
      </p>
    </ArticleShell>
  );
}
