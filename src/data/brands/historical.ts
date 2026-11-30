import type { Brand, Plan, BillingCycle } from './types';
import { mkServices } from './_helpers';

/**
 * 历史扩展档案
 * ---------------------------------------------------------------------------
 * 这三个品牌在资料中标注为「历史扩展档案」。按资料要求：
 * 1. 保留全部历史套餐与来源，不得删除；
 * 2. 不自动视为当前正常运营、当前在售或当前重点推荐；
 * 3. 不参与当前价格排行榜（rankEligible: false，status: historical）。
 */

const CYCLE_LABEL: Record<BillingCycle, string> = {
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  yearly: '年付',
  biennial: '两年付',
  triennial: '三年付',
  onetime: '一次性付费',
};

function histPlans(
  brandId: string,
  tierName: string,
  gb: number | null,
  rows: [BillingCycle, number][]
): Plan[] {
  return rows.map(([cycle, price], i) => ({
    id: `${brandId}-h-${tierName}-${cycle}-${i}`,
    brandId,
    name: `${tierName}（${CYCLE_LABEL[cycle]}）`,
    cycle,
    price,
    derivedMonthly: null,
    dataGB: gb,
    dataPeriod: 'monthly_reset' as const,
    raw: `${tierName} ｜ ${CYCLE_LABEL[cycle]} ｜ ¥${price} ｜ ${gb === null ? '流量待核实' : `${gb}G/月`} ｜ 每月（2026-08-09 历史记录）`,
    status: 'historical' as const,
    rankEligible: false,
    devices: '待核实',
    multiplier: null,
    line: null,
    discountNote: null,
    notes: ['2026-08-09 历史记录，保留来源，不视为当前在售。'],
  }));
}

