export const SITE = {
  domain: 'jiedianmap.top',
  url: 'https://jiedianmap.top',
  name: '节点地图',
  enName: 'NODE MAP',
  fullTitle: '节点地图 Node Map',
  slogan: '从机场选择到客户端配置，一站看懂网络节点。',
  description:
    '节点地图（jiedianmap.top）是专注中文机场推荐、代理客户端、网络线路（中转/BGP/直连/IEPL/IPLC）、IP类型（原生/家宽/住宅IP）与代理协议的知识平台。',
  language: 'zh-CN',
  locale: 'zh_CN',
  author: '节点地图编辑部',
  email: 'editorial@jiedianmap.top',
  indexNowKey: 'jdm2026a9f4c8e1b7d3056f2a8c4e91b',
  foundingYear: 2026,
} as const;

export function isPreviewEnv(): boolean {
  const env = import.meta.env.PUBLIC_SITE_ENV || process.env.PUBLIC_SITE_ENV || 'development';
  const cfBranch = process.env.CF_PAGES_BRANCH;
  if (env === 'preview') return true;
  if (cfBranch && cfBranch !== 'main') return true;
  return false;
}

export interface NavSubItem {
  label: string;
  href: string;
  desc?: string;
}

export interface NavItem {
  label: string;
  href: string;
  badge?: string;
  children?: {
    groupTitle: string;
    items: NavSubItem[];
  }[];
}

export const PRIMARY_NAV: NavItem[] = [
  {
    label: '首页',
    href: '/',
  },
  {
    label: '机场推荐',
    href: '/recommend/',
    children: [
      {
        groupTitle: '核心推荐入口',
        items: [
          { label: '机场推荐', href: '/recommend/', desc: '2026 机场选型总览与筛选器' },
          { label: '梯子推荐', href: '/ladder/', desc: '按设备与预算匹配网络工具' },
          { label: '机场排行榜', href: '/ranking/', desc: '多维度榜单与商业披露' },
          { label: '综合评测', href: '/research/', desc: '证据分级研究与实测方法' },
        ],
      },
      {
        groupTitle: '按需求与预算',
        items: [
          { label: '性价比机场', href: '/recommend/#value', desc: '单位流量成本与稳定性平衡' },
          { label: '便宜机场', href: '/recommend/#budget', desc: '低门槛入门与按量备用方案' },
          { label: '稳定机场', href: '/recommend/#stable', desc: '多入口冗余与专线架构' },
          { label: '新手选择', href: '/guides/#beginner', desc: '首次购买避坑与月付原则' },
        ],
      },
    ],
  },
  {
    label: '机场档案',
    href: '/brands/',
    children: [
      {
        groupTitle: '动态品牌数据库',
        items: [
          { label: '全部机场', href: '/brands/', desc: '动态数据库与模糊搜索' },
          { label: '品牌对比', href: '/tools/compare/', desc: '多品牌套餐与倍率横向对比' },
          { label: '套餐价格', href: '/tools/cost-calculator/', desc: '每 GB 真实成本计算器' },
          { label: '研究与评测', href: '/research/', desc: '独立实测记录与方法论' },
        ],
      },
    ],
  },
  {
    label: '线路与 IP',
    href: '/routes/',
    children: [
      {
        groupTitle: '网络线路百科',
        items: [
          { label: '线路总览图谱', href: '/routes/', desc: '公网直连、中转与专线全解' },
          { label: '中转机场', href: '/routes/relay/', desc: '国内入口转发与跨网优化' },
          { label: 'BGP 机场', href: '/routes/bgp/', desc: '多线 BGP 自治系统智能选路' },
          { label: '直连机场', href: '/routes/direct/', desc: '公网直连原理与适用边界' },
          { label: 'IEPL 专线', href: '/routes/iepl/', desc: '以太网物理专线与 SLA 特性' },
          { label: 'IPLC 专线', href: '/routes/iplc/', desc: '国际私用租用电路架构' },
          { label: 'CN2 GIA', href: '/routes/cn2-gia/', desc: '中国电信优质国际出口线路' },
        ],
      },
      {
        groupTitle: 'IP 类型与归属',
        items: [
          { label: 'IP 百科总览', href: '/ip/', desc: '原生、家宽、住宅与机房 IP 区别' },
          { label: '原生 IP 机场', href: '/ip/native/', desc: '注册地与广播地一致的落地 IP' },
          { label: '家宽 IP 机场', href: '/ip/home-broadband/', desc: '家庭宽带 ISP 运营商属性' },
          { label: '住宅 IP 机场', href: '/ip/residential/', desc: '住宅网络信任度与风控场景' },
          { label: '数据中心 IP', href: '/ip/datacenter/', desc: '商业机房 IP 特征与常见限制' },
        ],
      },
    ],
  },
  {
    label: '客户端',
    href: '/clients/',
    children: [
      {
        groupTitle: '按操作系统',
        items: [
          { label: 'Windows 客户端', href: '/clients/windows/', desc: 'Clash Verge Rev / V2RayN / sing-box' },
          { label: 'Mac 客户端', href: '/clients/macos/', desc: 'macOS Mihomo / sing-box 方案' },
          { label: 'Linux 客户端', href: '/clients/linux/', desc: 'Mihomo / sing-box / Xray 命令行与桌面' },
          { label: 'Android 客户端', href: '/clients/android/', desc: 'v2rayNG / Clash Meta / Hiddify' },
          { label: 'iOS 客户端', href: '/clients/ios/', desc: 'Shadowrocket / Quantumult X / Stash' },
        ],
      },
      {
        groupTitle: '热门客户端专页',
        items: [
          { label: 'Clash 机场', href: '/clients/clash/', desc: 'Clash 生态演进与订阅格式' },
          { label: 'Clash Verge Rev', href: '/clients/clash-verge/', desc: '当前主力桌面端 Mihomo 客户端' },
          { label: 'Clash Meta / Mihomo', href: '/clients/clash-meta/', desc: '开源代理内核与规则能力' },
          { label: 'Shadowrocket 小火箭', href: '/clients/shadowrocket/', desc: 'iOS 经典代理工具配置详解' },
          { label: 'Quantumult X', href: '/clients/quantumult-x/', desc: 'iOS 进阶分流与重写工具' },
          { label: 'Stash', href: '/clients/stash/', desc: 'iOS 兼容 Clash 配置客户端' },
          { label: 'V2RayN', href: '/clients/v2rayn/', desc: 'Windows 多内核经典客户端' },
          { label: 'v2rayNG', href: '/clients/v2rayng/', desc: 'Android 高兼容轻量客户端' },
          { label: 'sing-box', href: '/clients/sing-box/', desc: '新一代通用代理平台与配置规范' },
        ],
      },
    ],
  },
  {
    label: '协议百科',
    href: '/protocols/',
    children: [
      {
        groupTitle: '主流代理协议',
        items: [
          { label: '协议百科总览', href: '/protocols/', desc: '区分协议、内核与客户端生态' },
          { label: 'SS (Shadowsocks)', href: '/protocols/ss/', desc: '轻量流加密与 AEAD-2022 演进' },
          { label: 'SSR (ShadowsocksR)', href: '/protocols/ssr/', desc: '历史分支现状与迁移建议' },
          { label: 'V2Ray / VMess', href: '/protocols/v2ray/', desc: '模块化传输与多路复用架构' },
          { label: 'Trojan', href: '/protocols/trojan/', desc: '原生 TLS 流量特征伪装' },
          { label: 'VLESS', href: '/protocols/vless/', desc: '无冗余加密与 Reality 传输' },
          { label: 'Hysteria2', href: '/protocols/hysteria2/', desc: '基于 QUIC/UDP 的弱网加速协议' },
          { label: 'AnyTLS', href: '/protocols/anytls/', desc: '缓解 TLS-in-TLS 特征的新方案' },
          { label: '协议横向对比', href: '/protocols/compare/', desc: 'TCP vs UDP 选型与兼容矩阵' },
        ],
      },
    ],
  },
  {
    label: '教程中心',
    href: '/guides/',
  },
  {
    label: '研究与评测',
    href: '/research/',
  },
  {
    label: '价格工具',
    href: '/tools/',
    children: [
      {
        groupTitle: '交互式选型工具',
        items: [
          { label: '工具中心总览', href: '/tools/', desc: '全部计算器与对比工具' },
          { label: '套餐比较工具', href: '/tools/compare/', desc: '多品牌套餐并排参数对比' },
          { label: '每 GB 成本计算器', href: '/tools/cost-calculator/', desc: '结合倍率与周期测算真实单价' },
          { label: '客户端查询器', href: '/tools/client-finder/', desc: '按系统与协议筛选兼容软件' },
          { label: '协议比较工具', href: '/protocols/compare/', desc: '协议特性与内核支持矩阵' },
        ],
      },
    ],
  },
];

