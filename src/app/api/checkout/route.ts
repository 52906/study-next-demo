import { NextResponse } from "next/server";
import { getCartSummary, type CartLine } from "@/lib/cart";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    lines?: CartLine[];
    customer?: Record<string, string>;
  };
  const summary = getCartSummary(payload.lines ?? []);

  if (summary.items.length === 0) {
    return NextResponse.json(
      { error: "Cart is empty. Add at least one product before checkout." },
      { status: 400 },
    );
  }

  const orderId = `ord_${Date.now().toString(36)}`;

  return NextResponse.json({
    orderId,
    amount: summary.total,
    currency: "USD",
    checkoutUrl: `/api/checkout/sessions/${orderId}`,
    customer: payload.customer,
  });
}
