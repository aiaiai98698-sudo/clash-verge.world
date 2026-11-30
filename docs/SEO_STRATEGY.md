# SEO_STRATEGY

## 一、搜索定位

本站不与综合「机场推荐」站拼价格榜单，而是占住一个更窄但更明确的需求：

> **「我的客户端能不能用这个订阅」**

围绕这个问题构建三层内容：订阅格式与客户端兼容知识（流量层）→ 品牌档案与套餐数据（信任层）→
按条件筛选与商业入口（转化层）。

## 二、核心搜索平台与差异

| 平台 | 重点 |
|---|---|
| Google | 主题权威性（topical authority）、页面级信息增益、结构化数据 |
| Bing | 同样的技术内容，另外重视清晰的标题层级与可抓取的静态 HTML |
| 生成式搜索（ChatGPT / Perplexity / Gemini / AI Overviews / Copilot） | Answer-First 段落、实体定义清晰、数值带来源与日期、条件化结论 |

## 三、页面级 SEO 规范

每个可索引页面必须满足：

| 项目 | 要求 | 校验方式 |
|---|---|---|
| Title | 唯一、含主关键词、60 字符内 | `scripts/seo/audit-dist.mjs` |
| Description | 独立摘要、30–180 字符 | 同上 |
| H1 | 每页唯一，明确主题 | 同上 |
| Canonical | 与页面路径一致 | 同上 |
| Breadcrumb | 真实导航路径 + BreadcrumbList | 页面组件 |
| Sitemap | 有效页面全部纳入，排除 noindex | 构建 + 审计 |
| Robots | `robots.txt` 指向真实 sitemap | 审计 |
| RSS | `/rss.xml` 覆盖全部文章类内容 | 构建 |
| Open Graph | title/description/url/image 齐全 | SeoHead 组件 |
| 图片 ALT | SVG 图形均有 aria-label 或 title | 组件内 |
| 发布时间 / 更新时间 / 核实日期 | 真实记录，仅实质修改才更新 | frontmatter |

## 四、结构化数据策略

| 页面类型 | Schema |
|---|---|
| 全站 | Organization（含 disambiguatingDescription 声明非官方）、WebSite（含 SearchAction） |
| 首页 / 栏目页 | WebPage / CollectionPage + ItemList |
| 文章 / 教程 / 百科 / 诊断 | Article + BreadcrumbList |
| 品牌档案 | ProfilePage + Organization（含「非该品牌官方」声明） |
| 客户端档案 | SoftwareApplication（不声称是官方发布渠道） |
| 专题页 / 对比页 | WebPage + Article + BreadcrumbList |
| 有真实问答的页面 | FAQPage（问题必须在正文中真实回答过） |

**明确不做**：不生成 Review、AggregateRating、虚构评分；不把推广站标为品牌官方运营者；
不为结构化数据批量堆砌问答。

## 五、GEO / AEO 实施要点

1. **Answer-First**：每篇专题与品牌页前 2–4 句直接给结论。
2. **实体一致**：品牌名、套餐名、价格、兼容状态在全站使用同一份数据源，避免不同页面对不上。
3. **条件化结论**：「在 X 条件下适合」「资料未提供 Y，因此不能判断」。
4. **来源与日期**：数值必须带资料来源、资料日期与证据状态。
5. **可被静态抓取**：核心正文与数据表全部是 HTML，不依赖 JS 渲染。
6. **自然语言问题覆盖**：`geo-questions.json` 已收录 300+ 条问答对，与页面正文一致。

## 六、内链策略

- 一级栏目 ↔ 二级专题：每个栏目首页列出全部专题。
- 专题 → 数据表 → 品牌档案：专题页尾自动挂载数据组件，表格内品牌名链接到档案。
- 品牌档案 → 相关评测 / 套餐指南 / 兼容性页 / 测速报告 / 同价位参考。
- 教程 ↔ 百科：教程解决操作，百科解释机制，互相引用。
- 诊断 → 客户端 / 订阅专题 / 兼容性工具。
- 工具页 → 结果中的品牌档案与价格中心。

内链数据由 `scripts/seo/generate-maps.mjs` 生成 `internal-link-map.json`，并输出孤儿页面清单。

## 七、关键词归属（防止自我竞争）

| 关键词类型 | 承接页面 |
|---|---|
| Clash订阅 / 订阅推荐 | `/` 与 `/subscription/`、`/subscription/recommend/` |
| Clash机场 / 机场推荐 | `/recommend/`、`/recommend/clash/` |
| Clash Verge Rev | `/clients/clash-verge-rev/` + 三篇教程 |
| 客户端下载 | `/clients/{platform}/` |
| 品牌词 | `/brands/{slug}/` |
| 品牌评价词 | `/brands/{slug}/review/` |
| 套餐 / 价格词 | `/pricing/*` |
| 楼问题词 | `/diagnostics/*` |

同一主关键词只由一个页面承担。`keyword-research.csv` 与 `keyword-url-map.csv` 记录全部归属，
`content-gap-report.md` 自动列出重复关键词。

## 八、没有做的事（避免误导）

- 不展示虚构搜索量、竞争度、流量预测。
- 不承诺排名、收录、引用。
- 不做同义关键词的重复页面（年份变体、同义词、轻微标题差异）。
- 不做关键词堆砌式 FAQ 或结构化数据。
- 不在没有真实数据时展示流量或转化报表。

## 九、上线后的反馈闭环

1. 接入 Google Search Console 与 Bing Webmaster Tools。
2. 按「有曝光低点击」「排名 5–20 位的机会词」「查询词与落地页不匹配」三类导出数据。
3. 用 `scripts/seo/generate-maps.mjs` 的缺口报告对比，决定是改写既有页还是新建页。
4. 只有具备独立信息增量时才新建页面；否则合并进既有权威页。
5. 价格与套餐每季度复核一次，复核后更新「最近更新」与「核实日期」。
