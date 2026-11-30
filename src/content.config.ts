import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 内容集合 Schema
 * ---------------------------------------------------------------------------
 * 所有文章必须通过此 Schema 校验。字段错误会在 build 阶段直接失败，
 * 以避免「页面上线但元数据缺失」的情况。
 */

const clusterEnum = z.enum([
  'subscription', // Clash订阅
  'clients', // 客户端
  'recommend', // 机场推荐
  'brands', // 品牌
  'pricing', // 价格
  'knowledge', // 概念知识
  'network', // 网络代理知识
  'security', // 安全与隐私
  'diagnostics', // 故障诊断
]);

const base = {
  title: z.string().min(6).max(70),
  description: z.string().min(30).max(180),
  /** 主关键词（一个页面只承担一个主要意图） */
  keyword: z.string().min(2),
  cluster: clusterEnum,
  intent: z.enum(['informational', 'commercial', 'transactional', 'navigational']).default('informational'),
  priority: z.enum(['S', 'A', 'B', 'C']).default('B'),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  verifiedDate: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  related: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
};

export const collections = {
  guides: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
    schema: z.object({
      ...base,
      platform: z.enum(['Windows', 'macOS', 'Android', 'iOS', 'Linux', 'OpenWrt']).optional(),
      clientIds: z.array(z.string()).default([]),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      /**
       * 可选的操作步骤。仅当文章正文确实按步骤讲解时填写，
       * 用于生成 HowTo 结构化数据（与正文一致，不额外编造步骤）。
       */
      steps: z.array(z.object({ name: z.string(), text: z.string() })).default([]),
    }),
  }),

  knowledge: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/knowledge' }),
    schema: z.object({
      ...base,
      entity: z.string().optional(),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),

  diagnostics: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/diagnostics' }),
    schema: z.object({
      ...base,
      symptom: z.string().min(4),
      layer: z.enum(['订阅', '客户端', '网络', 'DNS', '节点', '格式', '服务商']),
      brandIds: z.array(z.string()).default([]),
      clientIds: z.array(z.string()).default([]),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),

  comparisons: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/comparisons' }),
    schema: z.object({
      ...base,
      brands: z.array(z.string()).min(2),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),

  reviews: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/reviews' }),
    schema: z.object({
      ...base,
      /** 对应品牌 slug */
      brand: z.string(),
      verdict: z.string().min(20),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),

  /**
   * 二级专题页
   * ------------------------------------------------------------------
   * 专题页的正文由人工撰写，页面底部自动附加由品牌/套餐数据库生成的
   * 数据表格（见 src/components/topics/AutoBlock.astro）。
   * 因此正文里不要手写具体品牌价格，交给数据组件保证一致性。
   */
  topics: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/topics' }),
    schema: z.object({
      ...base,
      /** 所属一级导航 */
      section: z.enum(['subscription', 'recommend', 'pricing', 'lab', 'diagnostics']),
      /** 该专题在二级导航中的顺序 */
      order: z.number().int().default(99),
      /** 页面底部数据组件之外的核心结论段 */
      keyPoints: z.array(z.string()).min(2).max(6),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),
};
