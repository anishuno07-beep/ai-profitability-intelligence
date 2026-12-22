import type { MetadataRoute } from "next";

const base = "https://ai-profitability-intelligence.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/resources",
    "/resources/ai-costs-vs-revenue",
    "/resources/ai-unit-economics",
    "/resources/csv-profitability-data",
    "/resources/robotics-starter",
    "/resources/ai-api-cost-basics",
  ];

  return paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path.startsWith("/resources") ? "monthly" : "weekly",
    priority: path === "" ? 1 : path === "/resources" ? 0.8 : 0.6,
  }));
}