export const HOT_SEARCH_TERMS = [
  { label: '机场推荐', href: '/recommend/' },
  { label: '梯子推荐', href: '/ladder/' },
  { label: 'Clash机场', href: '/clients/clash/' },
  { label: '中转机场', href: '/routes/relay/' },
  { label: 'BGP机场', href: '/routes/bgp/' },
  { label: 'Shadowrocket机场', href: '/clients/shadowrocket/' },
  { label: 'V2RayN机场', href: '/clients/v2rayn/' },
  { label: '机场Windows客户端', href: '/clients/windows/' },
];

export const FOOTER_LINKS = {
  about: [
    { label: '关于节点地图', href: '/about/' },
    { label: '编辑政策与研究方法', href: '/editorial-policy/' },
    { label: '联系我们与内容纠错', href: '/contact/' },
    { label: '商业合作说明', href: '/contact/#cooperation' },
  ],
  legal: [
    { label: '免责声明', href: '/disclaimer/' },
    { label: '隐私政策', href: '/privacy/' },
    { label: 'HTML 网站地图', href: '/sitemap/' },
    { label: 'XML Sitemap', href: '/sitemap-index.xml' },
    { label: 'RSS 订阅', href: '/rss.xml' },
  ],
  topics: [
    { label: '机场推荐总览', href: '/recommend/' },
    { label: '机场品牌数据库', href: '/brands/' },
    { label: '线路与 IP 百科', href: '/routes/' },
    { label: '全平台客户端库', href: '/clients/' },
    { label: '代理协议百科', href: '/protocols/' },
    { label: '价格与对比工具', href: '/tools/' },
  ],
};
