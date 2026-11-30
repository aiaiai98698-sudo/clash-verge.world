# 文章批次清单

每篇文章：文件写入指定目录，文件名 = slug + `.md`，frontmatter 与正文严格遵守 `docs/CONTENT_BRIEF.md`。
`related` 字段填写同批次或相邻批次的真实 slug。

---

## 批次 A：教程（客户端与订阅操作）→ `src/content/guides/`

| # | slug | 建议 title | 主关键词 | cluster | 备注 |
|---|---|---|---|---|---|
| A01 | clash-verge-rev-install | Clash Verge Rev 下载安装完整教程 | Clash Verge Rev 下载 | clients | platform: Windows；讲清官方项目与本站无关、架构区分、首次启动 |
| A02 | clash-verge-rev-subscription | Clash Verge Rev 订阅导入与更新方法 | Clash Verge Rev 订阅 | clients | platform: Windows；订阅地址、更新、多订阅切换 |
| A03 | clash-verge-rev-tun | Clash Verge Rev TUN 模式什么时候需要开 | Clash Verge Rev TUN 模式 | clients | platform: Windows；TUN vs 系统代理的边界 |
| A04 | shadowrocket-subscription | Shadowrocket 导入 Clash 订阅教程 | Shadowrocket 导入订阅 | clients | platform: iOS；付费应用、订阅格式差异 |
| A05 | android-clash-client | 安卓 Clash 客户端怎么选 | 安卓 Clash 客户端 | clients | platform: Android；Mihomo 系 vs sing-box 系 |
| A06 | ios-proxy-client-selection | iOS 代理客户端怎么选 | iOS Clash 客户端 | clients | platform: iOS；Shadowrocket / Stash / QX / Surge 取舍 |
| A07 | macos-client-install | macOS 客户端安装与架构选择 | macOS Clash 客户端 | clients | platform: macOS；Intel vs Apple Silicon |
| A08 | linux-client-install | Linux 客户端安装方式对比 | Linux Clash 客户端 | clients | platform: Linux；DEB/RPM/AppImage、无桌面方案 |
| A09 | openwrt-transparent-proxy | OpenWrt 透明代理配置要点 | OpenWrt 透明代理 | clients | platform: OpenWrt；固件版本、架构、防火墙依赖 |
| A10 | mihomo-party-status | Mihomo Party 维护状态与迁移思路 | Mihomo Party | clients | 必须写清资料要求单独关注维护状态，不称其为当前首选 |
| A11 | clash-for-windows-history | Clash for Windows 停止维护后怎么迁移 | Clash for Windows | clients | 历史客户端，写迁移路径，不称其为最新版 |

## 批次 B：教程（订阅与决策）→ `src/content/guides/`

| # | slug | 建议 title | 主关键词 | cluster | 备注 |
|---|---|---|---|---|---|
| B01 | subscription-format-basics | Clash 订阅链接是什么格式 | Clash 订阅链接格式 | subscription | YAML / Base64 / 节点链接三种形态 |
| B02 | check-compatibility-before-buying | 购买机场前如何确认客户端兼容性 | 机场 Clash 兼容性 | subscription | 四个确认动作，本站兼容性表怎么读 |
| B03 | subscription-link-failure | 订阅链接失效的原因与处理 | Clash 订阅失效 | subscription | 区分过期、限流、域名变更、客户端问题 |
| B04 | free-subscription-risks | 免费 Clash 订阅的风险有哪些 | 免费 Clash 订阅 | security | 隐私、劫持、节点稳定性、责任边界 |
| B05 | proprietary-vs-third-party | 专属客户端与第三方订阅的区别 | 专属客户端 | subscription | 迁移成本、退出成本、兼容性 |
| B06 | manage-subscription-credentials | 订阅凭据的安全管理 | 订阅链接安全 | security | 泄露后果、分享风险、轮换 |
| B07 | clash-vs-mihomo-config | Clash 配置与 Mihomo 配置的区别 | Clash 与 Mihomo 区别 | subscription | 内核演进、字段差异、兼容性 |
| B08 | estimate-monthly-traffic | 机场月流量怎么估算 | 机场流量估算 | pricing | 按场景给区间，不虚构统计 |
| B09 | annual-vs-monthly-plan | 机场年付还是月付 | 机场年付还是月付 | pricing | 折算方法、锁定风险、何时适合年付 |
| B10 | multi-device-subscription | 多设备订阅怎么管理 | 多设备机场订阅 | subscription | 同订阅多端、设备限制、并发 |
| B11 | clash-rule-policy-group | Clash 规则与策略组基础 | Clash 策略组 | network | 规则匹配顺序、策略组类型 |

