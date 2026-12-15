import * as Sentry from "@sentry/nextjs";

/**
 * 手动上报测试：模拟业务代码在 catch 中显式调用 captureException。
 * 与 /api/debug/sentry 的“未捕获异常自动上报”是两条不同的链路。
 * 只在开发环境开放，避免生产环境被随意触发。
 */
export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  const eventId = Sentry.captureException(
    new Error("Sentry test: manually captured server-side error"),
    {
      tags: { "debug.sentry_test": "manual-capture" },
      extra: { source: "/api/debug/sentry/manual" },
    },
  );

  // 函数可能在返回后立刻结束，显式 flush 保证事件真正发出去。
  const flushed = await Sentry.flush(2000);

  return Response.json({
    ok: flushed,
    eventId,
    message: "在 Sentry 中按 eventId 搜索这条事件。",
  });
}
