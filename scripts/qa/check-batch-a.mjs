import { readFileSync, readdirSync } from 'node:fs';

const checks = [
  ['robots.txt 为 UTF-8 且含中文注释', () => {
    const t = readFileSync('dist/robots.txt', 'utf8');
    return t.includes('独立第三方内容站') && t.includes('AI / 生成式搜索爬虫');
  }],
  ['robots.txt 含 11 个 AI 爬虫分组', () => {
    const t = readFileSync('dist/robots.txt', 'utf8');
    return (t.match(/User-agent: (GPTBot|OAI-SearchBot|ChatGPT-User|PerplexityBot|Perplexity-User|ClaudeBot|Claude-SearchBot|Claude-User|Google-Extended|Applebot-Extended|CCBot)/g) ?? []).length === 11;
  }],
  ['llms.txt 可读且含核心页面', () => {
    const t = readFileSync('dist/llms.txt', 'utf8');
    return t.includes('# Clash订阅') && t.includes('/clients/matrix/') && t.includes('/changelog/');
  }],
  ['测速报告页有 Dataset', () => readFileSync('dist/lab/reports/guangsuyun/index.html', 'utf8').includes('"@type":"Dataset"')],
  ['安装教程有 HowTo', () => readFileSync('dist/guides/clash-verge-rev-install/index.html', 'utf8').includes('"@type":"HowTo"')],
  ['订阅教程有 HowTo', () => readFileSync('dist/guides/clash-verge-rev-subscription/index.html', 'utf8').includes('"@type":"HowTo"')],
  ['非步骤教程没有 HowTo', () => !readFileSync('dist/guides/annual-vs-monthly-plan/index.html', 'utf8').includes('"@type":"HowTo"')],
  ['兼容性总表有 24 行客户端', () => (readFileSync('dist/clients/matrix/index.html', 'utf8').match(/class="mname"/g) ?? []).length >= 24],
  ['工具页引用外部数据端点', () => {
    // fetch 逻辑被 Vite 抽到 _astro/*.js 分包里，因此在构建产物中查找引用
    const dir = 'dist/_astro';
    const refs = readdirSync(dir)
      .filter((f) => f.endsWith('.js'))
      .some((f) => readFileSync(`${dir}/${f}`, 'utf8').includes('/assets/tools-data.json'));
    const page = readFileSync('dist/tools/plan-finder/index.html', 'utf8');
    return refs && page.includes('_astro/');
  }],
  ['工具页不再内联数据', () => !readFileSync('dist/tools/plan-finder/index.html', 'utf8').includes('id="tool-data"')],
  ['changelog 页存在', () => readFileSync('dist/changelog/index.html', 'utf8').includes('内容更新日志')],
  ['页脚有更新日志入口', () => readFileSync('dist/index.html', 'utf8').includes('href="/changelog/"')],
  ['评测页有同系列评测', () => readFileSync('dist/brands/weitu/review/index.html', 'utf8').includes('同系列评测')],
];

let failed = 0;
for (const [name, fn] of checks) {
  let ok = false;
  try {
    ok = fn();
  } catch (e) {
    ok = false;
  }
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed += 1;
}
console.log(`\n${checks.length - failed}/${checks.length} 通过`);
process.exit(failed ? 1 : 0);
