import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { HeroAbSection } from "@/components/hero-ab-section";
import { ProductCard } from "@/components/product-card";
import { getAllLocalizedProducts } from "@/lib/catalog";
import type { Locale } from "@/i18n/routing";

async function MarketSignals() {
  const t = await getTranslations("Home");

  await new Promise((resolve) => setTimeout(resolve, 250));

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {(["0", "1", "2"] as const).map((key) => (
        <div key={key} className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-3xl font-semibold">{t(`signals.${key}.value`)}</p>
          <p className="mt-2 text-sm text-slate-600">{t(`signals.${key}.label`)}</p>
        </div>
      ))}
    </div>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const products = await getAllLocalizedProducts(locale as Locale);
  const featured = products.slice(0, 3);

  return (
    <div>
      <Suspense fallback={<div className="bg-slate-900 px-6 py-20 text-white">...</div>}>
        <HeroAbSection />
      </Suspense>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
              {t("featuredEyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-semibold">{t("featuredTitle")}</h2>
          </div>
          <Link href="/products" className="text-sm font-semibold">
            {t("viewAll")}
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {featured.map((product, index) => (
            <ProductCard
              key={product.slug}
              product={product}
              priority={index === 0}
            />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <Suspense
          fallback={
            <div className="rounded-3xl bg-white p-6">{t("loadingSignals")}</div>
          }
        >
          <MarketSignals />
        </Suspense>
      </section>
    </div>
  );
}
