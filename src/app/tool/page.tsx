import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Workspace } from "@/components/tool/workspace";

export const metadata: Metadata = pageMeta({
  title: "Tool",
  description:
    "Crop, resize, compress, convert, strip metadata, extract palettes, and generate favicons in your browser.",
  path: "/tool",
});

export default function ToolPage() {
  return <Workspace />;
}
