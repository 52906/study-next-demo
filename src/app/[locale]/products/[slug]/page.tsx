import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import {
  getLocalizedProduct,
  getRelatedProducts,
  productBases,
} from "@/lib/catalog";
import { formatMoney } from "@/lib/i18n";
import { routing, type Locale } from "@/i18n/routing";
import { productJsonLd } from "@/lib/seo";

export const revalidate = 3600;

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    productBases.map((product) => ({ locale, slug: product.slug })),
  );
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getLocalizedProduct(slug, locale as Locale);

  if (!product) {
    return {};
  }

  return {
    title: product.name,
    description: product.description,
    alternates: {
      canonical: `/${locale}/products/${product.slug}`,
      languages: Object.fromEntries(
        routing.locales.map((item) => [
          item,
          `/${item}/products/${product.slug}`,
        ]),
      ),
    },
    openGraph: {
      title: product.name,
      description: product.tagline,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("ProductDetail");
  const tCommon = await getTranslations("Common");
  const product = await getLocalizedProduct(slug, locale as Locale);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, locale as Locale);
  const jsonLd = productJsonLd(product, locale as Locale);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-slate-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <section>
          <p className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            {product.badge} · {t("shipsTo")} {product.markets.join(", ")}
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight md:text-6xl">
            {product.name}
          </h1>
          <p className="mt-4 text-xl text-slate-600">{product.tagline}</p>
          <div className="mt-6 flex items-center gap-3">
            <p className="text-3xl font-semibold">
              {formatMoney(product.price, locale as Locale)}
            </p>
            {product.compareAt ? (
              <p className="text-slate-500 line-through">
                {formatMoney(product.compareAt, locale as Locale)}
              </p>
            ) : null}
          </div>
          <p className="mt-6 leading-8 text-slate-700">{product.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <AddToCartButton slug={product.slug} />
            <span className="rounded-full border border-slate-200 px-5 py-3 text-sm">
              {tCommon("inStock", { count: product.inventory })}
            </span>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {product.features.map((feature) => (
              <p key={feature} className="rounded-2xl bg-white p-4 text-sm shadow-sm">
                {feature}
              </p>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-16 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            {t("pdpEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-semibold">{t("pdpTitle")}</h2>
        </div>
        <dl className="grid gap-3 sm:grid-cols-3">
          {Object.entries(product.specs).map(([key, value]) => (
            <div key={key} className="rounded-3xl border border-slate-200 bg-white p-5">
              <dt className="text-sm text-slate-500">{key}</dt>
              <dd className="mt-2 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-3xl font-semibold">{t("related")}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
