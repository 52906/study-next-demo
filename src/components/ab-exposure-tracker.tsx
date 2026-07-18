"use client";

/**
 * A/B 曝光上报（客户端，页面展示后触发一次）
 *
 * 生产环境通常会发到 GA4 / PostHog / 自建埋点，并和「点击 CTA」「下单」一起做漏斗分析。
 * 本 Demo 仅 POST 到 /api/ab/exposure 模拟记录。
 */
import { useEffect } from "react";
import { AB_HERO_EXPERIMENT } from "@/lib/ab-testing";

export function AbExposureTracker({
  variant,
  path,
}: {
  variant: "a" | "b";
  path: string;
}) {
  useEffect(() => {
    void fetch("/api/ab/exposure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        experiment: AB_HERO_EXPERIMENT,
        variant,
        path,
      }),
      keepalive: true,
    });
  }, [variant, path]);

  return null;
}