## 批次 C：概念百科 → `src/content/knowledge/`

| # | slug | 建议 title | 主关键词 | cluster |
|---|---|---|---|---|
| C01 | what-is-clash | Clash 是什么：从规则代理到订阅生态 | Clash 是什么 | knowledge |
| C02 | what-is-clash-subscription | Clash 订阅是什么 | Clash 订阅是什么 | subscription |
| C03 | subscription-and-airport | Clash 订阅与机场是什么关系 | Clash 订阅与机场 | subscription |
| C04 | subscription-formats-compare | Clash YAML、Base64 与节点链接的区别 | Clash 订阅格式 | subscription |
| C05 | vless-protocol | VLESS 协议是什么 | VLESS 协议 | network |
| C06 | trojan-protocol | Trojan 协议是什么 | Trojan 协议 | network |
| C07 | hysteria2-protocol | Hysteria 2 协议是什么 | Hysteria 2 | network |
| C08 | iepl-ipld-difference | IEPL 与 IPLC 专线的区别 | IEPL IPLC 区别 | network |
| C09 | tun-mode-explained | TUN 模式是什么、怎么工作 | TUN 模式 | network |
| C10 | proxy-group-types | Clash 策略组有哪些类型 | Clash 策略组 | network |
| C11 | dns-in-proxy | 代理中的 DNS 是怎么解析的 | 代理 DNS | network |
| C12 | node-region-selection | 机场节点地区怎么选 | 机场节点地区 | network |
| C13 | bandwidth-and-latency | 带宽与延迟分别意味着什么 | 机场带宽延迟 | network |
| C14 | subscription-conversion-risks | 订阅转换的风险 | 订阅转换 | security |

## 批次 D：故障诊断 → `src/content/diagnostics/`

| # | slug | 建议 title | 主关键词 | layer | symptom |
|---|---|---|---|---|---|
| D01 | subscription-fetch-failed | 订阅拉取失败怎么排查 | Clash 订阅拉取失败 | 订阅 | 客户端提示下载订阅失败或地址不可用 |
| D02 | config-parse-error | 配置解析错误怎么处理 | Clash 配置解析失败 | 格式 | 导入配置时报 YAML 语法或字段错误 |
| D03 | node-timeout | 节点超时怎么一步步定位 | Clash 节点超时 | 节点 | 测速面板全部或多数节点超时 |
| D04 | dns-resolution-failed | DNS 解析失败怎么办 | 代理 DNS 解析失败 | DNS | 能连上但域名打不开 |
| D05 | tun-not-working | TUN 模式不生效怎么检查 | Clash TUN 不生效 | 客户端 | 开了 TUN 但部分程序仍不走代理 |
| D06 | client-cannot-start | 客户端无法启动怎么排查 | Clash 客户端打不开 | 客户端 | 双击无响应、闪退、端口被占用 |
| D07 | slow-speed | 代理速度慢怎么判断原因 | 机场速度慢 | 网络 | 延迟正常但下载慢 |
| D08 | subscription-expired | 订阅到期与流量耗尽怎么确认 | 机场订阅到期 | 服务商 | 显示已到期或流量用尽 |
| D09 | airport-risk-signals | 机场风险信号怎么识别 | 机场跑路征兆 | 服务商 | 需要中性、有事实边界的表述 |
| D10 | refund-and-support | 退款与售后沟通怎么做 | 机场退款 | 服务商 | 不承诺任何商家的退款政策 |

## 批次 E：品牌对比 → `src/content/comparisons/`

`brands` 字段必须使用真实品牌 slug。所有品牌事实必须来自 `src/data/brands/`。

| # | slug | 建议 title | 主关键词 | brands |
|---|---|---|---|---|
| E01 | guangsuyun-vs-xiaoming | 光速云与小明 Cloud 对比：价格结构与兼容性差异 | 光速云 小明Cloud 对比 | guangsuyun, xiaoming |
| E02 | guangsuyun-vs-muguang | 光速云与暮光加速对比 | 光速云 暮光加速 对比 | guangsuyun, muguang |
| E03 | guangsuyun-vs-feimao | 光速云与飞猫云对比：第三方订阅还是专属客户端 | 光速云 飞猫云 对比 | guangsuyun, feimao |
| E04 | muguang-vs-feimao | 暮光加速与飞猫云对比 | 暮光加速 飞猫云 | muguang, feimao |
| E05 | monthly-vs-yearly-airport | 月付机场与年付机场对比 | 月付机场 年付机场 | guangsuyun, muguang |
| E06 | clash-ready-vs-proprietary | Clash 兼容机场与专属客户端机场对比 | Clash 兼容机场 | guangsuyun, yinxingren |
