import type {
  BuffItemConfig,
  BuffItemId,
  CompanyScaleTier,
  EventCategory,
  ProjectCategory,
  ProjectClientType,
  ProjectDeliveryMode,
  ProjectScaleTier,
  StaffRole,
  StaffTier,
} from '../types/game';

/** 消耗类道具同类库存上限 */
export const MAX_BUFF_STACK = 3;

export const BUFF_ITEMS: Record<BuffItemId, BuffItemConfig> = {
  AI_BOOST: {
    id: 'AI_BOOST',
    name: 'AI 平台提质增效',
    price: 18, // 价格翻倍，效果减半
    purchasable: true,
    badge: 'AI 提效',
    description: '接入大模型代码与方案辅助流水线，稳步提升本月项目推进速度。',
    effectSummary: '本月项目进度 +9%',
    warningText: '⚠️ 18% 概率因数据脱敏不规范埋下合规隐患',
  },
  OVERTIME_ORDER: {
    id: 'OVERTIME_ORDER',
    name: '加班命令',
    price: 10, // 价格翻倍，效果减半，士气 -1
    purchasable: true,
    badge: '冲刺加班',
    description: '“各位同学，这周末公司包宵夜和打车，咱们再冲刺一小步！”',
    effectSummary: '本月项目进度 +6%',
    warningText: '⚠️ 全员团队士气 -1',
  },
  SECRETARY_ADVICE: {
    id: 'SECRETARY_ADVICE',
    name: '书记的规劝',
    price: 4, // 价格翻倍，效果减半
    purchasable: true,
    badge: '合规护盾',
    description: '提前开展合规自查与台账补齐，完全豁免本项目因合规不足导致的考核扣减。',
    effectSummary: '项目合规护盾 +4，完全豁免合规不足的考核扣减（网安重罚其余减半）',
  },
  VENDOR_COUPON: {
    id: 'VENDOR_COUPON',
    name: '供应商友情折扣券',
    price: 0,
    purchasable: false,
    badge: '接待战利品',
    description: '老板在商务接待中与生态伙伴打成一片换来的协议折让。',
    effectSummary: '抵消该项目 10% 垫资/成本返还（上限 20万），伙伴梦游惩罚减半',
  },
  TEMP_TEAM_PERMIT: {
    id: 'TEMP_TEAM_PERMIT',
    name: '购买必要项目人才',
    price: 15, // 实际按项目预计利润 20% 动态计价
    purchasable: true,
    badge: '外聘专才',
    description: '临时从外部猎聘/采购 1 位项目必需专才顶岗，填补本月空缺岗位与硬门槛（售价 = 项目预计利润 20%）。',
    effectSummary: '本回合临时补齐 1 个缺失岗位（可过硬门槛，效率按 85% 折算）',
  },
  PRODUCTIZATION_KIT: {
    id: 'PRODUCTIZATION_KIT',
    name: '自研产品化资产包',
    price: 0,
    purchasable: false,
    badge: '自研沉淀',
    description: '每交付 3 个自研项目自动沉淀 1–2 次，复用通用架构组件稳步提速。',
    effectSummary: '仅限自研项目：本月进度 +11%（无任何负面副作用）',
  },
  VIP_GIFT_VOUCHER: {
    id: 'VIP_GIFT_VOUCHER',
    name: '大客户的礼品券',
    price: 30,
    purchasable: true,
    badge: '资本运作',
    description: '【运营大师 L5B 专属 · 每月限购 1 张】向企业大客户提前兑现回款对赌协议，并附带履约奖金与提速！',
    effectSummary: '仅限企业单：当月立即提前收款 +10% 履约奖金，且本月项目进度 +10%',
    warningText: '⚠️ 仅限未逾期且原工期≤第24月的企业单；若原交付周期过后仍未完工，甲方将全额扣回提前付款！',
  },
};

