/**
 * 补内链：把正文没有入链的页面接进文章
 * ---------------------------------------------------------------------------
 * 只追加「延伸阅读」段落，不改动原有章节结构。中文内容请用 UTF-8 写入。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const APPEND = {
  'src/content/topics/recommend/clash.md': `
延伸阅读：如果预算比客户端兼容性更优先，可以先看[性价比机场](/recommend/value/)与[低预算机场](/recommend/budget/)；
如果更看重套餐结构完整度，看[综合机场推荐](/recommend/comprehensive/)；
如果不想自己配置客户端，看[专属客户端机场](/recommend/proprietary/)；
如果只需要一次性流量，看[不限时机场](/recommend/unlimited/)。
`,
  'src/content/topics/lab/benchmarks.md': `
数据矩阵：想看 AI 工具与流媒体的资料分布，读[AI 可用性资料矩阵](/lab/ai-availability/)；
想按流媒体平台逐项对照，读[流媒体可用性资料](/lab/streaming/)。
两者与测速记录一样，都是品牌资料口径，不是独立实测。
`,
  'src/content/topics/diagnostics/service-status.md': `
先看单点故障：如果现象是客户端本身起不来（双击无响应、闪退、端口被占用），
直接读[客户端无法启动的排查](/diagnostics/client-cannot-start/)，不必按整网故障的思路走。
`,
  'src/content/topics/pricing/monthly.md': `
口径提醒：把月付与年付放在一起比较时，容易忽略锁定成本。
[月付与年付机场对比](/brands/compare/monthly-vs-yearly-airport/)逐项拆了折算方法与止损条件。
`,
  'src/content/topics/recommend/budget.md': `
同档横评：资料里有一组品牌的折算价几乎完全一致（都写「年付约 5.6 元/月、60GB/月」），
[5.6 元折算档横评](/brands/compare/budget-5-6-yuan-group/)说明了在这种情况下真正能用来区分它们的信息是什么。
`,
};

let changed = 0;
for (const [file, block] of Object.entries(APPEND)) {
  if (!existsSync(file)) {
    console.log(`跳过（文件不存在）: ${file}`);
    continue;
  }
  let text = readFileSync(file, 'utf8');
  const firstLink = block.match(/\]\(([^)]+)\)/)?.[1];
  if (firstLink && text.includes(`](${firstLink})`)) {
    console.log(`跳过（已包含该链接）: ${file}`);
    continue;
  }
  text = `${text.replace(/\s+$/, '')}\n${block}`;
  writeFileSync(file, text, 'utf8');
  changed += 1;
  console.log(`已追加延伸阅读: ${file}`);
}
console.log(`共修改 ${changed} 个文件`);
