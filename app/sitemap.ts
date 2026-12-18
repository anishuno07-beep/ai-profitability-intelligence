import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://ai-profitability-intelligence.vercel.app/",
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
