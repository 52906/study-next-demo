import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const event = await request.json().catch(() => ({}));

  return NextResponse.json({
    received: true,
    handledEvent: event.type ?? "checkout.session.completed",
    nextStep:
      "In production, verify Stripe signature and update the order payment status.",
  });
}
