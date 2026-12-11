import type {
  GameMetrics,
  Project,
  ProjectDeliveryMode,
  ProjectOpportunity,
  ProjectScaleTier,
  ProjectTemplate,
  Staff,
  StaffRole,
} from '../types/game';

/**
 * 项目模板库（随规模递进人员数量与种类，部分大单/超大单要求固定职业搭配；交付口碑奖励小幅上调）：
 * - SMALL (口碑>=0): 1~2 人，口碑 +3~4
 * - MEDIUM (口碑>=25): 2~3 人，口碑 +4~6
 * - LARGE (口碑>=50): 3~4 人（个别大单带固定职业搭配），口碑 +6~8
 * - MEGA (口碑>=65): 4~5 人（强制固定多职业搭配），口碑 +8~10
 */
export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  // ==================== SMALL 小单（1-2 人，口碑 >= 0） ====================
  {
    templateId: 'sm_sw_miniapp',
    name: '市民智能报修与工单小程序',
    category: 'SOFTWARE',
    scaleTier: 'SMALL',
    clientName: '街道便民服务中心',
    description: '拍照上报+派单小程序，金额不大但适合初期攒经验与口碑。',
    minBudget: 38,
    maxBudget: 68,
    upfrontRatio: 0.08,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV', 'BD'],
    complianceRequirement: 62,
    kpiReward: 5,
    reputationReward: 3,
    internalChance: 0.25,
    minReputation: 0,
  },
  {
    templateId: 'sm_sw_bi_report',
    name: '部门经营看板轻量版 V1',
    category: 'SOFTWARE',
    scaleTier: 'SMALL',
    clientName: '集团企划部',
    description: '把 12 张月报 Excel 做成可视化大屏，预算克制但考核权重高。',
    minBudget: 40,
    maxBudget: 72,
    upfrontRatio: 0.06,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV'],
    complianceRequirement: 65,
    kpiReward: 7,
    reputationReward: 3,
    internalChance: 0.55,
    minReputation: 0,
  },
  {
    templateId: 'sm_elv_office_cam',
    name: '园区门禁道闸与监控补盲改造',
    category: 'ELV',
    scaleTier: 'SMALL',
    clientName: '孵化器物业中心',
    description: '补装 40 路高清枪机与车牌识别道闸，弱电工程师现场跟进即可。',
    minBudget: 45,
    maxBudget: 82,
    upfrontRatio: 0.26,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['SI_ENG'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 60,
    kpiReward: 5,
    reputationReward: 3,
    internalChance: 0.25,
    minReputation: 0,
  },
  {
    templateId: 'sm_int_oa_bridge',
    name: 'OA 审批流与财务接口轻集成',
    category: 'INTEGRATION',
    scaleTier: 'SMALL',
    clientName: '下属制造子公司',
    description: '打通考勤、报销与金蝶凭证同步，接口文档残缺但体量可控。',
    minBudget: 50,
    maxBudget: 85,
    upfrontRatio: 0.12,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['SI_ENG', 'DEV'],
    complianceRequirement: 68,
    kpiReward: 6,
    reputationReward: 3,
    internalChance: 0.45,
    minReputation: 0,
  },
  {
    templateId: 'sm_sec_pentest',
    name: '重点网站季度渗透测试与加固',
    category: 'CYBERSECURITY',
    scaleTier: 'SMALL',
    clientName: '城投数字化办',
    description: '高危端口排查+基线核验，需要网安专家兜底。',
    minBudget: 48,
    maxBudget: 78,
    upfrontRatio: 0.06,
    minDuration: 2,
    maxDuration: 2,
    requiredRoles: ['SEC'],
    hardGateRoles: ['SEC'],
    complianceRequirement: 80,
    kpiReward: 6,
    reputationReward: 4,
    internalChance: 0.3,
    minReputation: 0,
  },
  {
    templateId: 'sm_out_helpdesk',
    name: '政务大厅窗口 IT 驻场运维',
    category: 'OUTSOURCING',
    scaleTier: 'SMALL',
    clientName: '区行政审批局',
    description: '零垫资按月结算，金额不大但能稳住现金流，会持续消耗士气。',
    minBudget: 45,
    maxBudget: 72,
    upfrontRatio: 0,
    minDuration: 3,
    maxDuration: 4,
    requiredRoles: ['SI_ENG'],
    complianceRequirement: 58,
    kpiReward: 4,
    reputationReward: 3,
    monthlyPayoutRange: [14, 20],
    internalChance: 0.3,
    minReputation: 0,
  },

  // ==================== MEDIUM 中单（2-3 人，口碑 >= 25 解锁） ====================
  {
    templateId: 'md_sw_ai_contract',
    name: 'AI 合同智能审查工作台',
    category: 'SOFTWARE',
    scaleTier: 'MEDIUM',
    clientName: '法务风控共享中心',
    description: '结合知识库自动标红霸王条款，法务总监坚持要求“准确率 100%”。',
    minBudget: 120,
    maxBudget: 195,
    upfrontRatio: 0.08,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['DEV', 'BD', 'PMO'],
    complianceRequirement: 74,
    kpiReward: 8,
    reputationReward: 5,
    internalChance: 0.35,
    minReputation: 25,
  },
  {
    templateId: 'md_elv_ai_video',
    name: '商业综合体 AI 视频安防改造',
    category: 'ELV',
    scaleTier: 'MEDIUM',
    clientName: '万象星城置业',
    description: '替换 600 路老旧球机并上架边缘分析盒子，需设备招采与弱电协同。',
    minBudget: 135,
    maxBudget: 225,
    upfrontRatio: 0.28,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'BD', 'FIN'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 68,
    kpiReward: 7,
    reputationReward: 5,
    internalChance: 0.2,
    minReputation: 25,
  },
  {
    templateId: 'md_sec_zero_trust',
    name: '集团零信任安全架构改造',
    category: 'CYBERSECURITY',
    scaleTier: 'MEDIUM',
    clientName: '集团网信办',
    description: '全员内网接入改造，既要绝对安全又不能让领导多点一次验证码。',
    minBudget: 125,
    maxBudget: 210,
    upfrontRatio: 0.08,
    minDuration: 3,
    maxDuration: 4,
    requiredRoles: ['SEC', 'SI_ENG', 'PMO'],
    hardGateRoles: ['SEC'],
    complianceRequirement: 86,
    kpiReward: 10,
    reputationReward: 6,
    internalChance: 0.45,
    minReputation: 25,
  },
  {
    templateId: 'md_int_group_cloud',
    name: '集团多云混合灾备总集成',
    category: 'INTEGRATION',
    scaleTier: 'MEDIUM',
    clientName: '总部信息中心',
    description: '整合三家私有云形成统一纳管门户，汇报材料比代码还厚。',
    minBudget: 140,
    maxBudget: 230,
    upfrontRatio: 0.12,
    minDuration: 4,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'DEV', 'BD'],
    complianceRequirement: 78,
    kpiReward: 10,
    reputationReward: 5,
    internalChance: 0.5,
    minReputation: 25,
  },
  {
    templateId: 'md_out_fin_fullstack',
    name: '金融客户驻场全栈人力框架',
    category: 'OUTSOURCING',
    scaleTier: 'MEDIUM',
    clientName: '某股份制银行研发中心',
    description: '零垫资按月高额结算，需配置研发与商务对接人。',
    minBudget: 130,
    maxBudget: 195,
    upfrontRatio: 0,
    minDuration: 4,
    maxDuration: 5,
    requiredRoles: ['DEV', 'BD'],
    complianceRequirement: 64,
    kpiReward: 4,
    reputationReward: 4,
    monthlyPayoutRange: [28, 38],
    internalChance: 0.1,
    minReputation: 25,
  },

  // ==================== LARGE 大单（3-4 人，个别需固定职业搭配，口碑 >= 50） ====================
  {
    templateId: 'lg_int_ioc',
    name: '智慧园区 IOC 一体化平台',
    category: 'INTEGRATION',
    scaleTier: 'LARGE',
    clientName: '高新产业集团',
    description: '打通 14 个子系统大屏联动，要求弱电与软件研发深度联调，逾期按月重罚！',
    minBudget: 290,
    maxBudget: 440,
    upfrontRatio: 0.16,
    minDuration: 5,
    maxDuration: 7,
    requiredRoles: ['BD', 'SI_ENG', 'DEV', 'PMO'],
    hardGateRoles: ['SI_ENG', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 80,
    kpiReward: 11,
    reputationReward: 6,
    internalChance: 0.25,
    minReputation: 50,
  },
  {
    templateId: 'lg_elv_hospital_room',
    name: '三甲医院核心机房与全院弱电改造',
    category: 'ELV',
    scaleTier: 'LARGE',
    clientName: '省第一人民医院',
    description: '零停机割接 UPS、精密空调与全院安防，设备采买繁重，逾期违约条款极严。',
    minBudget: 280,
    maxBudget: 410,
    upfrontRatio: 0.28,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['SI_ENG', 'BD', 'FIN'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 78,
    kpiReward: 9,
    reputationReward: 6,
    internalChance: 0.15,
    minReputation: 50,
  },
  {
    templateId: 'lg_sec_llm_honeypot',
    name: '省级政务大模型蜜罐与全网防线',
    category: 'CYBERSECURITY',
    scaleTier: 'LARGE',
    clientName: '省政务云安全中心',
    description: '高毛利重磅安全大单，必须由网安专家与研发核心联合坐镇。',
    minBudget: 300,
    maxBudget: 460,
    upfrontRatio: 0.1,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['SEC', 'DEV', 'SI_ENG', 'PMO'],
    hardGateRoles: ['SEC', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 90,
    kpiReward: 12,
    reputationReward: 7,
    internalChance: 0.2,
    minReputation: 50,
  },
  {
    templateId: 'lg_sw_supply_erp',
    name: '跨省供应链协同与业财一体中台',
    category: 'SOFTWARE',
    scaleTier: 'LARGE',
    clientName: '华东物流控股集团',
    description: '替换十年祖传业财 ERP，强制要求研发与财务采购专家搭档落地。',
    minBudget: 280,
    maxBudget: 420,
    upfrontRatio: 0.1,
    minDuration: 5,
    maxDuration: 7,
    requiredRoles: ['DEV', 'FIN', 'BD', 'PMO'],
    hardGateRoles: ['DEV', 'FIN'],
    fixedComboRequired: true,
    complianceRequirement: 76,
    kpiReward: 10,
    reputationReward: 7,
    internalChance: 0.2,
    minReputation: 50,
  },

  // ==================== MEGA 超级大单（4-5 人，强制固定职业搭配，口碑 >= 65） ====================
  {
    templateId: 'mg_int_smart_rail',
    name: '城市群智慧轨交多模态感知总包底座',
    category: 'INTEGRATION',
    scaleTier: 'MEGA',
    clientName: '市轨交建设总公司',
    description: '行业难遇的超级标杆总包工程，跨 7-9 个月多兵种联合攻坚，成则封神！',
    minBudget: 540,
    maxBudget: 780,
    upfrontRatio: 0.18,
    minDuration: 7,
    maxDuration: 9,
    requiredRoles: ['BD', 'SI_ENG', 'DEV', 'PMO', 'FIN'],
    hardGateRoles: ['SI_ENG', 'DEV', 'PMO'],
    fixedComboRequired: true,
    complianceRequirement: 84,
    kpiReward: 16,
    reputationReward: 9,
    internalChance: 0.15,
    minReputation: 65,
  },
  {
    templateId: 'mg_sec_energy_grid',
    name: '国家级能源调度网安纵深防御总工程',
    category: 'CYBERSECURITY',
    scaleTier: 'MEGA',
    clientName: '国家能源区域调度中心',
    description: '行业天花板级安全大单，强制要求网安 + 集成 + 研发铁三角组合！',
    minBudget: 520,
    maxBudget: 740,
    upfrontRatio: 0.12,
    minDuration: 6,
    maxDuration: 8,
    requiredRoles: ['SEC', 'DEV', 'SI_ENG', 'PMO'],
    hardGateRoles: ['SEC', 'SI_ENG', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 92,
    kpiReward: 16,
    reputationReward: 10,
    internalChance: 0.15,
    minReputation: 65,
  },
  {
    templateId: 'mg_elv_smart_city',
    name: '新区全域智能交通与弱电物联网总承建',
    category: 'ELV',
    scaleTier: 'MEGA',
    clientName: '未来科学城管委会',
    description: '超大规模硬件采购与工程铺设，必须由弱电专家 + 财务采购搭档护航！',
    minBudget: 560,
    maxBudget: 800,
    upfrontRatio: 0.24,
    minDuration: 7,
    maxDuration: 9,
    requiredRoles: ['SI_ENG', 'FIN', 'BD', 'PMO'],
    hardGateRoles: ['SI_ENG', 'FIN'],
    fixedComboRequired: true,
    complianceRequirement: 80,
    kpiReward: 14,
    reputationReward: 9,
    internalChance: 0.1,
    minReputation: 65,
  },
];

const COMPETITOR_NAMES = [
  '某上市大厂生态集成部',
  '头部央企数科铁军',
  '华东低价卷王总包商',
  '知名安全独角兽渠道队',
  '老牌软件巨头区域分公司',
];

let projUidCounter = 500;

function nextProjectId(): string {
  projUidCounter += 1;
  return `proj_${Date.now().toString(36)}_${projUidCounter}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

function getOutsourcedMgmtProbability(turn: number): number {
  if (turn <= 12) return 0.52;
  return 0.26;
}

export function getUnlockedMaxScaleTier(reputation: number): ProjectScaleTier {
  if (reputation >= 65) return 'MEGA';
  if (reputation >= 50) return 'LARGE';
  if (reputation >= 25) return 'MEDIUM';
  return 'SMALL';
}

/**
 * 计算含竞争者项目的综合中标率（保底 50%，上限 100%）：
 * 合规、员工人数、现金流及在职财务采购（FIN）资信包装小幅度提升最终中标率
 */
export function calculateEffectiveBidWinRate(
  opp: Pick<ProjectOpportunity, 'hasCompetitor' | 'baseBidWinRate'>,
  metrics: GameMetrics,
  staff: Staff[],
): {
  base: number;
  complianceBonus: number;
  staffBonus: number;
  cashBonus: number;
  finBonus: number;
  finalRate: number;
} {
  if (!opp.hasCompetitor) {
    return {
      base: 100,
      complianceBonus: 0,
      staffBonus: 0,
      cashBonus: 0,
      finBonus: 0,
      finalRate: 100,
    };
  }
  const base = Math.max(50, Math.min(100, opp.baseBidWinRate));
  const complianceBonus = Math.max(
    0,
    Math.min(10, Math.round((metrics.compliance - 60) * 0.25)),
  );
  const staffBonus = Math.max(
    0,
    Math.min(8, Math.round((staff.length - 4) * 1.5)),
  );
  const cashBonus = metrics.cash >= 260 ? 6 : metrics.cash >= 130 ? 3 : 0;
  // 财务采购角色（FIN）提升投标现金流与资信评分加成
  const finCount = staff.filter((s) => s.role === 'FIN').length;
  const finBonus = finCount >= 2 ? 6 : finCount === 1 ? 4 : 0;

  const finalRate = Math.max(
    50,
    Math.min(100, base + complianceBonus + staffBonus + cashBonus + finBonus),
  );
  return { base, complianceBonus, staffBonus, cashBonus, finBonus, finalRate };
}

export function drawProjectOpportunities(
  reputation: number,
  activeTemplateIds: string[],
  turn: number,
): ProjectOpportunity[] {
  const activeSet = new Set(activeTemplateIds);

  const unlockedTemplates = PROJECT_TEMPLATES.filter((t) => {
    if (activeSet.has(t.templateId)) return false;
    return reputation >= t.minReputation;
  });

  const fallbackTemplates = PROJECT_TEMPLATES.filter(
    (t) => reputation >= t.minReputation,
  );
  const pool =
    unlockedTemplates.length >= 3 ? [...unlockedTemplates] : [...fallbackTemplates];

  const picked: ProjectTemplate[] = [];
  const usedCategories = new Set<string>();

  for (let i = 0; i < 3; i += 1) {
    const candidates = pool.filter((p) => !picked.includes(p));
    const distinctCategoryPool = candidates.filter((p) => !usedCategories.has(p.category));
    const source = distinctCategoryPool.length > 0 ? distinctCategoryPool : candidates;
    if (source.length === 0) break;

    const weights = source.map((t) => {
      let w = 1.0;
      if (t.scaleTier === 'MEGA') w = 1.75;
      else if (t.scaleTier === 'LARGE') w = 1.5;
      else if (t.scaleTier === 'MEDIUM') w = 1.3;
      else if (reputation >= 50 && t.scaleTier === 'SMALL') w = 0.55;
      return w;
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let cursor = Math.random() * totalW;
    let chosen = source[0];
    for (let j = 0; j < source.length; j += 1) {
      cursor -= weights[j];
      if (cursor <= 0) {
        chosen = source[j];
        break;
      }
    }
    picked.push(chosen);
    usedCategories.add(chosen.category);
  }

  const outProb = getOutsourcedMgmtProbability(turn);
  return picked.map((tpl) => {
    const mode: ProjectDeliveryMode =
      Math.random() < outProb ? 'OUTSOURCED_MGMT' : 'IN_HOUSE';
    return instantiateOpportunity(tpl, reputation, mode);
  });
}

function instantiateOpportunity(
  tpl: ProjectTemplate,
  reputation: number,
  deliveryMode: ProjectDeliveryMode,
): ProjectOpportunity {
  const isInternal = Math.random() < tpl.internalChance;
  const durationMonths = randInt(tpl.minDuration, tpl.maxDuration);
  const repMultiplier = 0.94 + Math.min(100, Math.max(0, reputation)) * 0.002;
  const rawBudget = randInt(tpl.minBudget, tpl.maxBudget) * repMultiplier;
  const totalBudget = Math.round(isInternal ? rawBudget * 0.78 : rawBudget);

  // 外包管理项目：部分单据（~42%）需要 DEV 介入且利润涨至 30%-50%；其余免 DEV 利润 20%
  let requiredRoles: StaffRole[] = [...tpl.requiredRoles];
  let hardGateRoles: StaffRole[] = [...(tpl.hardGateRoles ?? [])];
  let profitMarginRate = 1.0;

  if (deliveryMode === 'OUTSOURCED_MGMT') {
    const needsDevCoDelivery = Math.random() < 0.42;
    if (needsDevCoDelivery) {
      if (!requiredRoles.includes('DEV')) {
        requiredRoles.push('DEV');
      }
      const marginSteps = [0.3, 0.35, 0.4, 0.45, 0.5];
      profitMarginRate = marginSteps[Math.floor(Math.random() * marginSteps.length)];
    } else {
      requiredRoles = requiredRoles.filter((r) => r !== 'DEV');
      hardGateRoles = hardGateRoles.filter((r) => r !== 'DEV');
      if (requiredRoles.length === 0) {
        requiredRoles = [Math.random() < 0.5 ? 'BD' : Math.random() < 0.5 ? 'PMO' : 'FIN'];
      }
      profitMarginRate = 0.2;
    }
  }

  const fixedComboRequired = Boolean(tpl.fixedComboRequired && hardGateRoles.length >= 2);

  const upfrontCost =
    tpl.category === 'OUTSOURCING' || deliveryMode === 'OUTSOURCED_MGMT'
      ? 0
      : Math.max(4, Math.round(totalBudget * tpl.upfrontRatio));

  const monthlyPayout =
    tpl.category === 'OUTSOURCING' && tpl.monthlyPayoutRange
      ? Math.round(
          randInt(tpl.monthlyPayoutRange[0], tpl.monthlyPayoutRange[1]) *
            (isInternal ? 0.85 : 1),
        )
      : 0;

  const finalTotalBudget =
    tpl.category === 'OUTSOURCING' ? monthlyPayout * durationMonths : totalBudget;

  // 交付口碑增加值略微上调（常规单保底 >= 3，外包管理单不减半）
  const reputationReward = isInternal
    ? Math.max(2, Math.round(tpl.reputationReward * 0.65))
    : Math.max(3, tpl.reputationReward);

  const kpiReward = isInternal
    ? tpl.kpiReward + 6
    : Math.max(2, Math.round(tpl.kpiReward * 0.75));

  const isLargeOrder = tpl.scaleTier === 'LARGE' || tpl.scaleTier === 'MEGA';

  const hasCompetitor = !isInternal && isLargeOrder && reputation >= 60;
  const baseBidWinRate = hasCompetitor ? randInt(50, 92) : 100;
  const competitorName = hasCompetitor
    ? COMPETITOR_NAMES[Math.floor(Math.random() * COMPETITOR_NAMES.length)]
    : undefined;

  return {
    id: nextProjectId(),
    templateId: tpl.templateId,
    name: tpl.name,
    category: tpl.category,
    deliveryMode,
    profitMarginRate,
    scaleTier: tpl.scaleTier,
    isLargeOrder,
    clientName: isInternal ? `${tpl.clientName}（内部指令）` : tpl.clientName,
    description: tpl.description,
    isInternal,
    totalBudget: finalTotalBudget,
    upfrontCost,
    monthlyPayout,
    durationMonths,
    elapsedMonths: 0,
    progress: 0,
    requiredRoles,
    hardGateRoles,
    fixedComboRequired,
    complianceRequirement: tpl.complianceRequirement,
    complianceShield: 0,
    kpiReward,
    reputationReward,
    assignedStaffIds: [],
    lockedStaffIds: [],
    budgetTier: 'STANDARD',
    activeBuffs: [],
    vendorCouponApplied: false,
    secretaryShieldActive: false,
    bossRescuedThisTurn: false,
    acceptedTurn: 0,
    revealed: false,
    decision: 'PENDING',
    hasCompetitor,
    baseBidWinRate,
    competitorName,
  };
}

export function createStarterProject(): Project {
  const tpl = PROJECT_TEMPLATES.find((t) => t.templateId === 'sm_sw_bi_report')!;
  return {
    id: 'starter_proj_1',
    templateId: tpl.templateId,
    name: tpl.name,
    category: tpl.category,
    deliveryMode: 'IN_HOUSE',
    profitMarginRate: 1.0,
    scaleTier: 'SMALL',
    isLargeOrder: false,
    clientName: '集团企划部（内部指令）',
    description: '上任前遗留的小型自研内控项目，已推进 25%，务必按期交付保住开局考核分。',
    isInternal: true,
    totalBudget: 62,
    upfrontCost: 0,
    monthlyPayout: 0,
    durationMonths: 3,
    elapsedMonths: 0,
    progress: 25,
    requiredRoles: ['DEV', 'BD'],
    hardGateRoles: [],
    fixedComboRequired: false,
    complianceRequirement: 65,
    complianceShield: 0,
    kpiReward: 11,
    reputationReward: 3,
    assignedStaffIds: ['starter_dev_1', 'starter_bd_1'],
    lockedStaffIds: [],
    budgetTier: 'STANDARD',
    activeBuffs: [],
    vendorCouponApplied: false,
    secretaryShieldActive: false,
    bossRescuedThisTurn: false,
    acceptedTurn: 1,
  };
}
