# 埋点与 A/B 测试（高级前端面试稿）

本文对应本仓库的真实实现，不是空概念。面试时用「我在独立站 Demo 里做过」来讲，比背 GA4 / 实验平台名词更有说服力。

相关代码：


| 职责               | 文件                                    |
| ---------------- | ------------------------------------- |
| 分流（写粘性 Cookie）   | `src/proxy.ts`                        |
| 实验常量 / 分组函数      | `src/lib/ab-testing.ts`               |
| 按变体渲染首页 Hero     | `src/components/hero-ab-section.tsx`  |
| 浏览器 SDK 初始化 + 曝光 | `src/instrumentation-client.ts`       |
| 主 CTA 点击         | `src/components/hero-primary-cta.tsx` |
| 曝光备份 API         | `src/app/api/ab/exposure/route.ts`    |
| 服务端 PostHog      | `src/lib/posthog-server.ts`           |


实验名：`home-hero-cta`。对照 A = 学习向标题「浏览商品」；实验 B = 转化向标题「查看热卖」。

---



## 1. 30 秒开场（先说这个）

独立站前端不只是把页面做出来，还要回答两个问题：

1. **人在站点里怎么走**（埋点 / 漏斗）
2. **改一处文案或按钮，转化会不会更好**（A/B）

我在 Next.js App Router 里做了首页 Hero 实验：请求进站时由 proxy 随机分流并写 30 天 Cookie，服务端读 Cookie 直接渲染对应 HTML，避免客户端换皮闪一下。曝光和点击打到 PostHog，漏斗是 `experiment_exposure → hero_cta_clicked`，按 `variant` 拆。

---



## 2. 埋点是什么，高级前端要懂哪一层



### 2.1 三层事件


| 类型               | 谁产生                                | 本项目例子                                                  | 面试怎么说                       |
| ---------------- | ---------------------------------- | ------------------------------------------------------ | --------------------------- |
| 自动采集 Autocapture | SDK 自己抓点击、输入、页面离开                  | `clicked link with text "浏览商品"`、`Pageview`、`Pageleave` | 接入快，适合排障；事件名不稳定，不好做实验指标     |
| 自定义事件 Custom     | 业务代码 `capture(name, props)`        | `experiment_exposure`、`hero_cta_clicked`               | 实验、漏斗、GMV 必须用这个，名字自己定、属性自己带 |
| 服务端事件            | Route Handler / webhook 用 Node SDK | `/api/ab/exposure` 里的 `posthog-node`                   | 支付成功、库存校验等不能信浏览器            |


面试官如果问「为什么不全部用自动点击」：自动点击的文案一改，历史事件就断了；A/B 的分母必须是「看到实验」而不是「点过任意链接」。

### 2.2 漏斗思维，不要「能抓就抓」

电商最小闭环：

```
进站 → 看到 Hero（曝光）→ 点主 CTA → 商品详情 → 加购 → 结算 → 支付成功
```

本 Demo 先打通前两步，因为它们完全由前端控制，面试也好讲。加购、下单可以同一套 `hero_variant` 超级属性往后接，不必每个按钮再传一遍实验信息。

`posthog.register({ hero_variant: 'a'|'b' })` 的含义：给这个浏览器贴标签，后续 `$pageview`、加购如果也进 PostHog，都会带上变体。这叫 **super property**，不是再发明一种事件。

### 2.3 分母用曝光，不用 UV

这是高级和初级的分界：

- 错：全站 UV 里有多少人下单，再按 Cookie 拆组（很多人没看过首页 Hero，却被算进实验）
- 对：**assignment（分组）** 可以全站写 Cookie；**exposure（曝光）** 只在用户真正看到 Hero 时打 `experiment_exposure`。分析漏斗从曝光开始。

本项目 Cookie 在所有页面请求都会带，但 `captureHeroExposure` 只在路径是 `/zh` 或 `/en` 时上报。

---



## 3. A/B 测试到底在测什么

A/B 不是「做两个页面玩玩」，是一次受控实验：

