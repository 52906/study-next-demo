import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getDemoSession } from "@/lib/auth";
import { PostHogIdentify } from "@/components/ab-exposure-tracker";

export const dynamic = "force-dynamic";

type AccountPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: AccountPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AccountPage" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("AccountPage");
  const session = await getDemoSession();

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <PostHogIdentify
        userId={session.user.id}
        properties={{
          email: session.user.email,
          name: session.user.name,
          role: session.user.role,
          tier: session.user.tier,
        }}
      />
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[2rem] bg-slate-950 p-8 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            {t("eyebrow")}
          </p>
          <h1 className="mt-4 text-4xl font-semibold">{t("title")}</h1>
          <p className="mt-4 leading-7 text-slate-300">{t("description")}</p>
        </section>
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8">
          <p className="text-sm text-slate-500">{t("signedInAs")}</p>
          <h2 className="mt-2 text-3xl font-semibold">{session.user.name}</h2>
          <p className="mt-2 text-slate-600">{session.user.email}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-100 p-5">
              <p className="text-sm text-slate-500">{t("role")}</p>
              <p className="mt-2 font-semibold">{session.user.role}</p>
            </div>
            <div className="rounded-3xl bg-slate-100 p-5">
              <p className="text-sm text-slate-500">{t("tier")}</p>
              <p className="mt-2 font-semibold">{session.user.tier}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
