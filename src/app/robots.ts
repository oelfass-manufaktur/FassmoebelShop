import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const index = process.env.FASS_PUBLIC_INDEX === "true" && process.env.VERCEL_ENV !== "preview";
  return { rules:{userAgent:"*", ...(index ? {allow:"/",disallow:["/admin","/checkout","/api/"]} : {disallow:"/"})}, ...(index ? {sitemap:"https://fassmoebel-shop.vercel.app/sitemap.xml"} : {}) };
}