export const BUFF_ITEM_LIST: BuffItemConfig[] = [
  BUFF_ITEMS.PRODUCTIZATION_KIT,
  BUFF_ITEMS.AI_BOOST,
  BUFF_ITEMS.OVERTIME_ORDER,
  BUFF_ITEMS.SECRETARY_ADVICE,
  BUFF_ITEMS.VENDOR_COUPON,
  BUFF_ITEMS.TEMP_TEAM_PERMIT,
  BUFF_ITEMS.VIP_GIFT_VOUCHER,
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
    badgeClass: 'bg-[#3b291a] text-amber-200 border-[#6e4d2c]',
    summary:
      '免方案研发单净利 20%，含方案研发深度联调外包单净利 30%–50%；外包单不再锁死人手',
  },
  IN_HOUSE: {
    label: '自研项目',
    shortLabel: '自研交付 · 全额毛利',
    badgeClass: 'bg-[#4f6d5a] text-amber-50 border-[#2b3f32]',
    summary: '自有团队核心交付（核心岗位战力门槛更高：120/槽），验收获全额毛利，每满 3 单沉淀产品化资产包',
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
    badgeClass: 'bg-[#e6dac2] text-[#3a2a1a]',
    unlockReputation: 0,
    overdueFineNote: '逾期扣考核与口碑',
  },
  MEDIUM: {
    label: '中单',
    badgeClass: 'bg-[#d4e1e8] text-[#243949]',
    unlockReputation: 25,
    overdueFineNote: '逾期扣考核与口碑',
  },
  LARGE: {
    label: '大单',
    badgeClass: 'bg-[#f2cc7e] text-[#3a250a]',
    unlockReputation: 45,
    overdueFineNote: '⚠️ 大单逾期即罚合同额 12%/月',
  },
  MEGA: {
    label: '超级大单',
    badgeClass: 'bg-[#8f2d2d] text-[#fdf4e3]',
    unlockReputation: 65,
    overdueFineNote: '🔥 超大单逾期即罚合同额 15%/月',
  },
};

export const PROJECT_CLIENT_META: Record<
  ProjectClientType,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    ruleHint: string;
  }
> = {
  INTERNAL: {
    label: '内部考核单',
    shortLabel: '内部考核单',
    badgeClass: 'bg-[#9B2C2C] text-white border-[#322318]',
    ruleHint: '验收大幅增加内部考核分，不锁死人员',
  },
  GOVERNMENT: {
    label: '外部·政府单',
    shortLabel: '政府单',
    badgeClass: 'bg-[#3A5A78] text-[#FAF3E0] border-[#1F3549]',
    ruleHint: '金额更高 · 全规模必竞标 · 需合规≥50 · 次月锁人 · 完工回款90%（余10%三月后付） · 考核+2~3',
  },
  ENTERPRISE: {
    label: '外部·企业单',
    shortLabel: '企业单',
    badgeClass: 'bg-[#5A6E4E] text-[#FAF3E0] border-[#2E3D26]',
    ruleHint: '门槛宽松 · 不锁死人员 · 35% 概率延期 1–3 月回款 · 考核+2~3',
  },
};

export const STAFF_TIER_META: Record<
  StaffTier,
  { label: string; badgeClass: string }
