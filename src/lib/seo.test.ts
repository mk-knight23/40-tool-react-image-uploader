import { describe, it, expect } from "vitest";
import {
  pageMeta,
  absoluteUrl,
  breadcrumbLd,
  articleLd,
  faqLd,
  jsonLdScript,
} from "./seo";
import { SITE_URL } from "./site";

describe("pageMeta", () => {
  it("sets the canonical to the given root-relative path", () => {
    const meta = pageMeta({ title: "Tool", description: "Edit images", path: "/tool" });
    expect(meta.alternates?.canonical).toBe("/tool");
  });

  it("mirrors title and description into OpenGraph and Twitter cards", () => {
    const meta = pageMeta({ title: "FAQ", description: "Answers", path: "/faq" });
    expect(meta.openGraph?.title).toBe("FAQ");
    expect((meta.twitter as { card?: string }).card).toBe("summary_large_image");
  });
});

describe("absoluteUrl", () => {
  it("returns the bare site URL for root", () => {
    expect(absoluteUrl("/")).toBe(SITE_URL);
    expect(absoluteUrl("")).toBe(SITE_URL);
  });

  it("prefixes a leading slash when the path lacks one", () => {
    expect(absoluteUrl("guides")).toBe(`${SITE_URL}/guides`);
    expect(absoluteUrl("/guides")).toBe(`${SITE_URL}/guides`);
  });
});

describe("breadcrumbLd", () => {
  it("numbers positions starting at one and resolves absolute item URLs", () => {
    const ld = breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
    ]);
    expect(ld["@type"]).toBe("BreadcrumbList");
    const items = ld.itemListElement as Array<Record<string, unknown>>;
    expect(items[0].position).toBe(1);
    expect(items[1].position).toBe(2);
    expect(items[1].item).toBe(`${SITE_URL}/guides`);
  });
});

describe("articleLd", () => {
  it("defaults dateModified to datePublished", () => {
    const ld = articleLd({
      title: "PNG vs WebP",
      description: "A comparison",
      path: "/guides/png-vs-webp-vs-avif",
      datePublished: "2026-07-01",
    });
    expect(ld["@type"]).toBe("Article");
    expect(ld.dateModified).toBe("2026-07-01");
  });

  it("credits Kazi Musharraf as author", () => {
    const ld = articleLd({
      title: "T",
      description: "D",
      path: "/guides/x",
      datePublished: "2026-07-01",
      dateModified: "2026-07-10",
    });
    expect((ld.author as Record<string, unknown>).name).toBe("Kazi Musharraf");
    expect(ld.dateModified).toBe("2026-07-10");
  });
});

describe("faqLd", () => {
  it("wraps each item as a Question with an accepted Answer", () => {
    const ld = faqLd([{ question: "Is it free?", answer: "Yes." }]);
    const entities = ld.mainEntity as Array<Record<string, unknown>>;
    expect(entities).toHaveLength(1);
    expect(entities[0]["@type"]).toBe("Question");
    expect((entities[0].acceptedAnswer as Record<string, unknown>).text).toBe("Yes.");
  });
});

describe("jsonLdScript", () => {
  it("serializes to a stringified __html payload", () => {
    const html = jsonLdScript({ "@type": "Thing", name: "x" });
    expect(html.__html).toBe('{"@type":"Thing","name":"x"}');
  });
});
