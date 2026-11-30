import { SITE } from './site';

export function canonical(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return new URL(clean, SITE.url).toString();
}

export interface Crumb {
  label: string;
  href?: string;
}

/** 面包屑 JSON-LD（位置从 1 开始，最后一项不带 item） */
export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: canonical(c.href) } : {}),
    })),
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    alternateName: SITE.nameEn,
    url: SITE.url,
    description: SITE.description,
    // 本站为独立第三方内容站，明确不冒充任何客户端或机场官方
    disambiguatingDescription:
      '独立第三方 Clash 订阅知识库与机场资料整理站，与 Clash、Clash Verge Rev、Mihomo 项目及所列机场服务商均无隶属关系。',
    sameAs: [SITE.tgUrl],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      url: SITE.tgUrl,
      availableLanguage: ['zh-CN'],
    },
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    inLanguage: 'zh-CN',
    publisher: { '@id': `${SITE.url}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE.url}/search/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

interface WebPageInput {
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'FAQPage' | 'SearchResultsPage';
  datePublished?: string;
  dateModified?: string;
}

export function webpageSchema({ path, name, description, type = 'WebPage', datePublished, dateModified }: WebPageInput) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${canonical(path)}#webpage`,
    url: canonical(path),
    name,
    description,
    inLanguage: 'zh-CN',
    isPartOf: { '@id': `${SITE.url}/#website` },
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
  };
}

interface ArticleInput {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  section?: string;
  keywords?: string[];
}

export function articleSchema({ path, headline, description, datePublished, dateModified, section, keywords }: ArticleInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${canonical(path)}#article`,
    headline,
    description,
    inLanguage: 'zh-CN',
    datePublished,
    dateModified,
    mainEntityOfPage: { '@id': `${canonical(path)}#webpage` },
    author: { '@id': `${SITE.url}/#organization` },
    publisher: { '@id': `${SITE.url}/#organization` },
    ...(section ? { articleSection: section } : {}),
    ...(keywords && keywords.length ? { keywords: keywords.join(', ') } : {}),
  };
}

export function itemListSchema(opts: {
  path: string;
  name: string;
  description: string;
  items: { name: string; url: string; description?: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${canonical(opts.path)}#itemlist`,
    name: opts.name,
    description: opts.description,
    numberOfItems: opts.items.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: opts.items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      url: canonical(item.url),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function softwareApplicationSchema(opts: {
  name: string;
  description: string;
  url: string | null;
  platforms: string[];
  isFree: boolean;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: opts.name,
    description: opts.description,
    applicationCategory: 'NetworkApplication',
    operatingSystem: opts.platforms.join(', '),
    ...(opts.url ? { url: opts.url, sameAs: [opts.url] } : {}),
    offers: {
      '@type': 'Offer',
      price: opts.isFree ? '0' : undefined,
      priceCurrency: 'CNY',
      ...(opts.isFree ? {} : { description: '价格以官方渠道为准' }),
    },
    // 明确：本页是资料页，不是官方页面
    disambiguatingDescription: '本页为第三方资料整理，不是该软件的官方网站或官方发布渠道。',
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/**
 * 测速资料页的数据集声明。
 * 只描述页面真实公开的数据，不声称这是本站实测或可比排名。
 */
export function datasetSchema(opts: {
  path: string;
  name: string;
  description: string;
  dataDate: string;
  variableMeasured: string[];
  regions: string[];
  license?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${canonical(opts.path)}#dataset`,
    name: opts.name,
    description: opts.description,
    url: canonical(opts.path),
    inLanguage: 'zh-CN',
    creator: { '@id': `${SITE.url}/#organization` },
    publisher: { '@id': `${SITE.url}/#organization` },
    temporalCoverage: opts.dataDate,
    spatialCoverage: opts.regions.map((r) => ({ '@type': 'Place', name: r })),
    variableMeasured: opts.variableMeasured,
    measurementTechnique: '用户提供的文字记录（未附原始测试条件，本站未独立复测）',
    ...(opts.license ? { license: opts.license } : {}),
    isAccessibleForFree: true,
    distribution: [
      {
        '@type': 'DataDownload',
        encodingFormat: 'text/html',
        contentUrl: canonical(opts.path),
      },
    ],
  };
}

/** 操作教程的 HowTo 声明；steps 必须与正文步骤一致 */
export function howToSchema(opts: {
  path: string;
  name: string;
  description: string;
  steps: { name: string; text: string }[];
  tools?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${canonical(opts.path)}#howto`,
    name: opts.name,
    description: opts.description,
    inLanguage: 'zh-CN',
    ...(opts.tools && opts.tools.length ? { tool: opts.tools.map((t) => ({ '@type': 'HowToTool', name: t })) } : {}),
    step: opts.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
      url: `${canonical(opts.path)}#step-${i + 1}`,
    })),
  };
}

/** 品牌档案的结构化数据：不使用 Review / AggregateRating，避免虚构评分 */
export function brandPageSchema(opts: { path: string; name: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${canonical(opts.path)}#webpage`,
    url: canonical(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: 'zh-CN',
    isPartOf: { '@id': `${SITE.url}/#website` },
    mainEntity: {
      '@type': 'Organization',
      name: opts.name,
      description: opts.description,
      disambiguatingDescription:
        '本站整理的是第三方机场服务品牌的公开资料，并非该品牌的官方网站；资料多来自推广文件，未经独立核验。',
    },
  };
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
