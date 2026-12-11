"use client";

/**
 * A/B 曝光备份上报：真正的曝光已在 instrumentation-client 的 loaded 回调发出。
 * 这里只打自家 API，避免和 React Strict Mode 的异步 capture 互相取消。
 */
import { useEffect } from "react";
import { AB_HERO_EXPERIMENT, type HeroVariant } from "@/lib/ab-testing";

export function AbExposureTracker({
  variant,
  path,
}: {
  variant: HeroVariant;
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

/**
 * Ties the browser's PostHog person to the signed-in user's stable id.
 * identify() merges the anonymous history into this id and the library persists it afterwards.
 * Uses window.posthog, the instance initialised in instrumentation-client.ts.
 */
export function PostHogIdentify({
  userId,
  properties,
}: {
  userId: string;
  properties?: Record<string, unknown>;
}) {
  useEffect(() => {
    const client = window.posthog;
    if (!client || client.get_distinct_id() === userId) {
      return;
    }
    client.identify(userId, properties);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return null;
}
