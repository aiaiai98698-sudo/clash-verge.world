/**
 * 响应式与排版巡检
 * ---------------------------------------------------------------------------
 * 用本机 Chrome 驱动真实视口，逐宽度检查：
 *   1. 页面是否出现横向溢出（scrollWidth > clientWidth）
 *   2. 哪个元素溢出到视口右侧（排除横向滚动容器内部）
 *   3. 截图存档到 shots/
 *
 * 依赖：puppeteer-core + 本机 Chrome（不下载 Chromium）
 * 用法：
 *   node scripts/qa/shoot.mjs --base http://127.0.0.1:4321
 *   node scripts/qa/shoot.mjs --base http://127.0.0.1:4321 --path /brands/guangsuyun/ --widths 390,768
 */
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 && args[i + 1] ? args[i + 1] : fallback;
};

const BASE = getArg('base', 'http://127.0.0.1:4321');
const PATH = getArg('path', '/');
const WIDTHS = getArg('widths', '390,768,1024,1440').split(',').map(Number);
const OUT = join(process.cwd(), 'shots');

const CHROME_CANDIDATES = [
  'C:/Users/Pro User/AppData/Local/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];

const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!executablePath) {
  console.error('未找到本机 Chrome/Edge');
  process.exit(1);
}

await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
});

const page = await browser.newPage();
const report = [];

for (const width of WIDTHS) {
  const isMobile = width <= 480;
  await page.setViewport({
    width,
    height: isMobile ? 900 : 1000,
    deviceScaleFactor: 1,
    isMobile,
    hasTouch: isMobile,
  });
  const url = `${BASE}${PATH}`;
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 45000 });
  await new Promise((r) => setTimeout(r, 250));

  const metrics = await page.evaluate(() => {
    const de = document.documentElement;
    const vw = de.clientWidth;
    const offenders = [];
    document.querySelectorAll('body *').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (rect.right <= vw + 1) return;
      // 跳过横向滚动容器内部（设计上就该溢出）
      let p = el.parentElement;
      while (p) {
        const style = getComputedStyle(p);
        if (/(auto|scroll)/.test(style.overflowX)) return;
        p = p.parentElement;
      }
      offenders.push({
        tag: el.tagName.toLowerCase(),
        cls: String(el.className || '').slice(0, 48),
        right: Math.round(rect.right),
        text: (el.textContent || '').trim().slice(0, 24),
      });
    });
    return {
      scrollWidth: de.scrollWidth,
      clientWidth: vw,
      bodyHeight: document.body.scrollHeight,
      offenders: offenders.slice(0, 8),
      offenderCount: offenders.length,
    };
  });

  const name = `qa-${PATH.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}-${width}.png`;
  await page.screenshot({ path: join(OUT, name) });

  report.push({ width, ...metrics, shot: name });
  const flag = metrics.scrollWidth > metrics.clientWidth + 1 ? 'OVERFLOW' : 'ok';
  console.log(
    `${String(width).padStart(4)}px  ${flag.padEnd(8)} scrollWidth=${metrics.scrollWidth} clientWidth=${metrics.clientWidth} ` +
      `offenders=${metrics.offenderCount}  -> ${name}`
  );
  for (const o of metrics.offenders) {
    console.log(`        ${o.tag}.${o.cls} right=${o.right} "${o.text}"`);
  }
}

await browser.close();
console.log('\n截图目录：shots/');
