import type { Brand, CompatState, Plan } from '@data/brands/types';
import { toPricingPlan, type PricingPlan } from '@data/brands';
import { fmtCny, fmtGB, fmtMonthly, CYCLE_LABEL, DATA_PERIOD_LABEL } from './format';

export const COMPAT_TEXT: Record<CompatState, string> = {
  confirmed: '明确兼容',
  recorded: '资料记载支持',
  proprietary_only: '不支持，仅专属客户端',
  pending: '待核实',
  not_confirmed: '资料未提及',
};

export function clashVerdict(brand: Brand): { label: string; tone: 'ok' | 'warn' | 'bad' | 'info'; text: string } {
  if (brand.compat.clash === 'confirmed' || brand.compat.clash === 'recorded') {
    return {
      label: '可以导入',
      tone: 'ok',
      text: `资料记载 ${brand.name} 提供第三方订阅导入，Clash / Mihomo 系客户端可用。这一结论来自品牌资料，未在客户端层面逐版本验证，实际订阅格式以下发配置为准。`,
    };
  }
  if (brand.compat.clash === 'proprietary_only' || brand.clientAccess === 'proprietary_client') {
    return {
      label: '不能导入',
      tone: 'bad',
      text: `${brand.name} 使用专属客户端登录，不提供可导入的订阅地址。Clash、Mihomo、Shadowrocket 等第三方客户端无法直接使用。`,
    };
  }
  if (brand.dataStatus === 'conflict' || brand.clientAccess === 'conflict') {
    return {
      label: '存在冲突',
      tone: 'warn',
      text: `${brand.name} 的第三方订阅政策在资料中互相矛盾：一处描述为专属客户端，另一处称订阅无需转换。本站不将其归入 Clash 已确认兼容品牌，购买前须向服务商确认。`,
    };
  }
  return {
    label: '待核实',
    tone: 'warn',
    text: `现有资料没有说明 ${brand.name} 的客户端形式与订阅政策，因此无法判断 Clash 能否导入。这是资料缺口，不是否定结论。`,
  };
}

/** 当前在售套餐（排除历史记录），带折算字段 */
export function brandPlans(brand: Brand): PricingPlan[] {
  return brand.plans.map((p) => toPricingPlan(brand, p));
}

export function brandCurrentPlans(brand: Brand): PricingPlan[] {
  return brandPlans(brand).filter((p) => p.status !== 'historical');
}

export function brandHistoricalPlans(brand: Brand): PricingPlan[] {
  return brandPlans(brand).filter((p) => p.status === 'historical');
}

/** 月均门槛最低的可比套餐（由 buildBrandView 计算，避免多处重复过滤） */
export interface BrandView {
  plans: PricingPlan[];
  currentPlans: PricingPlan[];
  historicalPlans: PricingPlan[];
  cheapest: PricingPlan | null;
  cheapestMonthly: PricingPlan | null;
  monthlyFrom: PricingPlan | null;
  onetimeFrom: PricingPlan | null;
  yearlyFrom: PricingPlan | null;
  compat: ReturnType<typeof clashVerdict>;
  hasAnyPrice: boolean;
}

function pickByCycle(plans: PricingPlan[], cycle: Plan['cycle']): PricingPlan | null {
  const list = plans.filter((p) => p.cycle === cycle && p.price !== null);
  if (!list.length) return null;
  return list.sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
}

export function buildBrandView(brand: Brand): BrandView {
  const plans = brandPlans(brand);
  const currentPlans = plans.filter((p) => p.status !== 'historical');
  const historicalPlans = plans.filter((p) => p.status === 'historical');
  const withMonthly = currentPlans.filter((p) => p.monthlyEquivalent !== null);
  const cheapestMonthly =
    withMonthly.slice().sort((a, b) => (a.monthlyEquivalent ?? 999) - (b.monthlyEquivalent ?? 999))[0] ?? null;
  return {
    plans,
    currentPlans,
    historicalPlans,
    cheapest: cheapestMonthly,
    cheapestMonthly,
    monthlyFrom: pickByCycle(currentPlans, 'monthly'),
    onetimeFrom: pickByCycle(currentPlans, 'onetime'),
    yearlyFrom: pickByCycle(currentPlans, 'yearly'),
    compat: clashVerdict(brand),
    hasAnyPrice: currentPlans.some((p) => p.price !== null || p.derivedMonthly !== null),
  };
}

