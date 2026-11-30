/**
 * 品牌标识与图标检查
 * ---------------------------------------------------------------------------
 * 确认站点标识资源齐全，且页面 head 里的图标引用指向真实存在的文件。
 *
 * 用法：node scripts/qa/check-brand-assets.mjs
 */
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = join(process.cwd(), 'dist');
const required = [
  'logo.png',
  'logo-96.png',
  'logo-64.png',
  'favicon.ico',
  'favicon-32.png',
  'favicon-192.png',
  'apple-touch-icon.png',
  'site.webmanifest',
  'og-default.png',
];

const problems = [];

for (const file of required) {
  try {
    const info = await stat(join(DIST, file));
    if (info.size < 200) problems.push(`${file} 体积异常（${info.size} 字节）`);
  } catch {
    problems.push(`缺少 dist/${file}`);
  }
}

// webmanifest 内的图标必须存在
try {
  const manifest = JSON.parse(await readFile(join(DIST, 'site.webmanifest'), 'utf8'));
  for (const icon of manifest.icons ?? []) {
    const path = icon.src.replace(/^\//, '');
    try {
      await stat(join(DIST, path));
    } catch {
      problems.push(`manifest 引用了不存在的图标：${icon.src}`);
    }
  }
  if (!/Clash/.test(manifest.name ?? '')) problems.push('manifest 缺少站点名称');
} catch (error) {
  problems.push(`site.webmanifest 无法解析：${error.message}`);
}

// 首页 head 的图标与 logo 引用
const html = await readFile(join(DIST, 'index.html'), 'utf8');
const links = [...html.matchAll(/<link rel="(icon|apple-touch-icon|manifest)"[^>]*href="([^"]+)"/g)].map((m) => m[2]);
if (links.length === 0) problems.push('首页缺少 icon / apple-touch-icon / manifest 链接');
for (const href of links) {
  const path = href.replace(/^\//, '');
  try {
    await stat(join(DIST, path));
  } catch {
    problems.push(`head 引用了不存在的资源：${href}`);
  }
}
if (!/<img[^>]+logo-(96|64)\.png/.test(html)) problems.push('页头未使用站点标识图');
if (!/og-default\.png/.test(html)) problems.push('缺少 og:image 引用');

console.log('图标与标识检查：');
console.log(`  资源检查 ${required.length} 项`);
console.log(`  head 图标链接：${links.join(', ')}`);
if (problems.length) {
  console.log('\n发现以下问题：');
  for (const p of problems) console.log(`  ✗ ${p}`);
  process.exit(1);
}
console.log('\n全部通过：标识资源齐全，引用有效。');
