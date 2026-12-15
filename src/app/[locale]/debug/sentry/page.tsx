import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SentryClientTestButton } from "@/components/sentry-client-test-button";

type SentryDebugPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SentryDebugPage({
  params,
}: SentryDebugPageProps) {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("SentryDebugPage");

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-3 leading-7 text-slate-600">{t("description")}</p>
        <div className="mt-6">
          <SentryClientTestButton />
        </div>
        <p className="mt-4 text-sm text-slate-500">{t("hint")}</p>
      </div>
    </div>
  );
}
