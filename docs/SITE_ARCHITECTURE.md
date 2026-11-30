# SITE_ARCHITECTURE

## 技术栈

| 层 | 选择 | 说明 |
|---|---|---|
| 框架 | Astro 5（静态输出） | 零 JS 基线，交互按需内联 |
| 语言 | TypeScript strict | 数据层与组件类型校验 |
| 内容 | Markdown + Astro Content Collections | Schema 校验在构建期失败，避免脏数据上线 |
| 搜索 | Pagefind | 构建期生成中文索引，浏览器本地查询 |
| 站点地图 | @astrojs/sitemap | 输出 `sitemap-index.xml` + `sitemap-0.xml` |
| RSS | @astrojs/rss | `/rss.xml` |
| 部署 | Apache 静态托管 | `.htaccess` 处理 HTTPS、域名规范、缓存与压缩 |

没有数据库、没有服务端运行时、没有账号系统。所有「动态」能力都在浏览器里完成。

## 目录结构

```
src/
  components/
    layout/       Header, Footer, PageHead, SectionHead, Breadcrumbs, Logo,
                  AffiliateCTA, HeroGraph, SectionHub
    brand/        BrandLogo, BrandCard, StatusBadge
    charts/       BenchmarkPanel, AvailabilityMatrix, CompatibilityMatrix, RouteDiagram
    pricing/      PlanTable, RankTable
    seo/          SeoHead
    topics/       AutoBlock, TopicRoute
  data/
    brands/       types.ts, _helpers.ts, guangsuyun.ts, featured.ts, library.ts,
                  historical.ts, index.ts（聚合、排名、统计）
    clients/      types.ts, clients.ts
    evidence/     sources.ts（来源登记表与数据口径）
    changelog.ts  站点与数据变更登记
    keywords/     generated/*（脚本生成的关键词与实体数据）
  layouts/        BaseLayout, ArticleLayout, TopicLayout, ToolLayout, SimplePage
  lib/            site.ts, format.ts, seo.ts, rankings.ts, brand-view.ts,
                  topic-route.ts, tool-data.ts, tool-client.ts
  styles/         global.css（设计令牌与全部基础样式）
  content/
    guides/       教程 22 篇
    knowledge/    概念百科 14 篇
    diagnostics/  故障诊断 10 篇
    comparisons/  品牌对比 6 篇
    reviews/      品牌评测 4 篇
    topics/       二级专题 36 篇，按栏目分子目录
  pages/
    index.astro, about, editorial, disclosure, privacy, terms, contact,
    changelog.astro, sitemap.astro, search.astro, 404.astro, rss.xml.ts,
    assets/tools-data.json.ts（工具数据静态端点）
    subscription/[slug].astro + index
    clients/[slug].astro（平台 + 客户端合一）, clients/matrix.astro, compare, index
    recommend/[slug].astro + index
    brands/[slug].astro, [slug]/review.astro, library, compare/[slug], compare/index,
           alternatives, operations, deals, guangsuyun/clash, index
    pricing/[slug].astro, guangsuyun-plans, index
    guides/[slug].astro, index
    knowledge/[slug].astro, index
    lab/[slug].astro, reports/[brand], index
    diagnostics/[slug].astro（专题 + 文章合一）, index
    tools/（8 个工具 + index）
public/            robots.txt, llms.txt, favicon 套装, site.webmanifest, .htaccess
scripts/           audit/, seo/, validation/, indexnow/, qa/
docs/              设计与数据文档
```

## 数据流

```
docs 资料（用户提供）
   ↓ 人工结构化
src/data/brands/*.ts  ← 单一事实源（套餐、兼容性、测速、来源、待核实）
src/data/clients/clients.ts
   ↓ 派生
src/lib/brand-view.ts（页面视图数据）、src/lib/rankings.ts（榜单）、src/lib/tool-data.ts（工具 JSON）
   ↓ 渲染
页面 / 组件（品牌页、价格榜、兼容矩阵、工具）
   ↓ 构建
dist/（HTML + CSS + JS + Pagefind 索引 + sitemap + rss）
```

**单一事实源原则**：页面不得各自硬编码品牌事实。品牌名、价格、链接、兼容性状态只能来自数据层。
数据层字段有类型约束，缺字段必须显式写 `null` 或 `pending`。

## 内容模型

- `guides` / `knowledge` / `diagnostics` / `comparisons` / `reviews`：文章类，各自 schema。
- `topics`：二级专题页，额外要求 `section`、`order`、`keyPoints`、`faq`；正文由人工撰写，
  页面底部的数据表格由 `AutoBlock.astro` 按 `section/slug` 自动生成，保证数字与数据库一致。

## 路由约定

- 一律使用目录式静态路由（`build.format: 'directory'`），URL 以 `/` 结尾。
- 动态路由只依赖 `params`，页面内用 slug 重新解析内容，避免把内容对象当 props 传递。
- 同一层级存在两类内容时（如 `/diagnostics/`），合并到一个动态路由里分发。

## 构建流程

```
npm run build
 ├─ astro build          类型检查由 astro check 单独执行
 │   ├─ 内容 Schema 校验
 │   ├─ 生成 HTML/CSS/JS
 │   └─ 生成 sitemap-index.xml + sitemap-0.xml
 └─ pagefind --site dist  生成中文全文索引
```

配套校验脚本：

| 脚本 | 作用 |
|---|---|
| `scripts/validation/validate-data.mjs` | 品牌/套餐/客户端/推广链接硬性约束 |
| `scripts/validation/check-internal-links.mjs` | dist 全站站内链接可达性 |
| `scripts/validation/normalize-topics.mjs` | topics 目录按栏目归位 |
| `scripts/seo/audit-dist.mjs` | title/description/canonical/h1/sitemap 审计 |
| `scripts/seo/generate-maps.mjs` | 生成关键词、实体、内部链接数据与缺口报告 |
| `scripts/seo/make-logo.py` | 由源图导出站点标识与整套 favicon / PWA 图标 |
| `scripts/seo/make-og-image.py` | 生成默认分享图（1200×630） |
| `scripts/audit/check-official-urls.mjs` | 客户端官方入口可达性核验 |
| `scripts/qa/shoot.mjs` | 真实浏览器逐宽度检查横向溢出并截图 |
| `scripts/qa/functional.mjs` | 真实浏览器交互功能断言（16 项） |
| `scripts/qa/check-brand-assets.mjs` | 标识、favicon、manifest 与 head 引用一致性 |
| `scripts/qa/check-batch-a.mjs` | llms.txt / AI 爬虫规则 / Dataset / HowTo / 工具数据外置 / changelog 的产物级断言（13 项） |
| `scripts/validation/add-internal-links.mjs`、`add-review-links.mjs` | 一次性补内链脚本（已执行，保留备查） |

## 性能取舍

- 不加载网络字体；正文页 JS 基本为零，仅 Header 有一小段内联脚本。
- 工具页内联紧凑 JSON（约 60–80KB 未压缩，gzip 后约 10KB）与一段原生 JS，不使用前端框架。
- 图表全部为服务端渲染的 HTML/SVG，不引入图表库。
- 图片以 SVG 为主，无大图。

## 已知限制

- 搜索索引依赖构建后生成的 `/pagefind/`，`astro dev` 下搜索不可用，生产构建后正常。
- Pagefind 默认按页面文本建索引，中文分词为二元切分，长尾查询可能命中不足，已在搜索页提供热门词与分类回退。
- 数据层为构建期静态数据，更新价格需要改数据文件并重新构建。
