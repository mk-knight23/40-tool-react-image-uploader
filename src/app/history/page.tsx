import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { ViewTracker } from "@/components/analytics/view-tracker";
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
      <ViewTracker event="history_opened" />
      <HistoryClient />
    </PageShell>
  );
}