> = {
  TRAINEE: { label: '管培生', badgeClass: 'bg-[#d7e5d2] text-[#274426]' },
  JUNIOR: { label: '新人/摸鱼', badgeClass: 'bg-[#e7dfd1] text-[#55473a]' },
  STANDARD: { label: '正式员工', badgeClass: 'bg-[#d7e2ec] text-[#253b4e]' },
  ELITE: { label: '核心骨干', badgeClass: 'bg-[#e2d6e8] text-[#452b52]' },
  ACE: { label: '顶尖王牌', badgeClass: 'bg-[#f5cf78] text-[#3b2408]' },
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
    headerBg: 'bg-[#3e5c76] text-[#faf3e0]',
    lightBg: 'bg-[#f4f6f8]',
    badgeBg: 'bg-[#dde6ee] text-[#24394c] border-[#3e5c76]',
    textColor: 'text-[#2c465d]',
    borderAccent: 'border-[#3e5c76]',
    featureHint: '高额长周期 · 多工种协同 · 易伙伴梦游',
  },
  ELV: {
    label: '弱电装修类',
    shortLabel: '弱电工程',
    headerBg: 'bg-[#b35c2c] text-[#faf3e0]',
    lightBg: 'bg-[#fbf4ee]',
    badgeBg: 'bg-[#f4e0d0] text-[#5e2d12] border-[#b35c2c]',
    textColor: 'text-[#87411b]',
    borderAccent: 'border-[#b35c2c]',
    featureHint: '重前期垫资 · 需弱电工程 · 尾款拖欠风险',
  },
  CYBERSECURITY: {
    label: '网络安全类',
    shortLabel: '网络安全',
    headerBg: 'bg-[#63456b] text-[#faf3e0]',
    lightBg: 'bg-[#f7f2f8]',
    badgeBg: 'bg-[#e8dce9] text-[#3c2442] border-[#63456b]',
    textColor: 'text-[#523559]',
    borderAccent: 'border-[#63456b]',
    featureHint: '高毛利 · 硬门槛需网络安全/FDE · 极高合规红线',
  },
  SOFTWARE: {
    label: '系统开发类',
    shortLabel: '系统开发',
    headerBg: 'bg-[#3e6b6b] text-[#faf3e0]',
    lightBg: 'bg-[#f2f7f7]',
    badgeBg: 'bg-[#d8e9e9] text-[#1f4242] border-[#3e6b6b]',
    textColor: 'text-[#2b5252]',
    borderAccent: 'border-[#3e6b6b]',
    featureHint: '轻垫资 · 自研需方案研发 · 易甲方需求蔓延',
  },
  OUTSOURCING: {
    label: '人力外包类',
    shortLabel: '人力外包',
    headerBg: 'bg-[#a67c2e] text-[#faf3e0]',
    lightBg: 'bg-[#faf5e8]',
    badgeBg: 'bg-[#f2e5c2] text-[#4f380d] border-[#a67c2e]',
    textColor: 'text-[#735317]',
    borderAccent: 'border-[#a67c2e]',
    featureHint: '零垫资按月回款 · 不再锁死人手 · 不可使用道具',
  },
};

/** 除 FDE 外全部统一使用中文职业名称 */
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
  PMO: {
    label: '项目管理',
    shortLabel: '项目管理',
    badgeClass: 'bg-[#d7e5d9] text-[#224229]',
    cardBg: 'bg-[#f4f8f4]',
    coreDuty: '外包与多兵种项目统筹核心槽位，季度审计时降低隐患爆雷率',
  },
  SEC: {
    label: '网络安全',
    shortLabel: '网络安全',
    badgeClass: 'bg-[#e4d7ea] text-[#3e224a]',
    cardBg: 'bg-[#f7f3f9]',
    coreDuty: '网络安全类硬门槛与高危防线交付核心岗位',
  },
  SI_ENG: {
    label: '弱电工程',
    shortLabel: '弱电工程',
    badgeClass: 'bg-[#f3dfd0] text-[#5e2d11]',
    cardBg: 'bg-[#faf4ef]',
    coreDuty: '弱电装修硬门槛、现场集成联调主力',
  },
  DEV: {
    label: '方案研发',
    shortLabel: '方案研发',
    badgeClass: 'bg-[#d4e8e8] text-[#1c4242]',
    cardBg: 'bg-[#f2f8f8]',
    coreDuty: '自研系统开发、含研发高利外包单核心交付',
  },
  FIN: {
    label: '财务招采',
    shortLabel: '财务招采',
    badgeClass: 'bg-[#d4e7df] text-[#194233]',
    cardBg: 'bg-[#f2f8f5]',
    coreDuty: '压降外包项目成本、提升投标现金流与资信中标评分',
  },
  BD: {
    label: '客户关系',
    shortLabel: '客户关系',
    badgeClass: 'bg-[#f2d8d8] text-[#5c2020]',
    cardBg: 'bg-[#faf3f3]',
    coreDuty: '商务对接、拿单催款、外包管理槽位',
  },
  FDE: {
    label: 'FDE',
    shortLabel: 'FDE',
    badgeClass: 'bg-[#f3cc70] text-[#3a2206]',
    cardBg: 'fde-gold-card',
    coreDuty: '全能王牌，效率 +30% 且觉醒专属被动；满 6 个月会要求加薪',
  },
};

