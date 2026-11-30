# 内容撰写规范（CONTENT_BRIEF）

本文件是所有文章作者的唯一执行规范。写作前必须先读 `docs/SITE_BRIEF.md`（站点定位与 URL 地图）
和本文件，并只在你被分配的批次文件里写文件。

---

## 1. 绝对事实纪律（违反即返工）

1. **禁止编造品牌数据。** 套餐价格、流量、测速数值、节点数量、运营年份、优惠码、推广链接，
   只能引用 `src/data/brands/` 中存在的内容。没写到的一律写「资料未提供」或「待核实」。
2. **禁止冒充实测。** 全站没有本网站的独立测速。不得出现「我实测」「经测试」「我们的测试显示」
   「性能排名第一」这类表述。引用测速必须带限定：*用户提供的文字记录，2026-10-19，原文标注非晚高峰，
   状态 reported/unverified*。
3. **禁止虚构体验与评价。** 不得写「用了三个月很稳定」「客服响应很快」等亲历描述。
4. **禁止虚构客户端版本号、下载文件大小、系统最低版本。** 版本相关表述写「以项目 Releases 页面为准」。
5. **禁止把第三方品牌写成官方。** Clash Verge Rev、Mihomo、sing-box 等均为社区/第三方项目，
   本站与它们没有任何隶属关系，文中必须保持这一距离。
6. **禁止承诺效果。** 不写「保证解锁」「永久可用」「绝对不会被封」。AI 与流媒体可用性一律加限定：
   「受 IP、地区与平台规则影响，不构成稳定可用承诺」。
7. **不确定就写待核实。** 宁可少写一段，也不要补一个看似合理的事实。

## 2. Frontmatter 规范（必须完全符合，否则 build 失败）

```markdown
---
title: "Clash Verge Rev 下载安装与订阅导入完整教程"
description: "从官方项目获取 Clash Verge Rev，区分 Windows 与 macOS 架构，导入 Clash 订阅链接并验证分流生效。"
keyword: "Clash Verge Rev 下载"
cluster: "clients"
intent: "informational"
priority: "S"
pubDate: 2026-11-24
verifiedDate: 2026-11-30
tags: ["Clash Verge Rev", "客户端下载"]
related: ["clash-verge-rev-subscription", "clash-subscription-format"]
platform: "Windows"
clientIds: ["clash-verge-rev"]
faq:
  - q: "Clash Verge Rev 是官方客户端吗？"
    a: "不是。它是社区维护的 Mihomo 图形界面项目，与 Clash 项目本身没有隶属关系，本站也不是其官方网站。"
---

正文从这里开始。
```

字段约束：

- `title` 6–70 字符，唯一，含主关键词，不要堆砌。
- `description` 30–180 字符，独立撰写，不要复述 title。
- `keyword` 一个主关键词，与该页 URL 一一对应，不得与其他文章抢同一关键词。
- `cluster` 取值：`subscription` `clients` `recommend` `brands` `pricing` `knowledge` `network` `security` `diagnostics`。
- `intent` 取值：`informational` `commercial` `transactional` `navigational`。
- `priority` 取值：`S` `A` `B` `C`。
- `pubDate` 使用 2026-11-01 至 2026-11-29 之间的日期，各篇错开；`verifiedDate` 一律 `2026-11-30`。
  如果内容有实质更新再写 `updatedDate`，否则不写。
- `platform` 仅教程类文章使用，取值 `Windows` `macOS` `Android` `iOS` `Linux` `OpenWrt`。
- `clientIds` 引用 `src/data/clients/clients.ts` 里真实存在的 id。
- `faq` 2–4 条，问题必须是你正文里已经真实回答过的问题。**不得为了结构化数据硬凑问答。**
- 文件名必须与分配给你的 slug 完全一致，例如 `clash-verge-rev-install.md`。

## 3. 正文规范

**长度**：正文 2000–3500 个中文字符（不含 frontmatter）。核心文章可到 4000。

**结构**：

1. 开头 2–4 句直接回答问题（Answer-First）。读者读完第一段就应该知道结论。
2. 用 `##` 分 4–7 个章节，章节之间是递进关系，不是并列凑数。
3. 至少一个真实有用的表格、清单或步骤序列。
4. 每篇至少 2 个、最多 6 个站内链接，链接必须是 URL 地图里真实存在的路径，且符合读者下一步需求。
5. 结尾用 `## 相关内容` 列出 2–3 个站内链接。

