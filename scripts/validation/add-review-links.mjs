/**
 * 补内链：品牌评测互相链接 + 横评入口
 * ---------------------------------------------------------------------------
 * 目标：让「评测 → 同类评测 / 横评」形成闭环，同时给横评页面一个正文入链。
 * 只追加一个「同系列评测」小节，不改动原有内容。
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const REVIEW_DIR = 'src/content/reviews';

/** 每个评测追加的横评入口（slug 对应 /brands/compare/{slug}/） */
const COMPARISONS = {
  guangsuyun: ['guangsuyun-vs-xiaoming', 'guangsuyun-vs-muguang', 'guangsuyun-vs-feimao', 'onetime-packs-compared'],
  muguang: ['guangsuyun-vs-muguang', 'muguang-vs-feimao', 'onetime-packs-compared'],
  feimao: ['guangsuyun-vs-feimao', 'muguang-vs-feimao', 'onetime-packs-compared'],
  xiaoming: ['guangsuyun-vs-xiaoming', 'monthly-vs-yearly-airport', 'onetime-packs-compared'],
  weifeng: ['onetime-packs-compared', 'clash-ready-vs-proprietary'],
  dalao: ['budget-5-6-yuan-group', 'clash-ready-vs-proprietary'],
  xingdaomeng: ['onetime-packs-compared', 'budget-5-6-yuan-group'],
  yinxingren: ['clash-ready-vs-proprietary', 'onetime-packs-compared'],
  wuyou: ['onetime-packs-compared', 'clash-ready-vs-proprietary'],
  weitu: ['onetime-packs-compared', 'iepl-vs-bgp-selection'],
};

/** 横评标题（用于链接文字），与文件 frontmatter 的 title 一致 */
const COMPARE_TITLES = {
  'guangsuyun-vs-xiaoming': '光速云与小明 Cloud 对比',
  'guangsuyun-vs-muguang': '光速云与暮光加速对比',
  'guangsuyun-vs-feimao': '光速云与飞猫云对比',
  'muguang-vs-feimao': '暮光加速与飞猫云对比',
  'clash-ready-vs-proprietary': 'Clash 兼容机场与专属客户端机场对比',
  'monthly-vs-yearly-airport': '月付与年付机场对比',
  'budget-5-6-yuan-group': '5.6 元折算档横评',
  'onetime-packs-compared': '一次性流量包横评',
  'iepl-vs-bgp-selection': 'IEPL 与 BGP 线路怎么选',
};

/* 读取所有评测的 slug 与标题 */
const files = readdirSync(REVIEW_DIR).filter((f) => f.endsWith('.md'));
const reviews = files.map((file) => {
  const text = readFileSync(`${REVIEW_DIR}/${file}`, 'utf8');
  const slug = file.replace(/\.md$/, '');
  const title = text.match(/^title:\s*"?(.+?)"?\s*$/m)?.[1] ?? slug;
  return { file, slug, title, text };
});

const labelOf = (slug) => {
  const found = reviews.find((r) => r.slug === slug);
  return found ? found.title.replace(/[：:].*$/, '') : slug;
};

const order = reviews.map((r) => r.slug);

let changed = 0;
for (const review of reviews) {
  if (review.text.includes('## 同系列评测')) {
    console.log(`跳过（已存在）: ${review.file}`);
    continue;
  }

  // 取环形顺序里的后 3 篇，保证每篇都被别的评测链到
  const idx = order.indexOf(review.slug);
  const others = [1, 2, 3].map((step) => order[(idx + step) % order.length]).filter((s) => s !== review.slug);

  const reviewLinks = others.map((slug) => `- [${labelOf(slug)}](/brands/${slug}/review/)`);
  const compareLinks = (COMPARISONS[review.slug] ?? []).map(
    (slug) => `- [${COMPARE_TITLES[slug] ?? slug}](/brands/compare/${slug}/)`
  );

  const block = `

## 同系列评测

${reviewLinks.join('\n')}

横向比较与替代方案：

${compareLinks.join('\n')}
`;

  writeFileSync(`${REVIEW_DIR}/${review.file}`, `${review.text.replace(/\s+$/, '')}${block}`, 'utf8');
  changed += 1;
  console.log(`已追加同系列评测: ${review.file}（${others.length} 篇评测 + ${compareLinks.length} 条横评）`);
}

/* 两处补充：知识页与价格专题指向线路横评与一次性横评 */
const EXTRA = [
  {
    file: 'src/content/knowledge/iepl-ipld-difference.md',
    link: '/brands/compare/iepl-vs-bgp-selection/',
    block: `
延伸阅读：[IEPL 与 BGP 线路怎么选](/brands/compare/iepl-vs-bgp-selection/)——把专线机制与选路机制分开看，
再决定按什么条件挑线路。
`,
  },
  {
    file: 'src/content/topics/pricing/onetime.md',
    link: '/brands/compare/onetime-packs-compared/',
    block: `
横向对照：[一次性流量包横评](/brands/compare/onetime-packs-compared/)把六家的总价、总量与单位成本放在一张表里，
并说明为什么一次性套餐的单价普遍高于月付档。
`,
  },
];

for (const item of EXTRA) {
  const text = readFileSync(item.file, 'utf8');
  if (text.includes(item.link)) {
    console.log(`跳过（已包含链接）: ${item.file}`);
    continue;
  }
  writeFileSync(item.file, `${text.replace(/\s+$/, '')}\n${item.block}`, 'utf8');
  console.log(`已追加延伸阅读: ${item.file}`);
}

console.log(`\n共修改 ${changed} 篇评测`);
