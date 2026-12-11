"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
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

export function CheckoutForm() {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations("CheckoutPage");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const summary = useMemo(() => getCartSummary(lines), [lines]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLines(loadCart());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    window.posthog?.capture("checkout_submitted", {
      item_count: summary.items.length,
      cart_total: summary.total,
      payment_mode: formData.get("paymentMode"),
      country: formData.get("country"),
    });
    const response = await fetch("/api/checkout", {
      method: "POST",
      body: JSON.stringify({
        lines,
        customer: Object.fromEntries(formData.entries()),
      }),
    });
    const result = (await response.json()) as { orderId: string };

    window.localStorage.removeItem(cartKey);
    router.push(`/orders/${result.orderId}?paid=processing`);
  }

  return (
    <form onSubmit={submitOrder} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold">{t("shippingTitle")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {t("name")}
            <input
              required
              name="name"
              defaultValue="Mia Chen"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            {t("email")}
            <input
              required
              type="email"
              name="email"
              defaultValue="mia@example.com"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            {t("address")}
            <input
              required
              name="address"
              defaultValue="118 Market Street, San Francisco"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
            />
          </label>
          <label className="text-sm font-medium">
            {t("country")}
            <select
              name="country"
              defaultValue="US"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              <option value="US">United States</option>
              <option value="UK">United Kingdom</option>
              <option value="DE">Germany</option>
              <option value="CA">Canada</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            {t("paymentMode")}
            <select
              name="paymentMode"
              defaultValue="stripe"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              <option value="stripe">{t("stripe")}</option>
              <option value="cod">{t("cod")}</option>
            </select>
          </label>
        </div>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">{t("previewTitle")}</h2>
        <p className="mt-3 text-sm text-slate-600">{t("previewBody")}</p>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt>{t("items")}</dt>
            <dd>{summary.items.length}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{t("total")}</dt>
            <dd>{formatMoney(summary.total, locale)}</dd>
          </div>
        </dl>
        <button
          type="submit"
          disabled={isSubmitting || summary.items.length === 0}
          className="mt-6 w-full rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isSubmitting ? t("submitting") : t("submit")}
        </button>
      </aside>
    </form>
  );
}
