import {
  CURRENT_PLANS,
  MONTHLY_PLANS,
  YEARLY_PLANS,
  ONETIME_PLANS,
  UNCONFIRMED_PLANS,
  type PricingPlan,
} from '@data/brands';

/** 稳定的次级排序：先按价格，再按品牌展示顺序，最后按套餐 id */
function tieBreak(a: PricingPlan, b: PricingPlan): number {
  const ao = a.brand.displayOrder ?? 999;
  const bo = b.brand.displayOrder ?? 999;
  if (ao !== bo) return ao - bo;
  return a.id.localeCompare(b.id);
}

/** 月付榜：按实际应付月付金额升序 */
export function monthlyRanking(pool: PricingPlan[] = MONTHLY_PLANS): PricingPlan[] {
  return pool
    .filter((p) => p.price !== null)
    .slice()
    .sort((a, b) => (a.price! - b.price!) || tieBreak(a, b));
}

/** 年付榜：按计费周期折算的月均价升序（年付总额已知） */
export function yearlyRanking(pool: PricingPlan[] = YEARLY_PLANS): PricingPlan[] {
  return pool
    .filter((p) => p.monthlyEquivalent !== null)
    .slice()
    .sort((a, b) => (a.monthlyEquivalent! - b.monthlyEquivalent!) || tieBreak(a, b));
}

/** 一次性榜：按单位流量成本升序，流量按套餐内总量计算 */
export function onetimeRanking(pool: PricingPlan[] = ONETIME_PLANS): PricingPlan[] {
  return pool
    .filter((p) => p.unitCost !== null)
    .slice()
    .sort((a, b) => (a.unitCost! - b.unitCost!) || tieBreak(a, b));
}

/** 单位流量成本榜：仅限每月重置的月付套餐，避免与一次性总量混算 */
export function unitCostRanking(pool: PricingPlan[] = MONTHLY_PLANS): PricingPlan[] {
  return pool
    .filter((p) => p.unitCost !== null && p.dataPeriod === 'monthly_reset')
    .slice()
    .sort((a, b) => (a.unitCost! - b.unitCost!) || tieBreak(a, b));
}

/** 大流量：月流量 ≥ 700GB 的月付或年付套餐 */
export function largeFlowRanking(): PricingPlan[] {
  return monthlyRanking(
    CURRENT_PLANS.filter((p) => p.dataPeriod === 'monthly_reset' && (p.dataGB ?? 0) >= 700)
  );
}

/**
 * 小流量：月流量 ≤ 100GB 的月度或年度套餐（含年付小包）。
 * 一次性流量包不进入此榜，因为其流量口径不同。
 */
export function smallFlowRanking(): PricingPlan[] {
  return yearlyRanking(
    CURRENT_PLANS.filter((p) => p.dataPeriod === 'monthly_reset' && (p.dataGB ?? 0) <= 100)
  );
}

/** 资料折算价（未提供应付总额）——单独成表，不混入已确认榜 */
export function derivedRanking(): PricingPlan[] {
  return UNCONFIRMED_PLANS.filter((p) => p.derivedMonthly !== null)
    .slice()
    .sort((a, b) => (a.derivedMonthly! - b.derivedMonthly!) || tieBreak(a, b));
}

/** 同预算筛选 */
export function withinBudget(maxMonthly: number): PricingPlan[] {
  return CURRENT_PLANS.filter(
    (p) => p.monthlyEquivalent !== null && p.monthlyEquivalent <= maxMonthly && p.cycle !== 'onetime'
  ).sort((a, b) => (a.monthlyEquivalent! - b.monthlyEquivalent!) || tieBreak(a, b));
}