1. **假设**：转化向标题（B）比学习向标题（A）更能让人点进商品目录。
2. **只改一处**：Hero 文案和主按钮；列表、购物车、结算保持不变。否则分不清是谁带来的差异。
3. **随机 + 粘性**：新用户 50/50；同一人 30 天内始终看同一版。今天 A 明天 B 会把同一个人的行为混在两组里，实验作废。
4. **指标**：主指标是 CTA 点击率（曝光→点击）；次指标以后可以是加购、下单。主指标要事先定，避免事后挑一个好看的数。
5. **样本量**：几条本地事件只能验证埋点，不能宣布 B 赢了。面试提到即可：要算最小样本量 / 观察期，不要上线第二天就全量切 B。

QA 强制变体：`?ab=a` 或 `?ab=b`，proxy 会覆盖 Cookie。这是验收手段，不是线上分流。

---



## 4. 本项目的链路（对着代码讲）

```
浏览器请求 /zh
    → src/proxy.ts
         1) next-intl 补语言前缀
         2) 无 Cookie 则 50/50 写入 northstar-ab-hero=a|b（30 天）
    → HeroAbSection（Server Component）
         cookies() 读变体 → 渲染 heroA 或 heroB HTML
    → 浏览器 HTML 落地
    → instrumentation-client.ts（早于 React hydrate）
         posthog.init
         loaded 后若在首页：capture experiment_exposure
    → 用户点主按钮
         HeroPrimaryCta → hero_cta_clicked
```

为什么分流放在 **proxy（原 middleware）** 而不是 `useEffect` 里 `Math.random()`：

- 服务端必须在出 HTML 前就知道变体，否则先出 A 再换成 B，用户会看到 **闪烁（flicker）**，SEO 抓到的也可能和用户看到的不一致。
- Edge / proxy 阶段就能写 Cookie，后面 RSC 用 `cookies()` 读，**首屏就是对的那一版**。
- 代价：`cookies()` 让这段 Hero **无法静态 ISR**，该请求走动态渲染。面试要主动说这个 trade-off：个性化实验和全页静态是冲突的；可以把实验区块动态、其余仍静态，用 Suspense 包住 Hero（首页已经这样做了）。

为什么曝光放在 `instrumentation-client.ts` **的** `loaded`，而不是普通 `useEffect`：

- Next.js 15.3+ / 16 的 `instrumentation-client` 在 **文档加载后、React hydrate 前** 执行，适合 SDK init。
- Pageview / Autocapture 已经从这份 init 出去了，自定义事件必须打到 **同一份** `posthog-js` **单例**。组件里再 `import posthog from 'posthog-js'` 在打包后可能是另一份未 init 的拷贝，`capture` 会静默丢失。
- 开发模式 React Strict Mode 会 mount → cleanup → mount。`useEffect` 里 `await` 后再 `capture`，第一次的 `cancelled=true` 会把上报吞掉。所以曝光改到 init `loaded`，点击用同步 `window.posthog.capture`。

`window.posthog = posthog` 就是为了让按钮点击和 init 共用一个实例。

---



## 5. 和「PostHog Experiments / Feature Flag」的区别

面试常问：为什么自己写 Cookie，不用平台的 Feature Flag？


|       | 本项目（服务端 Cookie）  | 平台 Flag（posthog.getFeatureFlag）        |
| ----- | ---------------- | -------------------------------------- |
| 谁分组   | 自己的 proxy，50/50  | PostHog 按用户、百分比、条件                     |
| 首屏    | 服务端直接渲染，无闪烁      | 纯客户端取 Flag 容易闪；要 bootstrap / 服务端拉 Flag |
| 和 RSC | 天然适合 `cookies()` | 要在服务端用 `posthog-node` 取 Flag，再传入页面     |
| 适用    | 面试、SSR 独立站、实验面小  | 多实验、定向人群、远程开关                          |


两者都是 A/B。本项目选 Cookie 是为了讲清 **SSR 分流 + 无闪烁**，这是高级前端考点；不是否定 Feature Flag。

