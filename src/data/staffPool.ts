import type {
  FdePassiveSkill,
  Staff,
  StaffCandidate,
  StaffRole,
  StaffTier,
  StaffTrait,
  TechId,
} from '../types/game';
import { getTechModifiers } from './techTree';

type Gender = 'M' | 'F';

interface GenderedTrait extends StaffTrait {
  genderLock?: Gender;
}

const SURNAMES = [
  '林', '陈', '张', '王', '李', '周', '吴', '郑', '黄', '徐',
  '孙', '朱', '马', '胡', '郭', '何', '高', '罗', '梁', '宋',
  '谢', '唐', '韩', '曹', '许', '邓', '萧', '冯', '曾', '程',
];

const MALE_CN_GIVEN = [
  '志强', '建国', '思远', '浩然', '明轩', '俊杰', '伟涛', '晓峰',
  '文博', '梓豪', '宇航', '泽宇', '海波', '志明', '家豪', '景行',
];

const FEMALE_CN_GIVEN = [
  '雨桐', '子涵', '嘉禾', '欣怡', '诗琪', '晨曦', '佳宁', '若曦',
  '晓敏', '婉清', '凌霜', '舒雅', '咏琪', '芷晴', '思琪', '清妍',
];

/** 英文名男/女员工库（严格区分性别，避免名字、词条与肖像性别冲突） */
const MALE_EN_NAMES = [
  'Oliver', 'Ethan', 'Lucas', 'Marcus', 'Daniel', 'Nathan', 'Victor',
  'Arthur', 'Julian', 'Raymond', 'Derek', 'Sebastian', 'Liam', 'Kenneth',
  'Vincent', 'Adrian',
];

const FEMALE_EN_NAMES = [
  'Sophia', 'Chloe', 'Vivian', 'Claire', 'Grace', 'Elena', 'Hannah',
  'Fiona', 'Natalie', 'Audrey', 'Isabella', 'Rachel', 'Evelyn', 'Celeste',
  'Mandy', 'Tiffany',
];

interface AvatarEntry {
  id: number; // 1..36 对应 public/images/portraits/char_XX.webp
  gender: Gender;
  isExpat: boolean;
  roles: StaffRole[];
  traineeFriendly?: boolean;
}

