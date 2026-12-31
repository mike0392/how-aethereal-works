import {
  COMPANY_SCALE_TIERS,
  MAX_BUFF_STACK,
} from '../data/buffItems';
import { evaluateFinalRun } from '../data/endings';
import { rollMidMonthEvents } from '../data/events';
import { getGraduatedFdeTrait, rollFdePassiveSkill } from '../data/staffPool';
import { getTechModifiers, TECH_NODE_MAP } from '../data/techTree';
import { formatMoney, getLanguage, isEn, L } from '../i18n';
import {
  getCompanyScaleLocalized,
  getStaffRoleLocalized,
  getTechNodeLocalized,
  localizeProjectDisplay,
} from '../i18n/localize';
import type {
  ActiveTechResearch,
  AuditLiquidationItem,
  AuditLiquidationSummary,
  AuditRisk,
  CompanyScaleTier,
  DailyLogEntry,
  DeferredPayment,
  EndingType,
  FdeRaiseRequest,
  GameState,
  MetricDelta,
  MonthlyFinancialStatement,
  MonthlyProjectSummary,
  MonthlyReport,
  Project,
  Staff,
  StaffHrReportEvent,
  StaffRole,
  TechId,
  TraineePromotionRequest,
} from '../types/game';

let riskUid = 900;
export function createAuditRisk(
  title: string,
  source: string,
  severity: AuditRisk['severity'],
  createdTurn: number,
  compliancePenalty: number,
  cashPenalty: number,
  kpiPenalty: number,
): AuditRisk {
  riskUid += 1;
  return {
    id: `risk_${Date.now().toString(36)}_${riskUid}`,
    title,
    source,
    severity,
    createdTurn,
    compliancePenalty,
    cashPenalty,
    kpiPenalty,
  };
}

export function clampMetric(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function roundMoney(val: number): number {
  return Math.round(val * 100) / 100;
}

export function isOutsourcedProject(
  project: Pick<Project, 'category' | 'deliveryMode'>,
): boolean {
  return (
    project.category === 'OUTSOURCING' ||
    project.deliveryMode === 'OUTSOURCED_MGMT'
  );
}

/**
 * 评估三档公司规模：
 * 1 档：10 人 / 5 项目 / 抽 3 牌
 * 2 档：15 人 / 7 项目 / 抽 4 牌
 * 3 档：20 人 / 9 项目 / 抽 5 牌
 */
export function evaluateCompanyScale(
  completedProjects: number,
  cash: number,
  totalRevenue: number,
  currentTier: CompanyScaleTier,
): {
  tier: CompanyScaleTier;
  maxHeadcount: number;
  maxActiveProjects: number;
  projectFlipQuota: number;
  label: string;
} {
  let targetTier: CompanyScaleTier = currentTier;
  if (completedProjects >= 10 && (cash > 600 || totalRevenue > 1500)) {
    targetTier = 3;
  } else if (
    targetTier < 2 &&
    completedProjects >= 6 &&
    (cash > 300 || totalRevenue > 600)
  ) {
    targetTier = 2;
  }
  const info = COMPANY_SCALE_TIERS[targetTier];
  return {
    tier: targetTier,
    maxHeadcount: info.maxHeadcount,
    maxActiveProjects: info.maxActiveProjects,
    projectFlipQuota: info.projectFlipQuota,
    label: info.label,
  };
}

/**
 * 计算项目预计利润基数（用于抠门省钱 / 砸钱加速 10% 利润费用）
 */
export function getProjectEstimatedProfit(project: Project): number {
  if (project.deliveryMode === 'OUTSOURCED_MGMT') {
    return Math.max(10, Math.round(project.totalBudget * project.profitMarginRate));
  }
  return Math.max(15, Math.round(project.totalBudget - project.upfrontCost));
}

/**
 * 政府单次月起锁死已指派人员（外包单不再锁死人员！）
 */
export function isStaffLockingProject(
  project: Pick<Project, 'clientType'>,
): boolean {
  return project.clientType === 'GOVERNMENT';
}

/**
 * 校验项目是否处于【大客户的礼品券】允许的 24 月履约窗口内：
 * - 项目尚未逾期（elapsedMonths < durationMonths）
 * - 且原交付截止月（currentTurn + (durationMonths - elapsedMonths) - 1）不超过终局回合 maxTurns，
 *   彻底杜绝第 22–24 月接超大单套现 110% 却永不触发逾期违约扣款的漏洞。
 */
export function isVipVoucherDeadlineValid(
  project: Pick<Project, 'durationMonths' | 'elapsedMonths'>,
  currentTurn: number,
  maxTurns: number,
): boolean {
  const remainingOriginalMonths = project.durationMonths - project.elapsedMonths;
  if (remainingOriginalMonths <= 0) return false;
  const deadlineTurn = currentTurn + remainingOriginalMonths - 1;
  return deadlineTurn <= maxTurns;
}

/** 计算在岗（非病假）项目成员词条提供的风控护盾总点数（空闲人员不触发） */
export function getProjectTraitRiskShieldPoints(assignedStaff: Staff[]): number {
  return assignedStaff
    .filter((s) => s.activeDebuff?.type !== 'SICK_LEAVE')
    .reduce(
      (sum, s) =>
        sum + s.traits.reduce((tSum, t) => tSum + (t.riskShield ?? 0), 0),
      0,
    );
}

/** 将在岗项目成员词条风控点数折算为验收合规护盾加成（每点 +2，单项目上限 +8） */
export function getProjectTraitComplianceShield(assignedStaff: Staff[]): number {
  return Math.min(8, getProjectTraitRiskShieldPoints(assignedStaff) * 2);
}

/**
 * 预算档位单月金额变动：
 * 砸钱加速：额外花费 = 项目利润的 10%（进度 +10%）
 * 抠门省钱：节省费用 = 项目利润的 5%（进度 -20%，30% 埋合规隐患）
 */
export function getBudgetTierMonthlyCost(
  project: Project,
  unlockedTechIds?: TechId[],
): number {
  if (isOutsourcedProject(project)) {
    return 0;
  }
  const mods = getTechModifiers(unlockedTechIds);
  const estProfit = getProjectEstimatedProfit(project);
  if (project.budgetTier === 'ACCELERATE') {
    return Math.max(2, Math.round(estProfit * 0.1));
  }
  if (project.budgetTier === 'FRUGAL') {
    return -Math.max(1, Math.round(estProfit * mods.frugalProfitSaveRate));
  }
  return 0;
}

/**
 * 检查硬门槛岗位是否满足（注意：病假员工本月无法出勤，不计入硬门槛覆盖；管培生可以满足硬门槛！）
 */
export function checkHardGateSatisfied(
  project: Project,
  assignedStaff: Staff[],
): { satisfied: boolean; missingRoles: StaffRole[] } {
  if (project.hardGateRoles.length === 0) {
    return { satisfied: true, missingRoles: [] };
  }
  if (project.bossRescuedThisTurn) {
    return { satisfied: true, missingRoles: [] };
  }
  const workingStaff = assignedStaff.filter(
    (s) => s.activeDebuff?.type !== 'SICK_LEAVE',
  );
  const missing: StaffRole[] = [];
  for (const role of project.hardGateRoles) {
    if (!workingStaff.some((s) => s.role === role)) {
      missing.push(role);
    }
  }
  const fdeWildcards = workingStaff.filter((s) => s.role === 'FDE').length;
  const permitWildcard = project.activeBuffs.includes('TEMP_TEAM_PERMIT') ? 1 : 0;
  const totalWildcards = fdeWildcards + permitWildcard;
  if (missing.length <= totalWildcards) {
    return { satisfied: true, missingRoles: [] };
  }
  return {
    satisfied: false,
    missingRoles: missing.slice(totalWildcards),
  };
}

export function isStarterStaff(
  member: Pick<Staff, 'id' | 'isStarter'>,
): boolean {
  return Boolean(member.isStarter || member.id.startsWith('starter_'));
}

export function getStaffEffectivePower(member: Staff, morale = 100): number {
  if (member.activeDebuff?.type === 'SICK_LEAVE') return 0;
  let eff = member.efficiency;
  if (member.role === 'FDE') eff *= 1.3;
  if (member.status === 'TRAINING_FDE') eff *= 0.5;
  if (member.activeDebuff?.type === 'SLACKING') eff *= 0.7;
  // 初始五位元老在士气 < 20 时不离职（直至归零），但输出效率减半
  if (isStarterStaff(member) && morale < 20) eff *= 0.5;
  return eff;
}

export type RoleSlotFillSource = 'EXACT' | 'FDE' | 'PERMIT' | 'MISSING';

export interface ProjectRoleSlotStatus {
  index: number;
  role: StaffRole;
  isHardGate: boolean;
  satisfied: boolean;
  source: RoleSlotFillSource;
}

/**
 * 计算项目每个所需职业槽位的满足状态（红/绿指示与自动填充共用单一真相源）：
 * 1) 优先用已指派的可出勤对口非 FDE 员工一对一匹配（硬门槛槽位优先）；
 * 2) 剩余空槽优先用已指派的可出勤 FDE 员工补齐（优先抵消硬门槛职业，标记来源 FDE）；
 * 3) 若项目贴有【购买必要项目人才】道具，再补齐 1 个剩余空槽（优先抵消硬门槛职业，标记来源 外聘）。
 */
export function evaluateProjectRoleSlots(
  project: Project,
  assignedStaff: Staff[],
): ProjectRoleSlotStatus[] {
  const slots: ProjectRoleSlotStatus[] = project.requiredRoles.map(
    (role, index) => ({
      index,
      role,
      isHardGate: false,
      satisfied: false,
      source: 'MISSING',
    }),
  );

  // 标记硬门槛槽位（优先一对一匹配）
  for (const hr of project.hardGateRoles) {
    const target = slots.find((s) => s.role === hr && !s.isHardGate);
    if (target) {
      target.isHardGate = true;
    }
  }

  // 本月休病假员工不计入有效出勤
  const workingStaff = assignedStaff.filter(
    (s) => s.activeDebuff?.type !== 'SICK_LEAVE',
  );

  // 1) 非 FDE 对口员工精准填充（优先填硬门槛槽位）
  for (const member of workingStaff) {
    if (member.role === 'FDE') continue;
    const hardSlot = slots.find(
      (s) => !s.satisfied && s.isHardGate && s.role === member.role,
    );
    const anySlot =
      hardSlot ?? slots.find((s) => !s.satisfied && s.role === member.role);
    if (anySlot) {
      anySlot.satisfied = true;
      anySlot.source = 'EXACT';
    }
  }

  // 2) FDE 万能补位（优先抵消硬门槛职业）
  let fdeWildcards = workingStaff.filter((s) => s.role === 'FDE').length;
  if (fdeWildcards > 0) {
    const unfilledPriority = [
      ...slots.filter((s) => !s.satisfied && s.isHardGate),
      ...slots.filter((s) => !s.satisfied && !s.isHardGate),
    ];
    for (const slot of unfilledPriority) {
      if (fdeWildcards <= 0) break;
      slot.satisfied = true;
      slot.source = 'FDE';
      fdeWildcards -= 1;
    }
  }

  // 3) 【购买必要项目人才】道具补齐 1 个剩余空槽（优先抵消硬门槛职业）
  if (project.activeBuffs.includes('TEMP_TEAM_PERMIT')) {
    const targetSlot =
      slots.find((s) => !s.satisfied && s.isHardGate) ??
      slots.find((s) => !s.satisfied);
    if (targetSlot) {
      targetSlot.satisfied = true;
      targetSlot.source = 'PERMIT';
    }
  }

  return slots;
}

/**
 * 为指定项目计算【自动填充】应指派的闲置员工 ID 列表：
 * - 只针对当前仍空缺（标红）的所需职业；
 * - 从闲置员工中挑选，跳过 FDE 与本月休病假员工（政府单同时跳过 FDE 培养中员工）；
 * - 按当月实际有效战力从高到低匹配。
 */
export function computeAutoFillStaffIds(
  project: Project,
  allStaff: Staff[],
  morale = 100,
): string[] {
  const staffMap = new Map(allStaff.map((s) => [s.id, s]));
  const assignedStaff = project.assignedStaffIds
    .map((id) => staffMap.get(id))
    .filter((s): s is Staff => Boolean(s));

  const slots = evaluateProjectRoleSlots(project, assignedStaff);
  const missingSlots = [
    ...slots.filter((s) => !s.satisfied && s.isHardGate),
    ...slots.filter((s) => !s.satisfied && !s.isHardGate),
  ];
  if (missingSlots.length === 0) return [];

  const locksStaff = isStaffLockingProject(project);
  const eligibleIdle = allStaff
    .filter(
      (s) =>
        s.assignedProjectId === null &&
        s.status !== 'LOCKED_OUTSOURCING' &&
        s.role !== 'FDE' &&
        s.activeDebuff?.type !== 'SICK_LEAVE' &&
        !(locksStaff && s.status === 'TRAINING_FDE'),
    )
    .sort((a, b) => {
      const diff =
        getStaffEffectivePower(b, morale) - getStaffEffectivePower(a, morale);
      if (diff !== 0) return diff;
      return b.efficiency - a.efficiency;
    });

  const usedIds = new Set<string>();
  const pickedIds: string[] = [];

  for (const slot of missingSlots) {
    const candidate = eligibleIdle.find(
      (s) => s.role === slot.role && !usedIds.has(s.id),
    );
    if (candidate) {
      usedIds.add(candidate.id);
      pickedIds.push(candidate.id);
    }
  }

  return pickedIds;
}

/**
 * 估算项目单月推进进度（已彻底修复“增派人手反而拉低平均效率导致进度条倒退”的 Bug！）：
 * - 采用“核心岗位匹配优先排序 + 溢出人手严格正向边际加成”算法，保证新增任何可出勤员工永远不会降低预计进度。
 * - 同时返回 `progressHint` 解释为何进度受阻、被硬门槛卡住、因员工病假未生效或触及并发上限。
 */
export function estimateMonthlyProgress(
  project: Project,
  assignedStaff: Staff[],
  morale: number,
  unlockedTechIds?: TechId[],
): {
  estimatedGain: number;
  hardGateBlocked: boolean;
  missingHardRoles: StaffRole[];
  progressHint?: string;
} {
  const mods = getTechModifiers(unlockedTechIds);
  const hasTempPermit = project.activeBuffs.includes('TEMP_TEAM_PERMIT');
  const workingStaff = assignedStaff.filter(
    (s) => s.activeDebuff?.type !== 'SICK_LEAVE',
  );
  const sickStaff = assignedStaff.filter(
    (s) => s.activeDebuff?.type === 'SICK_LEAVE',
  );

  // 人员外包类：按固定工期推进（只要有可出勤驻场人员即可按月推进）
  if (project.category === 'OUTSOURCING') {
    const perMonth = Math.ceil(100 / Math.max(1, project.durationMonths));
    const hasStaff = workingStaff.length > 0;
    let progressHint: string | undefined;
    if (!hasStaff && sickStaff.length > 0) {
      progressHint = L(
        `${sickStaff.map((s) => s.name).join('、')} 本月休病假无法驻场，需增派他人顶班`,
        `${sickStaff.map((s) => s.name).join(', ')} on sick leave — assign someone else to cover`,
      );
    } else if (hasStaff && workingStaff.length > 1) {
      progressHint = L(
        `人员外包按合同月期固定推进（${perMonth}%/月），增派多人不缩短租期`,
        `Staff-aug advances on a fixed contract schedule (${perMonth}%/mo); extra staff won't shorten the term`,
      );
    }
    return {
      estimatedGain: hasStaff ? perMonth : 0,
      hardGateBlocked: !hasStaff,
      missingHardRoles: hasStaff ? [] : project.requiredRoles,
      progressHint,
    };
  }

  const gate = checkHardGateSatisfied(project, assignedStaff);
  const basePerMonth = 100 / Math.max(1, project.durationMonths);
  const neededCount = Math.max(1, project.requiredRoles.length);

  // 1) 计算每名出勤员工的有效战力（FDE ×1.3，培养中 ×0.5，摸鱼 ×0.7，创始元老低士气<20 ×0.5）
  //    并采用全局最优槽位分配算法（对口/FDE/外聘专才按边际贡献共同竞选核心槽位），
  //    从数学上严格保证：增派任意可出勤员工或贴上【外聘专才】永远不会导致进度倒退！
  const staffPowers = workingStaff.map((member) => ({
    member,
    power: getStaffEffectivePower(member, morale) / 100,
  }));
  staffPowers.sort((a, b) => b.power - a.power);

  const crossRate = mods.crossRoleEfficiency;
  const extraRate = mods.extraSupportEfficiency;

  interface SlottedUnit {
    power: number;
    contrib: number; // 放入核心槽位时的直接贡献（1.0*p 或 crossRate*p）
    gainOverOverflow: number; // 相对溢出席位的净增边际贡献（(1-e)*p 或 (c-e)*p）
    isWildcard: boolean;
  }

  const remainingNeeded = [...project.requiredRoles];
  const slotted: SlottedUnit[] = [];
  const pool: { power: number; isWildcard: boolean }[] = [];
  const wildcards: { power: number }[] = [];

  // Step A: 非 FDE 对口员工优先按战力从高到低抢占各自对口槽位，其余进入候选池
  for (const item of staffPowers) {
    if (item.member.role === 'FDE') {
      wildcards.push({ power: item.power });
      continue;
    }
    const exactIdx = remainingNeeded.indexOf(item.member.role);
    if (exactIdx !== -1) {
      remainingNeeded.splice(exactIdx, 1);
      slotted.push({
        power: item.power,
        contrib: item.power,
        gainOverOverflow: (1 - extraRate) * item.power,
        isWildcard: false,
      });
    } else {
      pool.push({ power: item.power, isWildcard: false });
    }
  }

  // 【购买必要项目人才】作为 0.85 战力的万能补位者与 FDE 一同参与最优竞选
  if (hasTempPermit) {
    wildcards.push({ power: 0.85 });
  }
  wildcards.sort((a, b) => b.power - a.power);

  const findWeakestSlottedIdx = (): number => {
    let minIdx = -1;
    let minGain = Infinity;
    for (let i = 0; i < slotted.length; i += 1) {
      if (slotted[i].gainOverOverflow < minGain) {
        minGain = slotted[i].gainOverOverflow;
        minIdx = i;
      }
    }
    return minIdx;
  };

  // Step B: 万能补位者（FDE / 外聘专才）优先填空槽；槽满时若战力高于槽内最弱者，则顶替其核心槽并将弱者转入支援池
  for (const wc of wildcards) {
    const wcGain = (1 - extraRate) * wc.power;
    if (slotted.length < neededCount) {
      slotted.push({
        power: wc.power,
        contrib: wc.power,
        gainOverOverflow: wcGain,
        isWildcard: true,
      });
    } else {
      const minIdx = findWeakestSlottedIdx();
      if (minIdx !== -1 && wcGain > slotted[minIdx].gainOverOverflow) {
        const displaced = slotted[minIdx];
        slotted[minIdx] = {
          power: wc.power,
          contrib: wc.power,
          gainOverOverflow: wcGain,
          isWildcard: true,
        };
        pool.push({ power: displaced.power, isWildcard: displaced.isWildcard });
      } else {
        pool.push({ power: wc.power, isWildcard: true });
      }
    }
  }

  // Step C: 剩余候选池按战力降序填空槽（跨岗顶班 crossRate）或转入超编支援（extraRate）
  pool.sort((a, b) => b.power - a.power);
  let extraSupportPower = 0;
  for (const item of pool) {
    if (slotted.length < neededCount) {
      slotted.push({
        power: item.power,
        contrib: item.power * crossRate,
        gainOverOverflow: (crossRate - extraRate) * item.power,
        isWildcard: item.isWildcard,
      });
    } else {
      const crossGain = (crossRate - extraRate) * item.power;
      const minIdx = findWeakestSlottedIdx();
      if (
        !item.isWildcard &&
        minIdx !== -1 &&
        crossGain > slotted[minIdx].gainOverOverflow
      ) {
        const displaced = slotted[minIdx];
        slotted[minIdx] = {
          power: item.power,
          contrib: item.power * crossRate,
          gainOverOverflow: crossGain,
          isWildcard: false,
        };
        extraSupportPower += displaced.power * extraRate;
      } else {
        extraSupportPower += item.power * extraRate;
      }
    }
  }

  const primarySlotPower = slotted.reduce((sum, s) => sum + s.contrib, 0);

  // 自研交付项目的核心岗位基准战力要求更高（默认 120/槽，王道 L1→110 / L3A→100；外包管理维持 100）
  const corePowerFactor =
    project.deliveryMode === 'IN_HOUSE' ? mods.inHouseCorePowerFactor : 1.0;
  // 上限平滑封顶至 1.7 倍基准单月速度（王道 L4A 突破至 2.05 倍）
  const rawCombinedRatio =
    (primarySlotPower + extraSupportPower) / (neededCount * corePowerFactor);
  const cappedRatio = Math.min(mods.concurrencyCap, rawCombinedRatio);
  const hitConcurrencyCap = rawCombinedRatio > mods.concurrencyCap;

  // 士气影响速度
  let moraleFactor = 1.0;
  if (morale >= mods.highMoraleThreshold) moraleFactor = mods.highMoraleFactor;
  else if (morale < 30) moraleFactor = 0.72;
  else if (morale < 50) moraleFactor = 0.88;

  let progressGain = basePerMonth * cappedRatio * moraleFactor;

  // 预算档位影响（砸钱加速 +10%/+16% · 抠门省钱 -20%/-12%）
  if (!isOutsourcedProject(project)) {
    if (project.budgetTier === 'FRUGAL') {
      progressGain = Math.max(
        workingStaff.length > 0 ? 4 : 0,
        progressGain - mods.frugalProgressPenalty,
      );
    } else if (project.budgetTier === 'ACCELERATE') {
      progressGain += mods.accelerateProgressBonus;
    }
  }

  // 增益道具影响
  if (project.activeBuffs.includes('AI_BOOST')) {
    progressGain += 9;
  }
  if (project.activeBuffs.includes('OVERTIME_ORDER')) {
    progressGain += 6;
  }
  if (
    project.activeBuffs.includes('PRODUCTIZATION_KIT') &&
    project.deliveryMode === 'IN_HOUSE'
  ) {
    progressGain += mods.productizationProgressBonus;
  }
  if (project.activeBuffs.includes('VIP_GIFT_VOUCHER')) {
    progressGain += 10;
  }

  // 王道终极科技【世界级工程卓越体系】：有可出勤人手时全非外包项目每月自动 +8% 体系推进
  if (mods.systemAutoProgressBonus > 0 && workingStaff.length > 0) {
    progressGain += mods.systemAutoProgressBonus;
  }

  // FDE 被动【架构复用大师】
  if (
    project.deliveryMode === 'IN_HOUSE' &&
    workingStaff.some(
      (s) => s.role === 'FDE' && s.fdeSkill?.id === 'ARCH_TEMPLATE',
    )
  ) {
    progressGain += 4;
  }

  let progressHint: string | undefined;
  if (sickStaff.length > 0) {
    progressHint = L(
      `${sickStaff.map((s) => s.name).join('、')} 本月休病假无法出力`,
      `${sickStaff.map((s) => s.name).join(', ')} on sick leave this month (0 output)`,
    );
  } else if (
    morale < 20 &&
    workingStaff.some((s) => isStarterStaff(s))
  ) {
    progressHint = L(
      '士气跌破 20，创始元老留守但输出效率减半',
      'Morale below 20 — founding veterans stay on, but output is halved',
    );
  }

  if (!gate.satisfied) {
    progressGain = Math.min(progressGain * 0.25, 7);
    const missingText = gate.missingRoles
      .map((r) => getStaffRoleLocalized(r, getLanguage()).label)
      .join(isEn() ? ', ' : '、');
    progressHint = L(
      `缺少硬门槛岗位【${missingText}】，单月推进被锁死在 ≤7%`,
      `Missing hard-gate role [${missingText}] — monthly progress capped at ≤7%`,
    );
  } else if (hitConcurrencyCap) {
    progressHint = L(
      '本项目并发人手已达单月推进上限（边际收益饱和）',
      'Monthly concurrency cap reached — additional staff yields no further speedup',
    );
  }

  if (
    workingStaff.length === 0 &&
    !hasTempPermit &&
    !project.bossRescuedThisTurn
  ) {
    progressGain = 0;
    if (!progressHint) {
      progressHint = L(
        '未指派可出勤员工，本月进度将停滞',
        'No available staff assigned — progress will stall this month',
      );
    }
  }

  return {
    estimatedGain: Math.max(0, Math.round(progressGain)),
    hardGateBlocked: !gate.satisfied,
    missingHardRoles: gate.missingRoles,
    progressHint,
  };
}

export function recomputeFinancialStatement(
  fs: Omit<
    MonthlyFinancialStatement,
    | 'totalRevenue'
    | 'totalDirectCost'
    | 'grossProfit'
    | 'grossMarginPct'
    | 'totalOperatingExpense'
    | 'netProfit'
  >,
): MonthlyFinancialStatement {
  const totalRevenue = roundMoney(
    fs.inHouseProjectRevenue +
      fs.outsourcedMgmtRevenue +
      fs.staffOutsourcingRevenue +
      fs.otherRevenue,
  );
  const totalDirectCost = roundMoney(fs.subcontractCost + fs.projectDirectCost);
  const grossProfit = roundMoney(totalRevenue - totalDirectCost);
  const grossMarginPct =
    totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 1000) / 10 : 0;
  const totalOperatingExpense = roundMoney(
    fs.payrollExpense +
      fs.overheadExpense +
      fs.moraleWelfareExpense +
      fs.fineAndAuditExpense,
  );
  const netProfit = roundMoney(grossProfit - totalOperatingExpense);

  return {
    ...fs,
    totalRevenue,
    totalDirectCost,
    grossProfit,
    grossMarginPct,
    totalOperatingExpense,
    netProfit,
  };
}

