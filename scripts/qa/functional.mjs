/**
 * 交互功能验证（真实浏览器）
 * ---------------------------------------------------------------------------
 * 用 puppeteer-core 驱动本机 Chrome，验证依赖 JS 的功能真的可用：
 *   1. 品牌库筛选 / 搜索 / 空状态
 *   2. 套餐选择器筛选与结果排序
 *   3. 流量计算器输出
 *   4. 订阅格式识别
 *   5. 站内搜索（Pagefind）
 *   6. 移动端抽屉菜单开合
 *
 * 用法：node scripts/qa/functional.mjs --base http://127.0.0.1:4321
 */
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const getArg = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i > -1 && args[i + 1] ? args[i + 1] : d;
};
const BASE = getArg('base', 'http://127.0.0.1:4321');

const CHROME = [
  'C:/Users/Pro User/AppData/Local/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => existsSync(p));
if (!CHROME) {
  console.error('未找到本机 Chrome/Edge');
  process.exit(1);
}

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });

const go = async (path) => {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0', timeout: 45000 });
  await new Promise((r) => setTimeout(r, 200));
};

/* ---------------- 1. 品牌库筛选 ---------------- */
await go('/brands/library/');
const initialCount = await page.$$eval('.libitem:not([hidden])', (els) => els.length);
check('品牌库默认显示 32 个品牌', initialCount === 32, `实际 ${initialCount}`);

await page.type('#f-q', '小明');
await new Promise((r) => setTimeout(r, 250));
const searched = await page.$$eval('.libitem:not([hidden])', (els) => els.length);
check('品牌库搜索「小明」命中 1 个', searched === 1, `实际 ${searched}`);

await page.click('#f-reset');
await new Promise((r) => setTimeout(r, 250));
await page.select('#f-clash', 'no');
await new Promise((r) => setTimeout(r, 250));
const noClash = await page.$$eval('.libitem:not([hidden])', (els) => els.length);
check('筛选「不可导入 Clash」有结果', noClash > 0, `${noClash} 个`);

await page.click('#f-reset');
await new Promise((r) => setTimeout(r, 200));
await page.type('#f-q', 'zzzz-no-such-brand');
await new Promise((r) => setTimeout(r, 300));
const emptyShown = await page.$eval('#lib-empty', (el) => !el.hidden);
check('无结果时显示空状态', emptyShown);

/* ---------------- 2. 套餐选择器 ---------------- */
await go('/tools/plan-finder/');
const beforeRun = await page.$eval('#pf-result', (el) => el.textContent ?? '');
check('选择器初始渲染结果', /匹配到/.test(beforeRun), beforeRun.slice(0, 24).replace(/\s+/g, ' '));

await page.$eval('#pf-budget', (el) => {
  el.value = '30';
  el.dispatchEvent(new Event('input', { bubbles: true }));
});
await page.click('#pf-run');
await new Promise((r) => setTimeout(r, 300));
const afterRun = await page.$eval('#pf-result', (el) => el.textContent ?? '');
// 结果卡片顶部显示的是应付金额，排序依据是「折算月均」，因此从卡片正文里取折算值校验顺序
const flows = await page.$$eval('#pf-result .pitem__flow', (els) => els.map((e) => e.textContent?.trim() ?? ''));
const monthlyValues = flows
  .map((t) => Number((t.match(/折算\s*¥?([\d.]+)/) ?? t.match(/¥([\d.]+)\s*\/\s*月/) ?? [])[1] ?? NaN))
  .filter((n) => !Number.isNaN(n));
const sortedAsc = monthlyValues.every((v, i) => i === 0 || monthlyValues[i - 1] <= v);
check(
  '预算 30 元后结果按折算月均升序',
  monthlyValues.length > 0 && sortedAsc,
  `${flows.length} 条，折算值：${monthlyValues.slice(0, 4).join(' / ')}`
);
const priceList = await page.$$eval('#pf-result .pitem__price', (els) => els.map((e) => e.textContent?.trim() ?? ''));
const hasOnetime = priceList.some((t) => t.includes('一次性'));
check('未选「一次性」时不混入一次性套餐', !hasOnetime, hasOnetime ? '出现了一次性套餐' : '');

