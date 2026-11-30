/**
 * 品牌数据库字段定义
 * ---------------------------------------------------------------------------
 * 本文件是「事实契约」。所有品牌事实字段都必须能追溯到
 * src/data/evidence/sources.ts 中的一条来源记录。
 *
 * 设计原则：
 * 1. 不把「资料记载」写成「已核实」。状态值必须显式表达证据强度。
 * 2. 推广链接、套餐价格、测速数值分别独立记录，互不推导。
 * 3. 历史档案（historical）不得自动进入当前在售排行榜。
 * 4. 缺失字段一律 null + pending 说明，禁止用示例值填充。
 */

/** 品牌层级：primary=第一主推，featured=商业展示重点，library=品牌库，historical=历史扩展档案 */
export type BrandTier = 'primary' | 'featured' | 'library' | 'historical';

/** 证据强度 / 数据状态 */
export type EvidenceStatus =
  | 'vendor_stated' // 品牌/推广资料自述，未独立核实
  | 'recorded' // 资料记录，来源明确，未独立核实
  | 'user_reported' // 用户提供的文字记录（如测速表）
  | 'editorially_derived' // 由已记录字段按公式计算得出（如月均折算）
  | 'verified' // 已核验（仅用于确实完成核验的字段）
  | 'pending' // 待核实
  | 'conflict' // 存在未解决的资料冲突
  | 'resolved'; // 历史冲突，已归档解决

/** 客户端获取方式 */
export type ClientAccessMode =
  | 'third_party_subscription' // 明确提供第三方订阅（Clash 等）
  | 'proprietary_client' // 专属客户端，仅账号登录
  | 'dual' // 自研客户端 + 第三方订阅
  | 'pending' // 资料不足
  | 'conflict'; // 资料互相矛盾

/** 单一「品牌 × 客户端/协议」兼容状态 */
export type CompatState =
  | 'confirmed' // 明确兼容（资料 + 客户端层面均支持）
  | 'recorded' // 资料记载支持
  | 'proprietary_only' // 仅专属客户端
  | 'pending' // 待核实
  | 'not_confirmed'; // 资料未提及，不得视为支持

/** 计费周期 */
export type BillingCycle =
  | 'monthly'
  | 'quarterly'
  | 'semiannual'
  | 'yearly'
  | 'biennial'
  | 'triennial'
  | 'onetime';

/** 流量周期语义：每月重置 / 套餐内总量（一次性不过期）/ 待核实 */
export type DataPeriod = 'monthly_reset' | 'package_total' | 'unknown';

/** 套餐记录状态 */
export type PlanStatus =
  | 'current_recorded' // 资料记载的当前套餐（价格仍待官方复核）
  | 'current_verified' // 已核实当前在售
  | 'historical' // 历史记录，不视为在售
  | 'pending_confirm'; // 价格/周期存在冲突，待确认

export interface Plan {
  /** 全局唯一：`${brandId}-${slug}` */
  id: string;
  brandId: string;
  name: string;
  cycle: BillingCycle;
  /** 实际应付金额（CNY）。未明确总价的年付折算不得填入此处。 */
  price: number | null;
  /**
   * 资料给出的"约 X 元/月"折算值（CNY）。
   * 仅当原始资料直接写了折算价、但没有应付总额时填写；
   * 此类套餐 price 必须为 null，且不得进入「已确认总额」排行榜。
   */
  derivedMonthly: number | null;
  /** 单位：GB。monthly_reset 表示每月流量；package_total 表示套餐内总流量。 */
  dataGB: number | null;
  dataPeriod: DataPeriod;
  /** 原文标注，逐字保留关键条款。 */
  raw: string;
  status: PlanStatus;
  /** 是否可进入当前价格排行榜（需价格与流量均明确） */
  rankEligible: boolean;
  /** 设备限制原文，如「不限设备」「待核实」 */
  devices: string;
  /** 倍率原文，如「全节点×1」 */
  multiplier: string | null;
  /** 线路原文 */
  line: string | null;
  /** 是否有明确折扣条款 */
  discountNote: string | null;
  notes: string[];
}

