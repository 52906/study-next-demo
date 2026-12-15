import * as Sentry from "@sentry/nextjs";
import posthog from "posthog-js";
import {
  AB_HERO_COOKIE,
  AB_HERO_EXPERIMENT,
  AB_HERO_SUPER_PROPERTIES,
  parseHeroVariant,
} from "@/lib/ab-testing";

function readCookie(name: string): string | null {
  const row = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${name}=`));
  return row ? decodeURIComponent(row.slice(name.length + 1)) : null;
}

function isHomePath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, "") || "/";
  return normalized === "/zh" || normalized === "/en";
}

function captureHeroExposure(
  client: Window["posthog"],
  pathname = window.location.pathname,
) {
  if (!isHomePath(pathname)) {
    return;
  }

  const variant = parseHeroVariant(readCookie(AB_HERO_COOKIE));
  if (!variant) {
    return;
  }

  client.register({
    [AB_HERO_SUPER_PROPERTIES.experiment]: AB_HERO_EXPERIMENT,
    [AB_HERO_SUPER_PROPERTIES.variant]: variant,
  });
  client.capture("experiment_exposure", {
    experiment: AB_HERO_EXPERIMENT,
    variant,
    path: pathname,
  });
}

Sentry.init({
  // Sentry 项目的数据接收地址；DSN 本身不是密码，放在环境变量中便于区分环境。
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // 性能追踪采样率：开发环境采集 100%，生产环境采集 10%。
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
  // Session Replay：普通会话采样 10%，发生错误的会话 100% 采集。
  // 显式打开文本、输入框和媒体的遮罩，避免回放中记录敏感内容。
  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
  ],
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  // 明确关闭不需要上传的业务数据，避免采集个人信息和请求内容。
  dataCollection: {
    // 不自动附加用户 ID、邮箱、用户名和 IP 地址。
    userInfo: false,
    // 不采集 Cookie 值。
    cookies: false,
    // 不采集 HTTP 请求和响应头。
    httpHeaders: false,
    // 不采集请求或响应的 body。
    httpBodies: [],
    // 不采集 URL 查询参数。
    urlQueryParams: false,
    // 不采集 GraphQL 查询文档和变量。
    graphQL: { document: false, variables: false },
    // 不采集生成式 AI 请求输入和响应输出内容。
    genAI: { inputs: false, outputs: false },
    // 不采集 MCP 工具调用的输入和输出内容。
    mcp: { inputs: false, outputs: false },
    // 不采集数据库查询绑定参数、写入数据和返回结果。
    databaseQueryData: false,
    // 不采集消息队列任务的参数或消息内容。
    queues: false,
    // 不采集堆栈帧中的局部变量值。
    stackFrameVariables: false,
    // 错误堆栈上下各附带 5 行源代码上下文。
    frameContextLines: 5,
  },
});

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: "2026-05-30",
  loaded: () => {
    window.posthog = posthog;
    captureHeroExposure(posthog);
  },
});

window.posthog = posthog;

export function onRouterTransitionStart(
  url: string,
  navigationType: "push" | "replace" | "traverse",
) {
  Sentry.captureRouterTransitionStart(url, navigationType);
  const pathname = new URL(url, window.location.origin).pathname;
  if (!window.posthog) {
    return;
  }
  captureHeroExposure(window.posthog, pathname);
}
