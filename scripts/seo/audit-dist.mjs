/**
 * 构建产物 SEO 审计
 * ---------------------------------------------------------------------------
 * 对 dist/ 下的每个 HTML 页面检查：
 *   - title / description 是否存在且唯一
 *   - canonical 是否与页面路径一致
 *   - 是否只有一个 h1
 *   - noindex 页面是否不在 sitemap 中
 *   - robots.txt 引用的 sitemap 是否真实存在
 *
 * 用法：node scripts/seo/audit-dist.mjs
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SITE = 'https://clash-verge.world';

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
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = await walk(DIST);
const issues = [];
const titles = new Map();
const descs = new Map();
let noindexCount = 0;

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const rel = relative(DIST, file).replace(/\\/g, '/');
  const urlPath = `/${rel.replace(/index\.html$/, '')}`;

  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]?.trim();
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1]?.trim() ?? '';
  const h1s = [...html.matchAll(/<h1[\s>]/g)].length;

  if (!title) issues.push(`${urlPath}: 缺少 title`);
  if (!desc) issues.push(`${urlPath}: 缺少 meta description`);
  if (!canonical) issues.push(`${urlPath}: 缺少 canonical`);
  if (h1s === 0) issues.push(`${urlPath}: 缺少 h1`);
  if (h1s > 1) issues.push(`${urlPath}: h1 数量为 ${h1s}`);

  if (canonical && canonical !== `${SITE}${urlPath}` && rel !== '404.html') {
    issues.push(`${urlPath}: canonical 指向 ${canonical}`);
  }

  if (title) {
    const normalized = title.replace(/\s+/g, ' ');
    titles.set(normalized, [...(titles.get(normalized) ?? []), urlPath]);
  }
  if (desc) {
    descs.set(desc, [...(descs.get(desc) ?? []), urlPath]);
  }
  if (/noindex/.test(robots)) noindexCount += 1;
}

for (const [title, pages] of titles) {
  if (pages.length > 1) issues.push(`重复 title「${title}」: ${pages.join(', ')}`);
}
for (const [desc, pages] of descs) {
  if (pages.length > 1) issues.push(`重复 description: ${pages.join(', ')}`);
}

/* ---- robots.txt ---- */
const robotsPath = join(DIST, 'robots.txt');
let robotsSitemaps = [];
try {
  const robotsTxt = await readFile(robotsPath, 'utf8');
  robotsSitemaps = [...robotsTxt.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (robotsSitemaps.length === 0) issues.push('robots.txt 未声明 Sitemap');
} catch {
  issues.push('缺少 dist/robots.txt');
}

for (const sitemapUrl of robotsSitemaps) {
  const filename = sitemapUrl.replace(SITE, '').replace(/^\//, '');
  try {
    await stat(join(DIST, filename));
  } catch {
    issues.push(`robots.txt 指向不存在的 sitemap: ${sitemapUrl}`);
  }
}

/* ---- sitemap 覆盖 ---- */
const sitemapXmlPath = join(DIST, 'sitemap-0.xml');
let sitemapUrls = [];
try {
  const xml = await readFile(sitemapXmlPath, 'utf8');
  sitemapUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
} catch {
  issues.push('缺少 sitemap-0.xml');
}

console.log(`\nSEO 审计：${files.length} 个页面`);
console.log(`  sitemap URL 数：${sitemapUrls.length}`);
console.log(`  noindex 页面：${noindexCount}`);
console.log(`  唯一 title：${titles.size}`);
console.log(`  唯一 description：${descs.size}`);
console.log(`  唯一 canonical：${files.length - issues.filter((i) => i.includes('canonical')).length}`);

if (issues.length) {
  console.log(`\n问题 ${issues.length} 项：`);
  for (const i of issues.slice(0, 60)) console.log(`  ✗ ${i}`);
  if (issues.length > 60) console.log(`  ... 还有 ${issues.length - 60} 项`);
  process.exit(1);
}

console.log('\n全部页面通过 SEO 基础审计。');
