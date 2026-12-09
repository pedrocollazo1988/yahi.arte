import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (site.preview) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/es/admin", "/en/admin", "/es/checkout", "/en/checkout", "/es/cuenta", "/en/cuenta"] },
      { userAgent: ["GPTBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended"], allow: "/" }
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url
  };
}
