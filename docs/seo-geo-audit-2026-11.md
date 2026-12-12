# xux.ai SEO & GEO 诊断报告

- 站点：https://www.xux.ai（Next.js 15.5 App Router，Vercel 部署）
- 检查日期：2026-11-11
- 检查方式：源码走查（本地仓库）+ 线上抓取 82 个 sitemap URL + 抓取/结构化数据/性能/AI 爬虫实测
- 说明：Core Web Vitals 未能用 PageSpeed API 取到（Google 未授权配额被限流），性能结论来自源码、HTML 与资源体积实测，属于"结构性判断"而非实验室分数。

## 一句话结论

技术底子（canonical / hreflang / sitemap / SSR / 基础 Schema）做得比大多数个人作品集扎实，**SEO 7/10**；
但**中文页面的服务端语言标记错误、图片性能、栏目页与内链架构、实体信号薄弱**，让它在"AI 答案引擎"里的可发现性只有 **GEO 5.5/10**。

---

## 一、检查数据总览

| 项目 | 实测结果 |
|---|---|
| sitemap URL 数 | 82（en/zh 各 41），全部返回 200 |
| robots.txt | `User-Agent: * / Allow: /` + sitemap，未拦截任何 AI 爬虫 |
| AI 爬虫实测 | GPTBot / ClaudeBot / PerplexityBot UA 均 200，内容完整可读 |
| 每页 title / description | 82/82 有；但 52 页 description 走英文兜底模板 |
| 每页 H1 | 80/82 恰好 1 个；`/en/atlas`、`/zh/atlas` 为 0 |
| 结构化数据 | 首页 3 组（WebSite + Person + ProfilePage），写作页 Article；其余 56/82 页为 0 |
| 服务端 `<html lang>` | 全部 82 页都是 `lang="en"`（含 41 个中文页） |
| 图片 alt | 640 张图里 470 张 `alt=""`（73%） |
| 图片预加载 | 首页 24 张图全部被 `<link rel=preload as=image>` 预载，合计 ≈1.35MB |
| 单图最大 | `/assets/favicon/THU.webp` = 841KB，2048×2048，实际显示 16×16 |
| 首屏 JS | 初始 chunk ≈560KB（未压缩），其中 polyfills 110KB |
| CSS | 3 个文件，其中 CJK 字体 CSS 97KB / 101 个 unicode-range 分片 |
| OG 图 | `/og.png` 732KB，1200×630 |
| HTML | `/en` 195KB 原始 / 49KB gzip；TTFB 实测 0.87–1.10s（测试点非中国大陆） |
| 重定向 | `/` → 307 → `/en/`；apex → 307 → www；http → 308 → https |
| 缺失 | `/llms.txt` 404、`/feed.xml` 404、`/en/writing` 等栏目页 404 |

---

## 二、SEO：做得好的地方

1. **索引基础完整**：`robots.ts` + `sitemap.ts`（82 URL）+ 每页 canonical + 404 返回真 404 且带 noindex。
2. **hreflang 成体系**：en / zh / x-default 三件套，sitemap 与页面 head 双向一致；`getPageAlternates()` 还按内容实际可用语言收窄。
3. **SSR / 静态预渲染**：`x-nextjs-prerender: 1`，正文在 HTML 里，不依赖 JS 也能被爬（这点对 GEO 尤其重要）。
4. **标题与社交卡片有设计**：title 模板、description、og:title/description/image、twitter card 齐全，首页/中文首页标题分别做了本地化。
5. **实体 Schema 起步正确**：WebSite + Person（jobTitle / worksFor / alumniOf / knowsAbout）+ ProfilePage + `@id` 互链，写作页有 Article。这比 99% 的作品集强。
6. **域名与安全规范**：HTTPS + HSTS、www 统一、`/favicon.ico` rewrite、manifest / browserconfig 都在。
7. **内容本身有厚度**：项目案例 2–5k 字符、最长写作 16.7k 字符，含真实项目角色与数字（如"20,000+ 家全球媒体机构"），可引用性不错。

---

## 三、SEO：需要修的问题（按优先级）

### P0-1 中文页服务端 `lang="en"`（影响 41 个 /zh 页面）