export const ALL_STAFF_ROLES: StaffRole[] = [
  'PMO',
  'DEV',
  'SI_ENG',
  'SEC',
  'FIN',
  'BD',
  'FDE',
];

/** 三档公司规模：员工上限 10 / 15 / 20，同时在建项目上限 5 / 7 / 9，每月可翻项目牌 3 / 4 / 5，月度房租 8 / 15 / 24 万 */
export const COMPANY_SCALE_TIERS: Record<
  CompanyScaleTier,
  {
    tier: CompanyScaleTier;
    label: string;
    maxHeadcount: number;
    maxActiveProjects: number;
    projectFlipQuota: number;
    monthlyRent: number;
    eventMoneyMultiplier: number;
    requirementText: string;
    upgradeSketch: string;
  }
> = {
  1: {
    tier: 1,
    label: '一档 · 精锐工作室',
    maxHeadcount: 10,
    maxActiveProjects: 5,
    projectFlipQuota: 3,
    monthlyRent: 8,
    eventMoneyMultiplier: 1.0,
    requirementText: '初始编制 10 人 · 同时在建 5 项目 · 每月抽翻 3 标书 · 月房租 8 万',
    upgradeSketch: 'images/actions/expansion_tier2.webp',
  },
  2: {
    tier: 2,
    label: '二档 · 区域科技公司',
    maxHeadcount: 15,
    maxActiveProjects: 7,
    projectFlipQuota: 4,
    monthlyRent: 15,
    eventMoneyMultiplier: 1.4,
    requirementText:
      '累计交付 ≥ 6 个项目，且（账面现金 > 300万 或 累计营收 > 600万）→ 15人 / 7项目 / 翻4牌（月房租 15万）',
    upgradeSketch: 'images/actions/expansion_tier2.webp',
  },
  3: {
    tier: 3,
    label: '三档 · 集团规模支柱',
    maxHeadcount: 20,
    maxActiveProjects: 9,
    projectFlipQuota: 5,
    monthlyRent: 24,
    eventMoneyMultiplier: 1.8,
    requirementText:
      '累计交付 ≥ 10 个项目，且（账面现金 > 600万 或 累计营收 > 1500万）→ 20人 / 9项目 / 翻5牌（月房租 24万）',
    upgradeSketch: 'images/actions/expansion_tier3.webp',
  },
};

export function getCompanyScaleConfig(tier: CompanyScaleTier) {
  return COMPANY_SCALE_TIERS[tier];
}

export const EVENT_CATEGORY_META: Record<
  EventCategory,
  { label: string; stampClass: string }
> = {
  LEADER_PIVOT: {
    label: '领导策略转向',
    stampClass: 'border-[#8f2424] text-[#8f2424] bg-[#fbf0ee]',
  },
  PARTNER_SLEEPWALK: {
    label: '合作伙伴梦游',
    stampClass: 'border-[#9e4f1e] text-[#9e4f1e] bg-[#fbf3ea]',
  },
  AUDIT_STORM: {
    label: '审计合规风暴',
    stampClass: 'border-[#634270] text-[#634270] bg-[#f6f0f8]',
  },
  CLIENT_CHAOS: {
    label: '甲方抽象需求',
    stampClass: 'border-[#2f5d6b] text-[#2f5d6b] bg-[#eef5f7]',
  },
  TEAM_CRISIS: {
    label: '团队内部动向',
    stampClass: 'border-[#8a5d1c] text-[#8a5d1c] bg-[#fbf5e6]',
  },
  HK_SPECIAL: {
    label: '香江政商风云',
    stampClass: 'border-[#2f5241] text-[#2f5241] bg-[#eef6f1]',
  },
  POSITIVE_OPPORTUNITY: {
    label: '经营喜讯机遇',
    stampClass: 'border-[#2d6a4f] text-[#2d6a4f] bg-[#edf8f2]',
  },
};
