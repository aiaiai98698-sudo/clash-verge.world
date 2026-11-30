/**
 * 数据完整性校验
 * ---------------------------------------------------------------------------
 * 校验品牌库、套餐、客户端与推广链接是否满足项目硬性约束。
 * 任何一项失败都会以非零退出码结束，便于接到 CI 或构建前钩子。
 *
 * 用法：node scripts/validation/validate-data.mjs
 */
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const failures = [];
const passes = [];
const warnings = [];

function check(name, condition, detail = '') {
  if (condition) passes.push(name);
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
}

function warn(name, condition, detail = '') {
  if (!condition) warnings.push(`${name}${detail ? ` — ${detail}` : ''}`);
}

async function loadData() {
  const { build } = await import('esbuild');
  const outfile = join(ROOT, '.cache', `validate-bundle-${Date.now()}.mjs`);
  await mkdir(join(ROOT, '.cache'), { recursive: true });
  await build({
    stdin: {
      contents: `
        export { BRANDS } from './src/data/brands/index.ts';
        export { CLIENTS } from './src/data/clients/clients.ts';
        export { SERVICE_ORDER } from './src/data/brands/_helpers.ts';
      `,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'silent',
  });
  return import(pathToFileURL(outfile).href);
}

const { BRANDS, CLIENTS, SERVICE_ORDER } = await loadData();

/* ---------------- 品牌基础 ---------------- */
check('品牌总数为 32', BRANDS.length === 32, `实际 ${BRANDS.length}`);

const ids = new Set();
const slugs = new Set();
for (const b of BRANDS) {
  check(`品牌 id 唯一：${b.id}`, !ids.has(b.id));
  check(`品牌 slug 唯一：${b.slug}`, !slugs.has(b.slug));
  ids.add(b.id);
  slugs.add(b.slug);
  check(`品牌 ${b.id} 有来源`, b.sourceIds.length > 0);
  check(`品牌 ${b.id} 有收录日期`, Boolean(b.recordedAt));
  check(`品牌 ${b.id} 有 tagline`, b.tagline.length > 10);
  check(`品牌 ${b.id} 的待核实数组存在`, Array.isArray(b.pending));
  check(`品牌 ${b.id} 的服务矩阵为 ${SERVICE_ORDER.length} 项`, b.services.length === SERVICE_ORDER.length);
}

const orders = BRANDS.filter((b) => b.displayOrder !== null).map((b) => b.displayOrder);
check('商业展示顺序无重复', new Set(orders).size === orders.length);
check('商业展示顺序从 1 开始连续', orders.slice().sort((a, b) => a - b).every((v, i) => v === i + 1));

/* ---------------- 层级分布 ---------------- */
const tiers = BRANDS.reduce((acc, b) => ({ ...acc, [b.tier]: (acc[b.tier] ?? 0) + 1 }), {});
check('主推品牌 1 个', tiers.primary === 1, JSON.stringify(tiers));
check('重点推荐 10 个', tiers.featured === 10, `实际 ${tiers.featured}`);
check('品牌库 18 个', tiers.library === 18, `实际 ${tiers.library}`);
check('历史档案 3 个', tiers.historical === 3, `实际 ${tiers.historical}`);

/* ---------------- 套餐 ---------------- */
const planIds = new Set();
for (const b of BRANDS) {
  for (const p of b.plans) {
    check(`套餐 id 唯一：${p.id}`, !planIds.has(p.id));
    planIds.add(p.id);
    check(`套餐 ${p.id} 有原文`, typeof p.raw === 'string' && p.raw.length > 4);
    if (p.price === null) {
      check(`套餐 ${p.id} 无价格时不得入榜`, p.rankEligible === false);
    }
    if (p.derivedMonthly !== null) {
      check(`套餐 ${p.id} 有折算价时 price 必须为 null`, p.price === null);
    }
    if (p.rankEligible) {
      check(`套餐 ${p.id} 入榜需有价格与流量`, p.price !== null && p.dataGB !== null);
    }
    if (p.status === 'historical') {
      check(`历史套餐 ${p.id} 不入榜`, p.rankEligible === false);
    }
    if (b.status === 'historical') {
      check(`历史品牌 ${b.id} 的套餐 ${p.id} 状态须为 historical`, p.status === 'historical');
    }
  }
}

/* ---------------- 光速云七档 ---------------- */
const gsy = BRANDS.find((b) => b.id === 'guangsuyun');
check('存在光速云品牌', Boolean(gsy));
if (gsy) {
  check('光速云套餐数 7', gsy.plans.length === 7, `实际 ${gsy.plans.length}`);
  const expected = [
    ['极速版', 25, 168, 'monthly'],
    ['流光版', 34, 268, 'monthly'],
    ['量子版', 68, 568, 'monthly'],
    ['无界版', 138, 900, 'monthly'],
    ['定制版', 680, 500, 'monthly'],
    ['轻量版', 99, 69, 'yearly'],
    ['致敬斯诺克147永久套餐', 147, 247, 'onetime'],
  ];
  for (const [name, price, gb, cycle] of expected) {
    const p = gsy.plans.find((x) => x.name === name);
    check(`光速云「${name}」存在`, Boolean(p));
    if (p) {
      check(`光速云「${name}」价格 ${price}`, p.price === price, `实际 ${p.price}`);
      check(`光速云「${name}」流量 ${gb}`, p.dataGB === gb, `实际 ${p.dataGB}`);
      check(`光速云「${name}」计费 ${cycle}`, p.cycle === cycle, `实际 ${p.cycle}`);
    }
  }
  check(
    '光速云一次性套餐为总量口径',
    gsy.plans.find((p) => p.cycle === 'onetime')?.dataPeriod === 'package_total'
  );
  check(
    '光速云统一推广入口完全一致',
    gsy.affiliate?.url === 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y',
    gsy.affiliate?.url ?? 'missing'
  );
  check('光速云优惠码为 AMM', gsy.coupon?.code === 'AMM');
  const bench = gsy.benchmark;
  const expectBench = { 香港: [22, 529], 台湾: [41, 114], 新加坡: [46, 387], 日本: [57, 135], 美国: [143, 18] };
  for (const [region, [lat, dl]] of Object.entries(expectBench)) {
    const row = bench?.rows.find((r) => r.region === region);
    check(`光速云测速 ${region} 延迟 ${lat}`, row?.latencyMs === lat, `实际 ${row?.latencyMs}`);
    check(`光速云测速 ${region} 下载 ${dl}`, row?.downloadMbps === dl, `实际 ${row?.downloadMbps}`);
  }
  check('光速云测速日期 2026-10-19', bench?.dataDate === '2026-10-19');
  check('光速云折扣仅覆盖极速版与定制版', gsy.discounts.length === 2);
  const lite = gsy.plans.find((p) => p.name === '轻量版');
  check('光速云轻量版不打折', lite?.discountNote?.includes('不打折'));
  const perm = gsy.plans.find((p) => p.cycle === 'onetime');
  check('光速云一次性套餐不打折', perm?.discountNote?.includes('不打折'));
}

/* ---------------- 小明 Cloud 测速 ---------------- */
const xm = BRANDS.find((b) => b.id === 'xiaoming');
if (xm?.benchmark) {
  const expect = { 香港: [25, 429], 台湾: [31, 104], 新加坡: [36, 287], 日本: [67, 105], 美国: [123, 12] };
  for (const [region, [lat, dl]] of Object.entries(expect)) {
    const row = xm.benchmark.rows.find((r) => r.region === region);
    check(`小明Cloud测速 ${region} 延迟 ${lat}`, row?.latencyMs === lat, `实际 ${row?.latencyMs}`);
    check(`小明Cloud测速 ${region} 下载 ${dl}`, row?.downloadMbps === dl, `实际 ${row?.downloadMbps}`);
  }
  check('小明Cloud 与光速云测速不再相同', JSON.stringify(xm.benchmark.rows) !== JSON.stringify(gsy?.benchmark?.rows));
  check('测速重复冲突已归档 resolved', xm.resolvedConflicts.length > 0 && (gsy?.resolvedConflicts.length ?? 0) > 0);
  check('小明Cloud 数据状态不是 conflict', xm.dataStatus !== 'conflict');
}

/* ---------------- 推广链接 ---------------- */
for (const b of BRANDS) {
  if (!b.affiliate) continue;
  check(`推广链接为 https：${b.id}`, b.affiliate.url.startsWith('https://'), b.affiliate.url);
  check(`推广链接无空格：${b.id}`, !/\s/.test(b.affiliate.url));
}
const firefly = BRANDS.find((b) => b.id === 'firefly');
check('Firefly 推广入口未启用', firefly?.affiliate?.status === 'pending_confirmation');
check('Firefly 保留两个候选版本', (firefly?.affiliate?.candidates?.length ?? 0) === 2);
const yjx = BRANDS.find((b) => b.id === 'yunjiexian');
check('云界线推广入口未启用', yjx?.affiliate?.status === 'pending_confirmation');
check('云界线保留两个候选版本', (yjx?.affiliate?.candidates?.length ?? 0) === 2);

/* ---------------- 客户端 ---------------- */
const clientIds = new Set();
const clientSlugs = new Set();
for (const c of CLIENTS) {
  check(`客户端 id 唯一：${c.id}`, !clientIds.has(c.id));
  check(`客户端 slug 唯一：${c.slug}`, !clientSlugs.has(c.slug));
  clientIds.add(c.id);
  clientSlugs.add(c.slug);
  check(`客户端 ${c.id} 有平台`, c.platforms.length > 0);
  check(`客户端 ${c.id} 有订阅格式`, c.subFormats.length > 0);
  check(`客户端 ${c.id} 有维护说明`, Boolean(c.maintenanceNote));
  check(`客户端 ${c.id} 有安全注意`, c.securityNotes.length > 0);
  if (c.officialUrl) {
    check(`客户端 ${c.id} 官方地址为 https`, c.officialUrl.startsWith('https://'), c.officialUrl);
  }
}

/* ---------------- 兼容性枚举 ---------------- */
const COMPAT = new Set(['confirmed', 'recorded', 'proprietary_only', 'pending', 'not_confirmed']);
for (const b of BRANDS) {
  for (const [key, value] of Object.entries(b.compat)) {
    check(`品牌 ${b.id} 兼容状态合法（${key}）`, COMPAT.has(value), String(value));
  }
}

/* ---------------- 输出 ---------------- */
console.log(`\n数据校验：${passes.length} 项通过，${failures.length} 项失败，${warnings.length} 项警告\n`);
if (warnings.length) {
  console.log('警告：');
  for (const w of warnings) console.log(`  ! ${w}`);
  console.log('');
}
if (failures.length) {
  console.log('失败：');
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log('全部硬性约束通过。');
console.log(`品牌 ${BRANDS.length} 个 / 套餐 ${planIds.size} 条 / 客户端 ${CLIENTS.length} 个`);
