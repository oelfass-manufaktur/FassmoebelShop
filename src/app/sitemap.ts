import type { MetadataRoute } from "next";
import { categories } from "@/lib/shop";

import { getCatalog } from "@/lib/shop-server";

const baseUrl = "https://fassmoebel-shop.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalog();
  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/sonderanfertigung`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/service`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {url: `${baseUrl}/kollektion`, changeFrequency: "weekly", priority: 0.9},
    ...categories.map((category) => ({
      url: `${baseUrl}/kategorie/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: `${baseUrl}/produkt/${product.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
