import type { Brand } from './types';
import { makePlans, mkServices, mkBenchmark } from './_helpers';

const id = 'guangsuyun';

const plans = makePlans(id, [
  {
    name: '极速版',
    cycle: 'monthly',
    price: 25,
    dataGB: 168,
    dataPeriod: 'monthly_reset',
    line: '全球 IPLC',
    multiplier: '全节点×1',
    devices: '不限设备',
    discountNote: '半年9折 / 年付8折 / 两年75折 / 三年7折',
    raw:
      '光速云·极速版 ｜ 价格：25元/月 ｜ 流量：168GB/月 ｜ 线路：全球IPLC ｜ 倍率：全节点×1 ｜ 速度：单节点最高2.5Gbps ｜ 设备：不限设备 ｜ 运维：7×24 ｜ 折扣：半年9折 / 年付8折 / 两年75折 / 三年7折',
  },
  {
    name: '流光版',
    cycle: 'monthly',
    price: 34,
    dataGB: 268,
    dataPeriod: 'monthly_reset',
    raw: '光速云·流光版 ｜ 计费方式：月付 ｜ 价格：¥34 ｜ 流量：268GB ｜ 流量周期：每月',
    notes: ['资料仅提供价格与流量两列，线路、倍率、设备与折扣条款未提供，未作补写。'],
  },
  {
    name: '量子版',
    cycle: 'monthly',
    price: 68,
    dataGB: 568,
    dataPeriod: 'monthly_reset',
    raw: '光速云·量子版 ｜ 计费方式：月付 ｜ 价格：¥68 ｜ 流量：568GB ｜ 流量周期：每月',
    notes: ['资料仅提供价格与流量两列，线路、倍率、设备与折扣条款未提供，未作补写。'],
  },
  {
    name: '无界版',
    cycle: 'monthly',
    price: 138,
    dataGB: 900,
    dataPeriod: 'monthly_reset',
    raw: '光速云·无界版 ｜ 计费方式：月付 ｜ 价格：¥138 ｜ 流量：900GB ｜ 流量周期：每月',
    notes: ['资料仅提供价格与流量两列，线路、倍率、设备与折扣条款未提供，未作补写。'],
  },
  {
    name: '定制版',
    cycle: 'monthly',
    price: 680,
    dataGB: 500,
    dataPeriod: 'monthly_reset',
    line: '按需独立部署 · 全 IPLC 专线接入',
    multiplier: '独享原生 IP / 独立带宽（按业务场景单独开通）',
    devices: '不限客户端数量，多端同时在线无门槛',
    discountNote: '半年9折 / 年付8折 / 两年75折 / 三年7折',
    raw:
      '光速云·定制版 ｜ 价格：680元/月 ｜ 流量：500GB/月 ｜ 线路：按需独立部署，线下确认需求、全 IPLC 专线接入，超低时延与高可用架构，满足长时稳定传输、为每位用户分配专属原生 IP 与独立带宽 ｜ 速度：单节点最高2.5Gbps ｜ 设备：不限客户端数量，多端同时在线无门槛 ｜ 运维：7×24 ｜ 折扣：半年9折 / 年付8折 / 两年75折 / 三年7折',
    notes: ['资料明确说明"线下确认需求""客服一对一确认线路类型与覆盖地区"，因此本条目的线路与带宽需在下单前人工确认。'],
  },
  {
    name: '轻量版',
    cycle: 'yearly',
    price: 99,
    dataGB: 69,
    dataPeriod: 'monthly_reset',
    line: '原生稳定节点',
    devices: '不限设备',
    discountNote: '不打折',
    raw:
      '光速云·轻量版 ｜ 价格：99元/年 ｜ 流量：69GB/月 ｜ 定位：轻量入门 ｜ 线路：原生稳定节点 ｜ 设备：不限设备 ｜ 折扣：不打折',
    notes: ['69GB 为每月重置流量，年付总流量不是 69GB。', '99元/年折合 8.25元/月，页面同时展示实际年付金额。'],
  },
  {
    name: '致敬斯诺克147永久套餐',
    cycle: 'onetime',
    price: 147,
    dataGB: 247,
    dataPeriod: 'package_total',
    line: '原生稳定节点、单节点最高2.5Gbps',
    devices: '不限设备',
    discountNote: '不打折',
    raw:
      '光速云·致敬斯诺克147永久套餐 ｜ 价格：147元 ｜ 流量：247GB永久版 ｜ 定位：一次性永久版无忧过期 ｜ 线路：原生稳定节点、单节点最高2.5Gbps ｜ 设备：不限设备 ｜ 折扣：不打折',
    notes: ['247GB 是套餐内总流量，不是每月 247GB，也不每月重置。', '原文标注"永久版无忧过期"，属于服务商承诺，本站不作可用性担保。'],
  },
]);

