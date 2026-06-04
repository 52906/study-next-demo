import type { Locale } from "@/i18n/routing";

export type { Locale } from "@/i18n/routing";
export { routing } from "@/i18n/routing";

export function formatMoney(amount: number, locale: Locale = "en") {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}
