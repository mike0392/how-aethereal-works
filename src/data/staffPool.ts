import type {
  FdePassiveSkill,
  Staff,
  StaffCandidate,
  StaffRole,
  StaffTier,
  StaffTrait,
} from '../types/game';

const SURNAMES = [
  '林', '陈', '张', '王', '李', '周', '吴', '郑', '黄', '徐',
  '孙', '朱', '马', '胡', '郭', '何', '高', '罗', '梁', '宋',
  '谢', '唐', '韩', '曹', '许', '邓', '萧', '冯', '曾', '程',
];

const GIVEN_NAMES = [
  '志强', '雨桐', '建国', '思远', '子涵', '浩然', '明轩', '嘉禾', '俊杰', '欣怡',
  '伟涛', '晓峰', '文博', '梓豪', '诗琪', '宇航', '晨曦', '佳宁', '泽宇', '若曦',
  '海波', '晓敏', '志明', '婉清', '凌霜', '舒雅', '家豪', '咏琪', '景行', '芷晴',
];

/** 外籍/英文名员工库（约 35% 概率出现） */
const EXPAT_NAMES = [
  'Oliver', 'Ethan', 'Sophia', 'Chloe', 'Lucas', 'Marcus', 'Vivian', 'Daniel',
  'Claire', 'Nathan', 'Grace', 'Victor', 'Arthur', 'Elena', 'Julian', 'Hannah',
  'Raymond', 'Fiona', 'Derek', 'Natalie', 'Sebastian', 'Audrey', 'Liam', 'Isabella',
  'Kenneth', 'Rachel', 'Vincent', 'Evelyn', 'Adrian', 'Celeste',
];

/** 按角色优先分配的 36 张八方旅人/维多利亚水彩头像索引（1..36） */
const ROLE_AVATAR_POOLS: Record<StaffRole, number[]> = {
  PMO: [1, 14, 29, 24],
  BD: [2, 9, 16, 25],
  FIN: [3, 15, 32, 23],
  DEV: [4, 8, 13, 17, 30],
  SI_ENG: [5, 12, 31, 35],
  SEC: [10, 11, 22, 34],
  FDE: [18, 28],
};

const TRAINEE_AVATAR_POOL = [6, 7, 35, 30];

const TRAINEE_TRAITS: StaffTrait[] = [
  { name: '管培新苗', description: '精力旺盛肯学肯干，参与交付满 3 个项目即可转正大幅提效且不涨薪！' },
  { name: '校园学霸', description: '理论扎实实战尚浅，可顶专业硬门槛，磨炼 3 单后蜕变正式主力' },
  { name: '职场海绵', description: '低薪高性价比，跟着前辈打满 3 个验收项目即免费升级' },
];

const JUNIOR_TRAITS: StaffTrait[] = [
  { name: '摸鱼达人', description: '带薪喝茶一小时，交付效率 -10%', efficiencyDelta: -10 },
  { name: '复制粘贴侠', description: 'CV 大法好，效率 -6%，偶发质量隐患', efficiencyDelta: -6, riskChanceDelta: 0.08 },
  { name: '甩锅学徒', description: '遇事先拉群，推进偏慢 -8%', efficiencyDelta: -8 },
  { name: '应届小白', description: '薪资便宜好说话，效率偏低但稳定性尚可', efficiencyDelta: -4 },
];