const lingdongId = 'lingdong';
const lingdong: Brand = {
  id: lingdongId,
  slug: 'lingdong',
  name: '灵动云',
  nameEn: 'LingDong Cloud',
  aliases: ['灵动'],
  tier: 'historical',
  displayOrder: null,
  accent: '#155e75',
  foundedYear: 2025,
  foundedStatus: 'recorded',
  tagline: '历史扩展档案：2025 年开业的 VLESS 专线机场，套餐与一次性流量包齐全。',
  intro:
    '灵动云为 2026-08-09 历史档案。资料记载 2025 年开业、IEPL 专线与 VLESS 协议（站点页面 VLESS/trojan 混提），不限速不限设备，套餐覆盖 70G 年付、100G–1.5T 多周期流量、单次流量包与私人定制。历史第三方测试摘要显示不同地区与平台表现存在差异。当前套餐、协议与可用性均待核实。',
  positioning: ['历史档案', 'IEPL', 'VLESS', '多周期套餐'],
  protocols: ['VLESS'],
  protocolStatus: 'recorded',
  lineTypes: ['IEPL 专线'],
  lineNote: '历史资料：截图标注 IEPL，站点页面文案 VLESS/trojan 混提。',
  nodeCoverage: [],
  nodeNote: '历史资料未列出节点地区。',
  clientAccess: 'pending',
  clientNote: '历史资料未明确客户端形式。',
  compat: { clash: 'pending', mihomo: 'pending', shadowrocket: 'pending', singbox: 'pending', proprietary: 'pending' },
  plans: [
    ...histPlans(lingdongId, '灵动·拂风', 100, [['monthly', 20], ['quarterly', 57], ['semiannual', 108], ['yearly', 204], ['biennial', 384], ['triennial', 540]]),
    ...histPlans(lingdongId, '灵动·驭浪', 300, [['monthly', 50], ['quarterly', 142.5], ['semiannual', 270], ['yearly', 510], ['biennial', 960], ['triennial', 1350]]),
    ...histPlans(lingdongId, '灵动·破晓', 700, [['monthly', 100], ['quarterly', 285], ['semiannual', 540], ['yearly', 1020], ['biennial', 1920], ['triennial', 2700]]),
    ...histPlans(lingdongId, '灵动·凌霄', 1500, [['monthly', 180], ['quarterly', 513], ['semiannual', 972], ['yearly', 1836], ['biennial', 3456], ['triennial', 4860]]),
    ...histPlans(lingdongId, '灵动·穿云', 70, [['yearly', 99]]),
    ...histPlans(lingdongId, '至尊私人定制', null, [['monthly', 620]]),
    ...histPlans(lingdongId, '灵动·闲云（小流量包）', 150, [['onetime', 199]]),
    ...histPlans(lingdongId, '灵动·惊云（标准流量包）', 400, [['onetime', 499]]),
    ...histPlans(lingdongId, '灵动·飞云（精英流量包）', 800, [['onetime', 899]]),
  ].map((p) =>
    p.cycle === 'onetime'
      ? { ...p, dataPeriod: 'package_total' as const, raw: p.raw.replace('｜ 每月', '｜ 套餐内流量总额') }
      : p
  ),
  discounts: [],
  coupon: { code: null, note: '优惠码尚未核实。' },
  benchmark: null,
  services: mkServices([], [], ['ChatGPT', 'Claude', 'Gemini', 'Netflix', 'Disney+', 'YouTube', 'HBO Max', 'TikTok', 'Spotify']),
  pros: ['历史档案记录了 28 条多周期套餐与三档一次性流量包，资料完整度高', '历史第三方测试摘要显示部分地区 OpenAI 解锁较好（非本站实测）'],
  cons: ['档案状态为历史，当前在售状态未确认', '站点文案 VLESS/trojan 混提，协议不唯一', '历史测试显示 TikTok 多失败、部分节点整节点失败', '当前官网、优惠码与入口有效性均待核实'],
  suitableFor: ['查阅历史品牌资料的用户'],
  notSuitableFor: ['依据当前价格与可用性做购买决策的用户'],
  status: 'historical',
  dataStatus: 'pending',
  sourceIds: ['doc_brand_list'],
  recordedAt: '2026-11-30',
  verifiedAt: null,
  updatedAt: '2026-11-30',
  pending: [
    { field: '当前在售状态', detail: '档案为 2026-08-09 历史记录。', impact: 'high' },
    { field: '协议唯一性', detail: 'VLESS 与 trojan 混提。', impact: 'medium' },
    { field: '定制档流量', detail: '截图遮挡，未确认。', impact: 'low' },
  ],
  riskNotes: [
    '档案状态为 historical；历史推广入口、价格与服务状态不得默认当前有效。',
    '历史测试摘要为第三方记录，不是本站独立实测。',
  ],
  resolvedConflicts: [],
  affiliate: { brandId: lingdongId, url: 'https://varnexa.lingdongaff.com/#/?code=wZvEhEoI', status: 'historical_only', code: 'wZvEhEoI', note: '历史推广入口，当前有效性未知，不作为在售跳转。' },
  hasReview: false,
  learnMore: [],
};