- 证据：`curl https://www.xux.ai/zh | grep '<html'` → `<html lang="en">`；全站 82 页审计全部 `lang=en`。
- 现状是 `src/app/_components/document-language.tsx` 在水合后才 `document.documentElement.lang = lang`，**不执行 JS 的爬虫（含多数 AI 爬虫、部分搜索引擎抓取）看到的永远是 en**。
- 后果：中英文页面 hreflang 声明与 HTML 语言自相矛盾；中文查询的语言相关性、以及 LLM 对页面语言的判定都会受损。
- 修法（源码级）：`middleware.ts` 按路径注入 `x-locale` 请求头，`src/app/layout.tsx` 里 `headers()` 读取后写 `<html lang={locale}>`；或改成两套 root layout 的 route group。

### P0-2 图片性能：24 张图全部预加载 + 无懒加载 + 无响应式图

- 证据：首页 HTML 里 24 条 `<link rel="preload" as="image">`，实测合计 1.35MB；`cover-image.tsx` 用的是裸 `<img>`，无 `loading`、无 `srcSet`、无 `width/height`。
- 根因（已核对 react-dom 源码）：React 19 服务端渲染时会给**每个 `<img>` 自动发 preload**，除非 `loading="lazy"`（react-dom 明确判断 `"lazy" === props.loading` 才跳过）。当前全站 0 处 `loading="lazy"`，于是首屏抢带宽。
- 额外硬伤：`THU.webp` 841KB / 2048×2048 只显示 16px；`anticon.webp` 77KB / 2048×2048 同理；`og.png` 732KB。
- 后果：移动端 LCP 被拖垮、Vercel 流量费上升，而 Core Web Vitals 是 Google 排名与 AI 抓取预算的输入。
- 修法：非 LCP 图全部 `loading="lazy"`（一行改动就有大收益）；推荐迁移到 `next/image`（`sizes` + `quality`）；把 16px 图标压到 64×64 以内；OG 图压到 <200KB。

### P0-3 栏目索引页缺失 + 弱内链，14 个页面只靠 sitemap 可达

- 证据：`/en/writing`、`/en/project`、`/en/creation`、`/en/experience` 全部 404。
- 首页初始 HTML 只链到 5 个 project、7 个 experience、**6/12 篇 writing、6/14 个 creation**；其余靠"View 6 more / View 8 earlier works"客户端展开，爬虫拿不到链接。
- 实测写作详情页内链只有：`/en`、`/en/atlas`、语言切换 —— 没有面包屑、没有相关文章、没有上级索引。
- 后果：内链权重无法传递，6 篇写作 + 8 个 creation 事实孤儿化（sitemap 能发现，但不给权重）。
- 修法：新增 4 个栏目 hub 页（同时补进 sitemap），详情页加面包屑 + 相关推荐，"View more" 改成服务端渲染的分页/展开。

### P0-4 重定向与重复 URL

- `/` → **307** → `/en/`：临时重定向 + 尾斜杠，最终 canonical 是 `/en`，等于两次跳转。
- `https://xux.ai/` → **307** → `https://www.xux.ai/`：apex→主域应是永久 308。
- `/en/`、`/en/writing/xxx/` 都返回 **200**（canonical 正确，但制造重复 URL）。
- 修法：根路径 308 到 `/en`；apex 308 到 www；`trailingSlash: false` 下统一 308 掉尾斜杠。

### P1-1 中文页 metadata 英文兜底

- 证据：26 个 /zh 页 description 是 `"PPT 大师 – Creation by Jiazhao Xu"` / `"Leaving Microsoft – Writing by Jiazhao Xu"` 这种英文模板（`src/lib/content-page.ts` 的 `COLLECTION_LABELS` 写死英文）。
- 修法：给 zh 内容补 `intro`/`excerpt`，或按语言给兜底模板（"许嘉昭：PPT 大师（创作）"）。

### P1-2 标题重复与过长

- 14 组重复 title（多为 en/zh 共用英文标题，如 `Leaving Microsoft`、`AQUA Exchange`、`ONE2X`）；共享型 creation 页两语言内容完全相同，属于真重复。
- 3 个写作页标题 >60 字符（最长 75）。
- 共享图库页（9 个）在 en/zh 下是同一份内容、同一份标题/描述 —— hreflang 声明成两种语言但内容相同。

### P1-3 薄内容与图片 SEO

