import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartClient } from "@/components/cart-client";

export const dynamic = "force-dynamic";

type CartPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: CartPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "CartPage" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("CartPage");

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 text-4xl font-semibold">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">{t("description")}</p>
      </div>
      <CartClient />
    </div>
  );
}
