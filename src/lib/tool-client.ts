/**
 * 工具数据按需加载
 * ---------------------------------------------------------------------------
 * 工具页首屏不再内联约 80KB 的套餐数据；数据改为静态 JSON 端点
 * （/assets/tools-data.json），第一次交互时再 fetch，并在模块内缓存。
 */
export interface ToolDatasetLike {
  plans: unknown[];
  brands: unknown[];
  meta: Record<string, unknown>;
}

let cache: ToolDatasetLike | null = null;
let inflight: Promise<ToolDatasetLike> | null = null;

export async function loadToolsData<T = ToolDatasetLike>(): Promise<T> {
  if (cache) return cache as unknown as T;
  if (inflight) return (await inflight) as unknown as T;

  inflight = (async () => {
    const res = await fetch('/assets/tools-data.json', {
      credentials: 'omit',
      headers: { accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`工具数据加载失败：HTTP ${res.status}`);
    }
    cache = (await res.json()) as ToolDatasetLike;
    return cache;
  })();

  try {
    return (await inflight) as unknown as T;
  } finally {
    inflight = null;
  }
}
