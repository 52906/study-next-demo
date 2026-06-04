import type { Locale } from "@/i18n/routing";

export type ProductCategory = "apparel" | "gear" | "home";

export type ProductBase = {
  slug: string;
  price: number;
  compareAt?: number;
  category: ProductCategory;
  rating: number;
  reviews: number;
  inventory: number;
  image: string;
  markets: string[];
};

export type Product = ProductBase & {
  name: string;
  tagline: string;
  description: string;
  badge: string;
  features: string[];
  specs: Record<string, string>;
};

export const categoryIds = ["all", "apparel", "gear", "home"] as const;

export const productBases: ProductBase[] = [
  {
    slug: "alpine-softshell-jacket",
    price: 129,
    compareAt: 169,
    category: "apparel",
    rating: 4.8,
    reviews: 318,
    inventory: 42,
    image:
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=80",
    markets: ["US", "UK", "DE"],
  },
  {
    slug: "merino-travel-tee",
    price: 58,
    compareAt: 72,
    category: "apparel",
    rating: 4.7,
    reviews: 204,
    inventory: 86,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=80",
    markets: ["US", "CA", "AU"],
  },
  {
    slug: "carry-on-capsule-pack",
    price: 188,
    compareAt: 229,
    category: "gear",
    rating: 4.9,
    reviews: 512,
    inventory: 25,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80",
    markets: ["US", "SG", "JP"],
  },
  {
    slug: "nomad-tech-organizer",
    price: 39,
    category: "gear",
    rating: 4.6,
    reviews: 143,
    inventory: 130,
    image:
      "https://images.unsplash.com/photo-1527016021513-b09758b777bd?auto=format&fit=crop&w=1200&q=80",
    markets: ["US", "UK", "FR"],
  },
  {
    slug: "linen-weekend-throw",
    price: 96,
    compareAt: 118,
    category: "home",
    rating: 4.8,
    reviews: 279,
    inventory: 54,
    image:
      "https://images.unsplash.com/photo-1616627561950-9f746e330187?auto=format&fit=crop&w=1200&q=80",
    markets: ["US", "DE", "NL"],
  },
  {
    slug: "aroma-travel-candle-set",
    price: 44,
    category: "home",
    rating: 4.5,
    reviews: 98,
    inventory: 77,
    image:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80",
    markets: ["US", "CA", "UK"],
  },
];

type ProductMessages = {
  name: string;
  tagline: string;
  description: string;
  badge: string;
  features: string[];
  specs: Record<string, string>;
};

type MessagesFile = {
  products: Record<string, ProductMessages>;
  specLabels: Record<string, string>;
};

export function getProductBase(slug: string) {
  return productBases.find((product) => product.slug === slug);
}

export async function getLocalizedProduct(
  slug: string,
  locale: Locale,
): Promise<Product | undefined> {
  const base = getProductBase(slug);
  if (!base) {
    return undefined;
  }

  const messages = (await import(`../../messages/${locale}.json`))
    .default as MessagesFile;
  const copy = messages.products[slug];
  if (!copy) {
    return undefined;
  }

  const specs: Record<string, string> = {};
  for (const [key, value] of Object.entries(copy.specs)) {
    specs[messages.specLabels[key] ?? key] = value;
  }

  return {
    ...base,
    name: copy.name,
    tagline: copy.tagline,
    description: copy.description,
    badge: copy.badge,
    features: copy.features,
    specs,
  };
}

export async function getAllLocalizedProducts(locale: Locale) {
  const products = await Promise.all(
    productBases.map((base) => getLocalizedProduct(base.slug, locale)),
  );

  return products.filter((product): product is Product => product !== undefined);
}

export async function getRelatedProducts(product: Product, locale: Locale) {
  const all = await getAllLocalizedProducts(locale);
  return all
    .filter(
      (candidate) =>
        candidate.slug !== product.slug &&
        candidate.category === product.category,
    )
    .slice(0, 3);
}

export async function filterProducts(
  locale: Locale,
  category?: string,
  query?: string,
) {
  const products = await getAllLocalizedProducts(locale);

  return products.filter((product) => {
    const matchesCategory =
      !category || category === "all" || product.category === category;
    const normalizedQuery = query?.trim().toLowerCase();
    const matchesQuery =
      !normalizedQuery ||
      [product.name, product.tagline, product.description]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);

    return matchesCategory && matchesQuery;
  });
}

/** @deprecated Use getLocalizedProduct(slug, locale) */
export function getProduct(slug: string) {
  return getProductBase(slug);
}

/** @deprecated Use productBases */
export const products = productBases;
