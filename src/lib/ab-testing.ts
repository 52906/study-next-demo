/**
 * 首页 Hero A/B 实验 — 常量与工具函数
 *
 * 完整流程见：src/proxy.ts → src/components/hero-ab-section.tsx
 *            → src/components/ab-exposure-tracker.tsx → src/app/api/ab/exposure/route.ts
 */

/** Cookie 名：存当前用户落在哪个变体（a | b），由 proxy 写入，页面读取 */
export const AB_HERO_COOKIE = "northstar-ab-hero";

/** 实验 ID：上报曝光时带上，方便和数据分析平台里的实验名对齐 */
export const AB_HERO_EXPERIMENT = "home-hero-cta";

export type HeroVariant = "a" | "b";

/** 校验字符串是否为合法变体（用于 Cookie、URL 参数、API body） */
export function parseHeroVariant(value: string | null | undefined): HeroVariant | null {
  if (value === "a" || value === "b") {
    return value;
  }
  return null;
}

/**
 * 首次进入站点时随机分组：50% A（对照）、50% B（实验）。
 * 只在「没有有效 Cookie」时调用一次，之后靠 Cookie 保持粘性（sticky）。
 */
export function assignHeroVariant(): HeroVariant {
  return Math.random() < 0.5 ? "a" : "b";
}

/** 从 Cookie 读变体；没有或非法时默认 a，避免页面报错 */
export function getHeroVariantFromCookie(
  value: string | null | undefined,
): HeroVariant {
  return parseHeroVariant(value) ?? "a";
}
