export async function register() {
  // 只在 Node.js 运行时注册；进程关闭时才 flush PostHog 日志，不阻塞启动
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { registerPostHogLogsShutdown } = await import("@/lib/posthog-logger");
  registerPostHogLogsShutdown();
}
