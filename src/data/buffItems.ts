import type {
  BuffItemConfig,
  BuffItemId,
  EventCategory,
  ProjectCategory,
  ProjectDeliveryMode,
  ProjectScaleTier,
  StaffRole,
  StaffTier,
} from '../types/game';

export const BUFF_ITEMS: Record<BuffItemId, BuffItemConfig> = {
  AI_BOOST: {
    id: 'AI_BOOST',
    name: 'AI 平台提质增效',
    price: 9,
    purchasable: true,
    badge: 'AI 提效',
    description: '接入大模型代码与方案辅助流水线，小幅提升本月推进速度。',
    effectSummary: '本月项目进度 +18%',
    warningText: '⚠️ 20% 概率因数据脱敏不规范埋下合规隐患',
  },
  OVERTIME_ORDER: {
    id: 'OVERTIME_ORDER',
    name: '加班命令',
    price: 5,
    purchasable: true,
    badge: '爆肝冲刺',
    description: '“各位同学，周末公司包宵夜和打车，咱们再冲刺一把！”',
    effectSummary: '本月项目进度 +12%',
    warningText: '⚠️ 全员团队士气 -10',
  },
  SECRETARY_ADVICE: {
    id: 'SECRETARY_ADVICE',
    name: '书记的规劝',
    price: 2,
    purchasable: true,
    badge: '合规护盾',
    description: '提前开展一轮合规自查与台账补齐，降低交付暴雷冲击。',
    effectSummary: '项目合规护盾 +8，交付审计暴雷惩罚减半',
  },
  VENDOR_COUPON: {
    id: 'VENDOR_COUPON',
    name: '供应商友情折扣券',
    price: 0,
    purchasable: false,
    badge: '酒桌战利品',
    description: '老板在酒桌上和生态伙伴称兄道弟换来的有限折扣。',
    effectSummary: '抵消该项目 12% 垫资/成本返还（上限 15万），伙伴梦游惩罚减半',
  },
  TEMP_TEAM_PERMIT: {
    id: 'TEMP_TEAM_PERMIT',
    name: '组建团队的许可',
    price: 7,
    purchasable: true,
    badge: '临时借调',
    description: '走绿色通道临时借调 1 位集团支援人员填补本月空缺岗位。',
    effectSummary: '本回合临时补齐 1 个缺失岗位（可过硬门槛，效率按 70 折算）',
  },
  PRODUCTIZATION_KIT: {
    id: 'PRODUCTIZATION_KIT',
    name: '自研产品化资产包',
    price: 0,
    purchasable: false,
    badge: '自研沉淀',
    description: '每交付 3 个自研项目自动沉淀 1–2 次，复用通用架构与组件库加速后续自研交付。',
    effectSummary: '仅限自研项目：本月进度直接 +22%（无任何副作用）',
  },
};

export const BUFF_ITEM_LIST: BuffItemConfig[] = [
  BUFF_ITEMS.PRODUCTIZATION_KIT,
  BUFF_ITEMS.AI_BOOST,
  BUFF_ITEMS.OVERTIME_ORDER,
  BUFF_ITEMS.SECRETARY_ADVICE,
  BUFF_ITEMS.VENDOR_COUPON,
  BUFF_ITEMS.TEMP_TEAM_PERMIT,
];

export const PROJECT_DELIVERY_META: Record<
  ProjectDeliveryMode,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    summary: string;
  }
> = {
  OUTSOURCED_MGMT: {
    label: '外包管理项目',
    shortLabel: '外包管理',
    badgeClass: 'bg-[#2a2118] text-amber-300 border-amber-700/70',
    summary: '常规外包管理免 DEV（净利 20%），含 DEV 深度联调外包单净利高达 30%–50%；首月可调人、次月锁死不可减员',
  },
  IN_HOUSE: {
    label: '自研项目',
    shortLabel: '自研交付 · 高毛利',
    badgeClass: 'bg-emerald-700 text-white border-zinc-900',
    summary: '自有团队核心交付（按岗位配备研发与实施），验收获得全额项目毛利与更高口碑',
  },
};

