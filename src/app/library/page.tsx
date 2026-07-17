import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { LibraryClient } from "./library-client";

export const metadata: Metadata = pageMeta({
  title: "Library",
  description: "Organize your local images with albums, tags, favorites, search, and duplicate detection.",
  path: "/library",
});

export default function LibraryPage() {
  return (
    <PageShell
      title="Library"
      intro="Albums, tags, favorites, and duplicate detection — all stored in your browser's IndexedDB."
      wide
    >
      <LibraryClient />
    </PageShell>
  );
}
