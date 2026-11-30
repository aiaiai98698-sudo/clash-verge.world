/** 站点全局常量、导航结构与商业配置 */

export const SITE = {
  name: 'Clash订阅',
  nameEn: 'Clash Subscription Lab',
  url: 'https://clash-verge.world',
  locale: 'zh-CN',
  lang: 'zh-CN',
  description:
    '中文 Clash 订阅知识库与网络服务决策中心。整理 Clash Verge Rev、Mihomo 等客户端知识、订阅格式与兼容性、32 个机场品牌档案、套餐价格比较与连接故障排查。',
  shortDescription: 'Clash 订阅知识库与机场决策中心',
  tg: 'XXFF555333',
  tgUrl: 'https://t.me/XXFF555333',
  /** 数据口径的统一表述 */
  dataDate: '2026-11-30',
  /** 全站统一的光速云推广入口 */
  primaryAffiliateUrl: 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y',
  primaryCoupon: 'AMM',
  /** 首发年份 */
  since: 2026,
} as const;

export const BRAND_DISCLOSURE =
  '本站为独立第三方内容站，不是 Clash Verge Rev、Clash、Mihomo 或任何机场服务商的官方网站。部分品牌链接为推广链接，通过链接注册可能为本站带来佣金，这不影响页面中的资料口径与限制说明。';

export const AFFILIATE_SHORT = '含推广链接，通过链接注册可能为本站带来佣金。';

export interface NavChild {
  label: string;
  href: string;
  desc?: string;
}

export interface NavGroup {
  title: string;
  items: NavChild[];
}

export interface NavItem {
  label: string;
  href: string;
  /** 桌面端 Mega Menu 分组 */
  groups?: NavGroup[];
  desc?: string;
}