const ROLE_TRAITS: Record<StaffRole, StaffTrait[]> = {
  BD: [
    { name: '画饼大师', description: '客户推进 +8%，但偶尔过度承诺', efficiencyDelta: 8, riskChanceDelta: 0.06 },
    { name: '人脉女王', description: '商务沟通丝滑，项目效率 +16%', efficiencyDelta: 16 },
    { name: '港岛社交家', description: '客情维护极佳，推进 +14%，士气 +2', efficiencyDelta: 14, moraleDelta: 2 },
    { name: 'PPT造梦师', description: '汇报极佳但落地吃力，效率 +4%', efficiencyDelta: 4 },
    { name: '催款狠人', description: '盯回款毫不手软，效率 +12%', efficiencyDelta: 12 },
  ],
  DEV: [
    { name: '代码洁癖', description: '代码质量极高，交付稳健，降低隐患风险', efficiencyDelta: 12, riskShield: 1 },
    { name: '文档过敏', description: '写码飞快 +18%，但容易埋下验收文档隐患', efficiencyDelta: 18, riskChanceDelta: 0.1 },
    { name: '全栈卷王', description: '一个人顶两个组，效率 +20%，略耗士气', efficiencyDelta: 20, moraleDelta: -1 },
    { name: '架构大牛', description: '疑难杂症一招秒杀，效率 +24%', efficiencyDelta: 24 },
    { name: '咖啡永动机', description: '通宵联调不掉线，效率 +14%', efficiencyDelta: 14 },
  ],
  SI_ENG: [
    { name: '工地战神', description: '机房弱电一手抓，现场效率 +20%', efficiencyDelta: 20 },
    { name: '老实人', description: '兢兢业业不甩锅，忠诚度高且降隐患', efficiencyDelta: 8, riskShield: 1 },
    { name: '线缆魔术师', description: '布线强迫症，验收一次过，效率 +16%', efficiencyDelta: 16, riskShield: 1 },
    { name: '差旅达人', description: '全年奔波客户现场，效率 +12%', efficiencyDelta: 12 },
    { name: '焊枪老炮', description: '啥老旧设备都能救活，效率 +18%', efficiencyDelta: 18 },
  ],
  SEC: [
    { name: '零信任偏执狂', description: '严格审计每行配置，极大降低安全隐患', efficiencyDelta: 14, riskShield: 2 },
    { name: '红队退役', description: '攻防演练王者，网安交付效率 +22%', efficiencyDelta: 22, riskShield: 1 },
    { name: '等保活字典', description: '条款倒背如流，大幅提升项目合规护盾', efficiencyDelta: 12, riskShield: 2 },
    { name: '漏洞猎手', description: '提前堵死高危漏洞，效率 +18%', efficiencyDelta: 18, riskShield: 1 },
  ],
  PMO: [
    { name: '台账魔人', description: '所有发票合同归档无懈可击，审计克星', efficiencyDelta: 12, riskShield: 2 },
    { name: '向上管理', description: '擅长写集团周报，统筹效率 +16%', efficiencyDelta: 16 },
    { name: '外包管家', description: '盯死分包商节点不掉链子，效率 +18%', efficiencyDelta: 18 },
    { name: '流程铁面', description: '卡死不合规报销，稳健守住底线', efficiencyDelta: 10, riskShield: 2 },
  ],
  FIN: [
    { name: '砍价圣手', description: '谈分包采购必砍一刀，统筹效率 +14%', efficiencyDelta: 14 },
    { name: '票据显微镜', description: '报销发票一眼识破雷点，合规守护极强', efficiencyDelta: 10, riskShield: 2 },
    { name: '招采铁娘子', description: '政企标书与资信包装一流，效率 +16%', efficiencyDelta: 16, riskShield: 1 },
    { name: '精算达人', description: '业财测算分毫不差，稳健压降项目偏差', efficiencyDelta: 12, riskShield: 1 },
  ],
  FDE: [
    { name: '六边形战士', description: '谈需求写代码盯现场一把抓，免疫产研扯皮', efficiencyDelta: 24, riskShield: 1 },
    { name: '客户定海神针', description: '往甲方会议室一坐，甲方自动安静', efficiencyDelta: 20, moraleDelta: 2 },
    { name: '一线架构师', description: '现场手搓 Demo 当场过审，交付神速', efficiencyDelta: 26 },
  ],
};

