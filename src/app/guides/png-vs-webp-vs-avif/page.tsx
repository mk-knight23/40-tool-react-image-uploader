import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("png-vs-webp-vs-avif")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        Three formats cover almost every image on the web today: PNG, WebP, and AVIF. Picking the
        right one is the difference between a page that loads quickly and one that makes people wait,
        and the choice is not the same for every image. This guide explains what each format is good
        at, why VisualVault only offers AVIF export sometimes, and how to test the trade-off yourself
        in a couple of minutes.
      </p>

      <h2>PNG: lossless, sharp, and heavy</h2>
      <p>
        PNG keeps every pixel exactly as it was. Nothing is thrown away, which is why it is the right
        choice for screenshots, logos, icons, diagrams, and anything with hard edges or text. It also
        supports transparency, so it is the format to reach for when part of the image needs to be
        see-through.
      </p>
      <p>
        That same lossless nature makes PNG a poor choice for photographs. A camera sensor produces a
        lot of subtle noise, and PNG faithfully stores all of it, so a photo saved as PNG is often
        several times larger than it needs to be. If you find yourself with a multi-megabyte PNG of a
        photo, that is the format working against you.
      </p>

      <h2>WebP: the safe modern default</h2>
      <p>
        WebP is the format most photos on the web should use now. For photographs it is typically 25
        to 35 percent smaller than a JPEG at the same visible quality, and it also supports
        transparency and lossless mode when you need them. The important practical point is support:
        every current browser can display WebP, so you can ship it without a fallback in almost every
        situation.
      </p>
      <p>
        WebP has two modes. Lossy WebP is for photos, where you trade a little detail for a much
        smaller file. Lossless WebP competes with PNG for graphics and is often a bit smaller. In
        VisualVault, the quality slider controls the lossy mode; for a logo you would usually stay on
        PNG or use a high quality setting.
      </p>

      <h2>AVIF: smallest files, uneven support</h2>
      <p>
        AVIF usually produces the smallest files of the three, especially for photographs, and it
        handles gradients and dark scenes without the blocky banding that older formats show. On
        paper it is the winner for photos. The catch is two-sided: encoding AVIF is slow, and not
        every browser can create or display it.
      </p>
      <p>
        This is why VisualVault only shows the AVIF export option when your browser can genuinely
        produce an AVIF file. The tool checks at runtime whether the canvas can actually encode that
        format, and hides the option when it cannot, rather than renaming a different format and
        pretending it worked. If you do not see AVIF in the export panel, your current browser cannot
        make one.
      </p>

      <h2>How to decide, quickly</h2>
      <p>
        A short rule covers most cases. For photographs, use WebP as the default, and reach for AVIF
        when you want the absolute smallest file and you know your audience&apos;s browsers support it.
        For screenshots, logos, icons, and anything with text or transparency, use PNG. JPEG still
        works fine, but WebP beats it on size for the same quality, so there is little reason to
        choose JPEG for new work unless something specifically requires it.
      </p>

      <h2>Test it instead of guessing</h2>
      <p>
        The honest answer for a specific image is to try it. Load the image into VisualVault, export
        it once as WebP and once as AVIF if the option is available, and compare the file sizes shown
        in the readout. Then use the before/after slider to check that the smaller file still looks
        right. Two or three minutes of testing tells you more than any general rule, because the best
        format depends on the image: a flat graphic and a noisy night photo behave very differently.
      </p>

      <h2>A note on transparency</h2>
      <p>
        Transparency changes the choice. PNG and WebP both keep an alpha channel, so a logo with
        see-through areas survives a conversion between them. JPEG has no transparency at all: convert
        a transparent image to JPEG and the see-through parts get filled with a solid colour.
        VisualVault lets you set that fill colour (white by default) when it flattens transparency, so
        you decide what shows through instead of getting a surprise black box. If keeping the
        transparency matters, stay on PNG or WebP.
      </p>

      <h2>A quick checklist</h2>
      <ul>
        <li>Photo, wide browser support needed: WebP.</li>
        <li>Photo, smallest possible file, support confirmed: AVIF.</li>
        <li>Screenshot, logo, icon, text, or transparency: PNG.</li>
        <li>Not sure: export both and compare the size and the before/after.</li>
      </ul>
      <p>
        Once you have chosen, the{" "}
        <Link href="/guides/compress-images-for-web">compression guide</Link> covers getting the file
        as small as it will go without visible damage. Or just{" "}
        <Link href="/tool">open the tool</Link> and export the same photo a couple of ways to see the
        difference for yourself.
      </p>
    </ArticleShell>
  );
}