const langwangId = 'langwang';
const langwang: Brand = {
  id: langwangId,
  slug: 'langwang',
  name: '浪网',
  nameEn: 'WaveNet',
  aliases: ['浪网机场'],
  tier: 'historical',
  displayOrder: null,
  accent: '#0f172a',
  foundedYear: null,
  foundedStatus: 'pending',
  tagline: '历史扩展档案：IEPL 专线，入门到商业四档 × 六种付费周期。',
  intro:
    '浪网为 2026-08-09 历史档案，资料标注 IEPL 专线，保留入门、进阶、高端、商业四个层级与六种付费周期，并提供一次性流量包与定制线路。入门档流量原文带遮挡标记（"截150G"），本站按待核实处理；资料未提供可比较的性能测试。',
  positioning: ['历史档案', 'IEPL', '多周期', '商业档'],
  protocols: ['未标注'],
  protocolStatus: 'pending',
  lineTypes: ['IEPL 专线'],
  lineNote: '历史资料：IEPL 专线定位。',
  nodeCoverage: [],
  nodeNote: '历史资料未列出节点地区。',
  clientAccess: 'pending',
  clientNote: '历史资料未明确客户端形式、设备限制或支付方式。',
  compat: { clash: 'pending', mihomo: 'pending', shadowrocket: 'pending', singbox: 'pending', proprietary: 'pending' },
  plans: [
    ...histPlans(langwangId, '浪网 入门', null, [['monthly', 30], ['quarterly', 85.5], ['semiannual', 162], ['yearly', 306], ['biennial', 576], ['triennial', 810]]),
    ...histPlans(langwangId, '浪网 进阶', 450, [['monthly', 70], ['quarterly', 199.5], ['semiannual', 378], ['yearly', 714], ['biennial', 1344], ['triennial', 1890]]),
    ...histPlans(langwangId, '浪网 高端', 800, [['monthly', 120], ['quarterly', 342], ['semiannual', 648], ['yearly', 1224], ['biennial', 2304], ['triennial', 3240]]),
    ...histPlans(langwangId, '浪网 商业', 2000, [['monthly', 200], ['quarterly', 570], ['semiannual', 1080], ['yearly', 2040], ['biennial', 3840], ['triennial', 5400]]),
    ...histPlans(langwangId, '浪网 年付标准', 80, [['yearly', 119]]),
    ...histPlans(langwangId, '浪网 定制线路包', 500, [['monthly', 640]]),
    ...histPlans(langwangId, '浪网 小流量包', 180, [['onetime', 239]]),
    ...histPlans(langwangId, '浪网 标准流量包', 450, [['onetime', 569]]),
    ...histPlans(langwangId, '浪网 精英流量包', 900, [['onetime', 1099]]),
  ].map((p) =>
    p.cycle === 'onetime'
      ? { ...p, dataPeriod: 'package_total' as const, raw: p.raw.replace('｜ 每月', '｜ 套餐内流量总额') }
      : p
  ),
  discounts: [],
  coupon: { code: null, note: '优惠码尚未核实。' },
  benchmark: null,
  services: mkServices([], [], ['ChatGPT', 'Claude', 'Gemini', 'Netflix', 'Disney+', 'YouTube', 'HBO Max', 'TikTok', 'Spotify']),
  pros: ['历史档案完整保留 26 条套餐记录', '商业档 2000G 月流量在历史资料中容量最大', '提供定制线路包与一次性流量包'],
  cons: ['档案状态为历史，当前在售状态未确认', '入门档流量原文遮挡，无法确认', '协议、客户端、设备限制与支付方式均缺失', '资料标注未实测，无任何性能数据'],
  suitableFor: ['查阅历史品牌资料的用户'],
  notSuitableFor: ['依据当前价格与可用性做购买决策的用户'],
  status: 'historical',
  dataStatus: 'pending',
  sourceIds: ['doc_brand_list'],
  recordedAt: '2026-11-30',
  verifiedAt: null,
  updatedAt: '2026-11-30',
  pending: [
    { field: '入门档流量', detail: '原文带遮挡标记"截150G"。', impact: 'medium' },
    { field: '当前在售状态', detail: '历史档案，未确认。', impact: 'high' },
    { field: '协议与客户端', detail: '全部缺失。', impact: 'high' },
  ],
  riskNotes: ['历史档案不得作为当前价格与服务的依据。'],
  resolvedConflicts: [],
  affiliate: { brandId: langwangId, url: 'https://varnexa.wavenetaff.com/#/?code=xwAM4tTd', status: 'historical_only', code: 'xwAM4tTd', note: '历史推广入口，当前有效性未知。' },
  hasReview: false,
  learnMore: [],
};

