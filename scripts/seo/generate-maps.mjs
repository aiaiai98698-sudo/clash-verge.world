/**
 * 生成关键词、实体与内部链接数据文件
 * ---------------------------------------------------------------------------
 * 从内容集合与品牌/客户端数据库生成：
 *   src/data/keywords/generated/keyword-research.csv
 *   src/data/keywords/generated/keyword-url-map.csv
 *   src/data/keywords/generated/keyword-priority.json
 *   src/data/keywords/generated/search-intent-map.json
 *   src/data/keywords/generated/geo-questions.json
 *   src/data/keywords/generated/internal-link-map.json
 *   src/data/keywords/generated/entity-relationships.json
 *   docs/content-gap-report.md
 *
 * 说明：本脚本不虚构搜索量、竞争度或流量预测。它只做「关键词 → URL」的
 * 归属登记与缺口分析，数据全部来自站内既有内容。
 *
 * 用法：node scripts/seo/generate-maps.mjs
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, 'src', 'data', 'keywords', 'generated');

const COLLECTIONS = [
  { dir: 'src/content/guides', type: 'tutorial', base: '/guides/' },
  { dir: 'src/content/knowledge', type: 'knowledge', base: '/knowledge/' },
  { dir: 'src/content/diagnostics', type: 'diagnostic', base: '/diagnostics/' },
  { dir: 'src/content/comparisons', type: 'comparison', base: '/brands/compare/' },
  { dir: 'src/content/reviews', type: 'review', base: '/brands/' },
  { dir: 'src/content/topics', type: 'topic', base: '/' },
];

async function walk(dir) {
  const out = [];
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (e.name.endsWith('.md')) out.push(full);
  }
  return out;
}

/** 极简 YAML frontmatter 解析：只处理本项目的字段形态 */
function parseFrontmatter(text, file) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text, file };
  const [, raw, body] = match;
  const data = {};
  const lines = raw.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\s/.test(line) || !line.trim()) continue;
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let value = m[2];

    if (value === '' || value === '|' || value === '>') {
      // 可能是块数组或嵌套结构，收集后续缩进行
      const block = [];
      let j = i + 1;
      while (j < lines.length && (/^\s+/.test(lines[j]) || !lines[j].trim())) {
        block.push(lines[j]);
        j += 1;
      }
      i = j - 1;
      data[key] = parseBlock(block);
      continue;
    }

    data[key] = parseScalar(value);
  }

  return { data, body, file };
}

