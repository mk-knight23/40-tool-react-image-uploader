import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("compress-images-for-web")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        A big image doesn’t make a page look better — it just makes it load slower. Most photos
        pulled straight off a phone or a stock site are two to five megabytes, and a browser has to
        download every one of those bytes before it can paint the picture. The fix is compression:
        throwing away detail the eye won’t miss so the file gets smaller. This guide walks through
        doing that in VisualVault without turning your images into a blurry mess.
      </p>

      <h2>Resize before you compress</h2>
      <p>
        The single biggest saving usually isn’t the quality slider — it’s the dimensions. A
        4000×3000 photo has twelve million pixels. If it’s only ever shown in a 800-pixel-wide column,
        roughly three-quarters of those pixels are wasted. Compression can’t fix that; it just
        squeezes pixels you didn’t need in the first place.
      </p>
      <p>
        So start in the resize panel. Set the width to the largest size the image is actually
        displayed at, plus a little headroom for high-density screens (doubling is a safe rule for
        retina displays). Lock the aspect ratio so the height follows automatically. A photo that
        was 3.2 MB at full size is often under 400 KB before you touch quality at all.
      </p>

      <h2>Read the live size delta</h2>
      <p>
        Open the compress section and drag the quality slider. The readout beside it shows the new
        file size and the change against the original, like <code>412 KB → 96 KB, −77%</code>. That
        number updates as you move the slider, so you can watch the trade-off happen instead of
        guessing. VisualVault re-encodes the image in your browser to produce that figure, which
        means the downloaded file matches the readout within a percent or two.
      </p>
      <p>
        The useful trick is to find the point where the size stops dropping much but the quality is
        still holding. For most JPEG and WebP photos that lands somewhere between quality 70 and 82.
        Below about 60 you start to see blocky skies and muddy shadows; above 85 the file grows fast
        for detail nobody notices.
      </p>

      <h2>Pick a format that helps</h2>
      <p>
        Format matters as much as the slider. For photographs, WebP typically lands 25–35% smaller
        than JPEG at the same visual quality, and every current browser can display it. PNG is the
        wrong tool for photos — it’s lossless, so it keeps every byte of noise a camera sensor
        produces and the files stay huge. Keep PNG for screenshots, logos, and anything with sharp
        edges or transparency. If you want the full comparison, the{" "}
        <Link href="/guides/png-vs-webp-vs-avif">format guide</Link> covers when each one wins.
      </p>

      <h2>Work to a budget</h2>
      <p>
        If you’re tuning a page for speed, decide on a weight budget first and compress toward it.
        A reasonable target for a single hero image is under 200 KB; content images below the fold
        can go lower. Because the readout shows exact bytes, you can hit a number instead of
        eyeballing it. When you have several images to do, tick them in the contact sheet and use
        batch export — they all take the current format and quality settings, and you get one zip
        back.
      </p>

      <h2>What compression can’t do</h2>
      <p>
        Compression is a one-way street. Once detail is discarded it’s gone, so always keep your
        originals — VisualVault does this for you by storing the original bytes in your library and
        exporting a fresh copy, but it’s worth saying out loud. Re-compressing an already-compressed
        JPEG a few times will visibly degrade it, so edit from the original each time rather than
        stacking passes.
      </p>
      <p>
        Enlarging is the other limit. If you upscale a small image, VisualVault shows a quality
        warning because there’s no real detail to invent — the tool won’t pretend otherwise. For the
        best results, start from the largest version you have and work down.
      </p>

      <h2>A quick recipe</h2>
      <ul>
        <li>Resize to the display width (double it for retina), aspect locked.</li>
        <li>Switch the format to WebP for photos, or keep PNG for graphics.</li>
        <li>Drag quality down while watching the size delta; stop around 75–82.</li>
        <li>Check the before/after slider to confirm nothing important softened.</li>
        <li>Export, or batch-export a whole set as a zip.</li>
      </ul>
      <p>
        The whole thing runs on your device — no upload, no queue, no account. Open the{" "}
        <Link href="/tool">tool</Link> and try it on your heaviest image first; that’s where the
        saving will surprise you.
      </p>
    </ArticleShell>
  );
}
