import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

type OrderPageProps = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ paid?: string }>;
};

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "OrderPage" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function OrderPage({
  params,
  searchParams,
}: OrderPageProps) {
  const { locale, id } = await params;
  const { paid } = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations("OrderPage");

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 text-4xl font-semibold">{t("title", { id })}</h1>
        <p className="mt-4 text-slate-600">{t("description")}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-100 p-5">
            <p className="text-sm text-slate-500">{t("payment")}</p>
            <p className="mt-2 font-semibold">
              {paid === "processing" ? t("processing") : t("pending")}
            </p>
          </div>
          <div className="rounded-3xl bg-slate-100 p-5">
            <p className="text-sm text-slate-500">{t("fulfillment")}</p>
            <p className="mt-2 font-semibold">{t("fulfillmentValue")}</p>
          </div>
          <div className="rounded-3xl bg-slate-100 p-5">
            <p className="text-sm text-slate-500">{t("nextStep")}</p>
            <p className="mt-2 font-semibold">{t("nextStepValue")}</p>
          </div>
        </div>
        <Link
          href="/products"
          className="mt-8 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          {t("continueShopping")}
        </Link>
      </div>
    </div>
  );
}