export const NAV: NavItem[] = [
  {
    label: 'Clash订阅',
    href: '/subscription/',
    desc: '订阅是什么、怎么选、怎么管',
    groups: [
      {
        title: '选择与需求',
        items: [
          { label: 'Clash 订阅推荐', href: '/subscription/recommend/', desc: '按客户端与预算筛品牌' },
          { label: 'Clash 机场选择', href: '/subscription/airport-selection/', desc: '六个判断维度' },
          { label: '第三方订阅', href: '/subscription/third-party/', desc: '哪些机场能导入 Clash' },
        ],
      },
      {
        title: '格式与安全',
        items: [
          { label: '订阅格式知识', href: '/subscription/formats/', desc: 'YAML / Base64 / 节点链接' },
          { label: '订阅管理', href: '/subscription/management/', desc: '更新、轮换、多设备' },
          { label: '订阅安全', href: '/subscription/security/', desc: '凭据泄露与防护' },
          { label: '免费订阅风险', href: '/subscription/free-risks/', desc: '隐私与稳定性代价' },
        ],
      },
    ],
  },
  {
    label: '客户端',
    href: '/clients/',
    desc: '24 个客户端实体，按系统整理',
    groups: [
      {
        title: '按系统找客户端',
        items: [
          { label: 'Windows 客户端', href: '/clients/windows/', desc: 'Mihomo 系为主' },
          { label: 'macOS 客户端', href: '/clients/macos/', desc: '区分 Intel 与 Apple Silicon' },
          { label: 'Android 客户端', href: '/clients/android/', desc: 'Mihomo 与 sing-box 两系' },
        ],
      },
      {
        title: '其它系统',
        items: [
          { label: 'iPhone / iPad 客户端', href: '/clients/ios/', desc: 'App Store 分发为主' },
          { label: 'Linux 客户端', href: '/clients/linux/', desc: 'DEB / RPM / AppImage' },
          { label: 'OpenWrt / 软路由', href: '/clients/openwrt/', desc: '需匹配固件版本' },
          { label: '客户端横向比较', href: '/clients/compare/', desc: '内核、订阅格式、维护状态' },
          { label: '订阅格式与协议总表', href: '/clients/matrix/', desc: '客户端 × 格式 × 协议矩阵' },
        ],
      },
    ],
  },
  {
    label: '机场推荐',
    href: '/recommend/',
    desc: '按场景而不是按排名',
    groups: [
      {
        title: '按用途',
        items: [
          { label: 'Clash 机场推荐', href: '/recommend/clash/', desc: '能导入第三方订阅的品牌' },
          { label: '综合机场推荐', href: '/recommend/comprehensive/', desc: '套餐结构完整的品牌' },
          { label: 'AI 办公机场', href: '/recommend/ai/', desc: '资料涉及 AI 工具场景' },
          { label: '多设备机场', href: '/recommend/multi-device/', desc: '不限设备或设备数宽松' },
        ],
      },
      {
        title: '按预算与周期',
        items: [
          { label: '性价比机场', href: '/recommend/value/', desc: '看单位流量成本' },
          { label: '低预算机场', href: '/recommend/budget/', desc: '年付折算 10 元以下' },
          { label: '月付机场', href: '/recommend/monthly/', desc: '不锁定长期' },
          { label: '年付机场', href: '/recommend/yearly/', desc: '折算价与锁定风险' },
          { label: '不限时机场', href: '/recommend/unlimited/', desc: '一次性流量包' },
          { label: '专属客户端机场', href: '/recommend/proprietary/', desc: '不用配订阅' },
        ],
      },
    ],
  },
  {
    label: '品牌实验室',
    href: '/brands/',
    desc: '32 个品牌档案与证据状态',
    groups: [
      {
        title: '品牌',
        items: [
          { label: '机场品牌数据库', href: '/brands/library/', desc: '筛选、排序与数据状态' },
          { label: '光速云专题', href: '/brands/guangsuyun/', desc: '本站第一主推品牌' },
          { label: '品牌对比', href: '/brands/compare/', desc: '六组横向比较' },
          { label: '机场替代方案', href: '/brands/alternatives/', desc: '兼容性导致的替换路径' },
        ],
      },
      {
        title: '资料与披露',
        items: [
          { label: '品牌运营档案', href: '/brands/operations/', desc: '运营年份与资料状态' },
          { label: '优惠活动资料', href: '/brands/deals/', desc: '优惠码与适用条件' },
          { label: '商业推广披露', href: '/disclosure/', desc: '推广关系说明' },
        ],
      },
    ],
  },
  {
    label: '套餐价格',
    href: '/pricing/',
    desc: '月付 / 年付 / 一次性三列排行',
    groups: [
      {
        title: '价格排行',
        items: [
          { label: '月付价格排行榜', href: '/pricing/monthly/', desc: '按实际月付金额' },
          { label: '年付价格排行榜', href: '/pricing/yearly/', desc: '含月均折算' },
          { label: '一次性流量排行榜', href: '/pricing/onetime/', desc: '按 ¥/GB 排序' },
        ],
      },
      {
        title: '比较与选择',
        items: [
          { label: '单位流量成本比较', href: '/pricing/unit-cost/', desc: '口径说明与限制' },
          { label: '大流量套餐', href: '/pricing/large/', desc: '700GB 以上档位' },
          { label: '小流量套餐', href: '/pricing/small/', desc: '100GB 以内档位' },
          { label: '光速云套餐指南', href: '/pricing/guangsuyun-plans/', desc: '七档逐档拆解' },
          { label: '优惠码与折扣条件', href: '/pricing/coupons/', desc: '条款原文与待核实项' },
          { label: '价格历史', href: '/pricing/history/', desc: '新旧资料差异记录' },
        ],
      },
    ],
  },
  {
    label: '教程',
    href: '/guides/',
    desc: '客户端、订阅与网络知识',
    groups: [
      {
        title: '教程',
        items: [
          { label: '全部教程', href: '/guides/', desc: '按主题筛选' },
          { label: '概念百科', href: '/knowledge/', desc: '协议、线路、内核' },
        ],
      },
      {
        title: '常用入口',
        items: [
          { label: 'Clash Verge Rev 教程', href: '/guides/clash-verge-rev-install/', desc: '下载与安装' },
          { label: '订阅导入教程', href: '/guides/clash-verge-rev-subscription/', desc: '订阅地址与更新' },
          { label: '兼容性确认', href: '/guides/check-compatibility-before-buying/', desc: '购买前四步' },
          { label: 'TUN 模式', href: '/guides/clash-verge-rev-tun/', desc: '何时需要开启' },
        ],
      },
    ],
  },
  {
    label: '数据实验室',
    href: '/lab/',
    desc: '测速资料、可用性矩阵、证据',
    groups: [
      {
        title: '数据报告',
        items: [
          { label: '机场测速报告', href: '/lab/benchmarks/', desc: '16 个品牌的资料记录' },
          { label: 'AI 可用性资料', href: '/lab/ai-availability/', desc: '九项服务矩阵' },
          { label: '流媒体可用性', href: '/lab/streaming/', desc: '资料口径与非实测' },
          { label: '网络性能指标', href: '/lab/metrics/', desc: '延迟、带宽、丢包' },
        ],
      },
      {
        title: '技术资料',
        items: [
          { label: '线路与协议百科', href: '/lab/routes/', desc: 'IEPL / IPLC / BGP' },
          { label: '节点地区知识', href: '/lab/regions/', desc: '地区与落地差异' },
          { label: '测试方法', href: '/lab/methodology/', desc: '本站如何标注数据' },
          { label: '数据来源与证据', href: '/lab/sources/', desc: '来源清单与强度' },
        ],
      },
    ],
  },
];

