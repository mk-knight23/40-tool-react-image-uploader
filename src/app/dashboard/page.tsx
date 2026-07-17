import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = pageMeta({
  title: "Dashboard",
  description: "Storage usage, image counts, and recent activity from your local library.",
  path: "/dashboard",
});

export default function DashboardPage() {
  return (
    <PageShell
      title="Dashboard"
      intro="Real numbers from your browser's local storage — nothing is aggregated or sent anywhere."
      wide
    >
      <DashboardClient />
    </PageShell>
  );
}
