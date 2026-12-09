import type { MetadataRoute } from "next";
import { siteUrl,indexable } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  // noindex must be readable by crawlers; internal APIs remain excluded.
  return { rules:{userAgent:"*",allow:"/",disallow:["/api/"]}, ...(indexable ? {sitemap:siteUrl+"/sitemap.xml"} : {}) };
}
