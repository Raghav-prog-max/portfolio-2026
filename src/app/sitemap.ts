import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteConfig";
import { projects } from "@/lib/content";

/** The home page plus every project that has a case study, from content.ts. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...projects
      .filter((p) => p.caseStudy)
      .map((p) => ({
        url: `${SITE_URL}${p.caseStudy!.href}`,
        lastModified: now,
        changeFrequency: "yearly" as const,
        priority: 0.8,
      })),
  ];
}