/** 经逐张视觉核对的 36 张角色肖像性别/族裔/职业映射表，确保头像与性别、名字、词条 100% 一致 */
const AVATAR_CATALOG: AvatarEntry[] = [
  // Grid A (1..9)
  { id: 1, gender: 'M', isExpat: false, roles: ['PMO', 'BD', 'FIN'] },
  { id: 2, gender: 'F', isExpat: false, roles: ['BD', 'PMO'] },
  { id: 3, gender: 'F', isExpat: false, roles: ['FIN', 'PMO'] },
  { id: 4, gender: 'F', isExpat: false, roles: ['DEV', 'PMO', 'FIN'] },
  { id: 5, gender: 'M', isExpat: false, roles: ['SI_ENG', 'DEV'] },
  { id: 6, gender: 'M', isExpat: false, roles: ['DEV', 'PMO', 'BD', 'FIN', 'SI_ENG', 'SEC'], traineeFriendly: true },
  { id: 7, gender: 'F', isExpat: false, roles: ['DEV', 'PMO', 'BD', 'FIN', 'SI_ENG', 'SEC'], traineeFriendly: true },
  { id: 8, gender: 'M', isExpat: true, roles: ['PMO', 'FIN', 'DEV'] },
  { id: 9, gender: 'F', isExpat: true, roles: ['BD', 'FIN', 'PMO'] },
  // Grid B (10..18)
  { id: 10, gender: 'M', isExpat: false, roles: ['SEC', 'DEV'] },
  { id: 11, gender: 'F', isExpat: false, roles: ['SI_ENG', 'DEV', 'SEC'] },
  { id: 12, gender: 'M', isExpat: false, roles: ['SI_ENG', 'PMO'] },
  { id: 13, gender: 'M', isExpat: true, roles: ['DEV', 'SI_ENG'] },
  { id: 14, gender: 'F', isExpat: false, roles: ['PMO', 'FIN', 'BD'] },
  { id: 15, gender: 'M', isExpat: true, roles: ['FIN', 'DEV', 'PMO'] },
  { id: 16, gender: 'M', isExpat: true, roles: ['BD', 'PMO'] },
  { id: 17, gender: 'M', isExpat: false, roles: ['DEV', 'SEC'], traineeFriendly: true },
  { id: 18, gender: 'F', isExpat: false, roles: ['FDE', 'BD'] },
  // Grid C (19..27 — 全亚洲港岛职场角色)
  { id: 19, gender: 'M', isExpat: false, roles: ['SEC', 'PMO', 'FIN'] },
  { id: 20, gender: 'M', isExpat: false, roles: ['SI_ENG', 'SEC'] },
  { id: 21, gender: 'F', isExpat: false, roles: ['BD', 'PMO', 'FIN'] },
  { id: 22, gender: 'M', isExpat: false, roles: ['SEC', 'SI_ENG'] },
  { id: 23, gender: 'M', isExpat: false, roles: ['FIN', 'PMO'] },
  { id: 24, gender: 'M', isExpat: false, roles: ['BD'] },
  { id: 25, gender: 'M', isExpat: false, roles: ['PMO', 'BD'] },
  { id: 26, gender: 'F', isExpat: false, roles: ['FIN', 'PMO', 'BD'] },
  { id: 27, gender: 'M', isExpat: false, roles: ['PMO', 'FIN', 'FDE'] },
  // Grid D (28..36)
  { id: 28, gender: 'M', isExpat: true, roles: ['FDE'] },
  { id: 29, gender: 'F', isExpat: true, roles: ['BD', 'PMO', 'FIN'] },
  { id: 30, gender: 'F', isExpat: true, roles: ['DEV', 'FIN', 'PMO'], traineeFriendly: true },
  { id: 31, gender: 'M', isExpat: true, roles: ['SI_ENG'] },
  { id: 32, gender: 'M', isExpat: true, roles: ['FIN', 'BD', 'PMO'] },
  { id: 33, gender: 'F', isExpat: true, roles: ['BD', 'DEV', 'PMO'] },
  { id: 34, gender: 'F', isExpat: false, roles: ['SEC', 'DEV'] },
  { id: 35, gender: 'M', isExpat: false, roles: ['DEV', 'SI_ENG'], traineeFriendly: true },
  { id: 36, gender: 'M', isExpat: false, roles: ['BD', 'DEV'] },
];

const TRAINEE_TRAITS: GenderedTrait[] = [
  { name: '管培新苗', description: '精力旺盛肯学肯干，参与交付满 3 个项目即可转正大幅提效（月薪 +15%）！' },
  { name: '校园学霸', description: '理论扎实实战尚浅，可顶专业硬门槛，磨炼 3 单后蜕变正式主力（月薪 +15%）' },
  { name: '职场海绵', description: '低薪高性价比，跟着前辈打满 3 个验收项目即升级转正（月薪 +15%）' },
];

const JUNIOR_TRAITS: GenderedTrait[] = [
  { name: '摸鱼达人', description: '带薪喝茶一小时，交付效率 -10%', efficiencyDelta: -10 },
  { name: '复制粘贴侠', description: 'CV 大法好，效率 -6%，偶发质量隐患', efficiencyDelta: -6, riskChanceDelta: 0.08 },
  { name: '甩锅学徒', description: '遇事先拉群，推进偏慢 -8%', efficiencyDelta: -8 },
  { name: '应届小白', description: '薪资便宜好说话，效率偏低但稳定性尚可', efficiencyDelta: -4 },
];

