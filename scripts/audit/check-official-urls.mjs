/**
 * 客户端官方地址可达性核验
 * ---------------------------------------------------------------------------
 * 逐个请求客户端档案里的 officialUrl，记录 HTTP 状态与最终地址。
 * 目的：确认「官方入口」不是占位文字，也不是已经失效的仓库。
 *
 * 只在有网络时运行，结果写到 docs/official-url-report.md。
 * 用法：node scripts/audit/check-official-urls.mjs
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';

const ROOT = process.cwd();

async function loadClients() {
  const { build } = await import('esbuild');
  const { pathToFileURL } = await import('node:url');
  const outfile = join(ROOT, '.cache', `clients-bundle-${Date.now()}.mjs`);
  await mkdir(join(ROOT, '.cache'), { recursive: true });
  await build({
    stdin: { contents: `export { CLIENTS } from './src/data/clients/clients.ts';`, resolveDir: ROOT, loader: 'ts' },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'silent',
  });
  return import(pathToFileURL(outfile).href);
}

const { CLIENTS } = await loadClients();

const results = [];
for (const client of CLIENTS) {
  if (!client.officialUrl) {
    results.push({ name: client.name, url: null, status: '仅商店分发', finalUrl: '', note: client.downloadNote });
    continue;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(client.officialUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'clash-verge.world url audit (+https://clash-verge.world)' },
    });
    clearTimeout(timer);
    results.push({
      name: client.name,
      url: client.officialUrl,
      status: res.status,
      finalUrl: res.url,
      note: res.ok ? '可访问' : '不可访问',
    });
  } catch (error) {
    results.push({
      name: client.name,
      url: client.officialUrl,
      status: 'ERR',
      finalUrl: '',
      note: error.name === 'AbortError' ? '请求超时' : error.message,
    });
  }
}

const ok = results.filter((r) => r.status === 200);
const redirect = results.filter((r) => typeof r.status === 'number' && r.status >= 300 && r.status < 400);
const bad = results.filter((r) => typeof r.status === 'number' && r.status >= 400);
const err = results.filter((r) => r.status === 'ERR');
const storeOnly = results.filter((r) => r.url === null);

const lines = [];
lines.push('# 客户端官方地址核验报告');
lines.push('');
lines.push(`生成时间：${new Date().toISOString()}`);
lines.push('');
lines.push('## 汇总');
lines.push('');
lines.push('| 结果 | 数量 |');
lines.push('|---|---:|');
lines.push(`| 可访问（200） | ${ok.length} |`);
lines.push(`| 重定向 | ${redirect.length} |`);
lines.push(`| 不可访问（4xx/5xx） | ${bad.length} |`);
lines.push(`| 请求失败 | ${err.length} |`);
lines.push(`| 仅商店分发（无独立官网） | ${storeOnly.length} |`);
lines.push('');
lines.push('## 明细');
lines.push('');
lines.push('| 客户端 | 地址 | 状态 | 说明 |');
lines.push('|---|---|---|---|');
for (const r of results) {
  lines.push(`| ${r.name} | ${r.url ?? '—'} | ${r.status} | ${r.note}${r.finalUrl && r.finalUrl !== r.url ? ` → ${r.finalUrl}` : ''} |`);
}
lines.push('');
lines.push('## 说明');
lines.push('');
lines.push('- 本报告只验证「地址是否存在并能返回页面」，不验证软件内容、版本或安全性。');
lines.push('- 仅通过应用商店分发的客户端没有独立官网，本站不提供深链接，也不提供第三方下载镜像。');
lines.push('- 若某个地址返回非 200，说明该项目的官方入口可能已迁移，需要更新客户端档案。');
lines.push('');

await writeFile(join(ROOT, 'docs', 'official-url-report.md'), lines.join('\n'), 'utf8');

console.log(`核验 ${results.length} 个客户端入口`);
console.log(`  200: ${ok.length} / 重定向: ${redirect.length} / 失败: ${bad.length + err.length} / 仅商店: ${storeOnly.length}`);
if (bad.length || err.length) {
  console.log('需要关注：');
  for (const r of [...bad, ...err]) console.log(`  ${r.name} ${r.url} -> ${r.status} ${r.note}`);
}
console.log('报告：docs/official-url-report.md');
