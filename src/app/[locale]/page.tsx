import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { ProductCard } from "@/components/product-card";
import { getAllLocalizedProducts } from "@/lib/catalog";
import type { Locale } from "@/i18n/routing";

export const revalidate = 3600;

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
      <section className="bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_35%),linear-gradient(135deg,#0f172a,#1e293b)] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="rounded-full bg-white/10 px-4 py-2 text-sm">{t("badge")}</p>
            <h1 className="mt-8 max-w-3xl text-5xl font-semibold tracking-tight md:text-7xl">
              {t("title")}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200">
              {t("subtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950"
              >
                {t("browseProducts")}
              </Link>
              <Link
                href="/learn"
                className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white"
              >
                {t("viewNotes")}
              </Link>
            </div>
          </div>
          <div className="rounded-[2rem] bg-white/10 p-4 backdrop-blur">
            <div className="rounded-[1.5rem] bg-white p-6 text-slate-950">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                {t("learningMap")}
              </p>
              <div className="mt-6 space-y-4">
                {(["0", "1", "2", "3"] as const).map((key) => (
                  <p key={key} className="rounded-2xl bg-slate-100 p-4 text-sm">
                    {t(`mapItems.${key}`)}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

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