export const FDE_PASSIVE_SKILLS: FdePassiveSkill[] = [
  {
    id: 'ARCH_TEMPLATE',
    name: '架构复用大师',
    badge: '被动 · 自研+4%',
    description: '参与自研项目月结推进时，凭模块化底盘额外贡献 +4% 稳健进度。',
  },
  {
    id: 'VENDOR_WHISPERER',
    name: '生态控场专家',
    badge: '被动 · 节流2万',
    description: '所在项目月结时顺手砍掉冗余开销节省 +2万（外包管理单验收额外再降 2% 分包成本）。',
  },
  {
    id: 'COMPLIANCE_GUARDIAN',
    name: '规范代码洁癖',
    badge: '被动 · 验收合规+2',
    description: '所在项目终验交付时，代码与文档零瑕疵，自动恢复 +2 审计合规值。',
  },
  {
    id: 'MENTOR_AURA',
    name: '传帮带导师光环',
    badge: '被动 · 协同士气+2',
    description: '在项目中与其他同事并肩作战时，月结鼓舞全队额外恢复 +2 团队士气。',
  },
  {
    id: 'CLIENT_CHARMER',
    name: '甲方定心丸',
    badge: '被动 · 口碑/考核+1',
    description: '所在项目顺利终验时深得甲方赞誉，额外追加 +1 市场口碑与 +1 内部考核分。',
  },
];

export function rollFdePassiveSkill(): FdePassiveSkill {
  return pickRandom(FDE_PASSIVE_SKILLS);
}

interface RoleGenerationSpec {
  minSalary: number;
  maxSalary: number;
  fdePotentialChance: number; // 新人能培养成 FDE 的极少！
}

const ROLE_SPECS: Record<StaffRole, RoleGenerationSpec> = {
  BD: { minSalary: 1.8, maxSalary: 3.6, fdePotentialChance: 0.05 },
  DEV: { minSalary: 2.4, maxSalary: 5.4, fdePotentialChance: 0.07 },
  SI_ENG: { minSalary: 2.0, maxSalary: 4.4, fdePotentialChance: 0.06 },
  SEC: { minSalary: 3.6, maxSalary: 6.4, fdePotentialChance: 0.03 },
  PMO: { minSalary: 1.8, maxSalary: 3.8, fdePotentialChance: 0.04 },
  FIN: { minSalary: 2.2, maxSalary: 4.0, fdePotentialChance: 0.03 },
  FDE: { minSalary: 6.2, maxSalary: 7.8, fdePotentialChance: 0 },
};

const TIER_EFFICIENCY_BASE: Record<StaffTier, [number, number]> = {
  TRAINEE: [52, 66], // 管培生能力低但月薪极低、可满足硬门槛
  JUNIOR: [68, 82],
  STANDARD: [92, 112],
  ELITE: [122, 142],
  ACE: [148, 166], // 150+ 高能精英每年可能被挖角
};

const TIER_SALARY_FACTOR: Record<StaffTier, number> = {
  TRAINEE: 0.32,
  JUNIOR: 0.72,
  STANDARD: 1.0,
  ELITE: 1.24,
  ACE: 1.48,
};

let staffUidCounter = 100;

function nextStaffId(): string {
  staffUidCounter += 1;
  return `staff_${Date.now().toString(36)}_${staffUidCounter}`;
}

function randFloat(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 10) / 10;
}

function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickUniqueName(existingNames: Set<string>): string {
  for (let i = 0; i < 35; i += 1) {
    // 约 38% 概率为英文名外籍/港岛国际化员工
    const candidate =
      Math.random() < 0.38
        ? pickRandom(EXPAT_NAMES)
        : `${pickRandom(SURNAMES)}${pickRandom(GIVEN_NAMES)}`;
    if (!existingNames.has(candidate)) {
      existingNames.add(candidate);
      return candidate;
    }
  }
  return `Alex-${randInt(10, 99)}`;
}

