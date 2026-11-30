import type { BillingCycle, DataPeriod, EvidenceStatus, Plan } from '@data/brands/types';

/** 金额：¥25 / ¥7.9 / ¥79.90 */
export function fmtCny(value: number | null | undefined, opts?: { decimals?: number }): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '待核实';
  const decimals = opts?.decimals ?? (Number.isInteger(value) ? 0 : 2);
  return `¥${value.toFixed(decimals)}`;
}

/** 月均折算金额，保留两位 */
export function fmtMonthly(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `¥${value.toFixed(2)}`;
}

/** 流量：980GB / 1.6TB */
export function fmtGB(gb: number | null | undefined): string {
  if (gb === null || gb === undefined) return '待核实';
  if (gb >= 1024) {
    const tb = gb / 1024;
    return `${Number.isInteger(tb) ? tb : tb.toFixed(1)}TB`;
  }
  return `${gb}GB`;
}

/** 单位流量成本 ¥/GB */
export function fmtUnitCost(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  if (value >= 1) return `¥${value.toFixed(2)}/GB`;
  return `¥${value.toFixed(3)}/GB`;
}

export const CYCLE_LABEL: Record<BillingCycle, string> = {
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  yearly: '年付',
  biennial: '两年付',
  triennial: '三年付',
  onetime: '一次性',
};

export const DATA_PERIOD_LABEL: Record<DataPeriod, string> = {
  monthly_reset: '每月重置',
  package_total: '套餐内总量',
  unknown: '周期待核实',
};

export function cycleMonths(cycle: BillingCycle): number | null {
  switch (cycle) {
    case 'monthly':
      return 1;
    case 'quarterly':
      return 3;
    case 'semiannual':
      return 6;
    case 'yearly':
      return 12;
    case 'biennial':
      return 24;
    case 'triennial':
      return 36;
    default:
      return null;
  }
}

export const STATUS_LABEL: Record<EvidenceStatus, string> = {
  vendor_stated: '品牌自述',
  recorded: '资料记载',
  user_reported: '用户提供的记录',
  editorially_derived: '编辑计算',
  verified: '已核实',
  pending: '待核实',
  conflict: '资料冲突',
  resolved: '已解决',
};

export const STATUS_TONE: Record<EvidenceStatus, 'ok' | 'warn' | 'bad' | 'info' | 'neutral' | 'accent'> = {
  vendor_stated: 'info',
  recorded: 'accent',
  user_reported: 'warn',
  editorially_derived: 'neutral',
  verified: 'ok',
  pending: 'warn',
  conflict: 'bad',
  resolved: 'ok',
};

const DATE_FMT = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Shanghai',
});

export function fmtDate(input: Date | string | null | undefined): string {
  if (!input) return '—';
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '—';
  return DATE_FMT.format(d);
}

/** ISO 短格式：2026-11-30 */
export function fmtIsoDate(input: Date | string | null | undefined): string {
  if (!input) return '';
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

/** 延迟分级：用于状态灯，仅描述资料值不描述体验 */
export function latencyTone(ms: number | null): 'ok' | 'warn' | 'bad' | 'idle' {
  if (ms === null) return 'idle';
  if (ms <= 60) return 'ok';
  if (ms <= 150) return 'warn';
  return 'bad';
}

/** 下载速度分级 */
export function speedTone(mbps: number | null): 'ok' | 'warn' | 'bad' | 'idle' {
  if (mbps === null) return 'idle';
  if (mbps >= 300) return 'ok';
  if (mbps >= 100) return 'warn';
  return 'bad';
}

export function pct(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

/** 排行榜名次前缀 */
export function rankLabel(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/** 套餐展示用的短句：价格 + 周期 + 流量 */
export function planSummary(plan: Pick<Plan, 'price' | 'derivedMonthly' | 'cycle' | 'dataGB' | 'dataPeriod'>): string {
  const price =
    plan.price !== null
      ? `${fmtCny(plan.price)} / ${CYCLE_LABEL[plan.cycle]}`
      : plan.derivedMonthly !== null
        ? `约 ${fmtMonthly(plan.derivedMonthly)}/月（折算，总额待核实）`
        : '价格待核实';
  const flow =
    plan.dataGB === null
      ? '流量待核实'
      : plan.dataPeriod === 'package_total'
        ? `${fmtGB(plan.dataGB)} 总量`
        : plan.dataPeriod === 'monthly_reset'
          ? `${fmtGB(plan.dataGB)}/月`
          : `${fmtGB(plan.dataGB)}（周期待核实）`;
  return `${price} · ${flow}`;
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}