/** 折扣规则 */
export interface DiscountRule {
  scope: string; // 适用套餐或条件
  rule: string; // 条款原文
  status: EvidenceStatus;
  sourceId: string;
}

/** 测速记录中的单地区行 */
export interface BenchmarkRow {
  region: string;
  latencyMs: number | null;
  downloadMbps: number | null;
}

/** 测速记录 */
export interface Benchmark {
  id: string;
  brandId: string;
  dataDate: string; // 资料标注日期 YYYY-MM-DD
  condition: string; // 例如「原文标注：非晚高峰」
  status: EvidenceStatus;
  rows: BenchmarkRow[];
  /** 原文中未提供的测试条件，禁止推断 */
  missing: string[];
  note: string;
  sourceId: string;
}

/** AI / 流媒体可用性状态（资料口径，非本站实测） */
export type ServiceState =
  | 'vendor_stated' // 资料称支持
  | 'node_dependent' // 视节点而定
  | 'not_stated' // 资料未提及
  | 'pending'
  | 'not_tested';

export interface AvailabilityRow {
  service: string;
  state: ServiceState;
  note: string;
}

/** 证据来源 */
export interface SourceRef {
  id: string;
  label: string;
  kind:
    | 'user_document'
    | 'vendor_page'
    | 'official_repo'
    | 'official_store'
    | 'official_docs'
    | 'community_note'
    | 'computed';
  url: string | null;
  capturedAt: string;
  reliability: 'primary' | 'secondary' | 'tertiary';
  note: string;
}

/** 待核实事项 */
export interface PendingItem {
  field: string;
  detail: string;
  impact: 'high' | 'medium' | 'low';
}

/** 推广链接记录 */
export interface AffiliateLink {
  brandId: string;
  /** 原始 URL，逐字保留（含 hash / query / 大小写） */
  url: string;
  /** 是否存在候选版本冲突 */
  status: 'active' | 'pending_confirmation' | 'historical_only';
  /** 同一品牌的其它候选（未启用） */
  candidates?: { url: string; note: string }[];
  code: string | null;
  note: string;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  aliases: string[];
  tier: BrandTier;
  /** 商业展示顺序；历史档案为 null */
  displayOrder: number | null;
  /** 品牌识别色（用于图表 Accent，不与站点主色冲突） */
  accent: string;

  /** 资料记载的运营起始年；未记载为 null */
  foundedYear: number | null;
  foundedStatus: EvidenceStatus;

  intro: string;
  /** 一句话定位，用于卡片 */
  tagline: string;
  /** 资料定位标签 */
  positioning: string[];

  protocols: string[];
  protocolStatus: EvidenceStatus;
  lineTypes: string[];
  lineNote: string | null;
  nodeCoverage: { region: string; count: number | null }[];
  nodeNote: string | null;

  clientAccess: ClientAccessMode;
  clientNote: string;
  compat: {
    clash: CompatState;
    mihomo: CompatState;
    shadowrocket: CompatState;
    singbox: CompatState;
    proprietary: CompatState;
  };

  plans: Plan[];
  discounts: DiscountRule[];
  coupon: { code: string | null; note: string } | null;

  benchmark: Benchmark | null;
  services: AvailabilityRow[];

  pros: string[];
  cons: string[];
  suitableFor: string[];
  notSuitableFor: string[];

  /** 数据层状态 */
  status: 'current' | 'historical';
  /** 整条品牌档案的总体状态 */
  dataStatus: EvidenceStatus;
  sourceIds: string[];
  recordedAt: string;
  verifiedAt: string | null;
  updatedAt: string;
  pending: PendingItem[];
  /** 风险提示（仅在有事实依据时填写） */
  riskNotes: string[];
  /** 历史冲突归档 */
  resolvedConflicts: string[];
  affiliate: AffiliateLink | null;

  /** 是否有深度评测文章 */
  hasReview: boolean;
  /** 评测内容补充章节（review 文章提供） */
  learnMore: { label: string; href: string }[];
}
