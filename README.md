# Northstar Outfitters

一个面向 Next.js 学习和面试讲解的跨境电商独立站 Demo。项目模拟了商品目录、商品详情、购物车、结算、订单、账户、多语言、SEO 和支付 webhook 等独立站常见模块。

## Getting Started

启动开发环境：

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。`src/proxy.ts`（Next 16 的 i18n 中间件）会根据 Cookie / `Accept-Language` 重定向到 `/en` 或 `/zh`。

常用命令：

```bash
npm run lint
npm run build
```

## 学习路线

建议按页面学习，而不是按 API 死记：

- `/en`：App Router、layout、静态首页、Suspense streaming。
- `/en/products`：服务端读取 `searchParams`，做商品筛选和 ISR。
- `/en/products/alpine-softshell-jacket`：动态路由、`generateStaticParams`、`generateMetadata`、JSON-LD。
- `/en/cart`：Server Component 页面壳 + Client Component 购物车交互。
- `/en/checkout`：表单提交到 Route Handler，模拟 Stripe Checkout。
- `/en/orders/ord_demo`：动态渲染，用来讲用户私有数据。
- `/en/account`：服务端 mock session，用来替换成 Auth.js 或 JWT。
- `/en/learn`：项目对应的 Next.js 面试笔记。
- 首页 Hero **A/B 测试**：proxy 写入 `northstar-ab-hero` Cookie（`a` / `b`），开发环境显示 `A/B A` 徽章；QA 用 `?ab=a` 或 `?ab=b` 强制变体。埋点与面试讲法见 [docs/frontend-analytics-ab-testing.md](docs/frontend-analytics-ab-testing.md)。

## 面试讲法

可以围绕这个项目这样讲：

1. 首页和商品详情适合静态生成或 ISR，因为内容面向 SEO，变化频率可控。
2. 购物车、结算、订单和账户页是用户相关页面，适合动态渲染或 Client Component 交互。
3. Server Components 用来获取商品数据、生成 HTML 和减少客户端 JS；Client Components 只放 localStorage、点击事件、表单交互。
4. SEO 通过 metadata、canonical、alternate language、Open Graph、sitemap、robots 和 Product JSON-LD 组合完成。
5. 支付流程用 Route Handler 模拟，真实项目中需要校验库存、创建订单、跳转 Stripe，并在 webhook 中验签后更新订单状态。
6. 性能优化点包括 `next/image`、按页面选择渲染模式、缓存稳定商品数据、用 Suspense 流式展示慢数据、控制 Client Component 范围。
7. 产品侧：PostHog 区分自动采集和自定义事件；首页 A/B 在 proxy 分流、RSC 渲染（避免闪烁），用 `experiment_exposure` 做分母、`hero_cta_clicked` 做分子。

## 后续可扩展

- 接入 Prisma + PostgreSQL，把 `src/lib/catalog.ts` 替换成数据库查询。
- 接入 Auth.js，实现真实登录注册和服务端权限校验。
- 接入 Stripe SDK，完成真实 Checkout Session 和 webhook 验签。
- 已接入 **next-intl** + **proxy/middleware**：`messages/en.json`、`messages/zh.json` 管理 UI 与商品文案；`src/i18n/navigation.ts` 提供带 locale 的 `Link` / `redirect`。
- 部署到 Vercel，配置环境变量和域名，再观察 Lighthouse 与 Web Vitals。
