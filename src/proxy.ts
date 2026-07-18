/**
 * Next.js 16 Proxy（原 middleware）：在请求进入页面前执行
 *
 * 本文件做两件事（顺序不能反）：
 * 1. next-intl：协商语言，把 /products 重定向到 /en/products 等
 * 2. A/B 测试：给首页 Hero 实验写入粘性 Cookie
 *
 * A/B 流程概览：
 * ┌─────────────┐    ┌──────────────────┐    ┌─────────────────────┐
 * │ 用户请求     │ -> │ proxy 写 Cookie   │ -> │ 首页读 Cookie 渲染   │
 * │ /en?ab=b    │    │ northstar-ab-hero │    │ heroA / heroB 文案   │
 * └─────────────┘    └──────────────────┘    └─────────────────────┘
 *                                              └─> 客户端上报曝光 API
 */
import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import {
  AB_HERO_COOKIE,
  assignHeroVariant,
  parseHeroVariant,
} from "./lib/ab-testing";

const intlMiddleware = createMiddleware(routing);

/**
 * 在 intl 处理后的 Response 上设置 Hero 实验 Cookie。
 * 优先级：URL 强制 > 已有 Cookie > 新用户随机分组
 */
function applyHeroAbCookie(request: NextRequest, response: NextResponse) {
  // QA / 运营验收：?ab=a 或 ?ab=b 强制进入某变体，并覆盖 Cookie（30 天）
  const queryOverride = request.nextUrl.searchParams.get("ab");
  const fromQuery = parseHeroVariant(queryOverride);

  if (fromQuery) {
    response.cookies.set(AB_HERO_COOKIE, fromQuery, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return response;
  }

  // 老用户：已有合法 Cookie 则不再重新随机，保证「粘性」——同一人每次看到同一版 Hero
  const existing = request.cookies.get(AB_HERO_COOKIE)?.value;
  if (parseHeroVariant(existing)) {
    return response;
  }

  // 新用户：50/50 随机写入 a 或 b
  response.cookies.set(AB_HERO_COOKIE, assignHeroVariant(), {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
  });

  return response;
}

export default function proxy(request: NextRequest) {
  const response = intlMiddleware(request);
  return applyHeroAbCookie(request, response);
}

export const config = {
  // 匹配页面请求，排除 api、静态资源等（A/B Cookie 对所有页面请求都会带上，但主要影响读 Cookie 的首页 Hero）
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