const ROLE_TRAITS: Record<StaffRole, GenderedTrait[]> = {
  BD: [
    { name: '画饼大师', description: '客户推进 +8%，但偶尔过度承诺', efficiencyDelta: 8, riskChanceDelta: 0.06 },
    { name: '人脉女王', description: '商务沟通丝滑，项目效率 +16%', efficiencyDelta: 16, genderLock: 'F' },
    { name: '人脉天王', description: '商界左右逢源，项目效率 +16%', efficiencyDelta: 16, genderLock: 'M' },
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
    { name: '工地战神', description: '机房弱电一手抓，现场效率 +20%', efficiencyDelta: 20, genderLock: 'M' },
    { name: '现场女武神', description: '弱电机房巾帼不让须眉，现场效率 +20%', efficiencyDelta: 20, genderLock: 'F' },
    { name: '老实人', description: '兢兢业业不甩锅，忠诚度高且降隐患', efficiencyDelta: 8, riskShield: 1 },
    { name: '线缆魔术师', description: '布线强迫症，验收一次过，效率 +16%', efficiencyDelta: 16, riskShield: 1 },
    { name: '差旅达人', description: '全年奔波客户现场，效率 +12%', efficiencyDelta: 12 },
    { name: '焊枪老炮', description: '啥老旧设备都能救活，效率 +18%', efficiencyDelta: 18, genderLock: 'M' },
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
    { name: '招采铁娘子', description: '政企标书与资信包装一流，效率 +16%', efficiencyDelta: 16, riskShield: 1, genderLock: 'F' },
    { name: '招采神算手', description: '政企标书与资信包装一流，效率 +16%', efficiencyDelta: 16, riskShield: 1, genderLock: 'M' },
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
  fdePotentialChance: number;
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
  TRAINEE: [52, 66],
  JUNIOR: [68, 80],
  STANDARD: [90, 108],
  ELITE: [112, 124],
  ACE: [122, 130],
};

const FDE_EFFICIENCY_BASE: [number, number] = [134, 146];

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

function pickMatchedName(
  existingNames: Set<string>,
  gender: Gender,
  isEnglish: boolean,
): string {
  const enPool = gender === 'F' ? FEMALE_EN_NAMES : MALE_EN_NAMES;
  const cnPool = gender === 'F' ? FEMALE_CN_GIVEN : MALE_CN_GIVEN;
  for (let i = 0; i < 35; i += 1) {
    const candidate = isEnglish
      ? pickRandom(enPool)
      : `${pickRandom(SURNAMES)}${pickRandom(cnPool)}`;
    if (!existingNames.has(candidate)) {
      existingNames.add(candidate);
      return candidate;
    }
  }
  return gender === 'F' ? `Claire-${randInt(10, 99)}` : `Alex-${randInt(10, 99)}`;
}

function pickMatchedAvatar(
  role: StaffRole,
  tier: StaffTier,
  gender: Gender,
  isEnglishName: boolean,
): number {
  // 1) 优先匹配：性别一致 + 岗位/管培一致 + （中文名严格用亚洲面孔，英文名可用亚洲港人或外籍面孔）
  const matchesOrigin = (e: AvatarEntry) => (isEnglishName ? true : !e.isExpat);

  if (tier === 'TRAINEE') {
    const traineePool = AVATAR_CATALOG.filter(
      (e) => e.gender === gender && e.traineeFriendly && matchesOrigin(e),
    );
    if (traineePool.length > 0) return pickRandom(traineePool).id;
  }

  const exactPool = AVATAR_CATALOG.filter(
    (e) => e.gender === gender && e.roles.includes(role) && matchesOrigin(e),
  );
  if (exactPool.length > 0) {
    return pickRandom(exactPool).id;
  }

  // 2) 兜底：至少严格保证性别一致 + 族裔一致
  const genderOriginPool = AVATAR_CATALOG.filter(
    (e) => e.gender === gender && matchesOrigin(e),
  );
  if (genderOriginPool.length > 0) {
    return pickRandom(genderOriginPool).id;
  }

  // 3) 最终兜底：严格保证性别一致
  const genderOnly = AVATAR_CATALOG.filter((e) => e.gender === gender);
  return pickRandom(genderOnly).id;
}

function stripGenderLock(t: GenderedTrait): StaffTrait {
  const { genderLock: _g, ...clean } = t;
  return clean;
}

function rollRole(headhuntBoost: boolean): StaffRole {
  const r = Math.random();
  if (headhuntBoost) {
    if (r < 0.16) return 'FDE';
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

function rollTier(
  role: StaffRole,
  headhuntBoost: boolean,
  traineeRateBoost = false,
  isEliteReroll = false,
): StaffTier {
  if (role === 'FDE') return 'ACE';
  const r = Math.random();
  // 高阶猎头专场：100% 过滤掉管培生（TRAINEE）与摸鱼新人（JUNIOR），仅出正式/骨干/王牌！
  if (isEliteReroll) {
    if (r < 0.34) return 'STANDARD';
    if (r < 0.77) return 'ELITE';
    return 'ACE';
  }
  const traineeCut = traineeRateBoost
    ? headhuntBoost
      ? 0.24
      : 0.44
    : headhuntBoost
      ? 0.12
      : 0.22;
  if (r < traineeCut) return 'TRAINEE';
  if (headhuntBoost) {
    if (r < traineeCut + 0.1) return 'JUNIOR';
    if (r < traineeCut + 0.4) return 'STANDARD';
    if (r < traineeCut + 0.7) return 'ELITE';
    return 'ACE';
  }
  if (r < traineeCut + 0.18) return 'JUNIOR';
  if (r < traineeCut + 0.5) return 'STANDARD';
  if (r < traineeCut + 0.69) return 'ELITE';
  return 'ACE';
}

export function calculateSeveranceCost(
  staff: Staff,
  _currentTurn?: number,
  unlockedTechIds?: TechId[],
): number {
  const mods = getTechModifiers(unlockedTechIds);
  if (mods.freeSeveranceAndHalfMorale) return 0;
  return Math.round(staff.monthlySalary * 100) / 100;
}

export function generateCandidate(
  existingNames: Set<string>,
  headhuntBoost: boolean,
  forcedRole?: StaffRole,
  unlockedTechIds?: TechId[],
  isEliteReroll = false,
): StaffCandidate {
  const mods = getTechModifiers(unlockedTechIds);
  const role = forcedRole ?? rollRole(headhuntBoost || isEliteReroll);
  const tier = rollTier(
    role,
    headhuntBoost,
    mods.traineeRateBoost,
    isEliteReroll,
  );
  const spec = ROLE_SPECS[role];

  // 先确定性别与姓名风格，再严格筛选同性别词条与肖像，彻底杜绝“女词条配男头像”！
  const gender: Gender = Math.random() < 0.46 ? 'F' : 'M';
  const isEnglishName = Math.random() < 0.36;
  const name = pickMatchedName(existingNames, gender, isEnglishName);
  const avatarIndex = pickMatchedAvatar(role, tier, gender, isEnglishName);

  const rawTraitPool =
    tier === 'TRAINEE'
      ? TRAINEE_TRAITS
      : tier === 'JUNIOR'
        ? JUNIOR_TRAITS
        : ROLE_TRAITS[role].filter(
            (t) => !t.genderLock || t.genderLock === gender,
          );
  const trait = stripGenderLock(pickRandom(rawTraitPool));

  const [effMin, effMax] =
    role === 'FDE' ? FDE_EFFICIENCY_BASE : TIER_EFFICIENCY_BASE[tier];
  const baseEff = randInt(
    effMin,
    role === 'FDE' && mods.fdeEffCap > 150
      ? Math.min(mods.fdeEffCap, effMax + 16)
      : tier === 'ACE' && mods.nonFdeEffCap > 130
        ? mods.nonFdeEffCap
        : effMax,
  );
  const maxAllowedEff = role === 'FDE' ? mods.fdeEffCap : mods.nonFdeEffCap;
  const finalEff = Math.max(
    48,
    Math.min(maxAllowedEff, baseEff + (trait.efficiencyDelta ?? 0)),
  );

  const monthlySalary =
    tier === 'TRAINEE'
      ? randFloat(0.8, 1.2)
      : Math.max(
          1.5,
          Math.round(randFloat(spec.minSalary, spec.maxSalary) * TIER_SALARY_FACTOR[tier] * 10) /
            10,
        );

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
  const rawSigningFee = Math.min(
    maxAllowedFee,
    Math.max(0.5, Math.round(monthlySalary * tierFeeRatio * 10) / 10),
  );
  const signingFee = Math.max(
    0.2,
    Math.round(rawSigningFee * mods.signingFeeMultiplier * 100) / 100,
  );

  const hasFdePotential =
    role !== 'FDE' &&
    tier !== 'TRAINEE' &&
    tier !== 'JUNIOR' &&
    Math.random() < spec.fdePotentialChance;

  return {
    id: nextStaffId(),
    name,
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

export function drawHrCandidates(
  currentStaff: Staff[],
  headhuntBoost: boolean,
  unlockedTechIds?: TechId[],
  isEliteReroll = false,
): StaffCandidate[] {
  const existingNames = new Set(currentStaff.map((s) => s.name));
  const count = headhuntBoost || isEliteReroll ? 3 : 2;
  const list: StaffCandidate[] = [];
  for (let i = 0; i < count; i += 1) {
    list.push(
      generateCandidate(
        existingNames,
        headhuntBoost,
        undefined,
        unlockedTechIds,
        isEliteReroll,
      ),
    );
  }
  return list;
}

export function createStarterStaff(): Staff[] {
  const rollStarterEff = () => randInt(110, 130);
  const calcStarterSalary = (eff: number) => Math.round(eff * 0.03 * 100) / 100;

  const peterEff = rollStarterEff();
  const cocoEff = rollStarterEff();
  const leonaEff = rollStarterEff();
  const ronaEff = rollStarterEff();
  const williamEff = rollStarterEff();

  return [
    {
      id: 'starter_peter',
      name: 'Peter',
      role: 'PMO',
      tier: 'ELITE',
      monthlySalary: calcStarterSalary(peterEff),
      signingFee: 0,
      efficiency: peterEff,
      loyalty: 85,
      traits: [stripGenderLock(ROLE_TRAITS.PMO[0])],
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 1, // 男（亚洲）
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
      monthlySalary: calcStarterSalary(cocoEff),
      signingFee: 0,
      efficiency: cocoEff,
      loyalty: 84,
      traits: [stripGenderLock(ROLE_TRAITS.BD[1])], // 人脉女王（女）
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 2, // 女（亚洲大美女）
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
      monthlySalary: calcStarterSalary(leonaEff),
      signingFee: 0,
      efficiency: leonaEff,
      loyalty: 86,
      traits: [stripGenderLock(ROLE_TRAITS.FIN[2])], // 招采铁娘子（女）
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 3, // 女（亚洲财务精英）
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
      monthlySalary: calcStarterSalary(ronaEff),
      signingFee: 0,
      efficiency: ronaEff,
      loyalty: 85,
      traits: [stripGenderLock(ROLE_TRAITS.DEV[0])], // 代码洁癖
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 4, // 女（亚洲眼镜研发）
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
      monthlySalary: calcStarterSalary(williamEff),
      signingFee: 0,
      efficiency: williamEff,
      loyalty: 86,
      traits: [stripGenderLock(ROLE_TRAITS.SI_ENG[0])], // 工地战神（男）
      hasFdePotential: true,
      fdePotentialUnlockTurn: 10,
      status: 'IDLE',
      assignedProjectId: null,
      fdeTrainingRemaining: 0,
      hiredTurn: 1,
      avatarIndex: 5, // 男（亚洲弱电工程师）
      isStarter: true,
      traineeCompletedProjects: 0,
      raiseRefusalCount: 0,
      activeDebuff: null,
    },
  ];
}

export function getGraduatedFdeTrait(): StaffTrait {
  return stripGenderLock(pickRandom(ROLE_TRAITS.FDE));
}
