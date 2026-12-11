import { NextResponse } from "next/server";
import { getCartSummary, type CartLine } from "@/lib/cart";
import {
  createPostHogServer,
  getPostHogDistinctId,
} from "@/lib/posthog-server";
import { postHogLog } from "@/lib/posthog-logger";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    lines?: CartLine[];
    customer?: Record<string, string>;
  };
  const summary = getCartSummary(payload.lines ?? []);

  if (summary.items.length === 0) {
    postHogLog("warn", "checkout rejected: empty cart", {
      endpoint: "/api/checkout",
    });
    return NextResponse.json(
      { error: "Cart is empty. Add at least one product before checkout." },
      { status: 400 },
    );
  }

  const orderId = `ord_${Date.now().toString(36)}`;
  postHogLog("info", "checkout order created", {
    endpoint: "/api/checkout",
    order_id: orderId,
    item_count: summary.items.length,
  });

  const posthog = createPostHogServer();
  posthog.capture({
    distinctId: getPostHogDistinctId(request),
    event: "order_created",
    properties: {
      order_id: orderId,
      amount: summary.total,
      currency: "USD",
      item_count: summary.items.length,
      payment_mode: payload.customer?.paymentMode,
      source: "server",
    },
  });
  await posthog.shutdown(3000).catch(() => {});

  return NextResponse.json({
    orderId,
    amount: summary.total,
    currency: "USD",
    checkoutUrl: `/api/checkout/sessions/${orderId}`,
    customer: payload.customer,
  });
}