/** 「更多」下拉：诊断、工具、关于 */
export const NAV_MORE: NavGroup[] = [
  {
    title: '诊断与风险',
    items: [
      { label: '诊断与风险首页', href: '/diagnostics/', desc: '订阅、网络、服务商问题' },
      { label: '机场风险识别', href: '/diagnostics/airport-risk/', desc: '有事实边界的判断' },
      { label: '消费者权益与售后', href: '/diagnostics/consumer-rights/', desc: '退款与沟通' },
    ],
  },
  {
    title: '实用工具',
    items: [
      { label: '套餐选择器', href: '/tools/plan-finder/', desc: '按预算与用量筛选' },
      { label: '兼容性查询', href: '/tools/compatibility/', desc: '客户端 × 品牌' },
      { label: '流量计算器', href: '/tools/traffic/', desc: '估算月用量' },
      { label: '年付月付比较', href: '/tools/billing-compare/', desc: '折算与锁定风险' },
      { label: '全部工具', href: '/tools/', desc: '八个本地工具' },
    ],
  },
  {
    title: '关于本站',
    items: [
      { label: '关于我们', href: '/about/', desc: '站点定位与团队' },
      { label: '编辑政策', href: '/editorial/', desc: '资料来源与核实方式' },
      { label: '商业推广披露', href: '/disclosure/', desc: '推广关系' },
      { label: '隐私政策', href: '/privacy/' },
      { label: '联系方式', href: '/contact/', desc: 'Telegram' },
    ],
  },
];

export const FOOTER_GROUPS: NavGroup[] = [
  {
    title: 'Clash 订阅',
    items: [
      { label: '订阅知识中心', href: '/subscription/' },
      { label: '订阅格式', href: '/subscription/formats/' },
      { label: '第三方订阅', href: '/subscription/third-party/' },
      { label: '订阅安全', href: '/subscription/security/' },
      { label: '免费订阅风险', href: '/subscription/free-risks/' },
    ],
  },
  {
    title: '客户端',
    items: [
      { label: '客户端中心', href: '/clients/' },
      { label: 'Windows', href: '/clients/windows/' },
      { label: 'macOS', href: '/clients/macos/' },
      { label: 'Android', href: '/clients/android/' },
      { label: 'OpenWrt', href: '/clients/openwrt/' },
      { label: '横向比较', href: '/clients/compare/' },
    ],
  },
  {
    title: '品牌与价格',
    items: [
      { label: '品牌数据库', href: '/brands/library/' },
      { label: '光速云专题', href: '/brands/guangsuyun/' },
      { label: '品牌对比', href: '/brands/compare/' },
      { label: '月付排行', href: '/pricing/monthly/' },
      { label: '年付排行', href: '/pricing/yearly/' },
      { label: '一次性流量', href: '/pricing/onetime/' },
    ],
  },
  {
    title: '数据与诊断',
    items: [
      { label: '数据实验室', href: '/lab/' },
      { label: '测速报告', href: '/lab/benchmarks/' },
      { label: '测试方法', href: '/lab/methodology/' },
      { label: '诊断与风险', href: '/diagnostics/' },
      { label: '机场风险', href: '/diagnostics/airport-risk/' },
      { label: '实用工具', href: '/tools/' },
    ],
  },
];
