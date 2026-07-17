import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { HistoryClient } from "./history-client";

export const metadata: Metadata = pageMeta({
  title: "History",
  description: "Your local processing activity and saved exports, re-downloadable from the browser.",
  path: "/history",
});

export default function HistoryPage() {
  return (
    <PageShell
      title="History"
      intro="A record of what you did and the files you exported — stored only in this browser."
    >
      <HistoryClient />
    </PageShell>
  );
}
