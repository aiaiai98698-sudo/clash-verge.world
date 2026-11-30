/**
 * 站内链接检查
 * ---------------------------------------------------------------------------
 * 扫描 dist/ 下全部 HTML，校验 href／src 指向的站内资源是否真实存在。
 * 只在构建产物上运行，因此能发现「页面存在但链接写错」「页面被删但链接未改」。
 *
 * 用法：node scripts/validation/check-internal-links.mjs
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');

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

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

const IGNORE_PREFIX = ['/pagefind/', '/_astro/', '/images/', '/favicon', '/sitemap-index.xml', '/sitemap-0.xml'];
const EXTERNAL = /^(https?:|mailto:|tel:|javascript:|data:)/i;

const files = await walk(DIST);
if (files.length === 0) {
  console.error('dist/ 为空，请先运行 npm run build');
  process.exit(1);
}

const broken = [];
const checked = new Set();

for (const file of files) {
  const rawHtml = await readFile(file, 'utf8');
  // 去掉内联脚本与样式：模板字符串里出现的 href 片段不是真实链接
  const html = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  const pageDir = join(file, '..');
  const pageUrl = `/${relative(DIST, file).replace(/\\/g, '/').replace(/index\.html$/, '')}`;

  const attrRe = /(href|src)\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = attrRe.exec(html)) !== null) {
    const [, attr, raw] = m;
    if (!raw || EXTERNAL.test(raw)) continue;
    if (raw.startsWith('#')) continue;

    let path = raw.replace(/[?#].*$/, '');
    if (!path.startsWith('/')) {
      // 相对路径：按页面所在目录解析
      path = `/${relative(DIST, join(pageDir, path)).replace(/\\/g, '/')}`;
    }
    if (IGNORE_PREFIX.some((p) => path.startsWith(p))) continue;

    const key = `${path}`;
    if (checked.has(key)) continue;
    checked.add(key);

    const clean = decodeURIComponent(path.split('?')[0]);
    const candidates = clean.endsWith('/')
      ? [join(DIST, clean, 'index.html')]
      : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, `${clean}.html`)];

    let found = false;
    for (const c of candidates) {
      if (await exists(c)) {
        found = true;
        break;
      }
    }
    if (!found) broken.push({ page: pageUrl, attr, href: raw, path: clean });
  }
}

/* ---- 同时校验 sitemap 中的 URL 是否存在对应文件 ---- */
const sitemapDir = join(DIST, 'sitemap-0.xml');
const sitemapMissing = [];
if (await exists(sitemapDir)) {
  const xml = await readFile(sitemapDir, 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
  for (const url of urls) {
    let path;
    try {
      path = new URL(url).pathname;
    } catch {
      continue;
    }
    const clean = decodeURIComponent(path);
    const candidates = clean.endsWith('/')
      ? [join(DIST, clean, 'index.html')]
      : [join(DIST, clean), join(DIST, clean, 'index.html')];
    let found = false;
    for (const c of candidates) {
      if (await exists(c)) {
        found = true;
        break;
      }
    }
    if (!found) sitemapMissing.push(path);
  }
}

console.log(`\n扫描 ${files.length} 个 HTML 文件，检查 ${checked.size} 个站内链接目标`);
if (sitemapMissing.length) {
  console.log(`sitemap 中指向不存在页面的 URL：${sitemapMissing.length}`);
  for (const s of sitemapMissing.slice(0, 20)) console.log(`  ✗ ${s}`);
}
if (broken.length) {
  console.log(`\n失效站内链接：${broken.length}`);
  const seen = new Set();
  for (const b of broken) {
    const sig = `${b.href}@${b.page}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    console.log(`  ✗ ${b.page} -> ${b.href}`);
  }
  process.exit(1);
}
if (sitemapMissing.length) process.exit(1);
console.log('站内链接全部可访问。');