/** 搜索人才仅提高下月 FDE 概率，并不保底一定出现 FDE */
function rollRole(headhuntBoost: boolean): StaffRole {
  const r = Math.random();
  if (headhuntBoost) {
    if (r < 0.16) return 'FDE'; // 提高概率，绝不保底
    if (r < 0.33) return 'SEC';
    if (r < 0.50) return 'DEV';
    if (r < 0.65) return 'SI_ENG';
    if (r < 0.77) return 'FIN';
    if (r < 0.89) return 'BD';
    return 'PMO';
  }
  if (r < 0.04) return 'FDE';
  if (r < 0.16) return 'SEC';
  if (r < 0.37) return 'DEV';
  if (r < 0.56) return 'SI_ENG';
  if (r < 0.71) return 'FIN';
  if (r < 0.86) return 'BD';
  return 'PMO';
}

function rollTier(role: StaffRole, headhuntBoost: boolean): StaffTier {
  if (role === 'FDE') return 'ACE';
  const r = Math.random();
  if (headhuntBoost) {
    if (r < 0.12) return 'TRAINEE';
    if (r < 0.22) return 'JUNIOR';
    if (r < 0.52) return 'STANDARD';
    if (r < 0.82) return 'ELITE';
    return 'ACE';
  }
  if (r < 0.22) return 'TRAINEE'; // 管培生等级
  if (r < 0.42) return 'JUNIOR';
  if (r < 0.74) return 'STANDARD';
  if (r < 0.91) return 'ELITE';
  return 'ACE';
}

export function calculateSeveranceCost(staff: Staff, _currentTurn?: number): number {
  return Math.round(staff.monthlySalary * 10) / 10;
}

export function generateCandidate(
  existingNames: Set<string>,
  headhuntBoost: boolean,
  forcedRole?: StaffRole,
): StaffCandidate {
  const role = forcedRole ?? rollRole(headhuntBoost);
  const tier = rollTier(role, headhuntBoost);
  const spec = ROLE_SPECS[role];

  const trait =
    tier === 'TRAINEE'
      ? pickRandom(TRAINEE_TRAITS)
      : tier === 'JUNIOR'
        ? pickRandom(JUNIOR_TRAITS)
        : pickRandom(ROLE_TRAITS[role]);

  const [effMin, effMax] = TIER_EFFICIENCY_BASE[tier];
  const baseEff = randInt(effMin, effMax);
  const finalEff = Math.max(48, Math.min(176, baseEff + (trait.efficiencyDelta ?? 0)));

  const monthlySalary =
    tier === 'TRAINEE'
      ? randFloat(0.8, 1.2) // 管培生月薪极低
      : Math.max(
          1.5,
          Math.round(randFloat(spec.minSalary, spec.maxSalary) * TIER_SALARY_FACTOR[tier] * 10) /
            10,
        );

  // 签约金额严格不超过 1.5 倍实际月薪
  const maxAllowedFee = Math.round(monthlySalary * 1.5 * 10) / 10;
  const tierFeeRatio =
    tier === 'TRAINEE'
      ? randFloat(0.4, 0.8)
      : tier === 'JUNIOR'
        ? randFloat(0.4, 0.75)
        : tier === 'STANDARD'
          ? randFloat(0.6, 1.0)
          : tier === 'ELITE'
            ? randFloat(0.9, 1.3)
            : randFloat(1.15, 1.5);
  const signingFee = Math.min(
    maxAllowedFee,
    Math.max(0.5, Math.round(monthlySalary * tierFeeRatio * 10) / 10),
  );

  // 能培养成为 FDE 的员工极少
  const hasFdePotential =
    role !== 'FDE' &&
    tier !== 'TRAINEE' &&
    tier !== 'JUNIOR' &&
    Math.random() < spec.fdePotentialChance;

  const avatarIndex =
    tier === 'TRAINEE'
      ? pickRandom(TRAINEE_AVATAR_POOL)
      : pickRandom(ROLE_AVATAR_POOLS[role]);

  return {
    id: nextStaffId(),
    name: pickUniqueName(existingNames),
    role,
    tier,
    monthlySalary,
    signingFee,
    efficiency: finalEff,
    loyalty: role === 'FDE' ? randInt(75, 88) : randInt(60, 84),
    traits: [trait],
    fdeSkill: role === 'FDE' ? rollFdePassiveSkill() : undefined,
    hasFdePotential,
    status: 'IDLE',
    assignedProjectId: null,
    fdeTrainingRemaining: 0,
    hiredTurn: 0,
    avatarIndex,
    traineeCompletedProjects: 0,
    raiseRefusalCount: 0,
    activeDebuff: null,
    revealed: false,
    hired: false,
  };
}

