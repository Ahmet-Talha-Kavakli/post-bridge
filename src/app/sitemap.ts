import type { MetadataRoute } from "next";
import { TOOL_DATA } from "@/lib/tools-data";
import { POSTS as BLOG_POSTS } from "@/lib/blog";

const BASE = "https://postly.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/ozellikler",
    "/fiyatlandirma",
    "/entegrasyonlar",
    "/hakkimizda",
    "/iletisim",
    "/sss",
    "/blog",
    "/araclar",
    "/docs",
    "/docs/rest",
    "/docs/mcp",
    "/giris",
    "/kayit",
  ].map((p) => ({
    url: `${BASE}${p}`,
    lastModified: new Date("2026-06-19"),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  const toolRoutes = TOOL_DATA.map((t) => ({
    url: `${BASE}/araclar/${t.slug}`,
    lastModified: new Date("2026-06-19"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const blogRoutes = BLOG_POSTS.map((b) => ({
    url: `${BASE}/blog/${b.slug}`,
    lastModified: new Date("2026-06-19"),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...toolRoutes, ...blogRoutes];
}
