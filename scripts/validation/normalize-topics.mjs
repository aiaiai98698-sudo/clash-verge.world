/**
 * 规范化 topics 内容目录
 * ---------------------------------------------------------------------------
 * topics 内容集合使用「按栏目分子目录」的结构：
 *   src/content/topics/{section}/{slug}.md
 * 这样 /recommend/monthly/ 与 /pricing/monthly/ 可以并存（id 分别为
 * recommend/monthly 与 pricing/monthly），路由只需取最后一段。
 *
 * 本脚本按每篇 frontmatter 里的 section 字段把文件移动到正确目录。
 * 目标位置已存在同名文件时，不覆盖，而是把本次发现的文件移到
 * docs/_topic-conflicts/ 供人工比对，避免静默丢内容。
 *
 * 用法：node scripts/validation/normalize-topics.mjs [--dry]
 */
import { readdir, readFile, mkdir, rename, stat } from 'node:fs/promises';
import { join, relative, basename, dirname } from 'node:path';

const ROOT = process.cwd();
const TOPICS = join(ROOT, 'src', 'content', 'topics');
const CONFLICTS = join(ROOT, 'docs', '_topic-conflicts');
const DRY = process.argv.includes('--dry');

const VALID = new Set(['subscription', 'recommend', 'pricing', 'lab', 'diagnostics']);

async function walk(dir) {
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

function readSection(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const line = match[1].split(/\r?\n/).find((l) => /^section\s*:/.test(l));
  if (!line) return null;
  return line.split(':')[1].trim().replace(/^["']|["']$/g, '');
}

const files = await walk(TOPICS);
const moved = [];
const conflicts = [];
const skipped = [];

for (const file of files) {
  const text = await readFile(file, 'utf8');
  const section = readSection(text);
  if (!section || !VALID.has(section)) {
    skipped.push({ file, reason: `无效 section: ${section}` });
    continue;
  }
  const expected = join(TOPICS, section, basename(file));
  if (file === expected) continue;

  let targetExists = false;
  try {
    await stat(expected);
    targetExists = true;
  } catch {
    targetExists = false;
  }

  if (targetExists) {
    await mkdir(CONFLICTS, { recursive: true });
    const safe = `${section}-${basename(file)}-${Date.now()}`;
    const dest = join(CONFLICTS, safe);
    if (!DRY) await rename(file, dest);
    conflicts.push({ from: relative(ROOT, file), to: relative(ROOT, dest) });
    continue;
  }

  if (!DRY) {
    await mkdir(dirname(expected), { recursive: true });
    await rename(file, expected);
  }
  moved.push({ from: relative(ROOT, file), to: relative(ROOT, expected) });
}

console.log(`扫描 ${files.length} 个文件`);
console.log(`移动 ${moved.length} 个:`);
for (const m of moved) console.log(`  ${m.from}  ->  ${m.to}`);
if (conflicts.length) {
  console.log(`冲突 ${conflicts.length} 个（已移至 docs/_topic-conflicts 供比对）:`);
  for (const c of conflicts) console.log(`  ${c.from}  ->  ${c.to}`);
}
if (skipped.length) {
  console.log(`跳过 ${skipped.length} 个:`);
  for (const s of skipped) console.log(`  ${s.file}: ${s.reason}`);
}

// 统计各栏目文件数
if (!DRY) {
  const counts = {};
  for (const section of VALID) {
    const list = (await walk(join(TOPICS, section))).length;
    counts[section] = list;
  }
  console.log('各栏目文件数:', counts);
}
