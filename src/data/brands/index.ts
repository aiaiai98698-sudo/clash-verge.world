import type { Brand, Plan } from './types';
import { guangsuyun } from './guangsuyun';
import { FEATURED_BRANDS } from './featured';
import { LIBRARY_BRANDS } from './library';
import { HISTORICAL_BRANDS } from './historical';

export * from './types';
export { SERVICE_ORDER } from './_helpers';

/** 全部 32 个品牌，顺序：主推 → 商业重点 → 品牌库 → 历史档案 */
export const BRANDS: Brand[] = [guangsuyun, ...FEATURED_BRANDS, ...LIBRARY_BRANDS, ...HISTORICAL_BRANDS];

export const BRAND_COUNT = BRANDS.length;

const bySlug = new Map(BRANDS.map((b) => [b.slug, b]));
const byId = new Map(BRANDS.map((b) => [b.id, b]));

export function getBrand(slug: string): Brand | undefined {
  return bySlug.get(slug);
}

export function brandById(id: string): Brand | undefined {
  return byId.get(id);
}

export function brandName(id: string): string {
  return byId.get(id)?.name ?? id;
}

/** 商业展示顺序（含历史档案，历史档案排在最后） */
export function brandsInDisplayOrder(): Brand[] {
  const ordered = BRANDS.filter((b) => b.displayOrder !== null).sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  const rest = BRANDS.filter((b) => b.displayOrder === null);
  return [...ordered, ...rest];
}

/** 当前品牌（非历史档案） */
export const CURRENT_BRANDS = BRANDS.filter((b) => b.status === 'current');
export const PRIMARY_BRAND = guangsuyun;
export const FEATURED = [guangsuyun, ...FEATURED_BRANDS];
export const LIBRARY = LIBRARY_BRANDS;
export const HISTORICAL = HISTORICAL_BRANDS;

/** 明确支持第三方订阅（Clash 可直接使用）的品牌 */
export const CLASH_READY_BRANDS = BRANDS.filter(
  (b) => b.compat.clash === 'recorded' || b.compat.clash === 'confirmed'
);

/** 自研客户端 + 第三方订阅双支持 */
export const DUAL_ACCESS_BRANDS = BRANDS.filter((b) => b.clientAccess === 'dual');

/** 仅专属客户端，第三方客户端不可用 */
export const PROPRIETARY_ONLY_BRANDS = BRANDS.filter(
  (b) => b.clientAccess === 'proprietary_client' || b.compat.clash === 'proprietary_only'
);

/** 兼容性待核实（不能归入任何一方的品牌） */
export const PENDING_COMPAT_BRANDS = BRANDS.filter((b) => !CLASH_READY_BRANDS.includes(b) && !PROPRIETARY_ONLY_BRANDS.includes(b));

/** 有可比较测速记录的品牌 */
export const BRANDS_WITH_BENCHMARK = BRANDS.filter(
  (b) => b.benchmark && b.benchmark.rows.some((r) => r.latencyMs !== null)
);

/** 已确认推广入口可用的品牌 */
export const BRANDS_WITH_ACTIVE_AFFILIATE = BRANDS.filter((b) => b.affiliate?.status === 'active');

/** 推广入口待确认的品牌（页面不得出现跳转按钮） */
export const BRANDS_WITH_PENDING_AFFILIATE = BRANDS.filter(
  (b) => b.affiliate?.status === 'pending_confirmation'
);

/** 存在未解决资料冲突的品牌 */
export const CONFLICT_BRANDS = BRANDS.filter((b) => b.dataStatus === 'conflict');

/** 有历史冲突已归档的品牌 */
export const RESOLVED_BRANDS = BRANDS.filter((b) => b.resolvedConflicts.length > 0);

/* ------------------------------------------------------------------ */
/* 套餐聚合                                                             */
/* ------------------------------------------------------------------ */

export interface PricingPlan extends Plan {
  brand: Brand;
  /** 折合月均（CNY）：月付=价格，年付=价格/12，一次性=null */
  monthlyEquivalent: number | null;
  /** 单位流量成本（CNY/GB） */
  unitCost: number | null;
  /** 是否为「已确认应付总额」口径 */
  confirmedPrice: boolean;
}

const CYCLE_MONTHS: Record<string, number> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  yearly: 12,
  biennial: 24,
  triennial: 36,
};

export function toPricingPlan(brand: Brand, plan: Plan): PricingPlan {
  const months = CYCLE_MONTHS[plan.cycle] ?? null;
  let monthlyEquivalent: number | null = null;
  if (plan.price !== null && months !== null) {
    monthlyEquivalent = Math.round((plan.price / months) * 100) / 100;
  } else if (plan.derivedMonthly !== null) {
    monthlyEquivalent = plan.derivedMonthly;
  }
  const unitCost =
    plan.price !== null && plan.dataGB !== null && plan.dataGB > 0
      ? Math.round((plan.price / plan.dataGB) * 10000) / 10000
      : null;
  return {
    ...plan,
    brand,
    monthlyEquivalent,
    unitCost,
    confirmedPrice: plan.price !== null,
  };
}

/** 全部套餐（含历史） */
export const ALL_PLANS: PricingPlan[] = BRANDS.flatMap((b) => b.plans.map((p) => toPricingPlan(b, p)));

/** 当前在售的、价格与流量均明确的套餐 —— 排行榜基础 */
export const CURRENT_PLANS = ALL_PLANS.filter(
  (p) => p.status !== 'historical' && p.brand.status === 'current' && p.rankEligible && p.price !== null
);

/** 当前在售但有冲突或待确认的套餐 */
export const UNCONFIRMED_PLANS = ALL_PLANS.filter(
  (p) => p.brand.status === 'current' && (p.price === null || !p.rankEligible) && p.status !== 'historical'
);

export const MONTHLY_PLANS = CURRENT_PLANS.filter((p) => p.cycle === 'monthly');
export const YEARLY_PLANS = CURRENT_PLANS.filter((p) => p.cycle === 'yearly');
export const ONETIME_PLANS = CURRENT_PLANS.filter((p) => p.cycle === 'onetime');

/* ------------------------------------------------------------------ */
/* 站点统计                                                             */
/* ------------------------------------------------------------------ */

export const BRAND_STATS = {
  total: BRANDS.length,
  primary: 1,
  featured: FEATURED_BRANDS.length,
  library: LIBRARY_BRANDS.length,
  historical: HISTORICAL_BRANDS.length,
  current: CURRENT_BRANDS.length,
  clashReady: CLASH_READY_BRANDS.length,
  dualAccess: DUAL_ACCESS_BRANDS.length,
  proprietaryOnly: PROPRIETARY_ONLY_BRANDS.length,
  pendingCompat: PENDING_COMPAT_BRANDS.length,
  withBenchmark: BRANDS_WITH_BENCHMARK.length,
  plansRecorded: ALL_PLANS.length,
  currentPlans: CURRENT_PLANS.length,
  conflicts: CONFLICT_BRANDS.length,
  resolved: RESOLVED_BRANDS.length,
  pendingAffiliate: BRANDS_WITH_PENDING_AFFILIATE.length,
  activeAffiliate: BRANDS_WITH_ACTIVE_AFFILIATE.length,
} as const;

export function brandHref(slug: string): string {
  return `/brands/${slug}/`;
}
