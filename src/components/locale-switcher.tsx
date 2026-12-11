"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const otherLocale: Locale = locale === "en" ? "zh" : "en";

  return (
    <Link
      href={pathname}
      locale={otherLocale}
      onClick={() => {
        window.posthog?.capture("locale_switched", {
          from_locale: locale,
          to_locale: otherLocale,
        });
      }}
      className="rounded-full bg-slate-100 px-3 py-1 text-slate-900"
    >
      {locale === "en" ? "中文" : "EN"}
    </Link>
  );
}
