import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TextFileReader } from "@/components/text-file-reader";

type LearnPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LearnPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LearnPage" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function LearnPage({ params }: LearnPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("LearnPage");
  const noteKeys = ["0", "1", "2", "3", "4", "5", "6", "7"] as const;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      99999
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 text-4xl font-semibold">{t("title")}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600">{t("description")}</p>
      </div>
    6666
      <div className="mt-8">
        <TextFileReader />
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {noteKeys.map((key) => (
          <article key={key} className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">{t(`notes.${key}.title`)}</h2>
            <p className="mt-3 leading-7 text-slate-600">{t(`notes.${key}.answer`)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