function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function simulateMonth(state: GameState): {
  nextState: GameState;
  report: MonthlyReport;
} {
  const settledTurn = state.turn;
  const currentFiscalYear = Math.ceil(settledTurn / 12);
  const dailyLogs: DailyLogEntry[] = [];
  const projectSummaries: MonthlyProjectSummary[] = [];
  const hrEvents: StaffHrReportEvent[] = [];
  const fdeRaiseRequests: FdeRaiseRequest[] = [];
  const traineePromotionRequests: TraineePromotionRequest[] = [];

  let cash = state.metrics.cash;
  let kpi = state.metrics.kpi;
  let compliance = state.metrics.compliance;
  let morale = state.metrics.morale;
  let reputation = state.metrics.reputation;
  let bossHp = state.metrics.bossHp;
  let maxBossHp = state.metrics.maxBossHp;

  // 科技树研发推进（本月已有已解锁科技直接生效，月结时推进在研科技 1 个月）
  const unlockedTechIds: TechId[] = [...(state.unlockedTechIds ?? [])];
  let nextActiveTechResearch: ActiveTechResearch | null = state.activeTechResearch
    ? { ...state.activeTechResearch }
    : null;
  let completedTech: MonthlyReport['completedTech'];
  let techProgressNote: string | undefined;

  const mods = getTechModifiers(unlockedTechIds);

  const cashStart = cash;
  let totalIncome = 0;
  let totalExpense = 0;

  let inHouseProjectRevenue = 0;
  let outsourcedMgmtRevenue = 0;
  let staffOutsourcingRevenue = 0;
  let otherRevenue = 0;
  let subcontractCost = 0;
  let projectDirectCost = 0;
  let payrollExpense = 0;
  let overheadExpense = 0;
  const moraleWelfareExpense = 0;
  let fineAndAuditExpense = 0;

  let internalCompletedThisQuarter = state.internalCompletedThisQuarter;
  let inHouseProductCounter = state.inHouseProductCounter;
  const nextInventory = { ...state.buffInventory };
  let productizationAwardedCount = 0;
  const fdePassiveTriggers: string[] = [];
  const completedTemplateSet = new Set(state.completedTemplateIds);

  let staffList: Staff[] = state.staff.map((s) => ({
    ...s,
    activeDebuff: s.activeDebuff ? { ...s.activeDebuff } : null,
  }));
  const companyFinCount = staffList.filter(
    (s) => s.role === 'FIN' && s.activeDebuff?.type !== 'SICK_LEAVE',
  ).length;
  const companyFinDiscount = Math.min(0.08, companyFinCount * 0.03);
  const bonusOutsourceDiscount = state.outsourceCostBonusDiscountNextTurn;

  let risks: AuditRisk[] = state.auditRisks.map((r) => ({ ...r }));
  const nextProjects: Project[] = [];
  const stats = { ...state.stats };
  const existingReceivables: DeferredPayment[] = (
    state.pendingReceivables ?? []
  ).map((r) => ({ ...r }));
  const nextPendingReceivables: DeferredPayment[] = [];
  const deferredPaymentsCollected: DeferredPayment[] = [];
  const deferredPaymentsAdded: DeferredPayment[] = [];

  const addExpense = (
    amount: number,
    day: number,
    title: string,
    detail: string,
  ) => {
    const val = roundMoney(amount);
    if (val <= 0) return;
    cash = roundMoney(cash - val);
    totalExpense = roundMoney(totalExpense + val);
    dailyLogs.push({
      day,
      title,
      detail,
      tone: 'expense',
      cashDelta: -val,
    });
  };

  const addIncome = (
    amount: number,
    day: number,
    title: string,
    detail: string,
  ) => {
    const val = roundMoney(amount);
    if (val <= 0) return;
    cash = roundMoney(cash + val);
    totalIncome = roundMoney(totalIncome + val);
    dailyLogs.push({
      day,
      title,
      detail,
      tone: 'income',
      cashDelta: val,
    });
  };

  // === Day 1: 固定运营费用（按公司规模分档房租 8/15/24 万 + 云服务器 + 工位维护） ===
  const tierRent = COMPANY_SCALE_TIERS[state.companyScaleTier].monthlyRent;
  const seatOverhead = roundMoney(staffList.length * 0.6);
  const fixedCost = roundMoney(tierRent + seatOverhead);
  overheadExpense = roundMoney(overheadExpense + fixedCost);
  addExpense(
    fixedCost,
    1,
    L('办公室房租与云服务器扣费', 'Office Rent & Cloud Infrastructure Billing'),
    L(
      `${state.companyScaleTier}档规模物业房租与云基础资源 -${tierRent}万，人均工位软件许可 -${seatOverhead}万`,
      `Tier ${state.companyScaleTier} office rent & cloud infra -${formatMoney(tierRent, 'en')}, per-seat SaaS licenses -${formatMoney(seatOverhead, 'en')}`,
    ),
  );

  // === Day 2: 现有员工传闲话持续效果（每人每月士气 -2） ===
  const gossipStaff = staffList.filter(
    (s) => s.activeDebuff?.type === 'GOSSIP',
  );
  if (gossipStaff.length > 0) {
    const gossipLoss = gossipStaff.length * 2;
    morale = clampMetric(morale - gossipLoss);
    dailyLogs.push({
      day: 2,
      title: L('茶水间闲话持续发酵', 'Pantry Gossip Keeps Spreading'),
      detail: L(
        `${gossipStaff.map((s) => s.name).join('、')} 仍在传闲话，团队士气 -${gossipLoss}（每人每月 -2）`,
        `${gossipStaff.map((s) => s.name).join(', ')} kept spreading rumors — Morale -${gossipLoss} (-2 per person/mo)`,
      ),
      tone: 'warning',
    });
  }

  // === Day 3: 上月送医出院恢复（送医当回合已支付医药费并中止行动；出院严格 45 HP 不叠加自然回血，且下月领导行动 -1 次） ===
  let hospitalizedNotice: string | undefined;
  let bossHospitalizedThisTurn = false;
  if (state.bossHospitalizedThisTurn || state.bossHospitalizedNextTurn) {
    bossHospitalizedThisTurn = true;
    bossHp = Math.max(bossHp, Math.min(maxBossHp, 45));
    hospitalizedNotice = L(
      '上月因精力透支跌破 0 被紧急送医（已支付医药费并中止当月行动），本月初出院精力恢复至 45 HP（不叠加自然回血），且因遵医嘱休养，本月可用领导行动次数 -1！',
      'Last month your stamina dropped below 0 and you were rushed to the ER (medical bill paid, remaining actions forfeited). Discharged at 45 HP (no passive regen) with -1 Executive AP this month for recovery!',
    );
    dailyLogs.push({
      day: 3,
      title: L('领导住院观察后顺利出院', 'CEO Discharged from Hospital'),
      detail: L(
        '出院后精力恢复至 45 HP（不叠加月度自然回血），且因病后休养本月领导行动次数 -1（最低保留 1 次）',
        'Discharged at 45 HP (no passive monthly regen), and recovery reduces this month’s Executive AP by -1 (min 1)',
      ),
      tone: 'warning',
    });
  }

  // === Day 12: 历史应收款（政府 10% 尾款 / 企业延期回款）到期入账 ===
  for (const rec of existingReceivables) {
    if (rec.dueTurn <= settledTurn) {
      deferredPaymentsCollected.push(rec);
      if (rec.revenueBucket === 'OUTSOURCED_MGMT') {
        outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + rec.amount);
      } else if (rec.revenueBucket === 'OUTSOURCING') {
        staffOutsourcingRevenue = roundMoney(staffOutsourcingRevenue + rec.amount);
      } else {
        inHouseProjectRevenue = roundMoney(inHouseProjectRevenue + rec.amount);
      }
      const isGovRetention = rec.paymentKind === 'GOV_RETENTION';
      addIncome(
        rec.amount,
        12,
        isGovRetention
          ? L(
              `《${rec.projectName}》政府单 10% 尾款到账！`,
              `"${rec.projectName}" — 10% Gov Retention Paid!`,
            )
          : L(
              `《${rec.projectName}》企业延期回款到账！`,
              `"${rec.projectName}" — Deferred Corporate Payment Received!`,
            ),
        isGovRetention
          ? L(
              `${rec.clientName} 完工留存的 10% 财政尾款如期支付到账 +${rec.amount}万！`,
              `${rec.clientName} released the held 10% treasury retention: +${formatMoney(rec.amount, 'en')}!`,
            )
          : L(
              `${rec.clientName} 此前延期 ${rec.delayMonths} 个月的货款终于打款到账 +${rec.amount}万！`,
              `${rec.clientName} finally wired the invoice delayed by ${rec.delayMonths} mo: +${formatMoney(rec.amount, 'en')}!`,
            ),
      );
    } else {
      nextPendingReceivables.push(rec);
    }
  }

  // === Day 4-28: 在建项目推进、道具效果、外包成本扣减与验收 ===
  // 统一快照本月结算启动时的士气作为所有在建项目推进基准，避免【加班命令】/【传闲话】或前序项目完工导致同月进度与预览失真
  const projectWorkMorale = state.metrics.morale;
  const staffMap = new Map(staffList.map((s) => [s.id, s]));
  let traitMoraleRawDelta = 0;
  const traitMoraleContributors: string[] = [];

  state.activeProjects.forEach((rawProj, index) => {
    const proj: Project = {
      ...rawProj,
      assignedStaffIds: [...rawProj.assignedStaffIds],
      lockedStaffIds: [...(rawProj.lockedStaffIds ?? [])],
      activeBuffs: [...rawProj.activeBuffs],
      purchasedBuffThisTurn: false,
      purchasedBuffIdThisTurn: null,
    };

    const assignedStaff = proj.assignedStaffIds
      .map((id) => staffMap.get(id))
      .filter((s): s is Staff => Boolean(s));

    const workingStaff = assignedStaff.filter(
      (s) => s.activeDebuff?.type !== 'SICK_LEAVE',
    );
    // 仅在岗出勤项目成员触发词条士气与风控护盾效果（空闲员工绝不触发）
    const traitRiskShieldPoints = getProjectTraitRiskShieldPoints(workingStaff);
    const traitComplianceShield = getProjectTraitComplianceShield(workingStaff);
    const traitRiskReductionFactor = Math.max(
      0.5,
      1 - traitRiskShieldPoints * 0.08,
    );
    for (const member of workingStaff) {
      for (const tr of member.traits) {
        if (tr.moraleDelta && tr.moraleDelta !== 0) {
          traitMoraleRawDelta += tr.moraleDelta;
          traitMoraleContributors.push(
            `${member.name}(${tr.moraleDelta > 0 ? '+' : ''}${tr.moraleDelta})`,
          );
        }
      }
    }

    const progressBefore = proj.progress;
    const stepDayBase = Math.min(21, 5 + index * 3);
    const isOutsourcedMgmt = proj.deliveryMode === 'OUTSOURCED_MGMT';
    const locksStaff = isStaffLockingProject(proj);
    const hasFinOnProject = workingStaff.some((s) => s.role === 'FIN');
    const fdeSkillsOnProject = workingStaff
      .filter((s) => s.role === 'FDE' && s.fdeSkill)
      .map((s) => ({ name: s.name, skill: s.fdeSkill! }));

    const hasFdeVendorWhisperer = fdeSkillsOnProject.some(
      (f) => f.skill.id === 'VENDOR_WHISPERER',
    );
    const hasFdeArchTemplate = fdeSkillsOnProject.some(
      (f) => f.skill.id === 'ARCH_TEMPLATE',
    );
    const hasFdeMentorAura = fdeSkillsOnProject.some(
      (f) => f.skill.id === 'MENTOR_AURA',
    );
    const hasFdeComplianceGuardian = fdeSkillsOnProject.some(
      (f) => f.skill.id === 'COMPLIANCE_GUARDIAN',
    );
    const hasFdeClientCharmer = fdeSkillsOnProject.some(
      (f) => f.skill.id === 'CLIENT_CHARMER',
    );

    const baseMarginRate = isOutsourcedMgmt ? proj.profitMarginRate : 1.0;
    const baseCostRate = roundMoney(1 - baseMarginRate);
    // 财务招采砍价 + FDE 生态控场 + 上月商务接待特殊降本 + 黑暗 L3A 影子分包压价
    const totalOutDiscount = isOutsourcedMgmt
      ? roundMoney(
          companyFinDiscount +
            (hasFinOnProject ? 0.03 : 0) +
            (hasFdeVendorWhisperer ? 0.02 : 0) +
            bonusOutsourceDiscount +
            mods.outsourceCostExtraDiscount,
        )
      : 0;
    const costRate = isOutsourcedMgmt
      ? Math.max(0.35, roundMoney(baseCostRate - totalOutDiscount))
      : 0;
    const costPct = Math.round(costRate * 100);
    const marginPct = 100 - costPct;

    const locProj = isEn() ? localizeProjectDisplay(proj, 'en') : null;
    const pName = locProj?.name ?? proj.name;
    const pClient = locProj?.clientName ?? proj.clientName;

    if (hasFdeVendorWhisperer) {
      otherRevenue = roundMoney(otherRevenue + 2);
      addIncome(
        2,
        stepDayBase + 1,
        L(
          'FDE 被动【生态控场专家】节流',
          'FDE Passive [Vendor Whisperer] Savings',
        ),
        L(
          `《${proj.name}》省下差旅与接口杂费 +2万`,
          `"${pName}" saved on travel & integration fees: +${formatMoney(2, 'en')}`,
        ),
      );
      fdePassiveTriggers.push(
        L(
          `【生态控场专家】《${proj.name}》节流 +2万`,
          `[Vendor Whisperer] "${pName}" cost savings +${formatMoney(2, 'en')}`,
        ),
      );
    }
    if (hasFdeMentorAura && workingStaff.length >= 2) {
      morale = clampMetric(morale + 2);
      fdePassiveTriggers.push(
        L(
          `【传帮带导师光环】《${proj.name}》鼓舞团队士气 +2`,
          `[Mentor Aura] "${pName}" boosted team Morale +2`,
        ),
      );
    }
    if (hasFdeArchTemplate && !isOutsourcedMgmt && proj.category !== 'OUTSOURCING') {
      fdePassiveTriggers.push(
        L(
          `【架构复用大师】《${proj.name}》自研额外 +4% 进度`,
          `[Architecture Reuser] "${pName}" in-house progress +4%`,
        ),
      );
    }

    // 1) 预算档位开销（受科技树强化影响）
    const tierCost = getBudgetTierMonthlyCost(proj, unlockedTechIds);
    if (tierCost > 0) {
      projectDirectCost = roundMoney(projectDirectCost + tierCost);
      addExpense(
        tierCost,
        4 + index,
        L(
          `《${proj.name}》砸钱加速专项款`,
          `"${pName}" — Rush Acceleration Spend`,
        ),
        L(
          `投入项目利润 10%（-${tierCost}万），本月进度额外 +${mods.accelerateProgressBonus}%`,
          `Invested 10% of est. profit (-${formatMoney(tierCost, 'en')}) for +${mods.accelerateProgressBonus}% progress this month`,
        ),
      );
    } else if (tierCost < 0) {
      // 抠门省钱累计节省总额不能超过项目预计利润本身的 30%
      const estProfitForCap = getProjectEstimatedProfit(proj);
      const maxFrugalTotal = roundMoney(estProfitForCap * 0.3);
      const alreadySaved = proj.frugalSavedTotal ?? 0;
      const remainingCap = Math.max(0, roundMoney(maxFrugalTotal - alreadySaved));
      const actualSave = Math.min(Math.abs(tierCost), remainingCap);
      proj.frugalSavedTotal = roundMoney(alreadySaved + actualSave);

      if (actualSave > 0) {
        otherRevenue = roundMoney(otherRevenue + actualSave);
        addIncome(
          actualSave,
          4 + index,
          L(
            `《${proj.name}》抠门压缩成本`,
            `"${pName}" — Penny-Pinching Cost Cut`,
          ),
          L(
            `压减开销节省 +${actualSave}万（累计已省 ${proj.frugalSavedTotal}/${maxFrugalTotal}万，上限为利润 30%；进度 -${mods.frugalProgressPenalty}%）`,
            `Squeezed +${formatMoney(actualSave, 'en')} (${formatMoney(proj.frugalSavedTotal, 'en')}/${formatMoney(maxFrugalTotal, 'en')} cap, 30% of profit; progress -${mods.frugalProgressPenalty}%)`,
          ),
        );
      } else {
        dailyLogs.push({
          day: 4 + index,
          title: L(
            `《${proj.name}》抠门省钱已触顶`,
            `"${pName}" — Cost-Cutting Cap Reached`,
          ),
          detail: L(
            `本项目累计省钱已达利润 30% 上限（${proj.frugalSavedTotal}/${maxFrugalTotal}万），本月无法再压缩出额外现金（进度仍 -${mods.frugalProgressPenalty}%）`,
            `Cumulative savings hit the 30% profit cap (${formatMoney(proj.frugalSavedTotal, 'en')}/${formatMoney(maxFrugalTotal, 'en')}); no extra cash saved (progress still -${mods.frugalProgressPenalty}%)`,
          ),
          tone: 'warning',
        });
      }
      if (Math.random() < 0.15 * traitRiskReductionFactor) {
        risks.push(
          createAuditRisk(
            L(
              `《${proj.name}》低配缩水交付隐患`,
              `"${pName}" — Cut-Corner Delivery Quality Risk`,
            ),
            L('抠门省钱档位', 'Frugal Budget Tier'),
            'LOW',
            settledTurn,
            9,
            7,
            4,
          ),
        );
      }
    }

    // 2) 增益道具生效（人员外包类禁止使用道具）
    if (proj.category !== 'OUTSOURCING') {
      if (proj.activeBuffs.includes('AI_BOOST')) {
        dailyLogs.push({
          day: stepDayBase,
          title: L(
            `《${proj.name}》启用【AI 平台提质增效】`,
            `"${pName}" — [AI Platform Boost] Active`,
          ),
          detail: L(
            '大模型辅助交付生效，本月进度额外 +9%',
            'LLM-assisted delivery active — monthly progress +9%',
          ),
          tone: 'progress',
        });
        if (!mods.aiBoostNoRisk && Math.random() < 0.18 * traitRiskReductionFactor) {
          risks.push(
            createAuditRisk(
              L(
                `《${proj.name}》AI 辅助生成代码/数据脱敏不规范`,
                `"${pName}" — Improper Data Masking in AI Code-Gen`,
              ),
              L('AI 平台提质增效', 'AI Platform Boost'),
              'MEDIUM',
              settledTurn,
              13,
              9,
              4,
            ),
          );
          dailyLogs.push({
            day: stepDayBase + 1,
            title: L(
              `《${proj.name}》AI 工具链触发合规提醒`,
              `"${pName}" — AI Toolchain Compliance Flag`,
            ),
            detail: L(
              '大模型接口上传了部分业务表结构，后台台账记入 1 条隐患',
              'LLM API leaked partial business schemas — 1 audit risk logged',
            ),
            tone: 'warning',
          });
        }
      }

      if (proj.activeBuffs.includes('OVERTIME_ORDER')) {
        stats.overtimeOrderUsedCount = (stats.overtimeOrderUsedCount ?? 0) + 1;
        morale = clampMetric(morale - 1);
        dailyLogs.push({
          day: stepDayBase + 1,
          title: L(
            `《${proj.name}》执行【加班命令】`,
            `"${pName}" — [Mandatory Overtime] Enforced`,
          ),
          detail: L(
            '团队周末加紧冲刺（进度 +6%），团队士气 -1',
            'Weekend crunch sprint (+6% progress), team Morale -1',
          ),
          tone: 'warning',
        });
      }

      if (proj.activeBuffs.includes('SECRETARY_ADVICE')) {
        proj.complianceShield = Math.min(20, proj.complianceShield + 4);
        proj.secretaryShieldActive = true;
        dailyLogs.push({
          day: stepDayBase,
          title: L(
            `《${proj.name}》落实【书记的规劝】`,
            `"${pName}" — [Secretary's Counsel] Applied`,
          ),
          detail: L(
            '提前完成合规自查：项目合规护盾 +4，完全豁免本项目合规不足导致的考核扣减',
            'Pre-emptive compliance self-audit complete: Shield +4, immune to KPI penalties for compliance shortfall on this deal',
          ),
          tone: 'milestone',
        });
      }

      if (proj.activeBuffs.includes('VENDOR_COUPON') && !proj.vendorCouponApplied) {
        proj.vendorCouponApplied = true;
        const baseForRebate =
          proj.upfrontCost > 0 ? proj.upfrontCost : proj.totalBudget * 0.25;
        // 折扣比例 10%，上限 20 万
        const rebate = Math.min(20, Math.max(2, Math.round(baseForRebate * 0.1)));
        otherRevenue = roundMoney(otherRevenue + rebate);
        addIncome(
          rebate,
          stepDayBase,
          L(
            `《${proj.name}》供应商折扣返利`,
            `"${pName}" — Vendor Friendship Rebate`,
          ),
          L(
            `【供应商友情折扣券】生效：折抵 10% 成本返还 +${rebate}万（上限 20 万），伙伴梦游惩罚减半`,
            `[Vendor Friendship Coupon] rebated 10% (+${formatMoney(rebate, 'en')}, cap ${formatMoney(20, 'en')}) and halved partner slip-up penalties`,
          ),
        );
      }

      if (proj.activeBuffs.includes('TEMP_TEAM_PERMIT')) {
        dailyLogs.push({
          day: stepDayBase,
          title: L(
            `《${proj.name}》启用【购买必要项目人才】`,
            `"${pName}" — [Temp Specialist Contractor] Deployed`,
          ),
          detail: L(
            '外部急聘专才本月到岗，临时补齐 1 个岗位缺口（按 85% 效率出力）',
            'External specialist onboarded for the month, plugging 1 missing role slot (at 85% efficiency)',
          ),
          tone: 'progress',
        });
      }

      if (
        proj.activeBuffs.includes('PRODUCTIZATION_KIT') &&
        proj.deliveryMode === 'IN_HOUSE'
      ) {
        dailyLogs.push({
          day: stepDayBase,
          title: L(
            `《${proj.name}》启用【自研产品化资产包】`,
            `"${pName}" — [Productization Asset Kit] Applied`,
          ),
          detail: L(
            `复用通用产品架构与沉淀组件，自研项目进度直接 +${mods.productizationProgressBonus}%（零副作用）`,
            `Reused in-house product modules for +${mods.productizationProgressBonus}% progress with zero side effects`,
          ),
          tone: 'milestone',
        });
      }
    }

    // 3) 计算本月推进（统一采用当月快照士气 projectWorkMorale，确保与预览口径一致且不受项目顺序干扰）
    const est = estimateMonthlyProgress(
      proj,
      assignedStaff,
      projectWorkMorale,
      unlockedTechIds,
    );
    let actualGain = est.estimatedGain;

    const hasFde = workingStaff.some((s) => s.role === 'FDE');
    const riskChanceExtra = workingStaff.reduce(
      (sum, s) =>
        sum + s.traits.reduce((tSum, t) => tSum + (t.riskChanceDelta ?? 0), 0),
      0,
    );
    if (
      riskChanceExtra > 0 &&
      Math.random() < riskChanceExtra * traitRiskReductionFactor
    ) {
      risks.push(
        createAuditRisk(
          L(
            `《${proj.name}》过程文档缺失/交付偏差隐患`,
            `"${pName}" — Missing Process Docs / Delivery Deviation`,
          ),
          L('员工词条副作用', 'Staff Trait Side Effect'),
          'LOW',
          settledTurn,
          8,
          6,
          3,
        ),
      );
    }

    // 集成 / 弱电 / 外包管理单的伙伴梦游检查（若 KTV/赛马屏蔽生效，则 0% 发生！）
    if (
      !state.vendorPerfectShieldNextTurn &&
      (proj.category === 'INTEGRATION' || proj.category === 'ELV' || isOutsourcedMgmt) &&
      actualGain > 8 &&
      !hasFde
    ) {
      const baseSleepwalkProb = state.vendorDinnerShieldTurns > 0 ? 0.06 : 0.16;
      const sleepwalkProb = baseSleepwalkProb * mods.partnerSleepwalkMultiplier;
      if (Math.random() < sleepwalkProb) {
        const rawLost = Math.min(actualGain - 4, 10);
        const lost = proj.vendorCouponApplied
          ? Math.max(2, Math.round(rawLost * 0.5))
          : rawLost;
        actualGain = Math.max(4, actualGain - lost);
        dailyLogs.push({
          day: stepDayBase + 2,
          title: L(
            `《${proj.name}》遭遇分包伙伴梦游`,
            `"${pName}" — Subcontractor Dropped the Ball`,
          ),
          detail: proj.vendorCouponApplied
            ? L(
                `合作方接口拖延，幸有折扣券兜底惩罚减半，仅少推进 ${lost}%`,
                `Partner delayed API integration; Vendor Coupon halved the hit (-${lost}% progress)`,
              )
            : L(
                `合作方/外包商联调延期拖后腿，本月进度少推进 ${lost}%`,
                `Partner/subcontractor botched integration testing — monthly progress -${lost}%`,
              ),
          tone: 'warning',
        });
      }
    }

    proj.elapsedMonths += 1;
    proj.progress = Math.min(100, proj.progress + actualGain);

    // 管培生项目完工晋升检查：参与满 3 个验收项目后不再自动转正，改为在月报人力模块由玩家手动拍板是否转正！
    const rewardTraineesOnCompletion = () => {
      for (const sid of proj.assignedStaffIds) {
        const member = staffMap.get(sid);
        if (member && member.tier === 'TRAINEE') {
          member.traineeCompletedProjects += 1;
          const alreadyRequested = traineePromotionRequests.some(
            (r) => r.staffId === member.id,
          );
          if (
            member.traineeCompletedProjects >= 3 &&
            !member.traineePromotionDeclined &&
            !alreadyRequested
          ) {
            const proposedEff = Math.min(mods.nonFdeEffCap, member.efficiency + 35);
            const proposedSal = roundMoney(member.monthlySalary * 1.15);
            traineePromotionRequests.push({
              id: `trainee_promo_${member.id}_${settledTurn}`,
              staffId: member.id,
              staffName: member.name,
              role: member.role,
              avatarIndex: member.avatarIndex,
              currentEfficiency: member.efficiency,
              proposedEfficiency: proposedEff,
              currentSalary: member.monthlySalary,
              proposedSalary: proposedSal,
              completedProjects: member.traineeCompletedProjects,
              status: 'PENDING',
            });
            dailyLogs.push({
              day: 28,
              title: L(
                `🎓 管培生 ${member.name} 已满 3 单符合转正条件`,
                `🎓 Trainee ${member.name} Eligible for Full-Time Promotion (3 Deals)`,
              ),
              detail: L(
                `请在月报【人力模块】手动决定是否批准转正（能力 ${member.efficiency}→${proposedEff}，月薪 ${member.monthlySalary}→${proposedSal}万）`,
                `Decide in the [HR] tab whether to promote (Eff ${member.efficiency}→${proposedEff}, Salary ${formatMoney(member.monthlySalary, 'en')}→${formatMoney(proposedSal, 'en')}/mo)`,
              ),
              tone: 'milestone',
            });
          }
        }
      }
    };

    // 4) 人员外包类结算
    if (proj.category === 'OUTSOURCING') {
      const hasStaff = workingStaff.length > 0;
      let payout = 0;
      let subCost = 0;

      if (hasStaff) {
        payout = proj.monthlyPayout;
        const isFinalOutsourcingMonth = proj.elapsedMonths >= proj.durationMonths;
        const enterpriseDelayed =
          proj.clientType === 'ENTERPRISE' &&
          Math.random() < 0.35 * mods.enterpriseDelayMultiplier;
        const govRetentionApplied =
          proj.clientType === 'GOVERNMENT' && isFinalOutsourcingMonth;

        if (enterpriseDelayed) {
          const delayMonths = randInt(1, 3);
          const rec: DeferredPayment = {
            id: `def_${proj.id}_m${settledTurn}`,
            projectName: pName,
            clientName: pClient,
            amount: payout,
            originalTurn: settledTurn,
            dueTurn: settledTurn + delayMonths,
            delayMonths,
            paymentKind: 'ENTERPRISE_DELAY',
            revenueBucket: isOutsourcedMgmt ? 'OUTSOURCED_MGMT' : 'OUTSOURCING',
          };
          nextPendingReceivables.push(rec);
          deferredPaymentsAdded.push(rec);
          dailyLogs.push({
            day: 24,
            title: L(
              `《${proj.name}》企业甲方延期付款！`,
              `"${pName}" — Corporate Client Delayed Payment!`,
            ),
            detail: L(
              `商业企客审批流程拖延，本月应回款 ${payout}万 将延期 ${delayMonths} 个月（第 ${rec.dueTurn} 月）到账`,
              `Corporate AP bottleneck: ${formatMoney(payout, 'en')} delayed by ${delayMonths} mo (due Month ${rec.dueTurn})`,
            ),
            tone: 'warning',
          });
          payout = 0;
        } else {
          const fullMonthPayout = payout;
          let immediatePayout = fullMonthPayout;
          let govTailNote = '';
          if (govRetentionApplied) {
            immediatePayout = roundMoney(fullMonthPayout * 0.9);
            const retention = roundMoney(fullMonthPayout - immediatePayout);
            const rec: DeferredPayment = {
              id: `gov_ret_${proj.id}_m${settledTurn}`,
              projectName: pName,
              clientName: pClient,
              amount: retention,
              originalTurn: settledTurn,
              dueTurn: settledTurn + 3,
              delayMonths: 3,
              paymentKind: 'GOV_RETENTION',
              revenueBucket: isOutsourcedMgmt ? 'OUTSOURCED_MGMT' : 'OUTSOURCING',
            };
            nextPendingReceivables.push(rec);
            deferredPaymentsAdded.push(rec);
            govTailNote = L(
              `（政府单结项回款九成，余下 10% 尾款 ${retention}万 将于第 ${rec.dueTurn} 月支付）`,
              ` (Gov deal pays 90% on close; 10% retention ${formatMoney(retention, 'en')} due Month ${rec.dueTurn})`,
            );
          }
          payout = immediatePayout;
          if (isOutsourcedMgmt) {
            outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + immediatePayout);
            subCost = roundMoney(fullMonthPayout * costRate);
            subcontractCost = roundMoney(subcontractCost + subCost);
            addIncome(
              immediatePayout,
              24,
              L(
                `《${proj.name}》外包管理月度合同收款`,
                `"${pName}" — Outsourced Mgmt Monthly Billing`,
              ),
              L(
                `合同月结入账 +${immediatePayout}万${govTailNote}`,
                `Monthly billing collected +${formatMoney(immediatePayout, 'en')}${govTailNote}`,
              ),
            );
            addExpense(
              subCost,
              24,
              L(
                `《${proj.name}》分包成本结算 (${costPct}%)`,
                `"${pName}" — Subcontractor Settlement (${costPct}%)`,
              ),
              L(
                `外包管理模式扣减 ${costPct}% 成本 -${subCost}万，本月净利 +${roundMoney(fullMonthPayout - subCost)}万 (${marginPct}%)`,
                `Paid ${costPct}% subcontractor cost -${formatMoney(subCost, 'en')}; net profit +${formatMoney(roundMoney(fullMonthPayout - subCost), 'en')} (${marginPct}%)`,
              ),
            );
          } else {
            staffOutsourcingRevenue = roundMoney(
              staffOutsourcingRevenue + immediatePayout,
            );
            addIncome(
              immediatePayout,
              24,
              L(
                `《${proj.name}》自派驻场月度回款`,
                `"${pName}" — Staff-Aug Monthly Billing`,
              ),
              L(
                `按人月考勤稳定到账 +${immediatePayout}万（团队士气 -3）${govTailNote}`,
                `Steady T&M timesheet billing +${formatMoney(immediatePayout, 'en')} (Morale -3)${govTailNote}`,
              ),
            );
          }
        }
        morale = clampMetric(morale - 3);
      } else {
        dailyLogs.push({
          day: 24,
          title: L(
            `《${proj.name}》驻场缺人空岗`,
            `"${pName}" — Unstaffed On-Site Seat`,
          ),
          detail: L(
            '未指派可出勤驻场人员，本月无回款且口碑 -3',
            'No available staff on site — zero billing this month and Reputation -3',
          ),
          tone: 'warning',
        });
        reputation = clampMetric(reputation - 3);
      }

      const completed = proj.elapsedMonths >= proj.durationMonths;
      let kpiDelta = 0;
      let repDelta = 0;
      if (completed) {
        proj.progress = 100;
        const effectiveCompliance =
          compliance +
          proj.complianceShield +
          mods.baseComplianceShield +
          traitComplianceShield;
        const complianceGap = proj.complianceRequirement - effectiveCompliance;
        let compPenaltyNote = '';
        kpiDelta = Math.min(mods.projectKpiCap, proj.kpiReward);
        if (complianceGap > 0) {
          compliance = clampMetric(compliance - 5);
          const compKpiPenalty =
            proj.secretaryShieldActive || mods.projectComplianceNoKpiPenalty
              ? 0
              : 5;
          kpiDelta -= compKpiPenalty;
          compPenaltyNote = proj.secretaryShieldActive
            ? L(
                '；合规未达标扣合规 -5（书记规劝已豁免考核扣减）',
                '; compliance shortfall -5 (KPI penalty waived by Secretary\'s Counsel)',
              )
            : mods.projectComplianceNoKpiPenalty
              ? L(
                  '；合规未达标扣合规 -5（黑暗科技已豁免考核扣减）',
                  '; compliance shortfall -5 (KPI penalty waived by Dark Talent)',
                )
              : L(
                  '；合规未达标扣合规 -5、考核 -5',
                  '; compliance shortfall: Compliance -5, KPI -5',
                );
        }
        repDelta = proj.reputationReward + mods.completionExtraReputation;
        kpi = clampMetric(kpi + kpiDelta);
        reputation = clampMetric(reputation + repDelta);
        if (mods.completionArbitrageRate > 0) {
          const arbBonus = Math.max(
            2,
            Math.round(proj.totalBudget * mods.completionArbitrageRate),
          );
          otherRevenue = roundMoney(otherRevenue + arbBonus);
          addIncome(
            arbBonus,
            28,
            L(
              `《${proj.name}》公海赌王套利溢价`,
              `"${pName}" — High-Seas Arbitrage Bonus`,
            ),
            L(
              `【黑暗之路 · 公海赌王】生效：项目结项额外套利合同额 12%（+${arbBonus}万）！`,
              `[High-Seas Gambler] pocketed an extra 12% contract arbitrage (+${formatMoney(arbBonus, 'en')}) on close!`,
            ),
          );
        }
        stats.completedProjects += 1;
        completedTemplateSet.add(proj.templateId);
        if (isOutsourcedMgmt) stats.outsourcedMgmtCompleted += 1;
        else stats.inHouseCompleted += 1;
        if (proj.isInternal) {
          stats.internalProjectsCompleted += 1;
          internalCompletedThisQuarter += 1;
        }
        rewardTraineesOnCompletion();

        for (const sid of proj.assignedStaffIds) {
          const member = staffMap.get(sid);
          if (member) {
            member.assignedProjectId = null;
            member.status =
              member.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE';
          }
        }
        dailyLogs.push({
          day: 28,
          title: L(
            `《${proj.name}》驻场框架期满结项`,
            `"${pName}" — Staff-Aug Contract Completed`,
          ),
          detail: L(
            `人员全部归建！考核 ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}，口碑 +${repDelta}${compPenaltyNote}`,
            `All staff released back to bench! KPI ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}, Rep +${repDelta}${compPenaltyNote}`,
          ),
          tone: complianceGap > 0 ? 'warning' : 'milestone',
          projectId: proj.id,
          projectProgressAfter: 100,
        });
      } else {
        // 改为仅政府单次月起锁死已选人员（外包单不再锁死）
        if (locksStaff) {
          const lockedSet = new Set([
            ...proj.lockedStaffIds,
            ...proj.assignedStaffIds,
          ]);
          proj.lockedStaffIds = Array.from(lockedSet);
          for (const sid of proj.lockedStaffIds) {
            const member = staffMap.get(sid);
            if (member) member.status = 'LOCKED_OUTSOURCING';
          }
        }
        proj.activeBuffs = [];
        proj.bossRescuedThisTurn = false;
        nextProjects.push(proj);
      }

      projectSummaries.push({
        projectId: proj.id,
        projectName: pName,
        category: proj.category,
        deliveryMode: proj.deliveryMode,
        scaleTier: proj.scaleTier,
        progressBefore,
        progressAfter: proj.progress,
        completed,
        overdue: false,
        payoutCash: payout,
        subcontractCost: subCost,
        overdueFine: 0,
        kpiDelta,
        reputationDelta: repDelta,
        statusStamp: completed
          ? L('期满结项', 'COMPLETED')
          : L('月度结算', 'BILLED'),
      });
      return;
    }

    // 非外包类项目推进日志
    if (actualGain > 0) {
      dailyLogs.push({
        day: stepDayBase + 2,
        title: L(
          `《${proj.name}》阶段推进 +${actualGain}%`,
          `"${pName}" — Progress +${actualGain}%`,
        ),
        detail: est.hardGateBlocked
          ? L(
              `缺少硬门槛岗位导致受阻，当前总进度 ${proj.progress}%`,
              `Throttled by missing hard-gate role — total progress now ${proj.progress}%`,
            )
          : L(
              `${isOutsourcedMgmt ? '外包商交付统筹' : '自研团队联调'}推进，当前总进度 ${proj.progress}%`,
              `${isOutsourcedMgmt ? 'Subcontractor delivery' : 'In-house dev sprint'} advancing — total progress ${proj.progress}%`,
            ),
        tone: 'progress',
        projectId: proj.id,
        projectProgressAfter: proj.progress,
      });
    } else {
      dailyLogs.push({
        day: stepDayBase + 2,
        title: L(
          `《${proj.name}》本月停滞不前`,
          `"${pName}" — Stalled This Month`,
        ),
        detail:
          est.progressHint ??
          L(
            '未安排可出勤交付人员或被岗位硬门槛卡死，进度 0%',
            'No available staff assigned or blocked by hard role gate — 0% progress',
          ),
        tone: 'warning',
        projectId: proj.id,
        projectProgressAfter: proj.progress,
      });
    }

    // 5) 验收与逾期判定
    const completed = proj.progress >= 100;
    const overdue = !completed && proj.elapsedMonths >= proj.durationMonths;
    let payoutCash = 0;
    let subCost = 0;
    let overdueFine = 0;
    let kpiDelta = 0;
    let repDelta = 0;
    let statusStamp: string | undefined;

    if (completed) {
      const effectiveCompliance =
        compliance +
        proj.complianceShield +
        mods.baseComplianceShield +
        traitComplianceShield;
      const complianceGap = proj.complianceRequirement - effectiveCompliance;
      const acceptDay = 26 + (index % 2);
      completedTemplateSet.add(proj.templateId);
      rewardTraineesOnCompletion();

      if (proj.isGrayMarket) {
        // 😈 暗黑商人 L4A【腐蚀员工】恶魔卡片：无视一切合规/维度限制，完工不增加任何维度数值，但享 +20% 高额利润
        const alreadyEarlyPaid = Boolean(proj.earlyPaidAmount && proj.earlyPaidAmount > 0);
        if (alreadyEarlyPaid) {
          payoutCash = 0;
          dailyLogs.push({
            day: acceptDay,
            title: L(
              `😈《${proj.name}》灰产交付结项（已提前收款）`,
              `😈 "${pName}" — Shadow Op Closed (Pre-Paid)`,
            ),
            detail: proj.earlyPayClawbackTriggered
              ? L(
                  '此前逾期已全额扣回提前付款，本次收尾结项（不增任何维度）',
                  'Early payout was already clawed back on delay; closing out (zero metric gain)',
                )
              : L(
                  `已凭【大客户的礼品券】提前收款 ${proj.earlyPaidAmount}万，本次按期交付免重复入账（不增任何维度）`,
                  `Already pre-paid ${formatMoney(proj.earlyPaidAmount ?? 0, 'en')} via [VIP Gift Voucher]; delivered on time (zero metric gain)`,
                ),
            tone: 'milestone',
          });
          statusStamp = L('灰产结项', 'SHADOW CLOSED');
        } else {
          payoutCash = proj.totalBudget;
          inHouseProjectRevenue = roundMoney(inHouseProjectRevenue + payoutCash);
          addIncome(
            payoutCash,
            acceptDay,
            L(
              `😈《${proj.name}》黑灰产私活验收落袋`,
              `😈 "${pName}" — Shadow Op Cash Windfall`,
            ),
            L(
              `恶魔卡片无视一切合规与维度门槛，高额利润 +${payoutCash}万 直接入账！（不增加考核/合规/士气/口碑）`,
              `Devil Card bypassed all compliance gates — +${formatMoney(payoutCash, 'en')} straight to the vault! (Zero KPI/Compliance/Morale/Rep gain)`,
            ),
          );
          statusStamp = L('灰产落袋', 'SHADOW CASH');
        }
        kpiDelta = 0;
        repDelta = 0;
        if (mods.completionArbitrageRate > 0) {
          const arbBonus = Math.max(
            3,
            Math.round(proj.totalBudget * mods.completionArbitrageRate),
          );
          otherRevenue = roundMoney(otherRevenue + arbBonus);
          addIncome(
            arbBonus,
            acceptDay,
            L(
              `《${proj.name}》公海赌王套利溢价`,
              `"${pName}" — High-Seas Arbitrage Bonus`,
            ),
            L(
              `【黑暗之路 · 公海赌王】生效：项目完工额外套利合同额 12%（+${arbBonus}万）！`,
              `[High-Seas Gambler] pocketed an extra 12% contract arbitrage (+${formatMoney(arbBonus, 'en')}) on delivery!`,
            ),
          );
        }
        stats.completedProjects += 1;
        stats.inHouseCompleted += 1;
      } else if (proj.category === 'CYBERSECURITY' && complianceGap > 8) {
        const penaltyScale = proj.secretaryShieldActive ? 0.5 : 1.0;
        const penaltyComp = Math.max(5, Math.round(16 * penaltyScale));
        const penaltyRep = Math.round(8 * penaltyScale);
        // 书记的规劝或黑暗 L5B 完全豁免合规不足导致的考核扣减
        const penaltyKpi =
          proj.secretaryShieldActive || mods.projectComplianceNoKpiPenalty
            ? 0
            : 8;
        compliance = clampMetric(compliance - penaltyComp);
        reputation = clampMetric(reputation - penaltyRep);
        kpi = clampMetric(kpi - penaltyKpi);
        kpiDelta = -penaltyKpi;
        const rawCyberPayout = Math.round(
          proj.totalBudget * (proj.secretaryShieldActive ? 0.78 : 0.6),
        );
        let cyberTailNote = '';
        if (proj.clientType === 'GOVERNMENT') {
          payoutCash = roundMoney(rawCyberPayout * 0.9);
          const retention = roundMoney(rawCyberPayout - payoutCash);
          const rec: DeferredPayment = {
            id: `gov_ret_${proj.id}_m${settledTurn}`,
            projectName: pName,
            clientName: pClient,
            amount: retention,
            originalTurn: settledTurn,
            dueTurn: settledTurn + 3,
            delayMonths: 3,
            paymentKind: 'GOV_RETENTION',
            revenueBucket: isOutsourcedMgmt ? 'OUTSOURCED_MGMT' : 'IN_HOUSE',
          };
          nextPendingReceivables.push(rec);
          deferredPaymentsAdded.push(rec);
          cyberTailNote = L(
            `；政府单仅先回款九成，余下 10%（${retention}万）将于第 ${rec.dueTurn} 月支付`,
            `; gov deal pays 90% now, 10% retention (${formatMoney(retention, 'en')}) due Month ${rec.dueTurn}`,
          );
        } else {
          payoutCash = rawCyberPayout;
        }

        const cyberEarlyPaid = Boolean(proj.earlyPaidAmount && proj.earlyPaidAmount > 0);
        if (cyberEarlyPaid) {
          payoutCash = 0;
          dailyLogs.push({
            day: acceptDay,
            title: L(
              `《${proj.name}》测评整改扣款结项`,
              `"${pName}" — Security Audit Deduction`,
            ),
            detail: L(
              `安全红线未达标遭甲方扣分（合规 -${penaltyComp}，口碑 -${penaltyRep}${penaltyKpi > 0 ? `，考核 -${penaltyKpi}` : ''}）；本项目已通过【大客户的礼品券】提前回款，不再重复结算`,
              `Failed security baseline (Compliance -${penaltyComp}, Rep -${penaltyRep}${penaltyKpi > 0 ? `, KPI -${penaltyKpi}` : ''}); already pre-paid via [VIP Gift Voucher]`,
            ),
            tone: 'warning',
          });
        } else if (isOutsourcedMgmt) {
          outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + payoutCash);
          subCost = roundMoney(proj.totalBudget * costRate);
          subcontractCost = roundMoney(subcontractCost + subCost);
          addIncome(
            payoutCash,
            acceptDay,
            L(
              `《${proj.name}》测评整改扣款回款`,
              `"${pName}" — Reduced Payout (Security Findings)`,
            ),
            L(
              `安全红线未达标遭甲方扣款${proj.secretaryShieldActive ? '（书记规劝已豁免考核扣减、其余处罚减半）' : ''}，回款 +${payoutCash}万，合规 -${penaltyComp}${penaltyKpi > 0 ? `，考核 -${penaltyKpi}` : ''}${cyberTailNote}`,
              `Client penalized security shortfall${proj.secretaryShieldActive ? " (Secretary's Counsel waived KPI hit & halved penalties)" : ''}: collected +${formatMoney(payoutCash, 'en')}, Compliance -${penaltyComp}${penaltyKpi > 0 ? `, KPI -${penaltyKpi}` : ''}${cyberTailNote}`,
            ),
          );
          addExpense(
            subCost,
            acceptDay,
            L(
              `《${proj.name}》外包分包成本结算`,
              `"${pName}" — Subcontractor Settlement`,
            ),
            L(
              `需向分包商支付合同 ${costPct}% 成本 -${subCost}万`,
              `Paid ${costPct}% subcontractor cost: -${formatMoney(subCost, 'en')}`,
            ),
          );
        } else {
          inHouseProjectRevenue = roundMoney(inHouseProjectRevenue + payoutCash);
          addIncome(
            payoutCash,
            acceptDay,
            L(
              `《${proj.name}》测评整改扣款结算`,
              `"${pName}" — Reduced Payout (Security Findings)`,
            ),
            L(
              `安全合规红线未达标遭甲方扣款${proj.secretaryShieldActive ? '（书记规劝已豁免考核扣减、其余处罚减半）' : ''}，回款 +${payoutCash}万，合规 -${penaltyComp}，口碑 -${penaltyRep}${penaltyKpi > 0 ? `，考核 -${penaltyKpi}` : ''}${cyberTailNote}`,
              `Client penalized security shortfall${proj.secretaryShieldActive ? " (Secretary's Counsel waived KPI hit & halved penalties)" : ''}: collected +${formatMoney(payoutCash, 'en')}, Compliance -${penaltyComp}, Rep -${penaltyRep}${penaltyKpi > 0 ? `, KPI -${penaltyKpi}` : ''}${cyberTailNote}`,
            ),
          );
        }
        statusStamp = L('整改扣款', 'PENALIZED');
        stats.completedProjects += 1;
        if (isOutsourcedMgmt) {
          stats.outsourcedMgmtCompleted += 1;
        } else {
          stats.inHouseCompleted += 1;
          inHouseProductCounter += 1;
        }
      } else {
        let finalPayout = proj.totalBudget;
        let tailNote = L(
          '验收一次通过，全额回款到账！',
          'Passed acceptance on the first try — paid in full!',
        );
        if (
          !isOutsourcedMgmt &&
          proj.category === 'ELV' &&
          Math.random() < 0.22 &&
          !proj.vendorCouponApplied
        ) {
          finalPayout = Math.round(proj.totalBudget * 0.88);
          tailNote = L(
            '验收通过，甲方暂扣 12% 施工质保尾款',
            'Accepted, but client withheld 12% ELV warranty retention',
          );
        }
        payoutCash = finalPayout;
        // 通过项目单次加入的考核值上限（默认 15，王道 L5B 升至 20）
        const baseKpiGain = Math.min(mods.projectKpiCap, proj.kpiReward);
        let compKpiPenalty = 0;
        const complianceShortfall = complianceGap > 0;
        if (complianceShortfall) {
          // 所有项目合规未达标验收均扣减合规值 5；书记的规劝/黑暗 L5B 可豁免考核扣减
          compliance = clampMetric(compliance - 5);
          compKpiPenalty =
            proj.secretaryShieldActive || mods.projectComplianceNoKpiPenalty
              ? 0
              : 5;
          dailyLogs.push({
            day: acceptDay,
            title: L(
              `《${proj.name}》合规未达标验收提醒`,
              `"${pName}" — Compliance Shortfall at Sign-Off`,
            ),
            detail: proj.secretaryShieldActive
              ? L(
                  `要求合规 ${proj.complianceRequirement}（实达 ${effectiveCompliance}）：合规值 -5，已生效【书记的规劝】豁免考核扣减！`,
                  `Required ${proj.complianceRequirement} (actual ${effectiveCompliance}): Compliance -5; [Secretary's Counsel] waived KPI hit!`,
                )
              : mods.projectComplianceNoKpiPenalty
                ? L(
                    `要求合规 ${proj.complianceRequirement}（实达 ${effectiveCompliance}）：合规值 -5，已触发黑暗科技豁免考核扣减！`,
                    `Required ${proj.complianceRequirement} (actual ${effectiveCompliance}): Compliance -5; Dark Talent waived KPI hit!`,
                  )
                : L(
                    `要求合规 ${proj.complianceRequirement}（实达 ${effectiveCompliance}）：合规值 -5，内部考核 -5！`,
                    `Required ${proj.complianceRequirement} (actual ${effectiveCompliance}): Compliance -5, KPI -5!`,
                  ),
            tone: 'warning',
          });
        }
        kpiDelta = baseKpiGain - compKpiPenalty;
        repDelta = proj.reputationReward + mods.completionExtraReputation;
        kpi = clampMetric(kpi + kpiDelta);
        reputation = clampMetric(reputation + repDelta);
        // 完成项目后士气按规模分档增加：小单 +1，中单 +2，大单及超大单 +3
        const completionMoraleGain =
          proj.scaleTier === 'SMALL'
            ? 1
            : proj.scaleTier === 'MEDIUM'
              ? 2
              : 3;
        morale = clampMetric(morale + completionMoraleGain);

        const alreadyEarlyPaid = Boolean(proj.earlyPaidAmount && proj.earlyPaidAmount > 0);
        if (alreadyEarlyPaid) {
          payoutCash = 0;
          if (proj.earlyPayClawbackTriggered) {
            dailyLogs.push({
              day: acceptDay,
              title: L(
                `《${proj.name}》逾期收尾结项`,
                `"${pName}" — Late Delivery Close-Out`,
              ),
              detail: L(
                `项目最终完工（考核 ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}，口碑 +${repDelta}），但因原工期违约已全额扣回【大客户的礼品券】提前付款`,
                `Delivered at last (KPI ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}, Rep +${repDelta}), though [VIP Gift Voucher] early payment was clawed back on delay`,
              ),
              tone: 'warning',
            });
            statusStamp = L('违约结项', 'BREACHED');
          } else {
            dailyLogs.push({
              day: acceptDay,
              title: L(
                `《${proj.name}》按期交付 · 礼品券履约成功！`,
                `"${pName}" — Delivered On Time · VIP Voucher Fulfilled!`,
              ),
              detail: L(
                `已凭【大客户的礼品券】提前收款 ${proj.earlyPaidAmount}万，本次按期终验免重复入账并彻底规避延期风险（考核 ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}，口碑 +${repDelta}）`,
                `Pre-paid ${formatMoney(proj.earlyPaidAmount ?? 0, 'en')} via [VIP Gift Voucher]; delivered on schedule with zero delay risk (KPI ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}, Rep +${repDelta})`,
              ),
              tone: 'milestone',
            });
            statusStamp = L('提前款履约', 'PRE-PAID OK');
          }
          if (isOutsourcedMgmt) {
            stats.outsourcedMgmtCompleted += 1;
          } else {
            stats.inHouseCompleted += 1;
            inHouseProductCounter += 1;
          }
        } else if (isOutsourcedMgmt) {
          subCost = roundMoney(payoutCash * costRate);
          subcontractCost = roundMoney(subcontractCost + subCost);
          const netMargin = roundMoney(payoutCash - subCost);
          const enterpriseDelayed =
            proj.clientType === 'ENTERPRISE' &&
            Math.random() < 0.35 * mods.enterpriseDelayMultiplier;

          if (enterpriseDelayed) {
            const delayMonths = randInt(1, 3);
            const rec: DeferredPayment = {
              id: `def_${proj.id}_m${settledTurn}`,
              projectName: pName,
              clientName: pClient,
              amount: payoutCash,
              originalTurn: settledTurn,
              dueTurn: settledTurn + delayMonths,
              delayMonths,
              paymentKind: 'ENTERPRISE_DELAY',
              revenueBucket: 'OUTSOURCED_MGMT',
            };
            nextPendingReceivables.push(rec);
            deferredPaymentsAdded.push(rec);
            dailyLogs.push({
              day: acceptDay,
              title: L(
                `《${proj.name}》企业甲方延期付款！`,
                `"${pName}" — Corporate Client Delayed Payment!`,
              ),
              detail: L(
                `项目已通过验收，但商业企客资金审批延期 ${delayMonths} 个月，应收款 ${payoutCash}万 将于第 ${rec.dueTurn} 月到账`,
                `Sign-off passed, but corporate AP delayed payment by ${delayMonths} mo — ${formatMoney(payoutCash, 'en')} due Month ${rec.dueTurn}`,
              ),
              tone: 'warning',
            });
            addExpense(
              subCost,
              acceptDay,
              L(
                `《${proj.name}》外包分包成本结算 (${costPct}%)`,
                `"${pName}" — Subcontractor Settlement (${costPct}%)`,
              ),
              L(
                `需先行向分包商结清成本 -${subCost}万`,
                `Must pay subcontractor upfront: -${formatMoney(subCost, 'en')}`,
              ),
            );
            payoutCash = 0;
            statusStamp = L(`延期${delayMonths}月回款`, `DELAYED ${delayMonths}M`);
          } else {
            let immediateCash = payoutCash;
            let govRetentionNote = '';
            if (proj.clientType === 'GOVERNMENT') {
              immediateCash = roundMoney(payoutCash * 0.9);
              const retention = roundMoney(payoutCash - immediateCash);
              const rec: DeferredPayment = {
                id: `gov_ret_${proj.id}_m${settledTurn}`,
                projectName: pName,
                clientName: pClient,
                amount: retention,
                originalTurn: settledTurn,
                dueTurn: settledTurn + 3,
                delayMonths: 3,
                paymentKind: 'GOV_RETENTION',
                revenueBucket: 'OUTSOURCED_MGMT',
              };
              nextPendingReceivables.push(rec);
              deferredPaymentsAdded.push(rec);
              govRetentionNote = L(
                `（政府单先回九成，余下 10% 尾款 ${retention}万 于第 ${rec.dueTurn} 月支付）`,
                ` (Gov deal pays 90% now; 10% retention ${formatMoney(retention, 'en')} due Month ${rec.dueTurn})`,
              );
            }
            payoutCash = immediateCash;
            outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + immediateCash);
            addIncome(
              immediateCash,
              acceptDay,
              L(
                `《${proj.name}》外包管理终验回款`,
                `"${pName}" — Outsourced Delivery Sign-Off`,
              ),
              L(
                `合同款到账 +${immediateCash}万${govRetentionNote}（考核 ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}，口碑 +${repDelta}）`,
                `Collected +${formatMoney(immediateCash, 'en')}${govRetentionNote} (KPI ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}, Rep +${repDelta})`,
              ),
            );
            addExpense(
              subCost,
              acceptDay,
              L(
                `《${proj.name}》外包分包成本结算 (${costPct}%)`,
                `"${pName}" — Subcontractor Settlement (${costPct}%)`,
              ),
              L(
                `扣除分包采购与实施成本 -${subCost}万${
                  totalOutDiscount > 0
                    ? `（含招采/生态/接待降本 ${Math.round(totalOutDiscount * 100)}%）`
                    : ''
                }，本项目总毛利 +${netMargin}万（${marginPct}%）`,
                `Subcontracting cost -${formatMoney(subCost, 'en')}${
                  totalOutDiscount > 0
                    ? ` (incl. ${Math.round(totalOutDiscount * 100)}% procurement/partner discount)`
                    : ''
                }; gross profit +${formatMoney(netMargin, 'en')} (${marginPct}%)`,
              ),
            );
            statusStamp =
              proj.clientType === 'GOVERNMENT'
                ? L(`政府回9成(${marginPct}%利)`, `GOV 90% (${marginPct}%)`)
                : L(`外包验收(${marginPct}%利)`, `SIGNED (${marginPct}%)`);
          }
          stats.outsourcedMgmtCompleted += 1;
        } else {
          const enterpriseDelayed =
            proj.clientType === 'ENTERPRISE' &&
            Math.random() < 0.35 * mods.enterpriseDelayMultiplier;
          if (enterpriseDelayed) {
            const delayMonths = randInt(1, 3);
            const rec: DeferredPayment = {
              id: `def_${proj.id}_m${settledTurn}`,
              projectName: pName,
              clientName: pClient,
              amount: payoutCash,
              originalTurn: settledTurn,
              dueTurn: settledTurn + delayMonths,
              delayMonths,
              paymentKind: 'ENTERPRISE_DELAY',
              revenueBucket: 'IN_HOUSE',
            };
            nextPendingReceivables.push(rec);
            deferredPaymentsAdded.push(rec);
            dailyLogs.push({
              day: acceptDay,
              title: L(
                `《${proj.name}》企业甲方延期付款！`,
                `"${pName}" — Corporate Client Delayed Payment!`,
              ),
              detail: L(
                `自研终验通过（口碑 +${repDelta}），但企业财务流程卡壳，货款 ${payoutCash}万 将延期 ${delayMonths} 个月于第 ${rec.dueTurn} 月到账！`,
                `In-house delivery accepted (Rep +${repDelta}), but client AP stalled — ${formatMoney(payoutCash, 'en')} delayed ${delayMonths} mo (due Month ${rec.dueTurn})!`,
              ),
              tone: 'warning',
            });
            payoutCash = 0;
            statusStamp = L(`延期${delayMonths}月回款`, `DELAYED ${delayMonths}M`);
          } else {
            let immediateCash = payoutCash;
            let govRetentionNote = '';
            if (proj.clientType === 'GOVERNMENT') {
              immediateCash = roundMoney(payoutCash * 0.9);
              const retention = roundMoney(payoutCash - immediateCash);
              const rec: DeferredPayment = {
                id: `gov_ret_${proj.id}_m${settledTurn}`,
                projectName: pName,
                clientName: pClient,
                amount: retention,
                originalTurn: settledTurn,
                dueTurn: settledTurn + 3,
                delayMonths: 3,
                paymentKind: 'GOV_RETENTION',
                revenueBucket: 'IN_HOUSE',
              };
              nextPendingReceivables.push(rec);
              deferredPaymentsAdded.push(rec);
              govRetentionNote = L(
                `（政府单仅回款九成，余下 10% 尾款 ${retention}万 将于 3 个月后第 ${rec.dueTurn} 月支付）`,
                ` (Gov deal pays 90% now; 10% retention ${formatMoney(retention, 'en')} due in 3 mo, Month ${rec.dueTurn})`,
              );
            }
            payoutCash = immediateCash;
            inHouseProjectRevenue = roundMoney(inHouseProjectRevenue + immediateCash);
            addIncome(
              immediateCash,
              acceptDay,
              L(
                `《${proj.name}》自研终验回款`,
                `"${pName}" — In-House Delivery Sign-Off`,
              ),
              L(
                `${tailNote} +${immediateCash}万${govRetentionNote}，考核 ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}，口碑 +${repDelta}`,
                `${tailNote} +${formatMoney(immediateCash, 'en')}${govRetentionNote} — KPI ${kpiDelta >= 0 ? '+' : ''}${kpiDelta}, Rep +${repDelta}`,
              ),
            );
            statusStamp =
              proj.clientType === 'GOVERNMENT'
                ? L('政府回9成', 'GOV 90%')
                : L('自研验收', 'DELIVERED');
          }
          stats.inHouseCompleted += 1;
          inHouseProductCounter += 1;
        }

        if (hasFdeComplianceGuardian) {
          compliance = clampMetric(compliance + 2);
          fdePassiveTriggers.push(
            L(
              `【规范代码洁癖】《${proj.name}》验收合规 +2`,
              `[Clean-Code Guardian] "${pName}" sign-off Compliance +2`,
            ),
          );
        }
        if (hasFdeClientCharmer) {
          reputation = clampMetric(reputation + 1);
          kpi = clampMetric(kpi + 1);
          fdePassiveTriggers.push(
            L(
              `【甲方定心丸】《${proj.name}》验收口碑 +1、考核 +1`,
              `[Client Whisperer] "${pName}" sign-off Reputation +1, KPI +1`,
            ),
          );
        }

        if (mods.completionArbitrageRate > 0) {
          const arbBonus = Math.max(
            3,
            Math.round(proj.totalBudget * mods.completionArbitrageRate),
          );
          otherRevenue = roundMoney(otherRevenue + arbBonus);
          addIncome(
            arbBonus,
            acceptDay,
            L(
              `《${proj.name}》公海赌王套利溢价`,
              `"${pName}" — High-Seas Arbitrage Bonus`,
            ),
            L(
              `【黑暗之路 · 公海赌王】生效：项目完工额外套利合同额 12%（+${arbBonus}万）！`,
              `[High-Seas Gambler] pocketed an extra 12% contract arbitrage (+${formatMoney(arbBonus, 'en')}) on delivery!`,
            ),
          );
        }

        stats.completedProjects += 1;
        if (proj.isInternal) {
          stats.internalProjectsCompleted += 1;
          internalCompletedThisQuarter += 1;
        }
      }

      // 每完成 3（王道 L4B 为 2）单自研项目，自动沉淀 1-2 份【自研产品化资产包】（受同类上限 3 限制）
      while (inHouseProductCounter >= mods.productizationThreshold) {
        inHouseProductCounter -= mods.productizationThreshold;
        const charges = Math.random() < 0.5 ? 1 : 2;
        const currentQty = nextInventory.PRODUCTIZATION_KIT ?? 0;
        const actualAdded = Math.max(0, Math.min(MAX_BUFF_STACK - currentQty, charges));
        nextInventory.PRODUCTIZATION_KIT = currentQty + actualAdded;
        productizationAwardedCount += actualAdded;
        dailyLogs.push({
          day: 29,
          title: L(
            `自研产品化突破！获得【自研产品化资产包】×${actualAdded}`,
            `In-House Productization! Gained [Productization Asset Kit] ×${actualAdded}`,
          ),
          detail:
            actualAdded > 0
              ? L(
                  `每完成 ${mods.productizationThreshold} 个自研项目自动沉淀通用组件库，自研项目进度 +${mods.productizationProgressBonus}%（库存上限 3）`,
                  `Every ${mods.productizationThreshold} in-house deliveries distill reusable modules (+${mods.productizationProgressBonus}% in-house progress; max stack 3)`,
                )
              : L(
                  '自研产品化资产包库存已满（上限 3 份），请尽快投入使用',
                  'Productization Asset Kit inventory is full (max 3) — deploy them soon!',
                ),
          tone: 'milestone',
        });
      }

      for (const sid of proj.assignedStaffIds) {
        const member = staffMap.get(sid);
        if (member) {
          member.assignedProjectId = null;
          member.status =
            member.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE';
        }
      }
    } else if (overdue) {
      // 运营大师 L5B【大客户的礼品券】对赌违约检查：原本交付周期过后仍未完工 → 全额扣回提前付款，并清除提前收款标记以便后续正常完工回款
      if (
        proj.earlyPaidAmount &&
        proj.earlyPaidAmount > 0 &&
        !proj.earlyPayClawbackTriggered
      ) {
        const clawback = proj.earlyPaidAmount;
        proj.earlyPayClawbackTriggered = true;
        proj.earlyPaidAmount = 0;
        overdueFine = roundMoney(overdueFine + clawback);
        fineAndAuditExpense = roundMoney(fineAndAuditExpense + clawback);
        stats.totalOverdueFines = roundMoney(stats.totalOverdueFines + clawback);
        addExpense(
          clawback,
          26,
          L(
            `⚠️《${proj.name}》礼品券对赌违约 · 全额扣款！`,
            `⚠️ "${pName}" — VIP Voucher Breach · Full Clawback!`,
          ),
          L(
            `使用【大客户的礼品券】提前收款 ${clawback}万，但原交付周期（${proj.durationMonths}月）已过仍未完工，甲方按约全额扣回 -${clawback}万！（后续完工将按原合同正常结算回款）`,
            `Pre-paid ${formatMoney(clawback, 'en')} via [VIP Gift Voucher], but missed the ${proj.durationMonths}-mo deadline — client clawed back -${formatMoney(clawback, 'en')}! (Normal payout applies upon eventual delivery)`,
          ),
        );
      }
      const overdueMonths = proj.elapsedMonths - proj.durationMonths;
      const breachThreshold = 1 + (proj.isLargeOrder ? mods.overdueExtraGraceMonths : 0);
      if (overdueMonths >= breachThreshold) {
        const breachRatio = proj.isLargeOrder ? 0.2 : 0.12;
        const breachPenalty = Math.round(proj.totalBudget * breachRatio);
        overdueFine = breachPenalty;
        fineAndAuditExpense = roundMoney(fineAndAuditExpense + breachPenalty);
        stats.totalOverdueFines = roundMoney(stats.totalOverdueFines + breachPenalty);

        addExpense(
          breachPenalty,
          28,
          L(
            `《${proj.name}》严重逾期遭甲方解约`,
            `"${pName}" — Terminated for Severe Overdue`,
          ),
          L(
            `${proj.isLargeOrder ? '大单违约重罚！' : ''}支付解约违约金 -${breachPenalty}万，考核 -12，口碑 -10`,
            `${proj.isLargeOrder ? 'Heavy mega-deal penalty! ' : ''}Paid termination fee -${formatMoney(breachPenalty, 'en')}, KPI -12, Rep -10`,
          ),
        );
        kpi = clampMetric(kpi - 12);
        reputation = clampMetric(reputation - 10);
        morale = clampMetric(morale - 8);
        stats.failedOrOverdueProjects += 1;
        statusStamp = L('逾期解约', 'TERMINATED');

        for (const sid of proj.assignedStaffIds) {
          const member = staffMap.get(sid);
          if (member) {
            member.assignedProjectId = null;
            member.status =
              member.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE';
          }
        }
      } else {
        if (proj.isLargeOrder) {
          const fineRate = proj.scaleTier === 'MEGA' ? 0.15 : 0.12;
          overdueFine = Math.round(proj.totalBudget * fineRate);
          fineAndAuditExpense = roundMoney(fineAndAuditExpense + overdueFine);
          stats.totalOverdueFines = roundMoney(stats.totalOverdueFines + overdueFine);
          kpi = clampMetric(kpi - 6);
          reputation = clampMetric(reputation - 6);
          addExpense(
            overdueFine,
            27,
            L(
              `《${proj.name}》大单逾期违约罚款！`,
              `"${pName}" — Major Contract Overdue Fine!`,
            ),
            L(
              `合同额 ${proj.totalBudget}万 未按期交付，甲方按 ${Math.round(fineRate * 100)}% 罚没 -${overdueFine}万（考核 -6，口碑 -6）`,
              `Missed deadline on ${formatMoney(proj.totalBudget, 'en')} contract — client fined ${Math.round(fineRate * 100)}% (-${formatMoney(overdueFine, 'en')}; KPI -6, Rep -6)`,
            ),
          );
          statusStamp = L(
            `逾期罚${overdueFine}万`,
            `FINED ${formatMoney(overdueFine, 'en')}`,
          );
        } else {
          kpi = clampMetric(kpi - 5);
          reputation = clampMetric(reputation - 4);
          dailyLogs.push({
            day: 27,
            title: L(
              `《${proj.name}》工期逾期警告！`,
              `"${pName}" — Overdue Warning!`,
            ),
            detail: L(
              '未按期完工，考核 -5、口碑 -4，下月若仍未完工将被强行解约',
              'Missed deadline: KPI -5, Rep -4. Fail again next month and the client will terminate!',
            ),
            tone: 'warning',
            projectId: proj.id,
            projectProgressAfter: proj.progress,
          });
          statusStamp = L('逾期预警', 'OVERDUE');
        }
        if (locksStaff) {
          const lockedSet = new Set([
            ...proj.lockedStaffIds,
            ...proj.assignedStaffIds,
          ]);
          proj.lockedStaffIds = Array.from(lockedSet);
          for (const sid of proj.lockedStaffIds) {
            const member = staffMap.get(sid);
            if (member) member.status = 'LOCKED_OUTSOURCING';
          }
        }
        proj.activeBuffs = [];
        proj.bossRescuedThisTurn = false;
        nextProjects.push(proj);
      }
    } else {
      if (locksStaff) {
        const lockedSet = new Set([
          ...proj.lockedStaffIds,
          ...proj.assignedStaffIds,
        ]);
        proj.lockedStaffIds = Array.from(lockedSet);
        for (const sid of proj.lockedStaffIds) {
          const member = staffMap.get(sid);
          if (member) member.status = 'LOCKED_OUTSOURCING';
        }
      }
      proj.activeBuffs = [];
      proj.bossRescuedThisTurn = false;
      nextProjects.push(proj);
    }

    projectSummaries.push({
      projectId: proj.id,
      projectName: pName,
      category: proj.category,
      deliveryMode: proj.deliveryMode,
      scaleTier: proj.scaleTier,
      progressBefore,
      progressAfter: proj.progress,
      completed,
      overdue,
      payoutCash,
      subcontractCost: subCost,
      overdueFine,
      kpiDelta,
      reputationDelta: repDelta,
      statusStamp,
    });
  });

  // 统一结算在岗项目员工词条带来的月度士气影响（全公司单月封顶 [-2, +3]）
  const clampedTraitMorale = Math.max(-2, Math.min(3, traitMoraleRawDelta));
  if (clampedTraitMorale !== 0) {
    morale = clampMetric(morale + clampedTraitMorale);
    dailyLogs.push({
      day: 14,
      title:
        clampedTraitMorale > 0
          ? L('项目组骨干词条提振团队氛围', 'Active Staff Traits Boosted Team Morale')
          : L('项目组高强度内卷略微拉低士气', 'Intense Crunch Trait Weighed on Morale'),
      detail: L(
        `在岗项目成员词条生效（${traitMoraleContributors.join('、')}），团队士气 ${clampedTraitMorale > 0 ? '+' : ''}${clampedTraitMorale}`,
        `Active project staff traits (${traitMoraleContributors.join(', ')}): Team Morale ${clampedTraitMorale > 0 ? '+' : ''}${clampedTraitMorale}`,
      ),
      tone: clampedTraitMorale > 0 ? 'milestone' : 'warning',
    });
  }

  // === Day 15: 发薪日 ===
  const basePayroll = roundMoney(
    staffList.reduce((sum, s) => sum + s.monthlySalary, 0),
  );
  const corruptExtraPayroll =
    mods.corruptStaffPayrollSurcharge > 0
      ? roundMoney(basePayroll * mods.corruptStaffPayrollSurcharge)
      : 0;
  const totalPayroll = roundMoney(basePayroll + corruptExtraPayroll);
  if (totalPayroll > 0) {
    payrollExpense = roundMoney(payrollExpense + totalPayroll);
    addExpense(
      totalPayroll,
      15,
      corruptExtraPayroll > 0
        ? L(
            '发薪日！全员薪酬 + 腐蚀封口津贴',
            'Payday! Payroll + Hush-Money Surcharge',
          )
        : L('发薪日！支付全员薪酬', 'Payday! Monthly Staff Payroll'),
      corruptExtraPayroll > 0
        ? L(
            `本月在职 ${staffList.length} 人，基础薪酬 ${basePayroll}万 +【腐蚀员工】额外 ${Math.round(mods.corruptStaffPayrollSurcharge * 100)}% 封口费 ${corruptExtraPayroll}万，合计 -${totalPayroll}万`,
            `${staffList.length} staff: base payroll ${formatMoney(basePayroll, 'en')} + ${Math.round(mods.corruptStaffPayrollSurcharge * 100)}% [Corrupt Staff] hush surcharge ${formatMoney(corruptExtraPayroll, 'en')} = -${formatMoney(totalPayroll, 'en')}`,
          )
        : L(
            `本月在职 ${staffList.length} 人，实发工资与福利合计 -${totalPayroll}万`,
            `${staffList.length} active staff — total payroll & benefits paid: -${formatMoney(totalPayroll, 'en')}`,
          ),
    );
  }

  // === Day 19-21: 空闲人员不再产生任何维度数值增加或减少隐患 ===
  const pmoClearedRiskTitle: string | undefined = undefined;
  const secMitigatedRiskTitle: string | undefined = undefined;
  const finComplianceNote: string | undefined = undefined;

  // === Day 22: FDE 培养毕业 ===
  const graduatedFdeNames: string[] = [];
  staffList = staffList.map((member) => {
    if (member.status === 'TRAINING_FDE' && member.fdeTrainingRemaining > 0) {
      const left = member.fdeTrainingRemaining - 1;
      if (left <= 0) {
        graduatedFdeNames.push(member.name);
        stats.fdeCultivatedCount += 1;
        hrEvents.push({
          id: `hr_fde_grad_${member.id}_${settledTurn}`,
          staffName: member.name,
          role: 'FDE',
          kind: 'FDE_GRADUATED',
          title: L(
            `🌟 SSR 金卡诞生：${member.name} 晋升 FDE！`,
            `🌟 SSR Gold Card Born: ${member.name} Promoted to FDE!`,
          ),
          detail: L(
            '3 回合内部培养圆满毕业，全能交付效率 +30%（能力上限 150，6 个月后将启动市场调薪评估）',
            'Graduated from 3-month FDE bootcamp! Full-stack delivery +30% (150 eff cap; market raise review in 6 months)',
          ),
          tone: 'celebration',
        });
        return {
          ...member,
          role: 'FDE',
          tier: 'ACE',
          monthlySalary: roundMoney(Math.min(5.2, member.monthlySalary + 0.9)),
          efficiency: Math.min(mods.fdeEffCap, Math.max(136, member.efficiency + 18)),
          loyalty: 95,
          hasFdePotential: false,
          fdeTrainingRemaining: 0,
          fdeActivatedTurn: settledTurn,
          nextRaiseDemandTurn: settledTurn + 6,
          raiseRefusalCount: 0,
          status: member.assignedProjectId ? 'ASSIGNED' : 'IDLE',
          traits: [getGraduatedFdeTrait()],
          fdeSkill: rollFdePassiveSkill(),
        };
      }
      return { ...member, fdeTrainingRemaining: left };
    }
    return member;
  });

  if (graduatedFdeNames.length > 0) {
    const gradMoraleGain = graduatedFdeNames.length * 2;
    morale = clampMetric(morale + gradMoraleGain);
    dailyLogs.push({
      day: 22,
      title: L(
        `SSR 金卡诞生！${graduatedFdeNames.join('、')} 晋升 FDE`,
        `SSR Gold Card! ${graduatedFdeNames.join(', ')} Graduated as FDE`,
      ),
      detail: L(
        `3 回合内部培养圆满毕业，全能交付效率 +30% 且自带高忠诚度！（士气 +${gradMoraleGain}）`,
        `3-month internal FDE training complete — +30% all-round efficiency and high loyalty! (Morale +${gradMoraleGain})`,
      ),
      tone: 'milestone',
    });
  }

  // === Day 23: 员工月度随机动态（负面事件 / 0.1% 中六合彩 / 150+ 挖角 / FDE 6个月加薪） ===
  // 1) 递减既有负面状态剩余月份
  staffList = staffList.map((s) => {
    if (!s.activeDebuff) return s;
    const rem = s.activeDebuff.remainingMonths - 1;
    return {
      ...s,
      activeDebuff: rem > 0 ? { ...s.activeDebuff, remainingMonths: rem } : null,
    };
  });

  let lotteryWinnerPopup: MonthlyReport['lotteryWinnerPopup'];
  const departedIds = new Set<string>();

  for (const s of staffList) {
    const tenure = settledTurn - s.hiredTurn;
    const starterProtected = isStarterStaff(s) && morale > 0;
    if (tenure >= 3) {
      // 0.1% 概率中六合彩头奖离职（无视士气 >= 90，无视锁定；初始五位元老士气归零前绝不离职）
      if (!starterProtected && !lotteryWinnerPopup && Math.random() < 0.001) {
        departedIds.add(s.id);
        stats.lotteryWinnersCount += 1;
        lotteryWinnerPopup = {
          staffName: s.name,
          role: s.role,
          prizeText: L(
            '香港六合彩金多宝头奖 HK$ 4,800 万',
            'HK Mark Six Snowball Jackpot (HK$48M)',
          ),
          dismissed: false,
        };
        hrEvents.push({
          id: `hr_lottery_${s.id}_${settledTurn}`,
          staffName: s.name,
          role: s.role,
          kind: 'LOTTERY_JACKPOT',
          title: L(
            `🎰 惊天喜讯！${s.name} 中六合彩头奖火速裸辞！`,
            `🎰 Jackpot Miracle! ${s.name} Won Mark Six & Quit on the Spot!`,
          ),
          detail: L(
            `${s.name}（${getStaffRoleLocalized(s.role, 'zh').label}）昨夜中了香港六合彩头奖，今早开着跑车来请全公司喝完奶茶后优雅离职！`,
            `${s.name} (${getStaffRoleLocalized(s.role, 'en').label}) hit the Mark Six jackpot last night, rolled up in a sports car to buy everyone milk tea, and resigned gracefully!`,
          ),
          tone: 'celebration',
        });
        dailyLogs.push({
          day: 23,
          title: L(
            `🎰 ${s.name} 中六合彩头奖离职！`,
            `🎰 ${s.name} Won Mark Six Jackpot & Retired!`,
          ),
          detail: L(
            '0.1% 奇迹降临！全公司沾喜气（士气 +4），该同事已潇洒退休',
            '0.1% miracle! Good vibes spread across the office (Morale +4) as they sail off into retirement.',
          ),
          tone: 'milestone',
        });
        morale = clampMetric(morale + 4);
        continue;
      }

      // 5%-10% 概率触发负面事件（每名员工每年最多 1 次；英雄 L3B 概率减半）
      if (
        !s.activeDebuff &&
        s.lastNegativeEventYear !== currentFiscalYear &&
        Math.random() < 0.075 * mods.staffNegEventMultiplier
      ) {
        s.lastNegativeEventYear = currentFiscalYear;
        const kindRoll = Math.random();
        if (kindRoll < 0.36) {
          const months = randInt(1, 3);
          s.activeDebuff = {
            type: 'GOSSIP',
            label: L('茶水间传闲话', 'Pantry Gossip'),
            remainingMonths: months,
          };
          hrEvents.push({
            id: `hr_gossip_${s.id}_${settledTurn}`,
            staffName: s.name,
            role: s.role,
            kind: 'GOSSIP',
            title: L(
              `🗣️ ${s.name} 陷入茶水间传闲话`,
              `🗣️ ${s.name} Caught Spreading Pantry Gossip`,
            ),
            detail: L(
              `未来 ${months} 个月内将持续散播小道消息，每月降低公司士气 -2`,
              `Will spread office rumors for the next ${months} mo (Morale -2/mo)`,
            ),
            tone: 'warning',
          });
        } else if (kindRoll < 0.72) {
          const months = randInt(1, 6);
          s.activeDebuff = {
            type: 'SLACKING',
            label: L('怠工摸鱼', 'Quiet Quitting'),
            remainingMonths: months,
          };
          hrEvents.push({
            id: `hr_slack_${s.id}_${settledTurn}`,
            staffName: s.name,
            role: s.role,
            kind: 'SLACKING',
            title: L(
              `🐟 ${s.name} 进入怠工摸鱼状态`,
              `🐟 ${s.name} Entered Quiet-Quitting Mode`,
            ),
            detail: L(
              `未来 ${months} 个月内自身工作效率降低 30%（带薪刷手机中）`,
              `Personal efficiency -30% for the next ${months} mo (scrolling on company time)`,
            ),
            tone: 'warning',
          });
        } else {
          s.activeDebuff = {
            type: 'SICK_LEAVE',
            label: L('请病假休养', 'Sick Leave'),
            remainingMonths: 1,
          };
          hrEvents.push({
            id: `hr_sick_${s.id}_${settledTurn}`,
            staffName: s.name,
            role: s.role,
            kind: 'SICK_LEAVE',
            title: L(
              `🤒 ${s.name} 突发身体不适请病假`,
              `🤒 ${s.name} Took Medical Sick Leave`,
            ),
            detail: L(
              '下个月将休病假一整月无法参与项目交付或后台巡检',
              'Out on sick leave for the entire next month — unavailable for project delivery',
            ),
            tone: 'warning',
          });
        }
      }
    }

    // 能力值 >= 150 的大牛：每年最多 1 次被外部公司挖角（即便锁在项目里也可被挖走！但士气 >= 90 时免疫）
    if (
      !departedIds.has(s.id) &&
      s.efficiency >= 150 &&
      s.lastPoachAttemptYear !== currentFiscalYear &&
      staffList.length - departedIds.size > 1 &&
      Math.random() < 0.16
    ) {
      s.lastPoachAttemptYear = currentFiscalYear;
      if (starterProtected) {
        hrEvents.push({
          id: `hr_poach_block_starter_${s.id}_${settledTurn}`,
          staffName: s.name,
          role: s.role,
          kind: 'POACH_BLOCKED_MORALE',
          title: L(
            `🛡️ 高薪挖角未遂！创始元老 ${s.name} 坚守阵地`,
            `🛡️ Poaching Blocked! Founding Veteran ${s.name} Held the Line`,
          ),
          detail: L(
            `外部猎头开出高薪撬墙角，但创始元老 ${s.name} 与公司共进退（士气归零前绝不离职），果断回绝了 Offer！`,
            `Headhunters dangled a fat offer, but founding veteran ${s.name} stands loyal until Morale hits 0 and turned them down flat!`,
          ),
          tone: 'positive',
        });
      } else if (morale >= mods.moraleQuitShieldThreshold) {
        hrEvents.push({
          id: `hr_poach_block_${s.id}_${settledTurn}`,
          staffName: s.name,
          role: s.role,
          kind: 'POACH_BLOCKED_MORALE',
          title: L(
            `🛡️ 高薪挖角未遂！${s.name} 婉拒猎头留守`,
            `🛡️ Poaching Deflected! ${s.name} Declined Rival Offer`,
          ),
          detail: L(
            `外部大厂开出高薪撬墙角，但因公司士气高达 ${morale}（≥${mods.moraleQuitShieldThreshold}），${s.name} 果断拒绝并表态愿与公司共进退！`,
            `Big Tech tried to poach ${s.name}, but with company Morale at ${morale} (≥${mods.moraleQuitShieldThreshold}), they stayed loyal!`,
          ),
          tone: 'positive',
        });
      } else {
        departedIds.add(s.id);
        stats.poachedCount += 1;
        hrEvents.push({
          id: `hr_poached_${s.id}_${settledTurn}`,
          staffName: s.name,
          role: s.role,
          kind: 'POACHED',
          title: L(
            `💸 核心王牌被挖角：${s.name}（能力 ${s.efficiency}）跳槽离职！`,
            `💸 Star Poached: ${s.name} (Eff ${s.efficiency}) Jumped Ship!`,
          ),
          detail: L(
            '外部竞争对手给出难以拒绝的高薪 Offer，即便身在项目一线仍选择跳槽离开！',
            'A rival made an offer too lucrative to refuse — they left mid-project!',
          ),
          tone: 'danger',
        });
        dailyLogs.push({
          day: 23,
          title: L(
            `大牛 ${s.name} 被外部高薪挖角离职！`,
            `Ace ${s.name} Poached by a Rival!`,
          ),
          detail: L(
            `能力值 ${s.efficiency} 引来猎头围猎（维持士气 ≥90 可免疫挖角）`,
            `Eff ${s.efficiency} drew headhunter attention (keep Morale ≥90 for poaching immunity)`,
          ),
          tone: 'warning',
        });
      }
    }
  }

  // 移除中彩票或被挖角的员工，并清理其项目占用（含锁定列表）
  if (departedIds.size > 0) {
    staffList = staffList.filter((s) => !departedIds.has(s.id));
    for (const proj of nextProjects) {
      proj.assignedStaffIds = proj.assignedStaffIds.filter(
        (id) => !departedIds.has(id),
      );
      proj.lockedStaffIds = proj.lockedStaffIds.filter(
        (id) => !departedIds.has(id),
      );
    }
  }

  // 生成 FDE 入职/晋升满 6 个月的加薪诉求（至少 +20%；终局第 24 月不再生成新的 6 个月调薪诉求）
  if (settledTurn < state.maxTurns) {
    for (const s of staffList) {
      if (
        s.role === 'FDE' &&
        s.nextRaiseDemandTurn &&
        settledTurn >= s.nextRaiseDemandTurn
      ) {
        const raisePct = randInt(20, 28);
        const proposedSalary = roundMoney(s.monthlySalary * (1 + raisePct / 100));
        fdeRaiseRequests.push({
          id: `raise_${s.id}_${settledTurn}`,
          staffId: s.id,
          staffName: s.name,
          avatarIndex: s.avatarIndex,
          currentSalary: s.monthlySalary,
          raisePct,
          proposedSalary,
          refusalCountBefore: s.raiseRefusalCount,
          status: 'PENDING',
        });
      }
    }
  }

  // === Day 25: 士气 < 20 触发离职潮（初始五位元老在士气降到 0 之前不会离职） ===
  const attritionStaffNames: string[] = [];
  if (morale < 20 && staffList.length > 1) {
    const candidates = staffList
      .filter(
        (s) =>
          s.status !== 'LOCKED_OUTSOURCING' &&
          !(isStarterStaff(s) && morale > 0) &&
          (morale <= 0 || s.loyalty < 90),
      )
      .sort((a, b) => a.loyalty - b.loyalty);
    const leaveCount = Math.min(candidates.length, morale < 10 ? 2 : 1);
    const leavers = candidates.slice(0, leaveCount);
    const leaverIds = new Set(leavers.map((l) => l.id));

    for (const l of leavers) {
      attritionStaffNames.push(
        `${l.name}(${getStaffRoleLocalized(l.role, getLanguage()).label})`,
      );
      hrEvents.push({
        id: `hr_attrition_${l.id}_${settledTurn}`,
        staffName: l.name,
        role: l.role,
        kind: 'ATTRITION',
        title: L(
          `😢 士气低迷离职：${l.name} 离开公司`,
          `😢 Low-Morale Resignation: ${l.name} Quit`,
        ),
        detail: L(
          `因公司士气跌破 20，${l.name} 提交了辞呈`,
          `With company Morale below 20, ${l.name} handed in their resignation.`,
        ),
        tone: 'danger',
      });
      for (const proj of nextProjects) {
        proj.assignedStaffIds = proj.assignedStaffIds.filter((id) => id !== l.id);
      }
    }
    staffList = staffList.filter((s) => !leaverIds.has(s.id));

    if (attritionStaffNames.length > 0) {
      stats.attritionCount = (stats.attritionCount ?? 0) + attritionStaffNames.length;
      reputation = clampMetric(reputation - 5);
      dailyLogs.push({
        day: 25,
        title: L(
          '士气崩盘触发核心离职潮！',
          'Morale Collapse Triggered Attrition Wave!',
        ),
        detail: L(
          `${attritionStaffNames.join('、')} 提交离职申请离开公司，市场口碑 -5`,
          `${attritionStaffNames.join(', ')} resigned due to rock-bottom morale (Reputation -5)`,
        ),
        tone: 'warning',
      });
    }
  }

  // === Day 29: 领导自然微回血 + 黑暗资金池收益 + 科技树研发推进 ===
  if (!bossHospitalizedThisTurn) {
    bossHp = clampMetric(bossHp + mods.monthlyBossHpRecovery, 0, maxBossHp);
  }

  // 黑暗 L4B【体外资金池套利】：月末现金 > 100万自动产生 3% 理财/过桥收益（封顶 25万/月）
  if (mods.shadowPoolInterestRate > 0 && cash > 100) {
    const interest = Math.min(25, roundMoney(cash * mods.shadowPoolInterestRate));
    if (interest > 0) {
      otherRevenue = roundMoney(otherRevenue + interest);
      addIncome(
        interest,
        29,
        L('体外资金池过桥套利收益', 'Off-Book Cash Pool Bridge Yield'),
        L(
          `【体外资金池套利】生效：月末充裕资金滚动拆借获利 +${interest}万`,
          `[Off-Book Cash Pool] rolled surplus month-end liquidity for +${formatMoney(interest, 'en')}`,
        ),
      );
    }
  }

  // 科技树在研进度推进（每月推进 1 个月）
  if (nextActiveTechResearch) {
    const rawNode = TECH_NODE_MAP[nextActiveTechResearch.techId];
    const node = rawNode ? getTechNodeLocalized(rawNode, getLanguage()) : undefined;
    const left = nextActiveTechResearch.remainingMonths - 1;
    if (left <= 0 && node) {
      if (!unlockedTechIds.includes(node.id)) {
        unlockedTechIds.push(node.id);
      }
      nextActiveTechResearch = null;
      completedTech = {
        techId: node.id,
        name: node.name,
        branch: node.branch,
        effectSummary: node.effectSummary,
      };
      // 英雄 L1 解锁瞬间直接永久 +20 精力上限并回复 +20 精力
      if (node.id === 'HERO_L1') {
        maxBossHp += 20;
        bossHp = clampMetric(bossHp + 20, 0, maxBossHp);
      }
      dailyLogs.push({
        day: 29,
        title: L(
          `✨ 运营天赋领悟完成：【${node.name}】正式生效！`,
          `✨ Ops Talent Mastered: [${node.name}] Is Now Active!`,
        ),
        detail: node.effectSummary,
        tone: 'milestone',
      });
    } else if (node) {
      nextActiveTechResearch = {
        ...nextActiveTechResearch,
        remainingMonths: left,
      };
      techProgressNote = L(
        `在研科技【${node.name}】推进顺利，还剩 ${left} 个月完成`,
        `Talent [${node.name}] progressing smoothly — ${left} mo remaining`,
      );
      dailyLogs.push({
        day: 29,
        title: L(
          `✨ 运营天赋修炼推进：《${node.name}》`,
          `✨ Ops Talent Research: "${node.name}"`,
        ),
        detail: L(
          `本月研发进度 +1 月（剩余 ${left} 个月完工）`,
          `Progress +1 mo (${left} mo remaining)`,
        ),
        tone: 'progress',
      });
    }
  }

  // === Day 30: 季度抽查 / 年度审计与考核清算 ===
  let auditLiquidation: AuditLiquidationSummary | undefined;
  const isQuarterEnd = settledTurn % 3 === 0;
  const isYearEnd = settledTurn % 12 === 0;

  if (isQuarterEnd) {
    // 王道 L3B【自动测试与零缺陷】：每季度审计前自动核销 1 条隐患
    if (mods.quarterAutoClearRisk && risks.length > 0) {
      const autoCleared = risks.shift();
      if (autoCleared) {
        dailyLogs.push({
          day: 29,
          title: L(
            '⚙️【自动测试与零缺陷】自动核销 1 条隐患',
            '⚙️ [Automated QA & Zero-Defect] Auto-Cleared 1 Audit Risk',
          ),
          detail: L(
            `季度抽查前由工程中台提前闭环「${autoCleared.title}」`,
            `Engineering platform closed out "${autoCleared.title}" ahead of the quarterly audit`,
          ),
          tone: 'milestone',
        });
      }
    }
    const fiscalYear = Math.ceil(settledTurn / 12);
    const quarterNum = ((settledTurn / 3 - 1) % 4) + 1;
    const quarterLabel = isYearEnd
      ? L(
          `第 ${fiscalYear} 财年终期大审计与年度考核`,
          `FY${fiscalYear} Annual Audit & KPI Review`,
        )
      : L(
          `FY${fiscalYear} Q${quarterNum} 季度审计抽查`,
          `FY${fiscalYear} Q${quarterNum} Quarterly Audit`,
        );

    const drawCount = isYearEnd
      ? Math.min(risks.length, 4)
      : Math.min(risks.length, 2);
    const drawnRisks: AuditRisk[] = [];
    for (let i = 0; i < drawCount; i += 1) {
      const idx = Math.floor(Math.random() * risks.length);
      drawnRisks.push(risks[idx]);
      risks.splice(idx, 1);
    }

    const hasPmo = staffList.some((s) => s.role === 'PMO');
    const items: AuditLiquidationItem[] = [];
    let totalCompDelta = 0;
    let totalCashDelta = 0;
    let totalKpiDelta = 0;

    for (const risk of drawnRisks) {
      const defuseChance =
        (compliance >= 88 ? 0.16 : 0.03) +
        (hasPmo ? 0.12 : 0) -
        (risk.severity === 'HIGH' ? 0.25 : risk.severity === 'MEDIUM' ? 0.12 : 0);
      const exploded = Math.random() >= Math.max(0.03, defuseChance);

      if (exploded) {
        stats.risksExploded += 1;
        const cashPen = roundMoney(risk.cashPenalty * mods.auditExplodeCashMultiplier);
        // 审计暴雷扣除的合规和考核分数降为原先值的 70%
        const compPen =
          risk.compliancePenalty > 0
            ? Math.max(1, Math.round(risk.compliancePenalty * 0.7))
            : 0;
        const kpiPen = mods.auditExplodeNoKpiPenalty
          ? 0
          : risk.kpiPenalty > 0
            ? Math.max(1, Math.round(risk.kpiPenalty * 0.7))
            : 0;
        compliance = clampMetric(compliance - compPen);
        cash = roundMoney(cash - cashPen);
        totalExpense = roundMoney(totalExpense + cashPen);
        fineAndAuditExpense = roundMoney(fineAndAuditExpense + cashPen);
        kpi = clampMetric(kpi - kpiPen);
        if (cashPen > 0) {
          dailyLogs.push({
            day: 30,
            title: L(
              `💥 审计隐患爆雷：《${risk.title}》`,
              `💥 Audit Finding Detonated: "${risk.title}"`,
            ),
            detail: L(
              `罚款 -${cashPen}万，合规 -${compPen}${kpiPen > 0 ? `，考核 -${kpiPen}` : ''}`,
              `Fine -${formatMoney(cashPen, 'en')}, Compliance -${compPen}${kpiPen > 0 ? `, KPI -${kpiPen}` : ''}`,
            ),
            tone: 'expense',
            cashDelta: -cashPen,
          });
        }

        totalCompDelta -= compPen;
        totalCashDelta = roundMoney(totalCashDelta - cashPen);
        totalKpiDelta -= kpiPen;

        items.push({
          riskId: risk.id,
          title: risk.title,
          source: risk.source,
          severity: risk.severity,
          exploded: true,
          resolutionText: L(
            `审计翻牌爆雷！罚款 -${cashPen}万${
              mods.auditExplodeCashMultiplier < 1 ? '（壳公司顶雷减半）' : ''
            }，合规 -${compPen}${
              kpiPen > 0 ? `，考核 -${kpiPen}` : '（已豁免考核扣分）'
            }`,
            `Caught in audit! Fine -${formatMoney(cashPen, 'en')}${
              mods.auditExplodeCashMultiplier < 1 ? ' (halved by shell co.)' : ''
            }, Compliance -${compPen}${
              kpiPen > 0 ? `, KPI -${kpiPen}` : ' (KPI hit waived)'
            }`,
          ),
          complianceDelta: -compPen,
          cashDelta: -cashPen,
          kpiDelta: -kpiPen,
        });
      } else {
        items.push({
          riskId: risk.id,
          title: risk.title,
          source: risk.source,
          severity: risk.severity,
          exploded: false,
          resolutionText: L(
            '凭借完整备查台账与及时说明，惊险过关核销！',
            'Narrowly cleared with tidy supporting docs and smooth explanations!',
          ),
          complianceDelta: 0,
          cashDelta: 0,
          kpiDelta: 0,
        });
      }
    }

    let quarterKpiPenaltyNote: string | undefined;
    if (internalCompletedThisQuarter === 0) {
      kpi = clampMetric(kpi - 3);
      totalKpiDelta -= 3;
      quarterKpiPenaltyNote = L(
        '本季度未交付任何内部考核单，集团考核办通报扣分 -3',
        'Zero internal HQ projects delivered this quarter — KPI Office penalty -3',
      );
    }
    internalCompletedThisQuarter = 0;

    let annualKpiPassed: boolean | undefined;
    let annualBonusCash: number | undefined;
    const day30Mods = getTechModifiers(unlockedTechIds);
    const kpiTarget = day30Mods.annualKpiTarget;

    if (isYearEnd) {
      annualKpiPassed = kpi >= kpiTarget;
      if (annualKpiPassed && settledTurn < state.maxTurns) {
        annualBonusCash = kpi >= 80 ? 30 : 18;
        otherRevenue = roundMoney(otherRevenue + annualBonusCash);
        addIncome(
          annualBonusCash,
          30,
          L(
            `第 ${fiscalYear} 财年考核达标奖励`,
            `FY${fiscalYear} Annual KPI Target Bonus`,
          ),
          L(
            `集团颁发年度经营达标激励金 +${annualBonusCash}万！`,
            `HQ awarded annual performance incentive +${formatMoney(annualBonusCash, 'en')}!`,
          ),
        );
      }
    }

    if (drawnRisks.length === 0) {
      compliance = clampMetric(compliance + 5);
      totalCompDelta += 5;
    }

    stats.auditsSurvived += 1;
    auditLiquidation = {
      type: isYearEnd ? 'ANNUAL' : 'QUARTERLY',
      quarterLabel,
      items,
      totalComplianceDelta: totalCompDelta,
      totalCashDelta,
      totalKpiDelta,
      annualKpiTarget: isYearEnd ? kpiTarget : undefined,
      annualKpiPassed,
      annualBonusCash,
      quarterKpiPenaltyNote,
    };

    dailyLogs.push({
      day: 30,
      title: L(`${quarterLabel}完成`, `${quarterLabel} Completed`),
      detail:
        drawnRisks.length === 0
          ? L(
              `零隐患抽检通过（合规 +5）${quarterKpiPenaltyNote ? '；' + quarterKpiPenaltyNote : ''}`,
              `Clean sweep — zero audit risks found (Compliance +5)${quarterKpiPenaltyNote ? '; ' + quarterKpiPenaltyNote : ''}`,
            )
          : L(
              `抽查 ${drawnRisks.length} 条隐患，爆雷 ${items.filter((i) => i.exploded).length} 条`,
              `${drawnRisks.length} risks sampled, ${items.filter((i) => i.exploded).length} detonated`,
            ),
      tone:
        items.some((i) => i.exploded) || quarterKpiPenaltyNote
          ? 'warning'
          : 'milestone',
    });
  }

  // 暗黑商人 L1【离岸壳公司防火墙】持续代价（必须在汇总 netCashFlow 与 stats 前执行！）：合规 < 20 时虽免疫熔断出局，但每月须缴 20 万顶雷封口费且口碑 -2
  const endModsCheck = getTechModifiers(unlockedTechIds);
  if (compliance < 20 && endModsCheck.immuneAuditMeltdown) {
    const offshoreFee = 20;
    fineAndAuditExpense = roundMoney(fineAndAuditExpense + offshoreFee);
    reputation = clampMetric(reputation - 2);
    addExpense(
      offshoreFee,
      29,
      L(
        '🕶️ 离岸壳公司顶雷封口费（合规<20）',
        '🕶️ Offshore Shell Firewall Hush Fee (Compliance < 20)',
      ),
      L(
        '【离岸壳公司防火墙】免除了审计熔断出局，但合规长期跌破红线，本月被迫支付顶雷封口费 -20万，市场口碑 -2！',
        `[Offshore Shell Firewall] prevented audit meltdown, but sustained low compliance cost -${formatMoney(20, 'en')} in hush fees and Reputation -2!`,
      ),
    );
  }

  // === 第 24 月终局未完工项目按比例结算（进度 > 80% 才按比例结算项目利润，≤ 80% 不算；若曾使用礼品券提前收款且终局未完工则扣回未履约部分） ===
  if (settledTurn >= state.maxTurns && nextProjects.length > 0) {
    for (const unfinished of nextProjects) {
      if (unfinished.category === 'OUTSOURCING') continue;
      const uName = isEn()
        ? localizeProjectDisplay(unfinished, 'en').name
        : unfinished.name;
      if (
        unfinished.earlyPaidAmount &&
        unfinished.earlyPaidAmount > 0 &&
        !unfinished.earlyPayClawbackTriggered
      ) {
        const clawbackAmt =
          unfinished.progress > 80
            ? roundMoney(
                unfinished.earlyPaidAmount * (1 - unfinished.progress / 100),
              )
            : unfinished.earlyPaidAmount;
        unfinished.earlyPayClawbackTriggered = true;
        unfinished.earlyPaidAmount = 0;
        if (clawbackAmt > 0) {
          fineAndAuditExpense = roundMoney(fineAndAuditExpense + clawbackAmt);
          stats.totalOverdueFines = roundMoney(
            stats.totalOverdueFines + clawbackAmt,
          );
          addExpense(
            clawbackAmt,
            30,
            L(
              `⚠️《${unfinished.name}》终局未交付 · 礼品券提前款扣回`,
              `⚠️ "${uName}" — Finale Unfinished · VIP Voucher Clawback`,
            ),
            unfinished.progress > 80
              ? L(
                  `第 24 月终局进度 ${unfinished.progress}%（未达 100%），甲方按未完成比例扣回提前款 -${clawbackAmt}万！`,
                  `Reached ${unfinished.progress}% (<100%) by Month 24 finale — client clawed back unfulfilled portion -${formatMoney(clawbackAmt, 'en')}!`,
                )
              : L(
                  `第 24 月终局进度仅 ${unfinished.progress}%（≤80%），【大客户的礼品券】提前收款全额扣回 -${clawbackAmt}万！`,
                  `Only ${unfinished.progress}% (≤80%) by Month 24 finale — full [VIP Gift Voucher] early payout clawed back -${formatMoney(clawbackAmt, 'en')}!`,
                ),
          );
        }
        continue;
      }
      if (unfinished.progress > 80 && unfinished.progress < 100) {
        const baseProfit = getProjectEstimatedProfit(unfinished);
        const proRataProfit = roundMoney(baseProfit * (unfinished.progress / 100));
        if (proRataProfit > 0) {
          if (unfinished.deliveryMode === 'OUTSOURCED_MGMT') {
            outsourcedMgmtRevenue = roundMoney(
              outsourcedMgmtRevenue + proRataProfit,
            );
          } else {
            inHouseProjectRevenue = roundMoney(
              inHouseProjectRevenue + proRataProfit,
            );
          }
          addIncome(
            proRataProfit,
            30,
            L(
              `《${unfinished.name}》终局超 80% 进度按比例结利`,
              `"${uName}" — Finale >80% Pro-Rata Profit Settlement`,
            ),
            L(
              `24 月终局未完工但进度已达 ${unfinished.progress}%（>80%），按比例结算项目利润 +${proRataProfit}万（预计满利 ${baseProfit}万 × ${unfinished.progress}%）！`,
              `At ${unfinished.progress}% (>80%) by Month 24 finale — settled pro-rata profit +${formatMoney(proRataProfit, 'en')} (${formatMoney(baseProfit, 'en')} × ${unfinished.progress}%)!`,
            ),
          );
        }
      }
    }
  }

  dailyLogs.sort((a, b) => a.day - b.day);

  // 评估三档公司规模晋升（10/15/20人，5/7/9项目，3/4/5翻牌）
  const netCashFlow = roundMoney(totalIncome - totalExpense);
  if (netCashFlow < 0) {
    stats.negativeCashFlowMonths = (stats.negativeCashFlowMonths ?? 0) + 1;
  }
  stats.totalRevenue = roundMoney(stats.totalRevenue + totalIncome);
  stats.totalExpense = roundMoney(stats.totalExpense + totalExpense);
  stats.inHouseRevenueTotal = roundMoney((stats.inHouseRevenueTotal ?? 0) + inHouseProjectRevenue);
  stats.outsourcedMgmtRevenueTotal = roundMoney((stats.outsourcedMgmtRevenueTotal ?? 0) + outsourcedMgmtRevenue);
  stats.staffOutsourcingRevenueTotal = roundMoney((stats.staffOutsourcingRevenueTotal ?? 0) + staffOutsourcingRevenue);
  stats.otherRevenueTotal = roundMoney((stats.otherRevenueTotal ?? 0) + otherRevenue);
  stats.subcontractCostTotal = roundMoney((stats.subcontractCostTotal ?? 0) + subcontractCost);
  stats.projectDirectCostTotal = roundMoney((stats.projectDirectCostTotal ?? 0) + projectDirectCost);
  stats.payrollExpenseTotal = roundMoney((stats.payrollExpenseTotal ?? 0) + payrollExpense);
  stats.overheadExpenseTotal = roundMoney((stats.overheadExpenseTotal ?? 0) + overheadExpense);
  stats.moraleWelfareExpenseTotal = roundMoney((stats.moraleWelfareExpenseTotal ?? 0) + moraleWelfareExpense);
  stats.fineAndAuditExpenseTotal = roundMoney((stats.fineAndAuditExpenseTotal ?? 0) + fineAndAuditExpense);

  const scaleResult = evaluateCompanyScale(
    stats.completedProjects,
    cash,
    stats.totalRevenue,
    state.companyScaleTier,
  );
  let companyScaleUpgradedTo: MonthlyReport['companyScaleUpgradedTo'];
  if (scaleResult.tier > state.companyScaleTier) {
    const scaleLabelLoc = getCompanyScaleLocalized(scaleResult.tier, getLanguage()).label;
    const sketchImage =
      scaleResult.tier === 2
        ? 'images/actions/expansion_tier2.webp'
        : 'images/actions/expansion_tier3.webp';
    companyScaleUpgradedTo = {
      tier: scaleResult.tier,
      label: scaleLabelLoc,
      newMaxHeadcount: scaleResult.maxHeadcount,
      newMaxActiveProjects: scaleResult.maxActiveProjects,
      sketchImage,
    };
    dailyLogs.push({
      day: 29,
      title: L(
        `🎊 公司规模晋升：${scaleResult.label}！`,
        `🎊 Company Expanded: ${scaleLabelLoc}!`,
      ),
      detail: L(
        `乔迁扩容花篮满门！工位上限 → ${scaleResult.maxHeadcount}人，可并行项目 → ${scaleResult.maxActiveProjects}个（+2），每月抽选商机 → ${scaleResult.projectFlipQuota}张！`,
        `Office expanded! Headcount cap → ${scaleResult.maxHeadcount}, Max Projects → ${scaleResult.maxActiveProjects} (+2), Monthly Tender Flips → ${scaleResult.projectFlipQuota}!`,
      ),
      tone: 'milestone',
    });
    dailyLogs.sort((a, b) => a.day - b.day);
  }

  // 生成本月随机推进弹窗（0~2 次，按公司规模与科技树缩放）
  const midMonthEvents = rollMidMonthEvents(
    settledTurn,
    scaleResult.tier,
    unlockedTechIds,
  );

  // 上月财务环比数据
  const prevHistory = state.history[state.history.length - 1];
  const financialStatement = recomputeFinancialStatement({
    inHouseProjectRevenue: roundMoney(inHouseProjectRevenue),
    outsourcedMgmtRevenue: roundMoney(outsourcedMgmtRevenue),
    staffOutsourcingRevenue: roundMoney(staffOutsourcingRevenue),
    otherRevenue: roundMoney(otherRevenue),
    subcontractCost: roundMoney(subcontractCost),
    projectDirectCost: roundMoney(projectDirectCost),
    payrollExpense: roundMoney(payrollExpense),
    overheadExpense: roundMoney(overheadExpense),
    moraleWelfareExpense,
    fineAndAuditExpense: roundMoney(fineAndAuditExpense),
    openingCash: cashStart,
    closingCash: cash,
    prevMonthRevenue: prevHistory && prevHistory.turn > 0 ? prevHistory.revenue : undefined,
    prevMonthNetProfit: prevHistory && prevHistory.turn > 0 ? prevHistory.netProfit : undefined,
    prevMonthCash: prevHistory ? prevHistory.cash : undefined,
  });

  // 每年 12 月底触发年终奖决策（放在月结人力模块，不与 12 月圣诞节事件冲突；若本月已触发淘汰结局则不生成）
  const annualBonusDecision: MonthlyReport['annualBonusDecision'] =
    isYearEnd && settledTurn < state.maxTurns
      ? {
          fiscalYear: currentFiscalYear,
          totalPayroll,
          chosenOptionId: 'PENDING',
        }
      : undefined;

  const nextHistory = [
    ...state.history,
    {
      turn: settledTurn,
      cash,
      kpi,
      compliance,
      morale,
      reputation,
      headcount: staffList.length,
      revenue: financialStatement.totalRevenue,
      expense: roundMoney(
        financialStatement.totalDirectCost +
          financialStatement.totalOperatingExpense,
      ),
      netProfit: financialStatement.netProfit,
    },
  ];

  // 胜负判定（注意重新计算最新已解锁科技，确保本月刚完工的 DARK_L1/DARK_L6/HERO_L6 立刻生效！）
  const finalMods = getTechModifiers(unlockedTechIds);
  const nextNegativeCashStreak = cash < 0 ? state.negativeCashStreak + 1 : 0;
  if (state.negativeCashStreak >= 2 && cash >= 0) {
    stats.strategicTurnaroundCount = (stats.strategicTurnaroundCount ?? 0) + 1;
  }
  const nextLowComplianceStreak =
    compliance < 20 ? (state.lowComplianceStreak ?? 0) + 1 : 0;
  let ending: EndingType | null = null;
  let endingReason: string | null = null;

  const baseNextExecLimit = 2 + finalMods.extraExecActionsPerTurn;
  let carriedExecLimit = Math.max(
    baseNextExecLimit,
    state.execActionsLimitNextTurn +
      (finalMods.extraExecActionsPerTurn > mods.extraExecActionsPerTurn ? 1 : 0),
  );
  // 过劳送医强制休养代价：出院当月领导行动次数 -1（最低保留 1 次），彻底堵住“卡最后一动送医免费回血”套利
  if (bossHospitalizedThisTurn) {
    carriedExecLimit = Math.max(1, carriedExecLimit - 1);
  }

  if (nextLowComplianceStreak >= 2 && !finalMods.immuneAuditMeltdown) {
    ending = 'AUDIT_MELTDOWN';
    endingReason = L(
      `审计合规值连续 2 个回合不满 20 分（当前 ${compliance}/100），触发“审计熔断”，公司业务被紧急叫停并移交集团调查！`,
      `Audit Compliance stayed below 20 for 2 consecutive months (now ${compliance}/100), triggering an "Audit Meltdown" — operations frozen and handed to Group Investigation!`,
    );
  } else if (nextNegativeCashStreak >= finalMods.bankruptStreakLimit) {
    ending = 'BANKRUPT';
    endingReason = L(
      `账面现金连续 ${finalMods.bankruptStreakLimit} 个回合为负（当前 ${cash}万），发不出工资与供应商货款，触发资金链断裂破产！`,
      `Cash remained negative for ${finalMods.bankruptStreakLimit} consecutive months (now ${formatMoney(cash, 'en')}) — unable to cover payroll or vendors, triggering insolvency!`,
    );
  } else if (isYearEnd && kpi < finalMods.annualKpiTarget) {
    ending = 'KPI_DISMISSED';
    endingReason = L(
      `第 ${currentFiscalYear} 财年末内部考核分仅 ${kpi}/100（未达及格线 ${finalMods.annualKpiTarget} 分），董事会宣布考核不达标就地免职！`,
      `FY${currentFiscalYear} year-end KPI was only ${kpi}/100 (below the ${finalMods.annualKpiTarget} passing bar) — the Board voted for immediate dismissal!`,
    );
  }

  // 第 1 财年末（第 12 月）顺利过关后，第 2 财年开始时内部考核分重置为初始值 60 分（重新进入新年度考核）
  const INITIAL_KPI = 60;
  let nextTurnKpi = kpi;
  if (!ending && settledTurn === 12) {
    nextTurnKpi = INITIAL_KPI;
    dailyLogs.push({
      day: 30,
      title: L(
        `新财年启幕：内部考核分重置为 ${INITIAL_KPI} 分`,
        `New Fiscal Year: Internal KPI Reset to ${INITIAL_KPI}`,
      ),
      detail: L(
        `第 1 财年考核顺利过关（年末考核分 ${kpi}/100），进入第 2 财年全新考核周期，内部考核分已重置为初始值 ${INITIAL_KPI}/100！`,
        `FY1 review passed (${kpi}/100)! Entering FY2 fresh evaluation cycle — internal KPI reset to ${INITIAL_KPI}/100!`,
      ),
      tone: 'progress',
    });
  }

  const draftFinalState: GameState = {
    ...state,
    turn: settledTurn + 1,
    phase: 'SETTLEMENT',
    metrics: {
      cash,
      kpi: nextTurnKpi,
      compliance,
      morale,
      reputation,
      bossHp,
      maxBossHp,
    },
    negativeCashStreak: nextNegativeCashStreak,
    lowComplianceStreak: nextLowComplianceStreak,
    companyScaleTier: scaleResult.tier,
    maxHeadcount: scaleResult.maxHeadcount,
    maxActiveProjects: scaleResult.maxActiveProjects,
    projectFlipQuota: scaleResult.projectFlipQuota,
    projectFlipsUsed: 0,
    completedTemplateIds: Array.from(completedTemplateSet),
    internalCompletedThisQuarter,
    inHouseProductCounter,
    staff: staffList,
    activeProjects: nextProjects,
    pendingReceivables: nextPendingReceivables,
    buffInventory: nextInventory,
    auditRisks: risks,
    unlockedTechIds,
    activeTechResearch: nextActiveTechResearch,
    eventRerolledThisTurn: false,
    firefightUsesThisTurn: 0,
    lotteryUsesThisTurn: 0,
    vipGiftVoucherBoughtThisTurn: false,
    pendingReport: null,
    hrCandidates: [],
    hrRerolledThisTurn: false,
    headhuntBoostActive: state.headhuntBoostNextTurn,
    headhuntBoostNextTurn: false,
    projectOpportunities: [],
    vendorDinnerShieldTurns: Math.max(0, state.vendorDinnerShieldTurns - 1),
    vendorPerfectShieldNextTurn: false,
    outsourceCostBonusDiscountNextTurn: 0,
    currentEvent: null,
    draftEventOptionId: null,
    selectedEventOptionId: null,
    lastEventResult: null,
    execActionsLimitThisTurn: carriedExecLimit,
    execActionsLimitNextTurn: baseNextExecLimit,
    execActionsUsed: [],
    execActionLogs: [],
    bossHospitalizedThisTurn,
    bossHospitalizedNextTurn: false,
    history: nextHistory,
    stats,
    ending: null,
    endingReason: null,
  };

  if (!ending && settledTurn >= state.maxTurns) {
    const evalRes = evaluateFinalRun(draftFinalState);
    ending = evalRes.ending.type;
    endingReason = evalRes.ending.epilogue;
  }

  const metricDeltas: MetricDelta = {
    cash: roundMoney(cash - state.metrics.cash),
    kpi: nextTurnKpi - state.metrics.kpi,
    compliance: compliance - state.metrics.compliance,
    morale: morale - state.metrics.morale,
    reputation: reputation - state.metrics.reputation,
    bossHp: bossHp - state.metrics.bossHp,
  };

  const report: MonthlyReport = {
    settledTurn,
    cashStart,
    cashEnd: cash,
    totalIncome,
    totalExpense,
    netCashFlow,
    dailyLogs,
    projectSummaries,
    midMonthEvents,
    financialStatement,
    metricDeltas,
    pmoClearedRiskTitle,
    secMitigatedRiskTitle,
    finComplianceNote,
    companyScaleUpgradedTo,
    fdePassiveTriggers:
      fdePassiveTriggers.length > 0 ? fdePassiveTriggers : undefined,
    productizationAwardedCount:
      productizationAwardedCount > 0 ? productizationAwardedCount : undefined,
    graduatedFdeNames,
    attritionStaffNames,
    hospitalizedNotice,
    auditLiquidation,
    hrEvents,
    fdeRaiseRequests,
    traineePromotionRequests,
    deferredPaymentsAdded:
      deferredPaymentsAdded.length > 0 ? deferredPaymentsAdded : undefined,
    deferredPaymentsCollected:
      deferredPaymentsCollected.length > 0
        ? deferredPaymentsCollected
        : undefined,
    annualBonusDecision: ending ? undefined : annualBonusDecision,
    lotteryWinnerPopup,
    completedTech,
    techProgressNote,
  };

  const nextState: GameState = {
    ...draftFinalState,
    pendingReport: report,
    ending,
    endingReason,
    endingDeferredUntilReportAck: Boolean(ending),
  };

  return { nextState, report };
}
