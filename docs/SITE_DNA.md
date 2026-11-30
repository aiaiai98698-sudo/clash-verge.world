# SITE_DNA

## 设计主题

**White Knowledge Workspace × Network Observatory**
简白科技知识工作台 × 专业网络数据实验室。

站点整体是一张白纸工作台：细线分隔、编号章节、等宽数字、克制的强调色。数据类内容切换到深蓝色的观测面板（Observatory），像网络运维控制台而不是 VPN 广告页。

## 设计立场

1. **不做营销海报。** 没有大幅渐变、霓虹光效、夸张描边、悬浮 3D 卡片。
2. **信息密度优先。** 中文正文行高 1.78–1.9，表格紧凑，页面用编号与栏目标签建立阅读节奏。
3. **证据可视化。** 数据状态用状态点、徽标与细色条表达，而不是 ✅❌ emoji。
4. **两种语境。** 白底用于阅读与决策，深蓝底用于数据与观测。深色面板始终带网格底纹，暗示「仪表」语境。

## 色彩令牌

| 用途 | 变量 | 值 |
|---|---|---|
| 页面背景 | `--bg` | `#F5F7FA` |
| 内容背景 | `--surface` | `#FFFFFF` |
| 主文字 | `--ink` | `#0F172A` |
| 次级文字 | `--muted` | `#64748B` |
| 主强调 | `--accent` | `#2563EB` |
| 辅助强调 | `--accent-2` | `#0891B2` |
| 边框 | `--line` | `#E2E8F0` |
| 正常状态 | `--ok` | `#10B981` |
| 待核实状态 | `--warn` | `#D97706` |
| 异常状态 | `--bad` | `#DC2626` |
| 数据实验室背景 | `--lab-bg` | `#142338` |
| 实验室线条 | `--lab-line` | `#2A3F5C` |

品牌识别色单独存在品牌数据里（每个品牌一个 accent），用于图表与品牌标识，不与站点主色冲突。

## 字体

不加载网络字体，全部使用系统字体栈，保证中文渲染一致与首屏速度。

- 正文/标题：`system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", ...`
- 数据/编号/代码：`ui-monospace, "SFMono-Regular", "JetBrains Mono", "Cascadia Mono", Consolas, ...`

中文场景下自托管西文字体收益很低、代价是额外请求与 FOUT，因此明确放弃。

## 版式系统

- 容器：常规 1200px，宽版 1320px，窄版 760px。
- 标题层级：display → h1 → h2 → h3，字距依次收紧（-0.022em → -0.005em）。
- 章节头（`.sec-head`）统一带英文编号（`Section 05 / Pricing`），形成工作台的「分区标签」感。
- 数据展示统一用等宽数字（`.mono` / `.num`）与表格右对齐。

## 标志与识别

站点标识为用户提供的圆形渐变徽标：粉紫到蓝紫的圆形底，中央是白色猫头剪影。作为品牌头像使用，表示「订阅实验室」这个编辑身份，不对应任何客户端或机场品牌。

标识处理方式：先按非白像素裁出正方形，再套圆形透明遮罩（`scripts/seo/make-logo.py`），导出多尺寸：

| 文件 | 用途 |
|---|---|
| `public/logo.png` (512) | 主标识、PWA 图标 |
| `public/logo-96.png` | 页头 / 页脚展示（32–34px 显示） |
| `public/favicon-32.png` / `favicon-192.png` | 浏览器标签、Android |
| `public/favicon.ico` | 16 / 32 / 48 多尺寸，兼容旧浏览器 |
| `public/apple-touch-icon.png` (180) | iOS 主屏，白底圆角方（避免透明区域被填黑） |
| `public/site.webmanifest` | PWA 图标与主题色 |

品牌标识（`BrandLogo`）是另一套东西：由品牌名生成双字/双字母缩影，配品牌识别色与描边，不使用任何真实商标。站点标识与品牌标识在视觉上刻意区分，避免读者误以为本站是某个品牌的官方站。

## 组件清单

- 布局：Header（桌面 Mega Menu + 移动抽屉）、Footer（四栏知识导航 + 商业披露）、PageHead（页头带面包屑与元数据）、Breadcrumbs、SectionHead
- 品牌：BrandLogo、BrandCard、StatusBadge、AffiliateCTA
- 图表：BenchmarkPanel（Performance Monitoring Report）、AvailabilityMatrix（Service Availability Matrix）、CompatibilityMatrix（Client Compatibility Matrix）、RouteDiagram（Network Path Observatory）
- 价格：PlanTable、RankTable
- 工具：8 个本地运算工具（选择器、预算、流量、对比、兼容性、格式识别、年付比较、一次性决策）
- 内容：ArticleLayout（带目录与翻页）、TopicLayout（带要点与数据附录）、SectionHub、SimplePage

## 交互与可访问性

- 全部交互可用键盘操作；Mega Menu 通过 `:hover` 与 `:focus-within` 同时可用。
- 焦点样式统一为 2px 强调色描边 + 偏移。
- 支持 `prefers-reduced-motion`，关闭所有动画。
- 表格均带 `<caption>`，图表均带 `aria-label`，深色面板保持 WCAG AA 对比度。
- 表单控件均有显式 `<label>`，工具结果区域使用 `aria-live="polite"`。

## 响应式策略

移动优先断点，关键拐点：`560px`（单列）、`760px`（双列折叠）、`900–1000px`（侧栏隐藏）、`1180px`（导航压缩）。
表格在窄屏横向滚动并保留首列粘性（兼容性矩阵）。

## 反模式清单（明确禁止）

- ❌ 大面积紫蓝渐变、发光边框、「AI 感」玻璃拟态
- ❌ 彩色 emoji 当图标使用
- ❌ 三列等宽「功能卡片」堆叠式首页
- ❌ 深色黑客风（纯黑 + 荧光绿）
- ❌ 满屏动画与视差
- ❌ 用图片承载关键数据（数据必须有 HTML 表格）
