import type {
  AvailabilityRow,
  Benchmark,
  BenchmarkRow,
  BillingCycle,
  DataPeriod,
  Plan,
  PlanStatus,
  ServiceState,
} from './types';

/** 全部需要展示的 AI / 流媒体实体，顺序固定，保证矩阵可比。 */
export const SERVICE_ORDER = [
  'ChatGPT',
  'Claude',
  'Gemini',
  'Netflix',
  'Disney+',
  'YouTube',
  'HBO Max',
  'TikTok',
  'Spotify',
] as const;

export interface PlanInput {
  name: string;
  cycle: BillingCycle;
  price: number | null;
  /** 仅当资料直接给出折算价、但没有应付总额时填写 */
  derivedMonthly?: number | null;
  dataGB: number | null;
  dataPeriod: DataPeriod;
  raw: string;
  devices?: string;
  multiplier?: string | null;
  line?: string | null;
  discountNote?: string | null;
  rankEligible?: boolean;
  status?: PlanStatus;
  notes?: string[];
}

export function makePlans(brandId: string, inputs: PlanInput[]): Plan[] {
  return inputs.map((input, index) => ({
    id: `${brandId}-p${index + 1}`,
    brandId,
    name: input.name,
    cycle: input.cycle,
    price: input.price,
    derivedMonthly: input.derivedMonthly ?? null,
    dataGB: input.dataGB,
    dataPeriod: input.dataPeriod,
    raw: input.raw,
    status: input.status ?? 'current_recorded',
    // 只有价格与流量都明确的套餐才允许进入当前价格排行榜
    rankEligible:
      input.rankEligible ??
      (input.price !== null &&
        input.dataGB !== null &&
        input.status !== 'historical' &&
        input.status !== 'pending_confirm'),
    devices: input.devices ?? '待核实',
    multiplier: input.multiplier ?? null,
    line: input.line ?? null,
    discountNote: input.discountNote ?? null,
    notes: input.notes ?? [],
  }));
}

const NOTE: Record<Exclude<ServiceState, 'not_tested'>, string> = {
  vendor_stated: '品牌资料称支持，非本站实测；实际可用性随节点与平台规则变化。',
  node_dependent: '资料标注"视节点而定"，同一订阅内不同节点结果可能不同。',
  not_stated: '资料未提及该项，不做支持与否的推断。',
  pending: '该项资料存在缺口，待核实。',
};

/** 组装 AI / 流媒体可用性矩阵。未列出的服务统一记为「资料未提及」。 */
export function mkServices(
  vendorStated: string[],
  nodeDependent: string[] = [],
  notStated: string[] = []
): AvailabilityRow[] {
  return SERVICE_ORDER.map((service) => {
    let state: ServiceState = 'not_stated';
    if (vendorStated.includes(service)) state = 'vendor_stated';
    else if (nodeDependent.includes(service)) state = 'node_dependent';
    else if (notStated.includes(service)) state = 'not_stated';
    return { service, state, note: NOTE[state as Exclude<ServiceState, 'not_tested'>] ?? '' };
  });
}

export interface BenchmarkInput {
  brandId: string;
  dataDate: string;
  condition?: string;
  rows: [string, number | null, number | null][];
  note?: string;
  missing?: string[];
}

export function mkBenchmark(input: BenchmarkInput): Benchmark {
  return {
    id: `${input.brandId}-bench`,
    brandId: input.brandId,
    dataDate: input.dataDate,
    condition: input.condition ?? '原文标注：非晚高峰',
    status: 'user_reported',
    rows: input.rows.map<BenchmarkRow>(([region, latencyMs, downloadMbps]) => ({
      region,
      latencyMs,
      downloadMbps,
    })),
    missing:
      input.missing ??
      [
        '测速工具与版本',
        '测试设备与带宽环境',
        '具体测试时间（仅标注"非晚高峰"）',
        '丢包率',
        '单地区测试次数',
      ],
    note:
      input.note ??
      '用户提供的文字记录，原始测试证据未提供。本站保留原始数值，不改写、不补测、不作为独立实测性能排名的依据。',
    sourceId: 'doc_brand_list',
  };
}
