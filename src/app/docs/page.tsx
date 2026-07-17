import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = pageMeta({
  title: "Docs",
  description: "How each MK VisualVault feature works, the format matrix, keyboard shortcuts, and limits.",
  path: "/docs",
});

const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: "Ctrl/Cmd + V", action: "Paste an image from the clipboard" },
  { keys: "Ctrl/Cmd + Z", action: "Undo the last edit" },
  { keys: "Shift + Ctrl/Cmd + Z", action: "Redo" },
  { keys: "Arrow keys", action: "Move the crop frame (hold Shift for 10px steps)" },
  { keys: "Arrow keys on divider", action: "Move the before/after divider by 2%" },
];

const FORMATS: { format: string; read: string; write: string; alpha: string; notes: string }[] = [
  { format: "PNG", read: "Yes", write: "Yes", alpha: "Yes", notes: "Lossless. Best for graphics and transparency." },
  { format: "JPEG", read: "Yes", write: "Yes", alpha: "No", notes: "Lossy. Transparency is flattened onto a background color." },
  { format: "WebP", read: "Yes", write: "Yes", alpha: "Yes", notes: "Good size/quality balance; wide support." },
  { format: "AVIF", read: "If browser decodes", write: "If browser encodes", alpha: "Yes", notes: "Detected at runtime — the option is hidden when your browser cannot encode it." },
  { format: "GIF", read: "First frame", write: "No", alpha: "Yes", notes: "Imported as a single still frame for editing." },
];

export default function DocsPage() {
  return (
    <PageShell
      title="Documentation"
      intro="A reference for the workspace. Everything here runs locally in your browser."
      wide
    >
      <div className="space-y-10 text-ink-muted">
        <section>
          <h2 className="text-xl font-semibold text-ink">The workspace</h2>
          <p className="mt-2 leading-relaxed">
            Add images by dropping them onto the{" "}
            <Link href="/tool" className="font-medium text-accent hover:underline">tool</Link>, using the
            file picker, or pasting from the clipboard. Each image joins a contact sheet at the
            bottom; select one to edit it. Edits are non-destructive — the original bytes are always
            kept, so undo and redo return you to exactly the earlier result.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">Features</h2>
          <dl className="mt-3 space-y-3">
            {[
              ["Crop, rotate, flip", "Drag the crop frame or type exact X/Y/W/H. Aspect presets include a circular profile crop that exports with transparent corners where the format allows."],
              ["Resize", "Enter pixels or a percentage, or pick a social/hero/thumbnail preset. Large downscales step down by halves to keep edges crisp; upscaling shows an honest quality warning."],
              ["Compress", "Move the quality slider and watch the output size update, with the byte delta against the original."],
              ["Convert", "Switch format in the export panel. The downloaded file's type is verified — the tool never renames a format it could not actually encode."],
              ["Strip metadata", "Exporting re-encodes the pixels, which removes EXIF, GPS, XMP, and IPTC. The metadata panel shows what the source contained."],
              ["Favicon set", "Turns one image into a multi-size .ico, PNGs from 16 to 512 px, and a web manifest snippet, delivered as a zip."],
              ["Palette", "Extracts up to six dominant colors with median-cut quantization; copy any hex, or the whole palette as CSS variables or JSON."],
              ["Batch export", "Tick images in the contact sheet and export them together as a zip with the current format and quality."],
            ].map(([term, desc]) => (
              <div key={term} className="rounded-surface border border-line bg-surface p-4">
                <dt className="font-semibold text-ink">{term}</dt>
                <dd className="mt-1 text-sm">{desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">Format matrix</h2>
          <div className="mt-3 overflow-x-auto rounded-surface border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">Format</th>
                  <th scope="col" className="px-4 py-2 font-medium">Read</th>
                  <th scope="col" className="px-4 py-2 font-medium">Write</th>
                  <th scope="col" className="px-4 py-2 font-medium">Alpha</th>
                  <th scope="col" className="px-4 py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {FORMATS.map((row) => (
                  <tr key={row.format}>
                    <td className="text-data px-4 py-2 font-medium text-ink">{row.format}</td>
                    <td className="px-4 py-2">{row.read}</td>
                    <td className="px-4 py-2">{row.write}</td>
                    <td className="px-4 py-2">{row.alpha}</td>
                    <td className="px-4 py-2 text-ink-muted">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">Keyboard shortcuts</h2>
          <div className="mt-3 overflow-x-auto rounded-surface border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">Keys</th>
                  <th scope="col" className="px-4 py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SHORTCUTS.map((row) => (
                  <tr key={row.keys}>
                    <td className="text-data whitespace-nowrap px-4 py-2 text-ink">{row.keys}</td>
                    <td className="px-4 py-2 text-ink-muted">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">Limits</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Files up to 50 MB each. Larger files are rejected with a message; the rest of a batch continues.</li>
            <li>GIFs are imported as their first frame; animation is not preserved.</li>
            <li>Storage is bounded by your browser&apos;s quota — see the dashboard for current usage.</li>
            <li>No video, RAW, or PDF; no arbitrary-angle rotation or layers.</li>
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