- 16 个 URL（8 个纯图 creation × 2 语言）可见文本仅 84–173 字符，5–15 张图且 **alt 全空**。
- 全站 470/640 张图 alt=""（`sig-combione` 37/37、`tiptoeing-china` 21/21、`meyer's clean day` 15/15）。
- 对设计作品集来说，Google Images 是真实流量来源，等于主动放弃。

### P1-4 结构化数据覆盖不足

- 56/82 页无任何 JSON-LD：所有 project（10）、experience（14）、creation（28）、atlas（2）、resume（2）。
- 缺 BreadcrumbList、CreativeWork/Project、Resume 的 ProfilePage。
- 写作页 Article 缺 `description`、`image`、`dateModified`、`publisher`。
- 修复点集中在 `src/app/_components/content-detail-page.tsx`（目前只有 `isWriting` 一个分支）。

### P1-5 其他

- `/en/atlas`、`/zh/atlas` 无 H1、无 H2、无结构化数据（交互式地球内容 2.5k 字符全在 div 里）。
- 项目详情页标题层级是 h1 → h3（Markdown 用了 `###`），中间缺 h2。
- sitemap 无 `lastmod`（源码注释说故意省略），但项目页也没有"更新时间"展示 → 新鲜度信号为 0。
- 无 RSS/Atom（`/feed.xml` 404）。
- `og:image` 在很多内容页直接指向 `.webp`（如 `/assets/cover-image/Copilot.webp`）—— 微信、部分 LinkedIn/旧版抓取器不认 webp，分享可能无图；且缺 `og:image:width/height`。
- 站内 AI 客服输出链接用的是 `https://xux.ai/...`（无 www），用户点击会多一跳 307。
- `/en` 的 description 169 字符，略超 160 的建议长度。

---

## 四、GEO（Generative Engine Optimization，生成式/AI 答案优化）

### 做得好的

1. **AI 爬虫零拦截**：robots 全放开，GPTBot / ClaudeBot / PerplexityBot 实测 200。
2. **正文在 SSR HTML 里**：不依赖 JS 的抓取器能拿到完整文本（很多设计站是客户端渲染，这块反而领先）。
3. **实体信息有结构**：Person 带 jobTitle、worksFor(ONE2X)、alumniOf(ArtCenter)、knowsAbout、@id 全局唯一。
4. **内容天然"可引用"**：第一人称、具体机构与数字（Microsoft / Ant International / 20,000+ 媒体机构 / Copilot、Bing、MSN、Edge NTP 等产品名），是 LLM 喜欢的"事实密度"。
5. **双语**覆盖中英文提问。
6. **站内 AI 客服**（DeepSeek 驱动）是差异化资产——但它的知识目前只活在 prompt 里，没变成机器可读文件。

### 差距

1. **没有 `/llms.txt`**（404）。这是 AI 时代的 robots/sitemap 补充，成本极低、收益明确：站点摘要 + 关键页面 + 作者事实。可以从现有 `SYSTEM_PROMPT` 的标题/URL 清单直接生成。
2. **实体证据太薄，且名字有歧义**：`Person.sameAs` 只有 LinkedIn。实测搜 "Jiazhao Xu" 出来的是 IBM 研究者（Semantic Scholar）、LinkedIn、Behance、知乎——**xux.ai 自己不在结果里**。同名竞争者存在时，AI 更容易把事实拼到别人身上。
   - 建议：sameAs 补齐 GitHub / X / Behance / Dribbble / 知乎 / 小红书，站内也放出这些外链；长期争取 Wikidata 条目。
3. **内容偏"叙事"不偏"答案"**：案例页是过程叙事，缺少一段 AI 可直接摘取的 TL;DR / 关键事实块（角色、时间、规模、影响数字、技术栈）。AI 引擎引用的是结论句，不是散文。
4. **中文页语言标记错误**（P0-1）直接削弱中文 LLM 的检索与语言判断。
5. **无新鲜度信号**：没有可见"最后更新"、sitemap 无 lastmod、Article 无 dateModified——AI 搜索偏爱近期更新内容。
6. **无 FAQ / 无 About 页**：AI 回答"他是谁/能做什么/接不接兼职"时没有集中、短句、可引用的答案源。
7. **薄图库页几乎不可能被引用**，等于 16 个 URL 在 AI 检索里是噪声。
8. **实体关系图不完整**：没有 BreadcrumbList / CreativeWork / ItemList，AI 不知道"这个 Project 属于这个人、这个人的哪段经历"。

---

## 五、优先级路线图

