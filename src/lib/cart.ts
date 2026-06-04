import { getProductBase, type ProductBase } from "@/lib/catalog";

export type CartLine = {
  slug: string;
  quantity: number;
};

export type CartItem = {
  product: ProductBase;
  quantity: number;
  lineTotal: number;
};

export function getCartSummary(lines: CartLine[]) {
  const items = lines
    .map((line) => {
      const product = getProductBase(line.slug);

      if (!product) {
        return null;
      }

      return {
        product,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      };
    })
    .filter((item): item is CartItem => item !== null);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 12;
  const tax = subtotal * 0.0825;

  return {
    items,
    subtotal,
    shipping,
    tax,
    total: subtotal + shipping + tax,
  };
}
