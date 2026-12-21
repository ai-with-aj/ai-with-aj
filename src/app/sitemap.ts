import type { MetadataRoute } from "next";

const BASE = "https://ai-with-aj.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE}/`, lastModified: now, priority: 1 },
    { url: `${BASE}/abdullatif-algharaballi`, lastModified: now, priority: 0.9 },
    { url: `${BASE}/ai-video`, lastModified: now, priority: 0.8 },
    { url: `${BASE}/bootcamp`, lastModified: now, priority: 0.8 },
    { url: `${BASE}/claude-code`, lastModified: now, priority: 0.8 },
    { url: `${BASE}/skills`, lastModified: now, priority: 0.5 },
  ];
}
