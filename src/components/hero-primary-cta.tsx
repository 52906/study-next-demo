"use client";

import { Link } from "@/i18n/navigation";
import { AB_HERO_EXPERIMENT, type HeroVariant } from "@/lib/ab-testing";

/**
 * 首页 Hero 主 CTA。
 * 点击上报放在这里同步调用 window.posthog（和发出 Pageview 的是同一份实例）。
 */
export function HeroPrimaryCta({
  variant,
  children,
}: {
  variant: HeroVariant;
  children: React.ReactNode;
}) {
  return (
    <Link
      id="hero-primary-cta"
      href="/products"
      className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950"
      onClick={() => {
        window.posthog?.capture("hero_cta_clicked", {
          experiment: AB_HERO_EXPERIMENT,
          variant,
        });
      }}
    >
      {children}
    </Link>
  );
}