/* ---------------- 3. 流量计算器 ---------------- */
await go('/tools/traffic/');
await page.$eval('#tr-4k', (el) => {
  el.value = '10';
  el.dispatchEvent(new Event('input', { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 250));
const trafficText = await page.$eval('#tr-result', (el) => el.textContent ?? '');
const range = trafficText.match(/(\d+)–(\d+)GB/);
check('流量计算器输出 GB 区间', Boolean(range), range ? `${range[1]}–${range[2]}GB` : trafficText.slice(0, 40));
const before4k = Number(range?.[2] ?? 0);
await page.$eval('#tr-4k', (el) => {
  el.value = '40';
  el.dispatchEvent(new Event('input', { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 250));
const trafficText2 = await page.$eval('#tr-result', (el) => el.textContent ?? '');
const after4k = Number((trafficText2.match(/(\d+)–(\d+)GB/) ?? [])[2] ?? 0);
check('4K 时长增加后估算上限上升', after4k > before4k, `${before4k} -> ${after4k}`);

/* ---------------- 4. 订阅格式识别 ---------------- */
await go('/tools/format-check/');
const cases = [
  ['https://example.com/api/v1/client/subscribe?token=abc', 'HTTP(S) 订阅地址'],
  ['clash://install-config?url=https%3A%2F%2Fexample.com%2Fsub', 'Clash 深链接'],
  ['vless://uuid@example.com:443?security=tls#node', '节点链接'],
  ['proxies:\n  - name: a\nproxy-groups:\n  - name: b', 'Clash YAML'],
  ['<!DOCTYPE html><html></html>', '网页 HTML'],
];
let formatOk = 0;
for (const [input, expect] of cases) {
  await page.$eval('#fc-input', (el, v) => {
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, input);
  await new Promise((r) => setTimeout(r, 120));
  const title = await page.$eval('#fc-result .fcverdict__title', (el) => el.textContent ?? '');
  if (title.includes(expect)) formatOk += 1;
  else console.log(`      · 期望「${expect}」实际「${title}」`);
}
check('订阅格式识别 5 种输入全部正确', formatOk === cases.length, `${formatOk}/${cases.length}`);

/* ---------------- 5. 站内搜索 ---------------- */
await go('/search/?q=光速云');
await page.waitForFunction(() => document.querySelectorAll('.sres').length > 0, { timeout: 15000 }).catch(() => {});
const hits = await page.$$eval('.sres', (els) => els.length);
check('搜索「光速云」返回结果', hits > 0, `${hits} 条`);

await go('/search/?q=zzzz-unlikely-term');
await new Promise((r) => setTimeout(r, 800));
const emptySearch = await page.$eval('#sempty', (el) => !el.hidden).catch(() => false);
check('搜索无结果时显示空状态', emptySearch);

/* ---------------- 6. 移动端抽屉菜单 ---------------- */
await page.setViewport({ width: 390, height: 900, isMobile: true, hasTouch: true });
await go('/');
const burgerVisible = await page.$eval('.nav-burger', (el) => {
  const style = getComputedStyle(el);
  return style.display !== 'none' && el.getBoundingClientRect().width > 0;
});
check('移动端显示汉堡按钮', burgerVisible);
const navHidden = await page.$eval('.nav-desktop', (el) => getComputedStyle(el).display === 'none');
check('移动端隐藏桌面导航', navHidden);

await page.click('.nav-burger');
await new Promise((r) => setTimeout(r, 300));
const drawerOpen = await page.$eval('#mobile-menu', (el) => !el.hidden);
check('点击汉堡展开抽屉菜单', drawerOpen);
await page.click('.nav-burger');
await new Promise((r) => setTimeout(r, 300));
const drawerClosed = await page.$eval('#mobile-menu', (el) => el.hidden);
check('再次点击收起抽屉菜单', drawerClosed);

await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n功能验证：${results.length - failed.length}/${results.length} 通过`);
if (failed.length) {
  console.log('失败项：');
  for (const f of failed) console.log(`  ✗ ${f.name} ${f.detail}`);
  process.exit(1);
}
