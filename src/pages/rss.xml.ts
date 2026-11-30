import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '../lib/site';

interface FeedItem {
  title: string;
  description: string;
  pubDate: Date;
  link: string;
  categories: string[];
}

export async function GET(context: APIContext) {
  const guides = await getCollection('guides', ({ data }) => !data.draft);
  const knowledge = await getCollection('knowledge', ({ data }) => !data.draft);
  const diagnostics = await getCollection('diagnostics', ({ data }) => !data.draft);
  const comparisons = await getCollection('comparisons', ({ data }) => !data.draft);
  const reviews = await getCollection('reviews', ({ data }) => !data.draft);

  const items: FeedItem[] = [
    ...guides.map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.updatedDate ?? e.data.pubDate,
      link: `/guides/${e.id}/`,
      categories: ['教程', e.data.cluster],
    })),
    ...knowledge.map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.updatedDate ?? e.data.pubDate,
      link: `/knowledge/${e.id}/`,
      categories: ['百科', e.data.cluster],
    })),
    ...diagnostics.map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.updatedDate ?? e.data.pubDate,
      link: `/diagnostics/${e.id}/`,
      categories: ['诊断', e.data.layer],
    })),
    ...comparisons.map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.updatedDate ?? e.data.pubDate,
      link: `/brands/compare/${e.id}/`,
      categories: ['对比', '品牌'],
    })),
    ...reviews.map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.updatedDate ?? e.data.pubDate,
      link: `/brands/${e.data.brand}/review/`,
      categories: ['评测', '品牌'],
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE.name} · 内容更新`,
    description:
      'Clash 订阅知识库与机场品牌资料的更新：客户端教程、订阅格式、故障诊断、品牌评测与对比。资料收录 2026-11-30，非独立实测。',
    site: context.site ?? SITE.url,
    items: items.map((item) => ({
      title: item.title,
      description: item.description,
      pubDate: item.pubDate,
      link: item.link,
      categories: item.categories,
    })),
    customData: '<language>zh-cn</language>',
  });
}