export const guangsuyun: Brand = {
  id,
  slug: 'guangsuyun',
  name: '光速云',
  nameEn: 'Guangsu Cloud',
  aliases: ['光速云机场', 'GuangsuCloud'],
  tier: 'primary',
  displayOrder: 1,
  accent: '#2563eb',

  foundedYear: 2020,
  foundedStatus: 'recorded',

  tagline: '老牌综合型机场，自研客户端与 Clash 第三方订阅双支持，七档套餐覆盖三种付费节奏。',
  intro:
    '光速云是本站第一商业主推的综合型机场品牌。品牌资料记载其自 2020 年开始运营，采用 IEPL 专线与企业级内网专线架构，部分套餐标注 IPLC；使用 VLESS 协议，同时提供自研客户端与 Clash、Shadowrocket 等第三方客户端订阅支持。已记录七档套餐，覆盖轻量入门、日常使用、大流量、私人定制与一次性流量。',
  positioning: ['老牌综合型', 'Clash 兼容', 'IEPL / IPLC 专线', 'AI 与流媒体', '多设备', '不限时套餐', '本站第一主推'],

  protocols: ['VLESS'],
  protocolStatus: 'vendor_stated',
  lineTypes: ['IEPL', '企业级内网专线', 'IPLC（部分套餐）'],
  lineNote:
    '资料记载双线路架构（IEPL 专线 + 企业级内网专线），极速版标注"全球 IPLC"，定制版标注"全 IPLC 专线接入"。资料另列各落地地区的上游线路供应商（香港/新加坡 Gomami、美国 DMIT、台湾/日本 NEBURST），该归属信息未获独立核实。',
  nodeCoverage: [
    { region: '香港', count: 20 },
    { region: '台湾', count: 5 },
    { region: '日本', count: 10 },
    { region: '新加坡', count: 10 },
    { region: '美国', count: 10 },
    { region: '马来西亚', count: 2 },
    { region: '英国', count: null },
    { region: '法国', count: null },
    { region: '德国', count: null },
    { region: '土耳其', count: null },
    { region: '泰国', count: null },
    { region: '巴西', count: null },
  ],
  nodeNote: '节点数量来自品牌资料，未注明统计口径与日期，实际节点列表以下发订阅配置为准。',

  clientAccess: 'dual',
  clientNote:
    '资料明确同时提供自研客户端与第三方订阅导入（Clash、Shadowrocket）。这属于资料记载的支持情况，具体订阅格式（Clash YAML / 通用链接）需在账户内实际确认。',
  compat: {
    clash: 'recorded',
    mihomo: 'recorded',
    shadowrocket: 'recorded',
    singbox: 'not_confirmed',
    proprietary: 'confirmed',
  },

  plans,
  discounts: [
    {
      scope: '极速版、定制版',
      rule: '半年9折 / 年付8折 / 两年75折 / 三年7折',
      status: 'recorded',
      sourceId: 'doc_guangsuyun',
    },
    {
      scope: '轻量版、致敬斯诺克147永久套餐',
      rule: '不打折（原文标注）',
      status: 'recorded',
      sourceId: 'doc_guangsuyun',
    },
  ],
  coupon: {
    code: 'AMM',
    note: '新人优惠码。具体折扣幅度、适用套餐、叠加规则与有效期以服务商实际活动为准，本站不作保证。',
  },

  benchmark: mkBenchmark({
    brandId: id,
    dataDate: '2026-10-19',
    rows: [
      ['香港', 22, 529],
      ['台湾', 41, 114],
      ['新加坡', 46, 387],
      ['日本', 57, 135],
      ['美国', 143, 18],
    ],
  }),

  services: mkServices(
    ['Claude', 'Netflix', 'Disney+', 'YouTube', 'HBO Max', 'TikTok', 'Spotify'],
    ['ChatGPT', 'Gemini']
  ),

  pros: [
    '自研客户端与第三方订阅双支持，Clash 用户不需要额外折腾客户端',
    '套餐结构覆盖月付、年付与一次性流量三种付费节奏，最低 99元/年',
    '资料记载 2020 年开始运营，在本批 32 个品牌中属于运营历史较长的一档',
    '标注 IEPL 与企业级内网专线，极速版与定制版有明确的多年付折扣条款',
    '轻量版与一次性套餐均标注"不限设备"',
  ],
  cons: [
    '流光版、量子版、无界版仅有价格与流量资料，线路、倍率、设备与折扣条款均未提供',
    '定制版的线路与带宽需要线下确认，无法在页面上直接比价',
    '资料标注单节点最高 2.5Gbps，但未提供对应测速证据，不能与其他品牌做带宽横比',
    'ChatGPT、Gemini 资料标注"视节点而定"，不构成稳定可用承诺',
    '现行价格与推广链接有效性均由资料原样标注为待核实',
  ],
  suitableFor: [
    '已经在用 Clash Verge Rev 或 Mihomo，希望订阅能直接导入的用户',
    '需要在自研客户端（零配置）与第三方客户端之间自由切换的用户',
    '预算在 25–150 元/月之间，希望按流量档位选择的用户',
    '不喜欢月付、想用 147 元一次性买断 247GB 总流量的低频用户',
    '需要多设备同时在线、又不想按设备数加钱的用户',
  ],
  notSuitableFor: [
    '只看单位流量成本、对价格极度敏感的用户（明月付 5 元档另有品牌）',
    '要求提供独立第三方实测报告作为购买依据的用户（本站无该品牌的独立测试）',
    '需要官方明确承诺 ChatGPT 稳定可用的用户',
    '需要 SLA、发票或企业采购流程的用户（资料未提供相关条款）',
  ],

  status: 'current',
  dataStatus: 'recorded',
  sourceIds: ['doc_guangsuyun', 'doc_brand_list'],
  recordedAt: '2026-11-30',
  verifiedAt: null,
  updatedAt: '2026-11-30',
  pending: [
    { field: '流光版 / 量子版 / 无界版条款', detail: '仅记录价格与流量，缺少线路、倍率、设备数、折扣与限速说明。', impact: 'high' },
    { field: '现行价格', detail: '资料本身标注"现行价格待核实"，排行榜中的价格为资料记载价。', impact: 'high' },
    { field: '推广链接有效性', detail: '原始推广入口标注"有效性未核实"。', impact: 'medium' },
    { field: '折扣叠加规则', detail: '多年付折扣与优惠码 AMM 能否叠加、适用套餐范围未明确。', impact: 'medium' },
    { field: '线路供应商归属', detail: 'Gomami / DMIT / NEBURST 的归属为品牌资料陈述，未获独立核实。', impact: 'low' },
    { field: '晚高峰表现', detail: '资料宣称三网精品优化与晚高峰体验，但提供的测速表标注为非晚高峰。', impact: 'medium' },
  ],
  riskNotes: [
    '资料自述的带宽、线路与解锁能力均为品牌口径，本站没有独立测试证据，不能据此判断长期稳定性。',
    '一次性套餐标注"永久不过期"，实际可用性取决于服务商持续运营，本站不作担保。',
    '本文为商业推广内容，光速云为本站第一主推品牌，推广关系已在页面显著位置披露。',
  ],
  resolvedConflicts: [
    '2026-11-30：旧版资料中光速云与小明 Cloud 测速数值完全相同的记录已由新版资料取代，两家现有各自独立的最新测速表。该事项归档为 resolved，不再作为当前数据冲突或风险结论。',
  ],

  affiliate: {
    brandId: id,
    url: 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y',
    status: 'active',
    code: 'keqgvT5Y',
    note: '全站统一使用的光速云原始推广入口，逐字保留原始 URL、Hash、路径与大小写。',
  },

  hasReview: true,
  learnMore: [
    { label: '光速云品牌档案', href: '/brands/guangsuyun/' },
    { label: '光速云深度评测', href: '/brands/guangsuyun/review/' },
    { label: '光速云套餐与价格指南', href: '/pricing/guangsuyun-plans/' },
    { label: '光速云 Clash 兼容性', href: '/brands/guangsuyun/clash/' },
    { label: '光速云历史测速报告', href: '/lab/reports/guangsuyun/' },
  ],
};
