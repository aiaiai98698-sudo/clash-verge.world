# KEYWORD_MAP

关键词归属表。生成源：`scripts/seo/generate-maps.mjs` → `src/data/keywords/generated/`。

**重要说明**：本站没有接入任何关键词工具，因此**不提供搜索量、竞争度、CPC 或流量预测**。
本表只记录「一个搜索意图由哪个 URL 承担」，以及优先级判断。

## 一、优先级定义

| 级别 | 含义 | 本站示例 |
|---|---|---|
| S | 核心垂直主题与商业实体，直接决定站点定位 | Clash 订阅、Clash 机场、Clash Verge Rev、光速云 |
| A | 商业决策与细分需求，转化价值高 | 性价比机场、月付机场、不限时机场、第三方订阅机场 |
| B | 客户端、技术与问题型搜索，构成流量基本盘 | Mihomo、FlClash、Shadowrocket、TUN、DNS、VLESS、IEPL |
| C | 关联与探索主题，用于扩展 | VPN、加速器、流媒体、跨设备网络 |

## 二、URL 归属矩阵（一级）

| 搜索意图 | 承接 URL | 说明 |
|---|---|---|
| Clash订阅（品牌词） | `/` | 首页承接站点主词 |
| 订阅知识与选择 | `/subscription/` | 栏目首页 |
| 客户端下载与选择 | `/clients/` | 按系统分六个专题 |
| 客户端 × 格式 × 协议 | `/clients/matrix/` | 兼容性总表（新增） |
| 内容更新记录 | `/changelog/` | 数据与口径变更留痕 |
| 机场推荐 | `/recommend/` | 按条件分十个专题 |
| 品牌实体 | `/brands/` + `/brands/{slug}/` | 栏目页 + 32 个档案 |
| 套餐与价格 | `/pricing/` | 三类榜单 |
| 教程与操作 | `/guides/` | 22 篇教程 |
| 概念解释 | `/knowledge/` | 14 篇百科 |
| 数据与测速 | `/lab/` | 8 个专题 + 16 份单品牌报告 |
| 故障排查 | `/diagnostics/` | 3 个专题 + 10 篇文章 |
| 决策工具 | `/tools/` | 8 个本地工具 |

## 三、S 级关键词与唯一承接页

| 关键词 | 承接 URL | 页面类型 |
|---|---|---|
| Clash订阅 | `/` | 首页 |
| Clash订阅推荐 | `/subscription/recommend/` | 专题 |
| Clash机场 | `/recommend/` | 栏目 |
| Clash机场推荐 | `/recommend/clash/` | 专题 |
| Clash Verge Rev | `/clients/clash-verge-rev/` | 客户端档案 |
| Clash Verge Rev 下载 | `/guides/clash-verge-rev-install/` | 教程 |
| Clash Verge Rev 订阅 | `/guides/clash-verge-rev-subscription/` | 教程 |
| Clash客户端 | `/clients/` | 栏目 |
| 光速云 | `/brands/guangsuyun/` | 品牌档案 |
| 光速云评测 | `/brands/guangsuyun/review/` | 评测 |
| 光速云套餐 | `/pricing/guangsuyun-plans/` | 套餐指南 |
| 光速云 Clash 兼容性 | `/brands/guangsuyun/clash/` | 兼容性专题 |

## 四、A 级关键词与承接页

| 关键词 | 承接 URL |
|---|---|
| 性价比机场 | `/recommend/value/` |
| 低预算机场 | `/recommend/budget/` |
| 月付机场 | `/recommend/monthly/` |
| 年付机场 | `/recommend/yearly/` |
| 不限时机场 | `/recommend/unlimited/` |
| 多设备机场 | `/recommend/multi-device/` |
| 专属客户端机场 | `/recommend/proprietary/` |
| AI 办公机场 | `/recommend/ai/` |
| 第三方订阅 | `/subscription/third-party/` |
| 综合机场推荐 | `/recommend/comprehensive/` |
| 月付套餐 | `/pricing/monthly/` |
| 年付套餐 | `/pricing/yearly/` |
| 一次性流量套餐 | `/pricing/onetime/` |
| 单位流量成本 | `/pricing/unit-cost/` |
| 机场优惠码 | `/pricing/coupons/` |

## 五、B 级关键词分布

| 主题 | 承接页 |
|---|---|
| Mihomo / Clash 配置差异 | `/guides/clash-vs-mihomo-config/`、`/knowledge/what-is-clash/` |
| Clash 订阅格式 | `/subscription/formats/`、`/knowledge/subscription-formats-compare/` |
| VLESS / Trojan / Hysteria 2 | `/knowledge/vless-protocol/`、`/knowledge/trojan-protocol/`、`/knowledge/hysteria2-protocol/` |
| IEPL / IPLC | `/knowledge/iepl-ipld-difference/`、`/lab/routes/` |
| TUN 模式 | `/guides/clash-verge-rev-tun/`、`/knowledge/tun-mode-explained/` |
| DNS | `/knowledge/dns-in-proxy/`、`/diagnostics/dns-resolution-failed/` |
| 各平台客户端 | `/clients/windows/` 等六个专题 + 24 个客户端档案 |
| 订阅失效 / 超时 | `/diagnostics/` 系列文章 |

## 六、关键词边界规则

1. 一个主关键词只对应一个页面（详见 `content-gap-report.md` 的重复检测）。
2. 同义词合并到同一页，不为「Clash订阅」「Clash 订阅」「clash订阅」分别建页。
3. 不建年份变体页（2025/2026 版）。
4. 品牌词与品牌评价词分开：`/brands/{slug}/` 与 `/brands/{slug}/review/`。
5. 品类词与品牌词分开：`/recommend/clash/` 不堆具体品牌名做主关键词。
6. 列表页不做长尾词，长尾交给具体文章。

## 七、数据文件

| 文件 | 内容 |
|---|---|
| `keyword-research.csv` | 每个页面的主关键词、意图、优先级、URL、类型、状态 |
| `keyword-url-map.csv` | 关键词 → URL 映射 |
| `keyword-priority.json` | 按 S/A/B/C 分组的页面清单 |
| `search-intent-map.json` | 按 intent 分组的页面清单 |
| `geo-questions.json` | 全部页面 FAQ 问答对（约 300 条） |
| `internal-link-map.json` | 每个页面的出站内链 |
| `entity-relationships.json` | 品牌、客户端、套餐之间的实体关系 |
| `docs/content-gap-report.md` | 覆盖缺口、重复关键词、孤儿页面 |

## 八、后续扩展原则

只有在满足以下条件时才新建页面：

1. 有明确的独立搜索意图，且现有页面无法自然承接。
2. 能提供独立的信息增量（新数据、新对比维度、新排查路径）。
3. 有足够的一手资料支撑，不需要编造。

否则应改写既有页面，而不是增加同义 URL。
