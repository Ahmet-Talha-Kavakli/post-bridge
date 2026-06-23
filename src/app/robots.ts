import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/onay/", "/api/"],
    },
    sitemap: "https://postly.app/sitemap.xml",
  };
}
