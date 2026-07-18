/**
 * A/B 曝光上报接口（Demo）
 *
 * 请求体示例：
 * { "experiment": "home-hero-cta", "variant": "b", "path": "/" }
 *
 * 真实项目里这里会校验签名、去重、写入数仓，而不是直接返回 JSON。
 */
import { NextResponse } from "next/server";
import { AB_HERO_EXPERIMENT, parseHeroVariant } from "@/lib/ab-testing";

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

  return NextResponse.json({
    recorded: true,
    experiment: body.experiment,
    variant,
    path: body.path ?? "/",
    at: new Date().toISOString(),
  });
}
