import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { SettingsClient } from "./settings-client";

export const metadata: Metadata = pageMeta({
  title: "Settings",
  description: "Theme, export defaults, privacy controls, and local data management.",
  path: "/settings",
});

export default function SettingsPage() {
  return (
    <PageShell title="Settings" intro="Preferences and data controls. Everything is stored in this browser.">
      <SettingsClient />
    </PageShell>
  );
}
