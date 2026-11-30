import type { APIRoute } from 'astro';
import { toolDataset } from '@lib/tool-data';

/**
 * 工具数据静态端点
 * ---------------------------------------------------------------------------
 * 构建时生成 /assets/tools-data.json，供 /tools/ 下的交互工具按需加载。
 * 数据是公开的套餐与品牌记录，不含任何用户输入。
 */
export const prerender = true;

export const GET: APIRoute = () => {
  const body = JSON.stringify(toolDataset());
  return new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
};
