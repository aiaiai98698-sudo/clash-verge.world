import { BRANDS, CLASH_READY_BRANDS, toPricingPlan } from '@data/brands';
import type { Brand } from '@data/brands/types';
import { brandById } from '@data/brands';

/**
 * 工具页的客户端数据集
 * ---------------------------------------------------------------------------
 * 这些数据会以 JSON 形式内联到页面（script type="application/json"），
 * 由浏览器本地脚本读取并筛选。不上传、不请求接口、不记录用户输入。
 */

export interface ToolPlan {
  id: string;
  brandId: string;
  brand: string;
  brandSlug: string;
  name: string;
  cycle: string;
  cycleLabel: string;
  price: number | null;
  derivedMonthly: number | null;
  dataGB: number | null;
  period: string;
  monthly: number | null;
  unit: number | null;
  devices: string;
  historical: boolean;
  reviewHref: string;
}

export interface ToolBrand {
  id: string;
  slug: string;
  name: string;
  tier: string;
  access: string;
  clash: string;
  clashOk: boolean;
  lineTypes: string[];
  protocols: string[];
  regions: string[];
  founded: number | null;
  dataStatus: string;
  supported: boolean;
  tagline: string;
  planCount: number;
  pendingCount: number;
  benchCount: number;
  minMonthly: number | null;
  onetimeCount: number;
}

const CYCLE_LABEL: Record<string, string> = {
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  yearly: '年付',
  biennial: '两年付',
  triennial: '三年付',
  onetime: '一次性',
};

export function toolDataset() {
  const plans: ToolPlan[] = [];
  const brands: ToolBrand[] = BRANDS.map((brand: Brand) => {
    for (const raw of brand.plans) {
      const plan = toPricingPlan(brand, raw);
      plans.push({
        id: plan.id,
        brandId: brand.id,
        brand: brand.name,
        brandSlug: brand.slug,
        name: plan.name,
        cycle: plan.cycle,
        cycleLabel: CYCLE_LABEL[plan.cycle] ?? plan.cycle,
        price: plan.price,
        derivedMonthly: plan.derivedMonthly,
        dataGB: plan.dataGB,
        period: plan.dataPeriod,
        monthly: plan.monthlyEquivalent,
        unit: plan.unitCost,
        devices: plan.devices,
        historical: plan.status === 'historical' || brand.status === 'historical',
        reviewHref: `/brands/${brand.slug}/`,
      });
    }
    const currentPlans = brand.plans
      .map((raw) => toPricingPlan(brand, raw))
      .filter((p) => p.status !== 'historical');
    const monthlies = currentPlans
      .map((p) => p.monthlyEquivalent)
      .filter((v): v is number => v !== null);
    return {
      id: brand.id,
      slug: brand.slug,
      name: brand.name,
      tier: brand.tier,
      access: brand.clientAccess,
      clash: brand.compat.clash,
      clashOk: brand.compat.clash === 'recorded' || brand.compat.clash === 'confirmed',
      lineTypes: brand.lineTypes,
      protocols: brand.protocols,
      regions: brand.nodeCoverage.map((n) => n.region),
      founded: brand.foundedYear,
      dataStatus: brand.dataStatus,
      supported: CLASH_READY_BRANDS.some((b) => b.id === brand.id),
      tagline: brand.tagline,
      planCount: currentPlans.length,
      pendingCount: brand.pending.length,
      benchCount: brand.benchmark ? brand.benchmark.rows.filter((r) => r.downloadMbps !== null).length : 0,
      minMonthly: monthlies.length ? Math.min(...monthlies) : null,
      onetimeCount: currentPlans.filter((p) => p.cycle === 'onetime').length,
    };
  });

  return {
    plans,
    brands,
    meta: {
      dataDate: '2026-11-30',
      benchmarkDate: '2026-10-19',
      note: '价格为资料记载价，资料本身标注现行价格待核实。所有筛选在浏览器本地完成，不上传任何数据。',
    },
  };
}

/** 工具结果里要显示的品牌链接 */
export function brandLink(slug: string): string {
  return `/brands/${slug}/`;
}

export function shortBrand(id: string): string {
  return brandById(id)?.name ?? id;
}
