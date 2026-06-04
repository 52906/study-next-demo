import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ProductCard } from "@/components/product-card";
import { categoryIds, filterProducts } from "@/lib/catalog";
import { routing, type Locale } from "@/i18n/routing";

export const revalidate = 1800;

type ProductsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    q?: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ProductsPage" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: `/${locale}/products`,
      languages: Object.fromEntries(
        routing.locales.map((item) => [item, `/${item}/products`]),
      ),
    },
  };
}

export default async function ProductsPage({
  params,
  searchParams,
}: ProductsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("ProductsPage");
  const tCategories = await getTranslations("Categories");
  const { category = "all", q = "" } = await searchParams;
  const products = await filterProducts(locale as Locale, category, q);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5">
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("sidebar")}</p>
          <div className="mt-6 space-y-2">
            {categoryIds.map((id) => (
              <Link
                key={id}
                href={`/products?category=${id}`}
                className={`block rounded-2xl px-4 py-3 text-sm ${
                  category === id
                    ? "bg-slate-950 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tCategories(id)}
              </Link>
            ))}
          </div>
          <form className="mt-6">
            <input type="hidden" name="category" value={category} />
            <label className="text-sm font-medium">
              {t("searchLabel")}
              <input
                name="q"
                defaultValue={q}
                placeholder={t("searchPlaceholder")}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </label>
          </form>
        </aside>
        <section>
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
                {t("eyebrow")}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">
                {t("found", { count: products.length })}
              </h2>
            </div>
            <p className="text-sm text-slate-500">{t("revalidateNote")}</p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard
                key={product.slug}
                product={product}
                priority={index < 2}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
