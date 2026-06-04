import Image from "next/image";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/lib/catalog";
import type { Locale } from "@/i18n/routing";
import { formatMoney } from "@/lib/i18n";

export async function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const locale = (await getLocale()) as Locale;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium">
          {product.badge}
        </span>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
            {product.category}
          </p>
          <h3 className="mt-2 text-lg font-semibold">{product.name}</h3>
        </div>
        <p className="line-clamp-2 text-sm leading-6 text-slate-600">
          {product.tagline}
        </p>
        <div className="flex items-center justify-between">
          <p className="font-semibold">{formatMoney(product.price, locale)}</p>
          <p className="text-sm text-slate-500">★ {product.rating}</p>
        </div>
      </div>
    </Link>
  );
}
