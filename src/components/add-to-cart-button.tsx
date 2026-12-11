"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

type CartLine = {
  slug: string;
  quantity: number;
};

const cartKey = "northstar-cart";

function readCart(): CartLine[] {
  try {
    return JSON.parse(window.localStorage.getItem(cartKey) || "[]") as CartLine[];
  } catch {
    return [];
  }
}

export function AddToCartButton({ slug }: { slug: string }) {
  const t = useTranslations("Common");
  const [added, setAdded] = useState(false);

  function addToCart() {
    const cart = readCart();
    const current = cart.find((line) => line.slug === slug);

    if (current) {
      current.quantity += 1;
    } else {
      cart.push({ slug, quantity: 1 });
    }

    window.localStorage.setItem(cartKey, JSON.stringify(cart));
    window.dispatchEvent(new Event("northstar-cart-updated"));
    setAdded(true);
    window.posthog?.capture("product_added_to_cart", {
      product_slug: slug,
      quantity_in_cart: current ? current.quantity : 1,
    });
  }

  return (
    <button
      type="button"
      onClick={addToCart}
      className="rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
    >
      {added ? t("addedToCart") : t("addToCart")}
    </button>
  );
}