export const PROJECT_SCALE_META: Record<
  ProjectScaleTier,
  {
    label: string;
    badgeClass: string;
    unlockReputation: number;
    overdueFineNote: string;
  }
> = {
  SMALL: {
    label: '小单',
    badgeClass: 'bg-zinc-200 text-zinc-900',
    unlockReputation: 0,
    overdueFineNote: '逾期扣考核与口碑',
  },
  MEDIUM: {
    label: '中单',
    badgeClass: 'bg-sky-200 text-sky-950',
    unlockReputation: 25,
    overdueFineNote: '逾期扣考核与口碑',
  },
  LARGE: {
    label: '大单',
    badgeClass: 'bg-amber-300 text-zinc-950',
    unlockReputation: 50,
    overdueFineNote: '⚠️ 大单逾期即罚合同额 12%/月',
  },
  MEGA: {
    label: '超级大单',
    badgeClass: 'bg-rose-500 text-white',
    unlockReputation: 65,
    overdueFineNote: '🔥 超大单逾期即罚合同额 15%/月',
  },
};

export const STAFF_TIER_META: Record<
  StaffTier,
  { label: string; badgeClass: string }
> = {
  JUNIOR: { label: '水货/新手', badgeClass: 'bg-zinc-200 text-zinc-700' },
  STANDARD: { label: '普通熟手', badgeClass: 'bg-sky-100 text-sky-900' },
  ELITE: { label: '核心骨干', badgeClass: 'bg-violet-200 text-violet-950' },
  ACE: { label: '顶尖王牌', badgeClass: 'bg-amber-300 text-zinc-950' },
};

export const PROJECT_CATEGORY_META: Record<
  ProjectCategory,
  {
    label: string;
    shortLabel: string;
    headerBg: string;
    lightBg: string;
    badgeBg: string;
    textColor: string;
    borderAccent: string;
    featureHint: string;
  }
> = {
  INTEGRATION: {
    label: '集成服务类',
    shortLabel: '集成服务',
    headerBg: 'bg-blue-600 text-white',
    lightBg: 'bg-blue-50',
    badgeBg: 'bg-blue-100 text-blue-900 border-blue-900',
    textColor: 'text-blue-700',
    borderAccent: 'border-blue-600',
    featureHint: '高额长周期 · 多工种协同 · 易伙伴梦游',
  },
  ELV: {
    label: '工程弱电类',
    shortLabel: '工程弱电',
    headerBg: 'bg-orange-500 text-white',
    lightBg: 'bg-orange-50',
    badgeBg: 'bg-orange-100 text-orange-900 border-orange-900',
    textColor: 'text-orange-700',
    borderAccent: 'border-orange-500',
    featureHint: '重前期垫资 · 需弱电工程师 · 尾款拖欠风险',
  },
  CYBERSECURITY: {
    label: '网络安全类',
    shortLabel: '网络安全',
    headerBg: 'bg-violet-600 text-white',
    lightBg: 'bg-violet-50',
    badgeBg: 'bg-violet-100 text-violet-900 border-violet-900',
    textColor: 'text-violet-700',
    borderAccent: 'border-violet-600',
    featureHint: '高毛利 · 硬门槛需 SEC/FDE · 极高合规红线',
  },
  SOFTWARE: {
    label: '软件开发类',
    shortLabel: '软件开发',
    headerBg: 'bg-cyan-600 text-white',
    lightBg: 'bg-cyan-50',
    badgeBg: 'bg-cyan-100 text-cyan-900 border-cyan-900',
    textColor: 'text-cyan-800',
    borderAccent: 'border-cyan-600',
    featureHint: '轻垫资 · 自研需 DEV · 易甲方需求蔓延',
  },
  OUTSOURCING: {
    label: '人员外包类',
    shortLabel: '人员外包',
    headerBg: 'bg-amber-500 text-zinc-950',
    lightBg: 'bg-amber-50',
    badgeBg: 'bg-amber-100 text-amber-950 border-amber-900',
    textColor: 'text-amber-800',
    borderAccent: 'border-amber-500',
    featureHint: '零垫资按月回款 · 锁死驻场人员 · 持续拉低士气',
  },
};

