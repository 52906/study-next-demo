/**
 * A/B 曝光上报接口
 *
 * 浏览器 SDK 丢事件时（广告拦截、未 init 的第二份 posthog-js），这里用 posthog-node 再记一次。
 */
import { NextResponse } from "next/server";
import { AB_HERO_EXPERIMENT, parseHeroVariant } from "@/lib/ab-testing";
import {
  createPostHogServer,
  getPostHogDistinctId,
} from "@/lib/posthog-server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    experiment?: string;
    variant?: string;
    path?: string;
  };

  const variant = parseHeroVariant(body.variant);
  if (!variant || body.experiment !== AB_HERO_EXPERIMENT) {
    return NextResponse.json({ error: "Invalid exposure payload" }, { status: 400 });
  }

  const path = body.path ?? "/";
  const posthog = createPostHogServer();
  posthog.capture({
    distinctId: getPostHogDistinctId(request),
    event: "experiment_exposure",
    properties: {
      experiment: body.experiment,
      variant,
      path,
      source: "server",
    },
  });
  await posthog.shutdown(3000).catch(() => {});

  return NextResponse.json({
    recorded: true,
    experiment: body.experiment,
    variant,
    path,
    at: new Date().toISOString(),
  });
}
