/**
 * 首页 Hero — 根据 A/B 变体渲染不同文案（服务端）
 *
 * 步骤：
 * 1. 读取 proxy 写入的 Cookie（northstar-ab-hero）
 * 2. variant === "a" → messages 里 Home.heroA（学习向标题）
 *    variant === "b" → messages 里 Home.heroB（转化向标题 + 不同 CTA）
 * 3. 挂载 AbExposureTracker：客户端上报「用户看到了这一版」
 *
 * 注意：使用 cookies() 会使该组件所在请求走动态渲染，无法对 Hero 做静态 ISR。
 */
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  AB_HERO_COOKIE,
  AB_HERO_EXPERIMENT,
  getHeroVariantFromCookie,
  type HeroVariant,
} from "@/lib/ab-testing";
import { AbExposureTracker } from "@/components/ab-exposure-tracker";
import { AbVariantBadge } from "@/components/ab-variant-badge";

export async function HeroAbSection() {
  const cookieStore = await cookies();
  const variant = getHeroVariantFromCookie(
    cookieStore.get(AB_HERO_COOKIE)?.value,
  );
  const t = await getTranslations("Home");
  const copy = getHeroCopy(t, variant);

  return (
    <>
      <AbExposureTracker variant={variant} path="/" />
      <section className="bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_35%),linear-gradient(135deg,#0f172a,#1e293b)] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="rounded-full bg-white/10 px-4 py-2 text-sm">{t("badge")}</p>
              <AbVariantBadge
                experiment={AB_HERO_EXPERIMENT}
                variant={variant}
              />
            </div>
            <h1 className="mt-8 max-w-3xl text-5xl font-semibold tracking-tight md:text-7xl">
              {copy.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200">
              {copy.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950"
              >
                {copy.primaryCta}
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
    </>
  );
}

/** 按变体选择 messages/en|zh.json 中的 Home.heroA 或 Home.heroB */
function getHeroCopy(t: (key: string) => string, variant: HeroVariant) {
  const key = variant === "b" ? "heroB" : "heroA";

  return {
    title: t(`${key}.title`),
    subtitle: t(`${key}.subtitle`),
    primaryCta: t(`${key}.primaryCta`),
  };
}
