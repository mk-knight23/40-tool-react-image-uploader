import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta, faqLd, breadcrumbLd, jsonLdScript, type FaqItem } from "@/lib/seo";
import { Breadcrumb } from "@/components/content/breadcrumb";

export const metadata: Metadata = pageMeta({
  title: "FAQ",
  description:
    "Honest answers about MK VisualVault: whether images are uploaded, which formats work, how AI assists behave, and what the tool cannot do.",
  path: "/faq",
});

const FAQS: FaqItem[] = [
  {
    question: "Do my images get uploaded anywhere?",
    answer:
      "No. Every crop, resize, compress, convert, and clean happens in your browser using canvas, and files are stored in your browser's own IndexedDB. There is no upload endpoint. The only exception is an AI assist you trigger by hand, which sends one downscaled, metadata-free copy for that single request and stores nothing.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. There is no sign-up, login, or profile. You open the tool and start working. Because there is no account, your library lives in the browser you created it in and does not follow you to another device.",
  },
  {
    question: "Does it work offline?",
    answer:
      "Yes, after the first load. The app and its logic are served to your browser, and all processing runs locally, so once the page has loaded you can keep editing without a connection. Your library is already on your device.",
  },
  {
    question: "Which image formats can I open and export?",
    answer:
      "You can open PNG, JPEG, WebP, GIF (the first frame is used for editing), and AVIF when your browser can decode it. You can export PNG, JPEG, and WebP anywhere. AVIF export appears only when your browser can actually encode AVIF, which is checked at runtime rather than assumed.",
  },
  {
    question: "Why is the AVIF export option sometimes missing?",
    answer:
      "AVIF encoding is not supported in every browser. VisualVault tests whether your browser can genuinely produce an AVIF file before offering the option. If it cannot, the option is hidden rather than renaming a different format and pretending it worked.",
  },
  {
    question: "How big a file can I process?",
    answer:
      "The default per-file limit is 50 MB, and files over that are rejected with a clear message while the rest of a batch continues. Beyond the limit, the real constraint is your device's memory: very large images use a lot of RAM to decode, so an extremely large photo can still fail on a modest machine.",
  },
  {
    question: "Does re-encoding really remove EXIF and GPS data?",
    answer:
      "Yes. Drawing an image to a canvas and exporting a fresh file drops EXIF, GPS, XMP, and IPTC metadata, because that data is not carried through the canvas. The metadata panel parses your original file so you can see what was there, and confirms the exported copy is clean instead of asking you to take it on faith.",
  },
  {
    question: "Are the AI features required to use the tool?",
    answer:
      "No. Everything in the core toolkit works with no AI keys configured. The AI assists (alt text, captions, tags, and similar) are a separate, optional tier. If no AI gateway key is available, those panels show an honest 'AI unavailable' state and, where one exists, a clearly labeled non-AI local fallback.",
  },
  {
    question: "What does an AI assist send, and does it keep my image?",
    answer:
      "When you press Run on an assist, the image is downscaled in your browser (longest edge no more than 1024 pixels) and re-encoded, which also strips metadata, then sent for that one request. The route that handles it does not store or log image data. You can also bring your own gateway key, which is kept only in your browser.",
  },
  {
    question: "Is there any tracking or analytics?",
    answer:
      "Not by default. Analytics stay off until you accept on the cookie banner, and even then only counts, bucketed file sizes, feature names, and durations are sent — never images, file names, or any text. You can change your choice anytime on the cookies or settings page.",
  },
  {
    question: "How do I get my library onto another computer?",
    answer:
      "Use Export in settings to download your whole library as a zip, move the file to the other machine, and use Import there. Because there is no cloud sync, this manual export is the way to move data between browsers or devices.",
  },
  {
    question: "How do I delete everything?",
    answer:
      "Settings has a 'Clear all data' control that requires you to type DELETE to confirm. It permanently removes every image, album, export, and log entry from that browser. Since nothing was ever uploaded, that clears all of it.",
  },
  {
    question: "What does VisualVault deliberately not do?",
    answer:
      "No accounts or cloud sync, no public gallery, no AI upscaling or image generation, no arbitrary-angle rotation or layers, and no video, RAW, or PDF handling. It is a focused image workbench, not a full photo editor.",
  },
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "FAQ", path: "/faq" },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(faqLd(FAQS))}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbLd(crumbs))}
      />

      <Breadcrumb crumbs={crumbs} />

      <header className="mt-6">
        <h1 className="text-3xl font-bold tracking-tight text-balance">Frequently asked questions</h1>
        <p className="mt-3 max-w-prose text-lg text-ink-muted">
          Straight answers about how the tool handles your images, which formats work, and where its
          limits are.
        </p>
      </header>

      <dl className="mt-10 divide-y divide-line border-t border-line">
        {FAQS.map((item) => (
          <div key={item.question} className="py-6">
            <dt className="text-lg font-semibold text-ink">{item.question}</dt>
            <dd className="mt-2 leading-relaxed text-ink-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-10 text-sm text-ink-muted">
        Still stuck? Try the{" "}
        <Link href="/docs" className="font-medium text-accent hover:underline">
          docs
        </Link>{" "}
        or{" "}
        <Link href="/contact" className="font-medium text-accent hover:underline">
          get in touch
        </Link>
        .
      </p>
    </div>
  );
}
