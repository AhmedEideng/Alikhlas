import { describe, expect, it } from "vitest";
import { CATEGORY_GUIDE_LINKS } from "@/components/ProductCatalog";
import { seoLandingPages } from "@/data/landing-pages";

describe("category guide links under product catalogs", () => {
  it("every linked guide slug exists (no 404 guide links)", () => {
    const slugs = new Set(seoLandingPages.map((p) => p.slug));
    for (const [category, links] of Object.entries(CATEGORY_GUIDE_LINKS)) {
      expect(links.length, category).toBeGreaterThan(0);
      for (const [slug] of links) {
        expect(slugs.has(slug), `${category} -> ${slug}`).toBe(true);
      }
    }
  });
});
