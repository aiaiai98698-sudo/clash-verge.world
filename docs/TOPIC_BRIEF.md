# 二级专题页撰写规范（TOPIC_BRIEF）

二级专题页是每个一级导航下的支柱页面。它们不是列表页，而是**有独立观点的决策指南**。

## 文件位置

`src/content/topics/{slug}.md`，文件名必须等于分配给你的 slug。

## Frontmatter（严格按此顺序与字段名，不能增减）

```markdown
---
title: "Clash 订阅推荐：先看客户端能不能用，再谈价格"
description: "按客户端兼容性、订阅格式、套餐结构与付费周期筛选 Clash 订阅，给出可执行的判断顺序与常见误区。"
keyword: "Clash 订阅推荐"
cluster: "recommend"
intent: "commercial"
priority: "S"
pubDate: 2026-11-12
verifiedDate: 2026-11-30
section: "recommend"
order: 1
tags: ["Clash 订阅", "推荐"]
related: ["clash-verge-rev-install"]
keyPoints:
  - "先确认订阅格式与客户端内核是否匹配，再比较价格。"
  - "月付、年付与一次性流量的 GB 口径不同，不能直接横比。"
  - "资料记载价不等于实时价，下单前需在服务商页面复核。"
faq:
  - q: "Clash 订阅和机场订阅是一回事吗？"
    a: "在实际使用中通常是同一件事：机场把节点配置打包成订阅地址，Clash 客户端读取这个地址。严格说订阅是配置文件的分发形式，机场是提供节点的服务商。"
---
```

字段约束：

- `section`：`subscription` / `recommend` / `pricing` / `lab` / `diagnostics`，必须与分配表一致。
- `cluster`：`subscription` / `clients` / `recommend` / `brands` / `pricing` / `knowledge` / `network` / `security` / `diagnostics` 之一，按分配表填写。
- `priority`：`S` / `A` / `B` / `C`。
- `order`：分配表给定的数字。
- `pubDate` 用 2026-11-01 至 2026-11-28 之间错开；`verifiedDate` 一律 `2026-11-30`。
- `keyPoints` 3–5 条，每条一句话，是这一页最重要的判断依据。会显示在页面顶部的「本页要点」区块。
- `faq` 3–5 条，必须是正文里真实回答过的问题。

## 正文规范

- 长度 2500–4000 个中文字符。
- 开头不要复述 title，直接进入问题。第一段要给出这一页的判断框架。
- 4–7 个 `##` 章节。章节之间是递进：现象 → 判断标准 → 具体方法 → 常见错误 → 边界。
- 不要写「本文目录」「总结」这类模板段落。
- **不要手写具体品牌的价格、流量、测速数值**。页面底部会自动追加由数据库生成的表格。
  需要引用数据时写「见本页下方的品牌与套餐表」，不要自己编数字，也不要复制粘贴来源不明的内容。
- 不要出现 emoji、「首先/其次/最后」、「总而言之」、「希望对你有帮助」。
- 不要用「B 不是 X，而是 Y」这类翻案句连续出现。
- 站内链接每篇 2–5 个，只能是下列真实路径。

## 可用的站内链接

一级：`/` `/subscription/` `/clients/` `/recommend/` `/brands/` `/pricing/` `/guides/` `/knowledge/` `/lab/` `/diagnostics/` `/tools/`

工具：`/tools/plan-finder/` `/tools/budget/` `/tools/traffic/` `/tools/brand-compare/` `/tools/compatibility/` `/tools/format-check/` `/tools/billing-compare/` `/tools/onetime-decision/`

品牌：`/brands/{slug}/`，slug 取自 `src/data/brands/` 的 32 个品牌
客户端：`/clients/{slug}/`，slug 取自 `src/data/clients/clients.ts`
教程：`/guides/{slug}/`，知识：`/knowledge/{slug}/`，诊断：`/diagnostics/{slug}/`
专题：`/{section}/{slug}/`（本文列出的这些）

## 事实纪律

- 本站没有独立测速。不得写「我们测试过」「实测显示」。
- 引用测速必须说明：用户提供的文字记录、资料日期 2026-10-19、原文标注非晚高峰、状态 reported/unverified。
- 不得承诺任何品牌的服务质量、AI 平台可用性或退款政策。
- 不确定的信息写「资料未提供」或「待核实」。
- 光速云是本站第一商业主推品牌，提到它时如实说明推广关系，但不要写成「最好的品牌」。

## 完成自检

1. frontmatter 字段齐全、类型正确。
2. 文件名 = 分配 slug。
3. 正文 2500 字符以上。
4. 没有编造的价格、测速、版本号、体验描述。
5. 站内链接都是真实路径。
6. 没有 emoji 与模板化过渡句。