### P0（一周内，投入小、收益大）

1. 修 `<html lang>`：middleware 注入 + root layout 读取头。
2. 所有非首屏图加 `loading="lazy"`；首屏只保留 1 张 `fetchPriority="high"`。
3. 压缩 THU.webp（841KB→<8KB）、anticon.webp、og.png（732KB→<200KB）。
4. 新建 4 个栏目 hub 页并加入 sitemap；首页 "View more" 改服务端输出。
5. 重定向改 308 + 消灭尾斜杠 200 重复。

### P1（2–4 周）

6. 全站补 BreadcrumbList + CreativeWork/Project + Resume ProfilePage；Article 补 image/dateModified/publisher。
7. 生成 `/llms.txt`（从 chat prompt 的知识清单直接生成，保持单一事实源）。
8. zh 元数据本地化；en/zh 标题去重；共享 creation 页标注"内容不分语言"或直接合并语言版本。
9. 批量补图片 alt（可脚本：文件名 + 项目名生成初稿再人工校对）。
10. og:image 全部换成 1200×630 PNG/JPG，补宽高。
11. atlas 补 H1 + ItemList。

### P2（1–2 月）

12. 每个案例加 3–5 行 TL;DR（角色 / 时间 / 团队规模 / 影响指标）——SEO 摘要与 AI 引用双收益。
13. 图库页补 1–2 段文字说明（材料、工艺、时间、客户）。
14. 扩展 sameAs 与站外资料；考虑 Wikidata。
15. 接入 GSC + Bing Webmaster + IndexNow；用品牌词在 ChatGPT / Perplexity / Google AI Overviews 里定期测可见度。
16. 加 RSS/Atom、可见"Last updated"。

---

## 六、关键代码位置（便于直接改）

| 问题 | 文件 |
|---|---|
| `<html lang="en">` 写死 | [src/app/layout.tsx](src/app/layout.tsx) |
| 语言水合后才修正 | [src/app/_components/document-language.tsx](src/app/_components/document-language.tsx) |
| locale 注入位置 | [src/middleware.ts](src/middleware.ts) |
| 裸 `<img>`、无 lazy/srcset | [src/app/_components/cover-image.tsx](src/app/_components/cover-image.tsx) |
| 结构化数据只有写作页 | [src/app/_components/content-detail-page.tsx](src/app/_components/content-detail-page.tsx) |
| 首页 3 组 JSON-LD | [src/app/[lang]/page.tsx](src/app/%5Blang%5D/page.tsx) |
| 英文兜底 description | [src/lib/content-page.ts](src/lib/content-page.ts) |
| sitemap（无 lastmod） | [src/app/sitemap.ts](src/app/sitemap.ts) |
| robots | [src/app/robots.ts](src/app/robots.ts) |
| canonical / hreflang / OG | [src/lib/seo.ts](src/lib/seo.ts) |
| chat 输出无 www 链接 | [src/app/api/chat/route.ts](src/app/api/chat/route.ts) |
| 841KB 的 16px 图标 | [public/assets/favicon/THU.webp](public/assets/favicon/THU.webp) |

---

## 七、复现命令

```bash
# 抓取与 metadata
curl -sL https://www.xux.ai/en | grep -oE '<(title|meta|link rel="(canonical|alternate)")[^>]*>' | head -40
curl -sL https://www.xux.ai/zh | grep -o '<html[^>]*>'        # 会看到 lang="en"
curl -sL https://www.xux.ai/robots.txt; curl -sL https://www.xux.ai/sitemap.xml | grep -c '<loc>'

# 结构化数据
curl -sL https://www.xux.ai/en | grep -c 'application/ld+json'
curl -sL https://www.xux.ai/en/writing/leaving-microsoft | grep -c 'application/ld+json'

# 图片预加载 / 性能
curl -sL https://www.xux.ai/en | grep -c 'rel="preload" as="image"'
curl -sL https://www.xux.ai/en | grep -oE '<img[^>]*>' | grep -c 'alt=""'

# AI 爬虫可达性
for ua in GPTBot ClaudeBot PerplexityBot; do
  curl -s -o /dev/null -w "$ua %{http_code}\n" -A "Mozilla/5.0; compatible; $ua/1.0" https://www.xux.ai/en
done

# 重定向
curl -sI https://xux.ai/ | head -3; curl -sI https://www.xux.ai/ | head -3
```
