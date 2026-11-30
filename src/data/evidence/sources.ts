import type { SourceRef } from '@data/brands/types';

/**
 * 证据来源登记表
 * ---------------------------------------------------------------------------
 * 全站所有品牌/客户端事实必须引用此处 id。
 * 用户提供的本地资料不假设其在线可访问，因此 url 为 null，
 * 以「文件来源」形式记录并注明提供日期。
 */

export const SOURCES: Record<string, SourceRef> = {
  doc_brand_list: {
    id: 'doc_brand_list',
    label: '推广机场品牌清单.txt（用户提供，32 个品牌档案）',
    kind: 'user_document',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'primary',
    note: '本站品牌数据库的一手资料。内含各品牌基础数据、套餐表、测速表、AI/流媒体资料与冲突说明。文件本身标注部分链接"有效性未核实"。',
  },
  doc_guangsuyun: {
    id: 'doc_guangsuyun',
    label: '主推光速云品牌信息.txt（用户提供）',
    kind: 'user_document',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'primary',
    note: '光速云独立详情文件，含七档套餐原文、折扣条款与品牌介绍。与品牌清单冲突时以本文件为光速云套餐原文依据。',
  },
  doc_clients: {
    id: 'doc_clients',
    label: '第三方代理客户端.txt（用户提供）',
    kind: 'user_document',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'primary',
    note: '客户端数据库的一手资料，按操作系统分列客户端名称与功能定位。文件中"GitHub""App Store"为占位文字，官方地址一律另行核验。',
  },
  doc_chart_style: {
    id: 'doc_chart_style',
    label: '机场品牌图表样式.txt（用户提供）',
    kind: 'user_document',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'secondary',
    note: '仅作为图表视觉与信息层级的设计参考。文件中出现的品牌名、测速数值与解锁结果均为示例，未录入真实数据库。',
  },
  doc_content_matrix: {
    id: 'doc_content_matrix',
    label: '内容矩阵.txt（用户提供）',
    kind: 'user_document',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'secondary',
    note: '品牌库与内容矩阵的建设要求，属于任务规范而非事实来源。',
  },
  computed_pricing: {
    id: 'computed_pricing',
    label: '本站价格折算规则（编辑计算）',
    kind: 'computed',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'secondary',
    note: '月均折算 = 应付金额 ÷ 计费月数；单位流量成本 = 应付金额 ÷ 套餐总流量。仅在价格与流量均有明确原文时才计算。',
  },
  computed_deadline: {
    id: 'computed_deadline',
    label: '资料日期标注（2026-10-19 / 2026-08-09）',
    kind: 'computed',
    url: null,
    capturedAt: '2026-11-30',
    reliability: 'secondary',
    note: '资料中原样标注的日期，直接沿用，不改写。',
  },
};

export function sourceLabel(id: string): string {
  return SOURCES[id]?.label ?? id;
}

export function getSource(id: string): SourceRef {
  const s = SOURCES[id];
  if (!s) throw new Error(`[sources] 未登记的来源 id: ${id}`);
  return s;
}

/** 站点全局数据口径说明，供页面页脚与编辑政策引用 */
export const DATA_DISCLOSURE = {
  brandDataBasis:
    '本站品牌、套餐、测速与可用性资料来自用户提供的推广机场资料文件（2026-11-30 收录）。这些资料多为品牌自述或第三方文字记录，除特别标注外均非本站独立实测。',
  benchmarkBasis:
    '测速数值为用户提供的文字记录，原始测试工具、设备、时间与丢包率未提供，状态为 reported / unverified。本站不将其作为独立性能排名的依据。',
  priceBasis:
    '套餐价格按资料原文记录。资料本身标注"现行价格待核实"，因此排行榜中的价格是「资料记载价」而非实时价，购买前须在服务商页面复核。',
  sourceDate: '2026-11-30',
} as const;