/** 每月招聘 2 张牌（搜索人才挖角不保证必出 FDE，但提供 3 张牌并提高 FDE 出现率） */
export function drawHrCandidates(
  currentStaff: Staff[],
  headhuntBoost: boolean,
): StaffCandidate[] {
  const existingNames = new Set(currentStaff.map((s) => s.name));
  const count = headhuntBoost ? 3 : 2;
  const list: StaffCandidate[] = [];
  for (let i = 0; i < count; i += 1) {
    list.push(generateCandidate(existingNames, headhuntBoost));
  }
  return list;
}

/**
 * 初始 5 名核心员工：每次开局能力值随机设定且不低于 110，
 * 均具备在 9 个月后（第 10 回合起）才能被培养成为 FDE 的潜质！
 */
export function createStarterStaff(): Staff[] {
  const rollStarterEff = () => randInt(110, 128);
  return [
    {
      id: 'starter_peter',
      name: 'Peter',
      role: 'PMO',
      tier: 'ELITE',
      monthlySalary: 2.8,
      signingFee: 0,
      efficiency: rollStarterEff(),
      loyalty: 85,
      traits: [ROLE_TRAITS.PMO[0]],
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10, // 9 个月后解锁培养
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 1,
      isStarter: true,
      traineeCompletedProjects: 0,
      raiseRefusalCount: 0,
      activeDebuff: null,
    },
    {
      id: 'starter_coco',
      name: 'CoCo',
      role: 'BD',
      tier: 'ELITE',
      monthlySalary: 2.8,
      signingFee: 0,
      efficiency: rollStarterEff(),
      loyalty: 84,
      traits: [ROLE_TRAITS.BD[1]],
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 2,
      isStarter: true,
      traineeCompletedProjects: 0,
      raiseRefusalCount: 0,
      activeDebuff: null,
    },
    {
      id: 'starter_leona',
      name: 'Leona',
      role: 'FIN',
      tier: 'ELITE',
      monthlySalary: 2.9,
      signingFee: 0,
      efficiency: rollStarterEff(),
      loyalty: 86,
      traits: [ROLE_TRAITS.FIN[2]],
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 3,
      isStarter: true,
      traineeCompletedProjects: 0,
      raiseRefusalCount: 0,
      activeDebuff: null,
    },
    {
      id: 'starter_rona',
      name: 'Rona',
      role: 'DEV',
      tier: 'ELITE',
      monthlySalary: 3.6,
      signingFee: 0,
      efficiency: rollStarterEff(),
      loyalty: 85,
      traits: [ROLE_TRAITS.DEV[0]],
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 4,
      isStarter: true,
      traineeCompletedProjects: 0,
      raiseRefusalCount: 0,
      activeDebuff: null,
    },
    {
      id: 'starter_william',
      name: 'William',
      role: 'SI_ENG',
      tier: 'ELITE',
      monthlySalary: 3.1,
      signingFee: 0,
      efficiency: rollStarterEff(),
      loyalty: 86,
      traits: [ROLE_TRAITS.SI_ENG[0]],
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 5,
      isStarter: true,
      traineeCompletedProjects: 0,
      raiseRefusalCount: 0,
      activeDebuff: null,
    },
  ];
}

export function getGraduatedFdeTrait(): StaffTrait {
  return pickRandom(ROLE_TRAITS.FDE);
}