export const STAFF_ROLE_META: Record<
  StaffRole,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    cardBg: string;
    coreDuty: string;
  }
> = {
  BD: {
    label: '商务拓展',
    shortLabel: 'BD',
    badgeClass: 'bg-rose-200 text-rose-950',
    cardBg: 'bg-rose-50',
    coreDuty: '拿单、商务与外包管理槽位、催回款',
  },
  DEV: {
    label: '软件研发',
    shortLabel: 'DEV',
    badgeClass: 'bg-cyan-200 text-cyan-950',
    cardBg: 'bg-cyan-50',
    coreDuty: '自研软件与集成开发交付（外包管理单无需）',
  },
  SI_ENG: {
    label: '弱电/集成工程师',
    shortLabel: 'SI_ENG',
    badgeClass: 'bg-orange-200 text-orange-950',
    cardBg: 'bg-orange-50',
    coreDuty: '工程弱电、现场集成联调',
  },
  SEC: {
    label: '网安专家',
    shortLabel: 'SEC',
    badgeClass: 'bg-violet-200 text-violet-950',
    cardBg: 'bg-violet-50',
    coreDuty: '网安硬门槛、空闲自动降隐患',
  },
  PMO: {
    label: '合规中台',
    shortLabel: 'PMO',
    badgeClass: 'bg-emerald-200 text-emerald-950',
    cardBg: 'bg-emerald-50',
    coreDuty: '空闲每回合清理1条隐患、加考核分、统筹外包管理',
  },
  FIN: {
    label: '财务采购',
    shortLabel: 'FIN',
    badgeClass: 'bg-teal-200 text-teal-950',
    cardBg: 'bg-teal-50',
    coreDuty: '降低外包分包成本、提升大单竞标现金流评分、空闲提升审计合规值',
  },
  FDE: {
    label: '前置全栈工程师 (SSR)',
    shortLabel: 'FDE',
    badgeClass: 'bg-amber-300 text-zinc-950',
    cardBg: 'fde-gold-card',
    coreDuty: '全能商务+技术交付槽位，交付效率 +30%，免疫扯皮',
  },
};

export const COMPANY_SCALE_TIERS: Record<
  1 | 2 | 3,
  {
    tier: 1 | 2 | 3;
    label: string;
    maxHeadcount: number;
    requirementText: string;
  }
> = {
  1: {
    tier: 1,
    label: '一档 · 精锐工作室',
    maxHeadcount: 12,
    requirementText: '初始编制上限 12 人',
  },
  2: {
    tier: 2,
    label: '二档 · 区域科技公司',
    maxHeadcount: 18,
    requirementText: '累计交付 ≥ 4 个项目，且（账面现金 ≥ 260万 或 累计营收 ≥ 400万）',
  },
  3: {
    tier: 3,
    label: '三档 · 集团规模支柱',
    maxHeadcount: 25,
    requirementText: '累计交付 ≥ 9 个项目，且（账面现金 ≥ 420万 或 累计营收 ≥ 950万）· 上限 25 人',
  },
};

export const EVENT_CATEGORY_META: Record<
  EventCategory,
  { label: string; stampClass: string }
> = {
  LEADER_PIVOT: {
    label: '领导策略转向',
    stampClass: 'border-rose-700 text-rose-700 bg-rose-50',
  },
  PARTNER_SLEEPWALK: {
    label: '合作伙伴梦游',
    stampClass: 'border-orange-700 text-orange-700 bg-orange-50',
  },
  AUDIT_STORM: {
    label: '审计合规风暴',
    stampClass: 'border-violet-700 text-violet-700 bg-violet-50',
  },
  CLIENT_CHAOS: {
    label: '甲方抽象需求',
    stampClass: 'border-cyan-800 text-cyan-800 bg-cyan-50',
  },
  TEAM_CRISIS: {
    label: '团队内部危机',
    stampClass: 'border-amber-800 text-amber-800 bg-amber-50',
  },
};
