import type { MetadataRoute } from "next";
import { productBases } from "@/lib/catalog";
import { routing } from "@/i18n/routing";

const baseUrl = "https://demo-crossborder-shop.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = routing.locales.flatMap((locale) =>
    ["", "/products", "/cart", "/checkout", "/account", "/learn"].map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
  );

  const productRoutes = routing.locales.flatMap((locale) =>
    productBases.map((product) => ({
      url: `${baseUrl}/${locale}/products/${product.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
  );

  return [...staticRoutes, ...productRoutes];
}