**不要**：

- 不要用 emoji。
- 不要写「首先/其次/最后」「总而言之」「希望对你有帮助」这类模板过渡。
- 不要写「随着互联网的发展」「在当今数字化时代」这类空话开头。
- 不要堆砌关键词。一个段落里同一个关键词出现两次以上就要改写。
- 不要用「不是……而是……」式的翻案句连续出现。
- 不要写超过 5 行的长段落，中文阅读需要换气。
- 不要写「本文目录」之类的占位内容，目录由模板生成。

**要**：

- 用具体名词和动作。写「在 Clash Verge Rev 的订阅页面粘贴订阅地址，点更新，配置列表出现新的策略组」，
  而不是「进行相应的配置操作」。
- 区分「资料记载」与「已核实」。
- 讲清楚适用条件和例外情况。技术结论几乎都有前提。
- 该说风险就说风险，包括订阅泄露、免费节点风险、透明代理配置失误。

## 4. 站内链接 URL 地图（只允许链接这些路径或其下的详情页）

顶级：

- `/` 首页
- `/subscription/` Clash订阅
- `/clients/` 客户端中心
- `/recommend/` 机场推荐
- `/brands/` 品牌实验室
- `/pricing/` 套餐价格中心
- `/guides/` 教程知识库
- `/knowledge/` 概念百科
- `/lab/` 网络数据实验室
- `/diagnostics/` 诊断与风险
- `/tools/` 实用工具

二级：

- `/subscription/recommend/` `/subscription/formats/` `/subscription/airport-selection/`
  `/subscription/third-party/` `/subscription/management/` `/subscription/security/` `/subscription/free-risks/`
- `/clients/windows/` `/clients/macos/` `/clients/android/` `/clients/ios/` `/clients/linux/` `/clients/openwrt/` `/clients/compare/`
- `/recommend/clash/` `/recommend/comprehensive/` `/recommend/value/` `/recommend/budget/` `/recommend/monthly/`
  `/recommend/yearly/` `/recommend/unlimited/` `/recommend/multi-device/` `/recommend/proprietary/` `/recommend/ai/`
- `/brands/compare/` `/brands/alternatives/` `/brands/operations/` `/brands/deals/` `/brands/library/`
- `/pricing/monthly/` `/pricing/yearly/` `/pricing/onetime/` `/pricing/large/` `/pricing/small/`
  `/pricing/unit-cost/` `/pricing/history/` `/pricing/coupons/` `/pricing/guangsuyun-plans/`
- `/lab/benchmarks/` `/lab/routes/` `/lab/regions/` `/lab/metrics/` `/lab/ai-availability/`
  `/lab/streaming/` `/lab/methodology/` `/lab/sources/`
- `/diagnostics/airport-risk/` `/diagnostics/consumer-rights/` `/diagnostics/service-status/`
- `/tools/plan-finder/` `/tools/budget/` `/tools/traffic/` `/tools/brand-compare/`
  `/tools/compatibility/` `/tools/format-check/` `/tools/billing-compare/` `/tools/onetime-decision/`

详情页：

- 品牌：`/brands/{slug}/`，可选 slug：guangsuyun muguang feimao weifeng dalao xingdaomeng yinxingren xiaoming
  wuyou weitu firefly ermao yuzhou u1s1 lingmao jilian guangnianti yifan sogo kexin sujie shanyue quanqiu
  shandianshu yunjiexian liulian shenxing huanqiu tiziyun lingdong langwang edgenova
- 客户端：`/clients/{slug}/`，可选 slug：clash-verge-rev v2rayn flclash clash-nyanpasu hiddify karing
  clash-mi mihomo-party v2rayng clash-meta-for-android nekobox sing-box shadowrocket stash quantumult-x
  surge streisand potatso oneclick v2raya openclash passwall2 nikki homeproxy
- 教程与知识：`/guides/{slug}/`、`/knowledge/{slug}/`
- 诊断：`/diagnostics/{slug}/`
- 对比：`/brands/compare/{slug}/`

## 5. 完成后自检

逐篇检查：

1. frontmatter 字段齐全、类型正确、无多余字段。
2. 文件名 = 分配 slug。
3. 没有编造事实（重点检查价格、测速、版本号、体验描述）。
4. 站内链接都是真实路径。
5. 正文长度达标。
6. 没有 emoji、没有空话开头、没有关键词堆砌。

写完在回复里列出：文件名、字数、主关键词、引用到的站内链接。
