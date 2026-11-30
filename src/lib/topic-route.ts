import { getCollection } from 'astro:content';

type Section = 'subscription' | 'recommend' | 'pricing' | 'lab' | 'diagnostics';

export const SECTION_META: Record<Section, { label: string; href: string; eyebrow: string }> = {
  subscription: { label: 'Clash订阅', href: '/subscription/', eyebrow: 'Subscription' },
  recommend: { label: '机场推荐', href: '/recommend/', eyebrow: 'Recommendation' },
  pricing: { label: '套餐价格中心', href: '/pricing/', eyebrow: 'Pricing' },
  lab: { label: '网络数据实验室', href: '/lab/', eyebrow: 'Observatory' },
  diagnostics: { label: '诊断与风险', href: '/diagnostics/', eyebrow: 'Diagnostics' },
};

const slugOf = (id: string) => id.split('/').pop() ?? id;

/** 某个栏目的专题页参数列表（只给 params，避免把内容对象当 props 传递） */
export async function topicParams(section: Section) {
  const entries = await getCollection('topics', ({ data }) => data.section === section && !data.draft);
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => ({ params: { slug: slugOf(entry.id) } }));
}

export interface ResolvedTopic {
  entry: Awaited<ReturnType<typeof getCollection<'topics'>>>[number];
  sectionLabel: string;
  sectionHref: string;
  siblings: { slug: string; title: string; href: string }[];
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
}

/** 按 slug 解析出专题条目与导航关系 */
export async function resolveTopic(section: Section, slug: string): Promise<ResolvedTopic | null> {
  const entries = (await getCollection('topics', ({ data }) => data.section === section && !data.draft)).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title)
  );
  const index = entries.findIndex((e) => slugOf(e.id) === slug);
  if (index === -1) return null;

  const meta = SECTION_META[section];
  const siblings = entries.map((e) => ({
    slug: slugOf(e.id),
    title: e.data.title,
    href: `/${section}/${slugOf(e.id)}/`,
  }));
  const prevEntry = entries[index - 1];
  const nextEntry = entries[index + 1];

  return {
    entry: entries[index],
    sectionLabel: meta.label,
    sectionHref: meta.href,
    siblings,
    prev: prevEntry ? { title: prevEntry.data.title, href: `/${section}/${slugOf(prevEntry.id)}/` } : undefined,
    next: nextEntry ? { title: nextEntry.data.title, href: `/${section}/${slugOf(nextEntry.id)}/` } : undefined,
  };
}
