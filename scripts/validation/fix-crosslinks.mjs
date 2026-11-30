/**
 * 修复内容中的跨集合链接
 * ---------------------------------------------------------------------------
 * 内容作者常把「知识百科」的链接写成 /guides/xxx/，但该条目实际位于 /knowledge/。
 * 本脚本按各集合的真实 slug 建立映射，把写错前缀的站内链接改回正确路径。
 *
 * 用法：node scripts/validation/fix-crosslinks.mjs [--dry]
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry');

const COLLECTIONS = [
  { dir: 'src/content/guides', base: '/guides/' },
  { dir: 'src/content/knowledge', base: '/knowledge/' },
  { dir: 'src/content/diagnostics', base: '/diagnostics/' },
  { dir: 'src/content/comparisons', base: '/brands/compare/' },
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

/** slug -> 正确 URL */
const slugUrl = new Map();
for (const c of COLLECTIONS) {
  for (const file of await walk(join(ROOT, c.dir))) {
    const slug = relative(join(ROOT, c.dir), file).replace(/\\/g, '/').replace(/\.md$/, '').split('/').pop();
    slugUrl.set(slug, `${c.base}${slug}/`);
  }
}

const files = [];
for (const c of COLLECTIONS) files.push(...(await walk(join(ROOT, c.dir))));
for (const c of [{ dir: 'src/content/reviews' }, { dir: 'src/content/topics' }]) {
  files.push(...(await walk(join(ROOT, c.dir))));
}

const changes = [];
for (const file of files) {
  const original = await readFile(file, 'utf8');
  let text = original;

  text = text.replace(/\]\((\/[a-z0-9-]+\/)([a-z0-9-]+)\/\)/gi, (full, prefix, slug) => {
    const expected = slugUrl.get(slug);
    if (!expected) return full;
    if (prefix === expected.slice(0, expected.indexOf(slug))) return full;
    // 只修正「同 slug 但前缀不对」的情况，避免误改品牌/客户端等其它路径
    const knownPrefixes = new Set(['/guides/', '/knowledge/', '/diagnostics/', '/brands/compare/']);
    if (!knownPrefixes.has(prefix)) return full;
    return `](${expected})`;
  });

  if (text !== original) {
    const count = (text.match(/\]\(/g) ?? []).length;
    changes.push({ file: relative(ROOT, file).replace(/\\/g, '/'), links: count });
    if (!DRY) await writeFile(file, text, 'utf8');
  }
}

console.log(`${DRY ? '[dry] ' : ''}修正 ${changes.length} 个文件的跨集合链接`);
for (const c of changes) console.log(`  ${c.file}`);
