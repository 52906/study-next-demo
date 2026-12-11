import { PostHog } from "posthog-node";

/**
 * Route Handler 里用的 Node SDK。Serverless 必须立刻 flush，否则进程结束事件会丢。
 */
export function createPostHogServer() {
  return new PostHog(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 3000,
    fetchRetryCount: 0,
  });
}

/** 尽量复用浏览器里那个人，这样曝光和 Pageleave 算同一个人 */
export function getPostHogDistinctId(request: Request): string {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const cookieHeader = request.headers.get("cookie") ?? "";

  if (token) {
    const prefix = `ph_${token}_posthog=`;
    const match = cookieHeader
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix));

    if (match) {
      try {
        const parsed = JSON.parse(decodeURIComponent(match.slice(prefix.length))) as {
          distinct_id?: string;
        };
        if (parsed.distinct_id) {
          return parsed.distinct_id;
        }
      } catch {
        // Cookie 解析失败时下面会生成临时 ID
      }
    }
  }

  return crypto.randomUUID();
}