const edgenovaId = 'edgenova';
const edgenova: Brand = {
  id: edgenovaId,
  slug: 'edgenova',
  name: '边缘节点 EdgeNova',
  nameEn: 'EdgeNova',
  aliases: ['EdgeNova', '边缘节点'],
  tier: 'historical',
  displayOrder: null,
  accent: '#1e40af',
  foundedYear: null,
  foundedStatus: 'pending',
  tagline: '历史扩展档案：高速直连 / IPLC、多线路自动分配，四档套餐 × 四周期。',
  intro:
    'EdgeNova 为 2026-08-09 历史档案，以高速直连、IPLC 与多线路自动分配为资料定位。保留限时月付、限时年付与四个档位（标准 120G、进阶 250G、高级 500G、极限 1000G）的多周期套餐。历史优惠码 TH888（8 折），支付方式记录为支付宝 / 微信 / USDT。当前在售状态、协议、客户端与性能均未核实。',
  positioning: ['历史档案', 'IPLC', '多线路自动分配', '多周期'],
  protocols: ['未标注'],
  protocolStatus: 'pending',
  lineTypes: ['高速直连', 'IPLC', '多线路自动分配'],
  lineNote: '历史资料：高速直连 / IPLC，多线路自动分配。',
  nodeCoverage: [],
  nodeNote: '历史资料未列出节点地区。',
  clientAccess: 'pending',
  clientNote: '历史资料未明确客户端形式。',
  compat: { clash: 'pending', mihomo: 'pending', shadowrocket: 'pending', singbox: 'pending', proprietary: 'pending' },
  plans: [
    ...histPlans(edgenovaId, '极界·标准', 120, [['monthly', 25], ['quarterly', 70], ['semiannual', 130], ['yearly', 270]]),
    ...histPlans(edgenovaId, '极界·进阶', 250, [['monthly', 50], ['quarterly', 145], ['semiannual', 280], ['yearly', 570]]),
    ...histPlans(edgenovaId, '极界·高级', 500, [['monthly', 100], ['quarterly', 290], ['semiannual', 580], ['yearly', 1100]]),
    ...histPlans(edgenovaId, '极界·极限', 1000, [['monthly', 200], ['quarterly', 580], ['semiannual', 1150], ['yearly', 2300]]),
    ...histPlans(edgenovaId, '限时月付', 72, [['monthly', 15]]),
    ...histPlans(edgenovaId, '限时年付', 45, [['yearly', 108]]),
  ],
  discounts: [{ scope: '历史资料', rule: '优惠码 TH888：8 折', status: 'recorded', sourceId: 'doc_brand_list' }],
  coupon: { code: 'TH888', note: '历史优惠码，当前有效性未核实。' },
  benchmark: null,
  services: mkServices([], [], ['ChatGPT', 'Claude', 'Gemini', 'Netflix', 'Disney+', 'YouTube', 'HBO Max', 'TikTok', 'Spotify']),
  pros: ['历史档案保留五种付费周期结构', '限时月付 15 元 / 72G 与限时年付 108 元 / 45G 属于低价档', '历史优惠码 TH888 记录完整'],
  cons: ['档案状态为历史，当前在售状态未确认', '协议与客户端形式缺失', '未提供任何 AI / 流媒体逐项测试', '无性能数据'],
  suitableFor: ['查阅历史品牌资料的用户'],
  notSuitableFor: ['依据当前价格与可用性做购买决策的用户'],
  status: 'historical',
  dataStatus: 'pending',
  sourceIds: ['doc_brand_list'],
  recordedAt: '2026-11-30',
  verifiedAt: null,
  updatedAt: '2026-11-30',
  pending: [
    { field: '当前在售状态', detail: '历史档案。', impact: 'high' },
    { field: '协议与客户端', detail: '缺失。', impact: 'high' },
    { field: '性能与可用性', detail: '完全缺失。', impact: 'medium' },
  ],
  riskNotes: ['历史档案，未提供可核实的性能或可用性数据。'],
  resolvedConflicts: [],
  affiliate: { brandId: edgenovaId, url: 'https://work.edgenovaaff.cc/#/register?code=cl3iB5YG', status: 'historical_only', code: 'cl3iB5YG', note: '历史推广入口，当前有效性未知。' },
  hasReview: false,
  learnMore: [],
};

export const HISTORICAL_BRANDS: Brand[] = [lingdong, langwang, edgenova];