生产上也可以：proxy 或 RSC 用 `posthog-node.getFeatureFlag(distinctId)`，把结果写入 Cookie 或直接渲染，仍然避免客户端闪烁。

---



## 6. Next.js 相关考点（容易被追问）

**Q：Token 为什么是** `NEXT_PUBLIC_`**？**  
浏览器 SDK 必须能读。Project Token 本来就设计为可暴露（写入权限受项目域名/配置约束）。真正的 secret 是 Personal API Key，不能放 `NEXT_PUBLIC_`。

**Q：为什么还要** `posthog-node`**？**  
支付 webhook、空车校验、服务端下单这些事件浏览器可以伪造。Node SDK 要 `flushAt: 1` + `await shutdown()`，否则 Serverless 进程结束事件还在队列里。

**Q：多语言怎么分析？**  
路径带 `/zh`、`/en`。漏斗可以再按 locale 拆。切语言不是实验变体，不要和 `hero_variant` 混成一个维度。

**Q：广告拦截？**  
客户端事件会被 uBlock 拦。生产常用同源 reverse proxy（Next rewrite `/ingest` → PostHog）。本 Demo 没做，面试提到即可。

**Q：和 Web Vitals / Sentry 什么关系？**  
PostHog 偏产品和实验；Web Vitals 偏性能；Sentry 偏报错。高级前端要会说「指标分域，不要一个 SDK 包打天下」，但实验转化仍要埋点。

---



## 7. 面试官可能追问的坑（本项目真实遇到过）

1. **Activity 里有 click，没有** `experiment_exposure`
  Autocapture ≠ 自定义事件。自动点击只能证明 SDK 通了。
2. **组件** `capture` **不生效，Pageview 正常**
  两份 `posthog-js`。必须以 init 那份为准（`loaded` + `window.posthog`）。
3. **Strict Mode 把曝光取消了**
  不要把「等待 SDK」做成 `useEffect` + `cancelled` 再上报。Init 回调或同步点击更稳。
4. **用 sessionStorage 去重，第一次没发出去，以后再也不发**
  去重必须发生在确认发送成功之后，否则是毒丸。
5. **搜事件名下拉是空的**
  PostHog 只索引已经 ingest 过的事件名。没打出去的事件，搜索一定是 No results。

---



## 8. 两分钟口述稿（背这个结构）

「我做的是跨境独立站 Demo 的首页 Hero A/B。假设是转化文案能不能提升进目录的点击率。分流在 Next 16 的 proxy 里做，新用户 50/50 写粘性 Cookie，QA 可以用 query 强制。渲染在 Server Component 读 Cookie，保证首屏 HTML 就是对应变体，没有客户端闪烁；代价是这段不能 ISR，所以用 Suspense 把它从页面其它部分拆开。测量用 PostHog：`instrumentation-client` 里 init，首页 loaded 打 `experiment_exposure` 作为分母，主按钮打 `hero_cta_clicked` 作为分子，漏斗按 `variant` breakdown。自动采集的 click 只用来排障，不当实验指标。自定义事件必须打在 init 的同一实例上，否则会静默丢失。」

---



## 9. 本地怎么验（防止面试被问「你跑过吗」）

1. `npm run dev`，打开 `/zh` 或 `/en`。开发环境 Hero 旁有 `A/B A` / `A/B B`。
2. `?ab=b` 应变为 B 组文案「查看热卖」。
3. PostHog → Activity：先有 `experiment_exposure`，再点主按钮应有 `hero_cta_clicked`。
4. Insights → Funnel：曝光 → 点击，Breakdown = `variant`。

环境变量（`.env.local`，不要提交）：

```
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

---



## 10. 如果还要往下做（加分项，说得出即可）

- 加购、结算、webhook 支付成功接到同一条漏斗，看 B 组是否真的带来 GMV，而不只是点击。
- `identify(userId)` 登录后把匿名 distinct_id 合并；登出 `reset()`。
- 同源反代降低广告拦截。
- 实验结束：删分流，把胜出文案写死进 `messages`，避免 Cookie 永久个性化拖累缓存。