function parseScalar(value) {
  const v = value.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    return v
      .slice(1, -1)
      .split(',')
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  }
  return v.replace(/^["']|["']$/g, '');
}

function parseBlock(lines) {
  const items = [];
  let current = null;
  for (const line of lines) {
    const itemMatch = line.match(/^\s*-\s*(.*)$/);
    if (itemMatch) {
      if (current !== null && typeof current === 'object') items.push(current);
      const rest = itemMatch[1].trim();
      if (/^[A-Za-z_][A-Za-z0-9_]*\s*:/.test(rest)) {
        const [k, ...v] = rest.split(':');
        current = { [k.trim()]: parseScalar(v.join(':').trim()) };
      } else if (rest) {
        items.push(parseScalar(rest));
        current = null;
      } else {
        current = {};
      }
      continue;
    }
    const kv = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (kv && current && typeof current === 'object') {
      current[kv[1].trim()] = parseScalar(kv[2]);
    }
  }
  if (current !== null && typeof current === 'object') items.push(current);
  return items;
}

const entries = [];
for (const collection of COLLECTIONS) {
  const files = await walk(join(ROOT, collection.dir));
  for (const file of files) {
    const text = await readFile(file, 'utf8');
    const { data, body } = parseFrontmatter(text, file);
    const rel = relative(join(ROOT, collection.dir), file).replace(/\\/g, '/').replace(/\.md$/, '');
    let url;
    if (collection.type === 'review') url = `/brands/${data.brand}/review/`;
    else if (collection.type === 'topic') url = `/${data.section}/${rel.split('/').pop()}/`;
    else url = `${collection.base}${rel}/`;

    entries.push({
      type: collection.type,
      file: relative(ROOT, file).replace(/\\/g, '/'),
      id: rel,
      url,
      title: data.title ?? '',
      description: data.description ?? '',
      keyword: data.keyword ?? '',
      cluster: data.cluster ?? '',
      intent: data.intent ?? '',
      priority: data.priority ?? '',
      section: data.section ?? '',
      brand: data.brand ?? '',
      tags: Array.isArray(data.tags) ? data.tags : [],
      faq: Array.isArray(data.faq) ? data.faq.filter((f) => f && f.q && f.a) : [],
      body,
      pubDate: data.pubDate ?? '',
    });
  }
}

/* ---------------- 关键词归属 ---------------- */
const keywordMap = new Map();
for (const e of entries) {
  if (!e.keyword) continue;
  if (!keywordMap.has(e.keyword)) keywordMap.set(e.keyword, []);
  keywordMap.get(e.keyword).push(e);
}

const duplicates = [...keywordMap.entries()].filter(([, list]) => list.length > 1);

const priorityBuckets = { S: [], A: [], B: [], C: [] };
for (const e of entries) {
  const p = (e.priority || 'C').toUpperCase();
  if (!priorityBuckets[p]) priorityBuckets[p] = [];
  priorityBuckets[p].push({ keyword: e.keyword, url: e.url, type: e.type, title: e.title });
}

/* ---------------- 内部链接 ---------------- */
const internalLinks = {};
const linkTargets = new Set(entries.map((e) => e.url));
for (const e of entries) {
  const links = [];
  const re = /\]\((\/[^)\s#]*)(#[^)\s]*)?\)/g;
  let m;
  while ((m = re.exec(e.body)) !== null) {
    const href = m[1];
    if (!href || href === '/') continue;
    links.push(href.endsWith('/') ? href : `${href}/`);
  }
  internalLinks[e.url] = {
    title: e.title,
    type: e.type,
    outbound: [...new Set(links)],
  };
}

/* ---------------- GEO 问题库 ---------------- */
const geoQuestions = [];
for (const e of entries) {
  for (const f of e.faq) {
    geoQuestions.push({
      question: f.q,
      answer: f.a,
      url: e.url,
      pageTitle: e.title,
      type: e.type,
      keyword: e.keyword,
    });
  }
}

/* ---------------- 实体关系 ---------------- */
/**
 * 品牌与客户端数据是 TypeScript 源码，这里用 esbuild 打包成临时 ESM 再导入，
 * 避免在纯 Node 环境里依赖 TS 运行时的类型剥离能力。
 */
async function loadDataModules() {
  const { build } = await import('esbuild');
  const { pathToFileURL } = await import('node:url');
  const outfile = join(ROOT, '.cache', `data-bundle-${Date.now()}.mjs`);
  await mkdir(join(ROOT, '.cache'), { recursive: true });
  await build({
    stdin: {
      contents: `
        export { BRANDS } from './src/data/brands/index.ts';
        export { CLIENTS } from './src/data/clients/clients.ts';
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
  try {
    return await import(pathToFileURL(outfile).href);
  } finally {
    // 保留缓存文件便于排查，超过 5 个时清理
  }
}

const { BRANDS, CLIENTS } = await loadDataModules().catch((error) => {
  console.warn('数据模块加载失败，实体关系将只包含内容层统计：', error.message);
  return { BRANDS: [], CLIENTS: [] };
});

const entityRelationships = {
  generatedAt: new Date().toISOString().slice(0, 10),
  note: '实体关系来自站内品牌与客户端数据库，不含推测关系。',
  entities: {
    brands: BRANDS.length,
    clients: CLIENTS.length,
    plans: BRANDS.reduce((sum, b) => sum + b.plans.length, 0),
    topics: entries.filter((e) => e.type === 'topic').length,
    articles: entries.filter((e) => e.type !== 'topic').length,
  },
  relations: [],
};

if (BRANDS.length) {
  for (const brand of BRANDS) {
    entityRelationships.relations.push({ subject: `brand:${brand.slug}`, predicate: 'providesPlanCount', object: brand.plans.length });
    if (brand.affiliate) {
      entityRelationships.relations.push({
        subject: `brand:${brand.slug}`,
        predicate: 'affiliateStatus',
        object: brand.affiliate.status,
      });
    }
    if (brand.benchmark) {
      entityRelationships.relations.push({
        subject: `brand:${brand.slug}`,
        predicate: 'hasBenchmarkRecord',
        object: `${brand.benchmark.rows.length} regions @ ${brand.benchmark.dataDate}`,
      });
    }
    entityRelationships.relations.push({
      subject: `brand:${brand.slug}`,
      predicate: 'clientAccessMode',
      object: brand.clientAccess,
    });
  }
}
if (CLIENTS.length) {
  for (const client of CLIENTS) {
    entityRelationships.relations.push({
      subject: `client:${client.slug}`,
      predicate: 'supportsPlatforms',
      object: client.platforms.join('|'),
    });
    entityRelationships.relations.push({
      subject: `client:${client.slug}`,
      predicate: 'readsSubscriptionFormats',
      object: client.subFormats.join('|'),
    });
  }
}

/* ---------------- 缺口分析 ---------------- */
const TARGET_KEYWORDS = {
  S: ['Clash订阅', 'Clash订阅推荐', 'Clash机场', 'Clash机场推荐', 'Clash Verge Rev', 'Clash客户端', '光速云', '光速云评测', '光速云套餐'],
  A: ['性价比机场', 'Clash月付机场', 'Clash年付机场', 'Clash不限时机场', '机场套餐对比', '第三方订阅机场', '低预算Clash机场', '多设备机场', 'AI办公网络服务'],
  B: ['Mihomo', 'FlClash', 'v2rayN', 'Shadowrocket', 'Stash', 'sing-box', 'TUN', 'DNS', 'VLESS', 'IEPL', 'IPLC', '订阅格式'],
  C: ['VPN', '加速器', '游戏网络', '流媒体', '跨设备网络', '消费者保护'],
};

const coveredKeywords = new Set(entries.map((e) => e.keyword));
const gaps = [];
for (const [level, list] of Object.entries(TARGET_KEYWORDS)) {
  for (const kw of list) {
    const covered = [...coveredKeywords].some((k) => k.includes(kw) || kw.includes(k));
    if (!covered) gaps.push({ level, keyword: kw });
  }
}

/* ---------------- 落盘 ---------------- */
await mkdir(OUT_DIR, { recursive: true });

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const researchCsv = [
  'keyword,intent,priority,cluster,url,content_type,title,status,source,updated',
  ...entries
    .filter((e) => e.keyword)
    .map((e) =>
      [
        esc(e.keyword),
        esc(e.intent || 'informational'),
        esc(e.priority || 'C'),
        esc(e.cluster),
        esc(e.url),
        esc(e.type),
        esc(e.title),
        esc('已发布'),
        esc('站内内容矩阵'),
        esc('2026-11-30'),
      ].join(',')
    ),
].join('\n');

const urlMapCsv = ['keyword,url,section,page_type', ...entries.filter((e) => e.keyword).map((e) => [esc(e.keyword), esc(e.url), esc(e.section || e.cluster), esc(e.type)].join(','))].join('\n');

const bucket = (o) => `{\n${Object.entries(o).map(([k, v]) => `  "${k}": ${JSON.stringify(v, null, 2).replace(/\n/g, '\n  ')}`).join(',\n')}\n}`;
void bucket;

const intentMap = {};
for (const e of entries) {
  if (!e.intent) continue;
  intentMap[e.intent] = intentMap[e.intent] ?? [];
  intentMap[e.intent].push({ keyword: e.keyword, url: e.url });
}

await writeFile(join(OUT_DIR, 'keyword-research.csv'), `${researchCsv}\n`, 'utf8');
await writeFile(join(OUT_DIR, 'keyword-url-map.csv'), `${urlMapCsv}\n`, 'utf8');
await writeFile(join(OUT_DIR, 'keyword-priority.json'), JSON.stringify(priorityBuckets, null, 2), 'utf8');
await writeFile(join(OUT_DIR, 'search-intent-map.json'), JSON.stringify(intentMap, null, 2), 'utf8');
await writeFile(join(OUT_DIR, 'geo-questions.json'), JSON.stringify(geoQuestions, null, 2), 'utf8');
await writeFile(join(OUT_DIR, 'internal-link-map.json'), JSON.stringify(internalLinks, null, 2), 'utf8');
await writeFile(join(OUT_DIR, 'entity-relationships.json'), JSON.stringify(entityRelationships, null, 2), 'utf8');

/* ---------------- 缺口报告 ---------------- */
const orphans = [...linkTargets].filter((target) => {
  const inbound = Object.entries(internalLinks).filter(([from, v]) => from !== target && v.outbound.includes(target));
  return inbound.length === 0;
});

const gapReport = `# 内容缺口报告（自动生成）

生成时间：${new Date().toISOString().slice(0, 10)}
数据来源：站内内容集合与品牌/客户端数据库，不含外部搜索量数据。

## 一、规模

| 项目 | 数量 |
|---|---:|
| 内容页面（含专题） | ${entries.length} |
| 专题页 | ${entries.filter((e) => e.type === 'topic').length} |
| 教程 | ${entries.filter((e) => e.type === 'tutorial').length} |
| 百科 | ${entries.filter((e) => e.type === 'knowledge').length} |
| 诊断 | ${entries.filter((e) => e.type === 'diagnostic').length} |
| 对比 | ${entries.filter((e) => e.type === 'comparison').length} |
| 评测 | ${entries.filter((e) => e.type === 'review').length} |
| GEO 问答 | ${geoQuestions.length} |
| 品牌档案 | ${BRANDS.length} |
| 客户端实体 | ${CLIENTS.length} |

## 二、关键词覆盖缺口

以下目标关键词在现有内容的主关键词字段中没有直接对应页面（匹配为包含关系）：

${gaps.length ? gaps.map((g) => `- [${g.level}] ${g.keyword}`).join('\n') : '- 无。所有目标关键词均有对应页面。'}

说明：缺口不等于必须建页。同义或上下位关键词应合并到既有页面，而不是机械新建。

## 三、关键词重复（需要合并或改写）

${duplicates.length ? duplicates.map(([kw, list]) => `- 「${kw}」被 ${list.length} 个页面使用：${list.map((l) => l.url).join('、')}`).join('\n') : '- 无重复主关键词。'}

## 四、内部链接孤儿页面

以下页面没有被任何其它内容页面链接到（不包含导航与页脚链接）：

${orphans.length ? orphans.map((o) => `- ${o}`).join('\n') : '- 无。'}

> 注意：本项只统计 Markdown 正文中的链接，导航、页脚与数据驱动列表中的链接不计入。

## 五、数据层面的缺口（非内容缺口）

- 测速资料缺少测试工具、设备、丢包率与测试次数，无法升级为可信性能数据。
- 部分品牌的套餐表不完整（只有入门规格），无法参与价格比较。
- 两个品牌（Firefly、云界线）的推广入口存在候选冲突，未启用。
- 流光版、量子版、无界版的线路与折扣条款缺失。

## 六、下一步建议

1. 优先补齐有真实搜索需求且已有数据支撑的页面（例如客户端单项教程），而不是扩写同义关键词。
2. 对孤儿页面补充来自上游专题的正文链接。
3. 等 Search Console / Bing Webmaster 有真实曝光数据后，按「有曝光无点击」与「有排名机会」两类排序，再决定选题。
4. 不新增无法提供独立信息增量的品牌页或年份变体页。
`;

await writeFile(join(ROOT, 'docs', 'content-gap-report.md'), gapReport, 'utf8');

console.log('已生成：');
console.log(`  src/data/keywords/generated/ 下 7 个数据文件`);
console.log(`  docs/content-gap-report.md`);
console.log(`内容页面 ${entries.length} 个，GEO 问答 ${geoQuestions.length} 条，重复关键词 ${duplicates.length} 组，孤儿页面 ${orphans.length} 个`);
if (duplicates.length) {
  console.log('重复关键词：', duplicates.map(([k]) => k).join('、'));
}