/** 品牌页 Answer-First 摘要 */
export function brandAnswer(brand: Brand, view: BrandView): string[] {
  const out: string[] = [];
  const founded = brand.foundedYear ? `${brand.foundedYear} 年开始运营（资料记载）` : '运营起始年份未记载';
  out.push(
    `${brand.name} 是本站资料库中收录的${brand.tier === 'historical' ? '历史档案品牌' : '机场服务品牌'}，${founded}，资料定位为${brand.positioning.slice(0, 3).join('、')}。`
  );

  if (view.compat.tone === 'ok') {
    out.push(`客户端方面，资料记载支持第三方订阅导入，Clash 与 Mihomo 系客户端可以尝试导入。`);
  } else if (view.compat.tone === 'bad') {
    out.push(`客户端方面，该品牌使用专属客户端，不提供订阅地址，Clash 用户无法使用。`);
  } else {
    out.push(`客户端方面，${view.compat.label === '存在冲突' ? '资料对第三方订阅的支持存在冲突' : '现有资料未说明客户端形式与订阅政策'}，Clash 兼容性仍待核实。`);
  }

  if (view.cheapestMonthly && view.cheapestMonthly.monthlyEquivalent !== null) {
    const p = view.cheapestMonthly;
    const priceText =
      p.price !== null
        ? `${fmtCny(p.price)} / ${CYCLE_LABEL[p.cycle]}`
        : `资料折算约 ${fmtMonthly(p.monthlyEquivalent)}/月（应付总额未提供）`;
    out.push(
      `价格方面，已记录 ${view.currentPlans.length} 档当前套餐，其中月均门槛最低的是「${p.name}」：${priceText}，${p.dataGB !== null ? fmtGB(p.dataGB) + (p.dataPeriod === 'package_total' ? ' 总量' : '/月') : '流量待核实'}。所有价格均为资料记载价。`
    );
  } else if (view.currentPlans.length) {
    out.push(`价格方面，已记录 ${view.currentPlans.length} 档套餐，但都没有可确认的应付金额，只能作为资料参考。`);
  } else {
    out.push('价格方面，现有资料没有提供可用的套餐表，本站没有补写。');
  }

  if (brand.benchmark) {
    const nums = brand.benchmark.rows.filter((r) => r.downloadMbps !== null);
    out.push(
      nums.length
        ? `性能方面，资料含 ${brand.benchmark.rows.length} 个地区的测速记录（${brand.benchmark.dataDate}，非晚高峰），状态为 reported / unverified，不是本站实测。`
        : `性能方面，资料中虽有测速表格，但所有数值均为「—」，没有任何可比较的数据。`
    );
  } else {
    out.push('性能方面，现有资料没有提供逐地区测速记录。');
  }
  return out;
}

/** 品牌页 FAQ（与正文可见内容一致，仅用于已有真实回答的问题） */
export function brandFaqs(brand: Brand, view: BrandView): { q: string; a: string }[] {
  const items: { q: string; a: string }[] = [];

  items.push({
    q: `${brand.name}支持 Clash 订阅吗？`,
    a: view.compat.text,
  });

  if (view.compat.tone === 'ok') {
    items.push({
      q: `${brand.name}的订阅要怎么导入 Clash Verge Rev？`,
      a: `在服务商后台复制订阅地址，打开 Clash Verge Rev 的「订阅」页面粘贴地址并更新，客户端会把配置下载为 Clash YAML。如果服务商只提供通用订阅链接，客户端会自动转换；转换失败通常意味着链接形态不被当前内核识别，需要在机场后台切换订阅格式。`,
    });
  } else if (view.compat.tone === 'bad') {
    items.push({
      q: `用${brand.name}可以换成第三方客户端吗？`,
      a: `按现有资料不能。专属客户端走账号登录与私有协议，不发放订阅地址，所以无法把节点迁移到 Clash、Shadowrocket 或 sing-box。更换客户端意味着更换服务商。`,
    });
  }

  if (brand.coupon?.code) {
    items.push({
      q: `${brand.name}的优惠码 ${brand.coupon.code} 怎么用？`,
      a: `${brand.coupon.note} 本站不保证优惠码当前有效，也不代表服务商的折扣承诺。下单前请在结算页面自行验证，并以实际扣款金额为准。`,
    });
  }

  items.push({
    q: `${brand.name}的测速数据是真实测试吗？`,
    a: brand.benchmark
      ? `不是本站实测。该数据是用户提供的文字记录，资料日期 ${brand.benchmark.dataDate}，原文标注「${brand.benchmark.condition.replace('原文标注：', '')}」，测速工具、设备、丢包率与测试次数均未提供，状态为 reported / unverified。它只能作为同一份资料内的横向参考。`
      : '该品牌目前没有可用的逐地区测速资料，本站也没有独立测试环境，因此不做性能判断。',
  });

  return items;
}

/** 同价位参考品牌：按月均门槛接近程度 */
export function similarBrands(brand: Brand, all: Brand[], limit = 3): Brand[] {
  const view = buildBrandView(brand);
  const base = view.cheapestMonthly?.monthlyEquivalent ?? null;
  return all
    .filter((b) => b.id !== brand.id && b.status === 'current')
    .map((b) => {
      const v = buildBrandView(b);
      const price = v.cheapestMonthly?.monthlyEquivalent ?? null;
      const diff = base !== null && price !== null ? Math.abs(price - base) : 999;
      const sameAccess = b.clientAccess === brand.clientAccess ? 0 : 5;
      return { b, score: diff + sameAccess };
    })
    .sort((x, y) => x.score - y.score)
    .slice(0, limit)
    .map((x) => x.b);
}

export function planFlowText(plan: PricingPlan): string {
  if (plan.dataGB === null) return '流量待核实';
  return `${fmtGB(plan.dataGB)} · ${DATA_PERIOD_LABEL[plan.dataPeriod]}`;
}
