"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { getCartSummary, type CartLine } from "@/lib/cart";
import { formatMoney, type Locale } from "@/lib/i18n";

const cartKey = "northstar-cart";

function loadCart(): CartLine[] {
  try {
    return JSON.parse(window.localStorage.getItem(cartKey) || "[]") as CartLine[];
  } catch {
    return [];
  }
}

export function CartClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("CartPage");
  const tCommon = useTranslations("Common");
  const tProducts = useTranslations("products");
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLines(loadCart());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const summary = useMemo(() => getCartSummary(lines), [lines]);

  function updateQuantity(slug: string, quantity: number) {
    const nextLines = lines
      .map((line) => (line.slug === slug ? { ...line, quantity } : line))
      .filter((line) => line.quantity > 0);

    setLines(nextLines);
    window.localStorage.setItem(cartKey, JSON.stringify(nextLines));
  }

  if (summary.items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h2 className="text-2xl font-semibold">{t("emptyTitle")}</h2>
        <p className="mt-3 text-slate-600">{t("emptyBody")}</p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          {t("browseProducts")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        {summary.items.map((item) => (
          <article
            key={item.product.slug}
            className="rounded-3xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">
                  {tProducts(`${item.product.slug}.name`)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {formatMoney(item.product.price, locale)} · {tCommon("shipsTo")}{" "}
                  {item.product.markets.join(", ")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.product.slug, item.quantity - 1)}
                  className="h-9 w-9 rounded-full border border-slate-300"
                >
                  -
                </button>
                <span className="w-8 text-center">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.product.slug, item.quantity + 1)}
                  className="h-9 w-9 rounded-full border border-slate-300"
                >
                  +
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <aside className="h-fit rounded-3xl bg-slate-950 p-6 text-white">
        <h2 className="text-xl font-semibold">{t("summary")}</h2>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt>{t("subtotal")}</dt>
            <dd>{formatMoney(summary.subtotal, locale)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{t("shipping")}</dt>
            <dd>
              {summary.shipping === 0
                ? tCommon("free")
                : formatMoney(summary.shipping, locale)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>{t("tax")}</dt>
            <dd>{formatMoney(summary.tax, locale)}</dd>
          </div>
          <div className="flex justify-between border-t border-white/20 pt-3 text-base font-semibold">
            <dt>{t("total")}</dt>
            <dd>{formatMoney(summary.total, locale)}</dd>
          </div>
        </dl>
        <Link
          href="/checkout"
          onClick={() => {
            window.posthog?.capture("checkout_started", {
              item_count: summary.items.length,
              cart_total: summary.total,
            });
          }}
          className="mt-6 flex justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
        >
          {t("continueCheckout")}
        </Link>
      </aside>
    </div>
  );
}
