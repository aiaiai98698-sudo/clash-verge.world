/** 客户端实体：跨平台客户端只建立一条记录，用 platforms 表达覆盖范围。 */

export type Platform = 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux' | 'OpenWrt';

export type CoreType =
  | 'Mihomo'
  | 'Xray'
  | 'sing-box'
  | '多内核'
  | 'Clash 系'
  | '自研'
  | '未标注';

export type Maintenance = 'active' | 'limited' | 'historical' | 'unknown';

export type CostModel = 'free' | 'paid' | 'freemium' | 'iap' | 'unknown';

export type SubFormat =
  | 'Clash YAML'
  | '通用订阅链接（Base64）'
  | 'sing-box JSON'
  | 'Quantumult X 配置'
  | 'Surge 配置'
  | '节点链接（vless/vmess/trojan/ss）';

export interface Client {
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  platforms: Platform[];
  core: CoreType;
  /** 资料口径的协议支持；未知写「未标注」，不推断 */
  protocols: string[];
  subFormats: SubFormat[];
  features: string[];
  cost: CostModel;
  costNote: string;
  maintenance: Maintenance;
  maintenanceNote: string;
  /** 官方项目地址（已核验为官方仓库/官网时为字符串，仅商店分发时为 null） */
  officialUrl: string | null;
  downloadNote: string;
  /** 首次出现在用户提供的客户端资料中的操作系统栏目 */
  sourceSections: Platform[];
  notes: string[];
  securityNotes: string[];
  /** 是否有独立教程文章（真实存在才为 true） */
  hasGuide: boolean;
  verifiedAt: string | null;
}

export const PLATFORMS: Platform[] = ['Windows', 'macOS', 'Android', 'iOS', 'Linux', 'OpenWrt'];

export const PLATFORM_LABEL: Record<Platform, string> = {
  Windows: 'Windows',
  macOS: 'macOS',
  Android: 'Android',
  iOS: 'iPhone / iPad',
  Linux: 'Linux',
  OpenWrt: 'OpenWrt / 软路由',
};

export const PLATFORM_INTRO: Record<Platform, { title: string; blurb: string; installFocus: string }> = {
  Windows: {
    title: 'Windows 客户端',
    blurb:
      'Windows 是 Clash 生态最完整的平台。Mihomo 内核系客户端提供 TUN 模式、规则分流与订阅管理，Xray / sing-box 系客户端更偏多协议与节点管理。',
    installFocus: '注意区分安装包架构（x64 / arm64）与是否需要额外安装 WebView2 运行时。',
  },
  macOS: {
    title: 'macOS 客户端',
    blurb:
      'macOS 需要区分 Intel 与 Apple Silicon 两种架构。图形客户端通常以 DMG 分发，装好后需要在系统设置中授权网络扩展或安装辅助程序。',
    installFocus: '下载前确认 Intel 与 Apple Silicon 安装包，错误架构会导致无法启动或运行异常。',
  },
  Android: {
    title: 'Android 客户端',
    blurb:
      'Android 侧选择最多，Mihomo 系与 sing-box 系各有代表。多数客户端通过 GitHub Releases 分发 APK，也可在部分应用商店找到。',
    installFocus: '核对包名与签名来源，避免安装名称相同但由第三方重新打包的版本。',
  },
  iOS: {
    title: 'iPhone / iPad 客户端',
    blurb:
      'iOS 客户端以 App Store 分发为主，部分为付费应用或含内购。规则引擎型客户端需要依靠系统网络扩展工作。',
    installFocus: '实际售价与上架情况以所在地区 App Store 为准，本站不提供第三方下载渠道。',
  },
  Linux: {
    title: 'Linux 客户端',
    blurb:
      'Linux 侧既有桌面图形客户端，也有适合无桌面环境与服务器的 Web 控制界面方案。安装包格式以 DEB、RPM、AppImage 为主。',
    installFocus: '注意发行版包管理器与 CPU 架构，无桌面环境时优先考虑 Web 控制方案。',
  },
  OpenWrt: {
    title: 'OpenWrt / 软路由',
    blurb:
      '路由器环境与桌面端差异很大：需要匹配 OpenWrt 版本、CPU 架构、包管理器与防火墙依赖，透明代理配置不当会直接影响整网访问。',
    installFocus: '安装前确认 OpenWrt 版本（部分插件明确要求 24.10 及以上）、CPU 架构与依赖包。',
  },
};
