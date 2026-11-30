/**
 * 站点与数据变更登记
 * ---------------------------------------------------------------------------
 * 只登记「数据层 / 站点功能 / 口径」的实质变化。内容文章的更新由
 * frontmatter 的 pubDate / updatedDate 自动汇总，不在这里重复维护。
 *
 * 新增条目请按日期倒序插入，日期格式 YYYY-MM-DD。
 */
export type ChangeKind = 'data' | 'site' | 'content' | 'policy';

export interface ChangeEntry {
  date: string;
  kind: ChangeKind;
  title: string;
  detail?: string;
  href?: string;
}

export const CHANGE_KIND_LABEL: Record<ChangeKind, string> = {
  data: '数据层',
  site: '站点功能',
  content: '内容',
  policy: '口径与政策',
};

export const SITE_CHANGELOG: ChangeEntry[] = [
  {
    date: '2026-11-30',
    kind: 'site',
    title: '工具数据改为按需加载',
    detail:
      '原先每个工具页内联约 80KB 的套餐数据，现在改为 /assets/tools-data.json 静态端点，首次交互时再请求。工具页 HTML 从约 140KB 降到约 60KB。',
    href: '/tools/',
  },
  {
    date: '2026-11-30',
    kind: 'site',
    title: '面向生成式搜索的补充',
    detail:
      '新增 /llms.txt（站点结构与方法论概要）；robots.txt 显式允许 GPTBot、OAI-SearchBot、PerplexityBot、ClaudeBot 等检索型爬虫；测速资料页补 Dataset 结构化数据，操作教程补 HowTo。',
  },
  {
    date: '2026-11-30',
    kind: 'site',
    title: '新增内容更新日志页',
    detail: '数据层与站点功能的变化集中登记在本页，便于读者判断信息时效。',
    href: '/changelog/',
  },
  {
    date: '2026-11-30',
    kind: 'data',
    title: '光速云与小明 Cloud 测速重复事项归档为 resolved',
    detail:
      '旧资料中两家测速数值完全相同。已采用各自独立的最新测速表，未修改任何数值，冲突状态从「资料冲突」改为「已归档」，不再作为当前风险结论。',
    href: '/brands/compare/guangsuyun-vs-xiaoming/',
  },
  {
    date: '2026-11-30',
    kind: 'data',
    title: 'PassWall2 官方仓库地址失效，改为不提供入口',
    detail:
      '原 GitHub 仓库地址当前返回 404，无法确认官方发布页，因此不再提供跳转，只保留档案与安装风险说明。',
    href: '/clients/passwall2/',
  },
  {
    date: '2026-11-30',
    kind: 'policy',
    title: 'Firefly 与云界线的推广入口保持待确认',
    detail:
      '两个品牌各有两个候选推广链接，在确认前页面不渲染跳转按钮，只保留档案与候选地址说明。',
    href: '/brands/firefly/',
  },
  {
    date: '2026-11-30',
    kind: 'data',
    title: '品牌数据库建成：32 个品牌 / 231 条套餐 / 24 个客户端',
    detail:
      '品牌分四层（主推 1、重点推荐 10、品牌库 18、历史档案 3）。价格与流量缺失的套餐不进入已确认价格榜，资料只给折算价的单独成表。',
    href: '/brands/library/',
  },
  {
    date: '2026-11-30',
    kind: 'site',
    title: '站点上线',
    detail:
      '207 个页面：9 个一级栏目、36 个二级专题、32 个品牌档案、24 个客户端档案、8 个本地运算工具、16 份单品牌测速报告。全站无独立实测数据，测速记录均标注 reported / unverified。',
    href: '/',
  },
];
