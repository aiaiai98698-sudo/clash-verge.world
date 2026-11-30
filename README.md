<div align="center">

<img src="docs/images/readme-logo.png" width="88" height="88" alt="Clash订阅 标识" />

# Clash订阅 · Clash Subscription Lab

**中文 Clash 订阅知识库与网络服务决策中心**

只回答一个问题：**你的客户端，能不能用这个订阅。**

[![Astro](https://img.shields.io/badge/Astro-5.18-FF5D01?logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Search](https://img.shields.io/badge/search-Pagefind-2C3440)](https://pagefind.app)
[![Pages](https://img.shields.io/badge/pages-218-2563EB)](#内容结构)
[![QA](https://github.com/aiaiai98698-sudo/clash-verge.world/actions/workflows/qa.yml/badge.svg)](https://github.com/aiaiai98698-sudo/clash-verge.world/actions/workflows/qa.yml)

[站点](https://clash-verge.world) · [QA 报告](docs/QA_REPORT.md) · [数据审计](docs/DATA_AUDIT.md) · [部署说明](docs/DEPLOYMENT.md)

</div>

![站点首页](docs/images/readme-home.png)

---

## 这是什么

一个**独立第三方**的 Clash 订阅知识库与机场资料站。它不卖订阅、不提供代理服务，也不是 Clash、Clash Verge Rev、Mihomo 或任何机场的官方网站。

大多数「机场推荐」页面按价格排一张表，再给每个品牌配一句评价。问题在于那张表里混着三种不可比的计费口径（每月重置流量 / 年付折算价 / 一次性总量），而读者最关心的「我的客户端能不能用」通常一个字都没写。

这个站反过来组织：

| 差异化 | 做法 |
|---|---|
| **兼容性优先** | 先判断订阅格式、客户端内核、协议、机场政策四层，再谈价格 |
| **证据分级** | 每个事实字段带状态：已核实 / 资料记载 / 品牌自述 / 用户提供的记录 / 编辑计算 / 待核实 / 资料冲突 / 已归档 |
| **口径分离** | 月付、年付、一次性分三张榜；只给折算价、没有应付总额的品牌单独成表 |
| **拒绝虚构** | 没有独立实测就不写「实测」；测速记录标注 `reported / unverified` 并列出缺失条件 |

## 内容结构

| 栏目 | 入口 | 内容 |
|---|---|---|
| Clash 订阅 | `/subscription/` | 7 个专题：订阅格式、第三方订阅、管理、安全、免费风险 |
| 客户端 | `/clients/` | 24 个客户端档案 + 6 个平台专题 + [格式与协议总表](/clients/matrix/) |
| 机场推荐 | `/recommend/` | 10 个按场景划分的专题，不设排行榜 |
| 品牌实验室 | `/brands/` | 32 个品牌档案、10 篇评测、9 篇对比、运营档案、优惠资料 |
| 套餐价格 | `/pricing/` | 月付 / 年付 / 一次性三列榜、单位成本、价格历史 |
| 教程 | `/guides/` | 22 篇教程；`/knowledge/` 14 篇概念百科 |
| 数据实验室 | `/lab/` | 测速记录、AI 与流媒体矩阵、测试方法、来源与证据 |
| 诊断与风险 | `/diagnostics/` | 3 个风险专题 + 10 篇故障排查 |
| 实用工具 | `/tools/` | 8 个纯浏览器本地运算的决策工具 |

合计 **218 个静态页面**、101 个内容页面、32 个品牌档案、231 条套餐记录、24 个客户端实体、16 份单品牌测速报告。

## 数据口径（引用本站内容前请先读）

- 品牌、套餐、测速与 AI/流媒体资料来自用户提供的推广资料文件（收录 2026-11-30），**除特别标注外均非独立实测**。
- 测速数值为文字记录：资料日期 2026-10-19，原文标注「非晚高峰」，状态 `reported / unverified`；测试工具、设备、丢包率与测试次数未提供，因此不用于性能排名。
- 价格为**资料记载价**，资料本身标注「现行价格待核实」。
- 缺口写「待核实」，冲突保留双方记录并登记在 [BRAND_DATA_CONFLICTS.md](docs/BRAND_DATA_CONFLICTS.md)。
- 推广关系（第一主推：光速云）在页面显著位置披露，不影响资料口径与限制说明。

## 技术栈

- **Astro 5** 静态输出，正文页几乎零 JS；交互按需内联
- **TypeScript strict** + Astro Content Collections，Schema 校验在构建期失败
- **Pagefind** 中文全文搜索（构建期生成索引，浏览器本地查询）
- **数据层即事实源**：品牌、套餐、兼容性、来源全部是带类型的 TS 数据，页面不硬编码事实
- 图表全部为服务端渲染的 HTML/SVG，不引入图表库
- 部署为纯静态文件 + Apache `.htaccess`（HTTPS、域名规范、缓存、压缩、安全头）

## 快速开始

```bash
npm install
npm run dev        # 开发服务器 http://localhost:4321
npm run build      # 构建 + 生成 Pagefind 索引 → dist/
npm run preview    # 预览构建产物
```

> `npm run build` 会先 `astro build` 再 `pagefind --site dist`。搜索索引只在构建后生成，因此 `dev` 模式下搜索页不可用属预期。

## 目录结构

```
src/
  data/       单一事实源：brands/、clients/、evidence/、changelog.ts、keywords/
  lib/        视图数据、榜单计算、SEO 与结构化数据、工具数据
  components/ layout / brand / charts / pricing / topics / seo
  layouts/    BaseLayout、ArticleLayout、TopicLayout、ToolLayout、SimplePage
  content/    guides、knowledge、diagnostics、comparisons、reviews、topics（按栏目分目录）
  pages/      路由；clients/matrix、changelog、sitemap、search 等
  styles/     global.css：设计令牌与基础样式（手写，无 UI 框架）
public/       robots.txt、llms.txt、favicon 套装、站点标识、.htaccess
scripts/      validation/、seo/、audit/、qa/、indexnow/
docs/         设计、架构、数据审计、冲突登记、SEO、内容矩阵、QA、部署
```

## 数据与内容维护

```bash
# 改品牌 / 套餐 / 客户端
#   src/data/brands/*.ts、src/data/clients/clients.ts

# 改文章
#   src/content/{guides,knowledge,diagnostics,comparisons,reviews}/*.md
#   src/content/topics/{section}/*.md

npm run validate:data     # 1461 项数据断言：唯一性、七档套餐、测速数值、推广入口
npm run topics:normalize  # 专题按栏目归位
npm run build
npm run validate:links    # 站内链接可达性
npm run audit:seo         # title / description / canonical / h1 / sitemap
npm run seo:maps          # 重新生成关键词、实体、内链数据与缺口报告
```

## 校验与 QA

| 脚本 | 作用 |
|---|---|
| `npm run validate:data` | 品牌、套餐、客户端、推广链接的硬性约束 |
| `npm run validate:links` | 全站站内链接与 sitemap 一致性 |
| `npm run audit:seo` | 页面级 SEO 基础审计 |
| `npm run qa:functional` | 真实浏览器交互断言（品牌库筛选、工具、搜索、移动端菜单，16 项） |
| `npm run qa:responsive` | 390 / 768 / 1024 / 1440 四宽度横向溢出检测 + 截图 |
| `npm run qa:assets` | 标识、favicon、manifest 与 head 引用一致性 |
| `npm run qa:batch-a` | llms.txt、AI 爬虫规则、Dataset/HowTo、工具数据外置等产物断言（13 项） |
| `npm run audit:urls` | 客户端官方入口可达性核验 |
| `npm run qa` | 串起数据校验 → 构建 → 链接 → SEO → 关键词数据 |

最近一次全流程：数据断言 1461 项通过、218 页链接全通、SEO 审计 218/218、功能验证 16/16、批次 A 断言 13/13。

## 更多截图

| 品牌库（筛选与排序） | 品牌档案（含测速面板） |
|---|---|
| ![品牌库](docs/images/readme-brand-library.png) | ![品牌档案](docs/images/readme-brand-profile.png) |

| 客户端 × 格式 × 协议总表 | 横评（6 个品牌一次对比） |
|---|---|
| ![兼容性总表](docs/images/readme-matrix.png) | ![横评](docs/images/readme-comparison.png) |

## 文档

| 文件 | 内容 |
|---|---|
| [SITE_DNA.md](docs/SITE_DNA.md) | 设计主题、色彩与字体令牌、组件清单、反模式 |
| [SITE_ARCHITECTURE.md](docs/SITE_ARCHITECTURE.md) | 技术栈、目录、数据流、路由约定、构建与校验脚本 |
| [DATA_AUDIT.md](docs/DATA_AUDIT.md) | 来源清单、结构化结果、去重与版本识别、事实边界 |
| [BRAND_DATA_CONFLICTS.md](docs/BRAND_DATA_CONFLICTS.md) | 冲突登记：1 项已归档 + 6 项未解决 |
| [SEO_STRATEGY.md](docs/SEO_STRATEGY.md) | 页面级 SEO、结构化数据、GEO/AEO、内链策略 |
| [KEYWORD_MAP.md](docs/KEYWORD_MAP.md) | 关键词归属与边界规则（不含虚构搜索量） |
| [CONTENT_MATRIX.md](docs/CONTENT_MATRIX.md) | 三级内容矩阵、决策阶段覆盖、更新机制 |
| [QA_REPORT.md](docs/QA_REPORT.md) | 构建与验收报告、响应式巡检、已知限制、上线前待办 |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Apache 部署、`.htaccess` 行为、上线验证清单 |

## 部署

```bash
npm run build
rsync -av --delete dist/ user@host:/var/www/clash-verge.world/
```

`dist/` 内含 `robots.txt`、`llms.txt`、`sitemap-index.xml`、`rss.xml`、`pagefind/` 与 `.htaccess`（隐藏文件也要上传）。详细步骤与 15 项上线验证见 [DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 免责声明

- 本站为独立第三方内容站，与 Clash、Clash Verge Rev、Mihomo 项目及所列机场服务商**无隶属关系**。
- 内容仅供参考，不构成服务承诺。品牌与套餐信息以服务商页面为准。
- 本站不提供账号、订阅、客户端安装包或任何代理服务；不代理售后。
- 请遵守所在地法律法规与所用服务条款。

## 联系

Telegram [@XXFF555333](https://t.me/XXFF555333) · 站点 <https://clash-verge.world> · 内容许可与使用条件见 [服务条款](https://clash-verge.world/terms/)
