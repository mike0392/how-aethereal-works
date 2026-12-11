import { COMPANY_SCALE_TIERS } from '../data/buffItems';
import { rollMidMonthEvents } from '../data/events';
import { getGraduatedFdeTrait, rollFdePassiveSkill } from '../data/staffPool';
import type {
  AuditLiquidationItem,
  AuditLiquidationSummary,
  AuditRisk,
  CompanyScaleTier,
  DailyLogEntry,
  EndingType,
  GameState,
  MetricDelta,
  MonthlyFinancialStatement,
  MonthlyProjectSummary,
  MonthlyReport,
  Project,
  Staff,
  StaffRole,
} from '../types/game';

const BASE_OFFICE_RENT = 8; // 房租与云服务器基础扣费（万元/月）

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
  return Math.round(val * 10) / 10;
}

export function isOutsourcedProject(
  project: Pick<Project, 'category' | 'deliveryMode'>,
): boolean {
  return (
    project.category === 'OUTSOURCING' ||
    project.deliveryMode === 'OUTSOURCED_MGMT'
  );
}

export function evaluateCompanyScale(
  completedProjects: number,
  cash: number,
  totalRevenue: number,
  currentTier: CompanyScaleTier,
): { tier: CompanyScaleTier; maxHeadcount: number; label: string } {
  let targetTier: CompanyScaleTier = currentTier;
  if (
    completedProjects >= 9 &&
    (cash >= 420 || totalRevenue >= 950)
  ) {
    targetTier = 3;
  } else if (
    targetTier < 2 &&
    completedProjects >= 4 &&
    (cash >= 260 || totalRevenue >= 400)
  ) {
    targetTier = 2;
  }
  const info = COMPANY_SCALE_TIERS[targetTier];
  return {
    tier: targetTier,
    maxHeadcount: Math.min(25, info.maxHeadcount),
    label: info.label,
  };
}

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
  const missing: StaffRole[] = [];
  for (const role of project.hardGateRoles) {
    if (!assignedStaff.some((s) => s.role === role)) {
      missing.push(role);
    }
  }
  // 每名 FDE 可补齐 1 个缺失硬门槛岗位，组建团队的许可补齐 1 个（超大单 3 职固定搭配需更严谨组队）
  const fdeWildcards = assignedStaff.filter((s) => s.role === 'FDE').length;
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

/**
 * 估算项目单月推进进度（已同步降低后的增益道具数值并确保全部生效）
 */
export function estimateMonthlyProgress(
  project: Project,
  assignedStaff: Staff[],
  morale: number,
): { estimatedGain: number; hardGateBlocked: boolean; missingHardRoles: StaffRole[] } {
  const hasTempPermit = project.activeBuffs.includes('TEMP_TEAM_PERMIT');

  if (project.category === 'OUTSOURCING') {
    const perMonth = Math.ceil(100 / Math.max(1, project.durationMonths));
    const hasStaff = assignedStaff.length > 0 || hasTempPermit;
    return {
      estimatedGain: hasStaff ? perMonth : 0,
      hardGateBlocked: !hasStaff,
      missingHardRoles: hasStaff ? [] : project.requiredRoles,
    };
  }

  const gate = checkHardGateSatisfied(project, assignedStaff);
  const basePerMonth = 100 / Math.max(1, project.durationMonths);

  const neededCount = Math.max(1, project.requiredRoles.length);
  // 组建团队的许可：临时补齐 1 个槽位，但借调人员效率按 70 折算（已下调）
  let coveredSlots = hasTempPermit ? 1 : 0;
  let weightedEfficiencySum = hasTempPermit ? 70 : 0;

  const remainingNeeded = [...project.requiredRoles];
  for (const member of assignedStaff) {
    let eff = member.efficiency;
    if (member.role === 'FDE') {
      eff *= 1.3;
    }
    if (member.status === 'TRAINING_FDE') {
      eff *= 0.5;
    }

    const exactIdx = remainingNeeded.indexOf(member.role);
    if (member.role === 'FDE' && remainingNeeded.length > 0) {
      remainingNeeded.shift();
      coveredSlots += 1;
      weightedEfficiencySum += eff;
    } else if (exactIdx !== -1) {
      remainingNeeded.splice(exactIdx, 1);
      coveredSlots += 1;
      weightedEfficiencySum += eff;
    } else {
      // 跨岗支援（例如给外包管理项目塞 DEV）效率折算 60%
      coveredSlots += 0.6;
      weightedEfficiencySum += eff * 0.6;
    }
  }

  const slotRatio = Math.min(1.32, coveredSlots / neededCount);
  const avgEffFactor =
    coveredSlots > 0 ? weightedEfficiencySum / (coveredSlots * 100) : 0;

  // 士气影响速度
  let moraleFactor = 1.0;
  if (morale >= 82) moraleFactor = 1.08;
  else if (morale < 30) moraleFactor = 0.72;
  else if (morale < 50) moraleFactor = 0.88;

  let progressGain = basePerMonth * slotRatio * avgEffFactor * moraleFactor;

  // 预算档位影响（外包项目固定标准合同，无加速推进或抠门省钱选项）
  if (!isOutsourcedProject(project)) {
    if (project.budgetTier === 'FRUGAL') {
      progressGain *= 0.85;
    } else if (project.budgetTier === 'ACCELERATE') {
      progressGain += 16;
    }
  }

  // 增益道具影响（确保可用，但效果相比早期版本显著降低；自研产品化资产包仅限自研项目）
  if (project.activeBuffs.includes('AI_BOOST')) {
    progressGain += 18;
  }
  if (project.activeBuffs.includes('OVERTIME_ORDER')) {
    progressGain += 12;
  }
  if (
    project.activeBuffs.includes('PRODUCTIZATION_KIT') &&
    project.deliveryMode === 'IN_HOUSE'
  ) {
    progressGain += 22;
  }

  // FDE 专属被动【架构复用大师】：自研项目额外稳健推进 +4%
  if (
    project.deliveryMode === 'IN_HOUSE' &&
    assignedStaff.some(
      (s) => s.role === 'FDE' && s.fdeSkill?.id === 'ARCH_TEMPLATE',
    )
  ) {
    progressGain += 4;
  }

  if (!gate.satisfied) {
    progressGain = Math.min(progressGain * 0.25, 7);
  }

  if (assignedStaff.length === 0 && !hasTempPermit && !project.bossRescuedThisTurn) {
    progressGain = 0;
  }

  return {
    estimatedGain: Math.max(0, Math.round(progressGain)),
    hardGateBlocked: !gate.satisfied,
    missingHardRoles: gate.missingRoles,
  };
}

export function getBudgetTierMonthlyCost(project: Project): number {
  if (isOutsourcedProject(project)) {
    return 0;
  }
  if (project.budgetTier === 'ACCELERATE') {
    if (project.scaleTier === 'MEGA') return 14;
    if (project.scaleTier === 'LARGE') return 10;
    return 6;
  }
  if (project.budgetTier === 'FRUGAL') {
    return -2;
  }
  return 0;
}

export function recomputeFinancialStatement(
  fs: Omit<
    MonthlyFinancialStatement,
    'totalRevenue' | 'totalDirectCost' | 'grossProfit' | 'grossMarginPct' | 'totalOperatingExpense' | 'netProfit'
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

export function simulateMonth(state: GameState): {
  nextState: GameState;
  report: MonthlyReport;
} {
  const settledTurn = state.turn;
  const dailyLogs: DailyLogEntry[] = [];
  const projectSummaries: MonthlyProjectSummary[] = [];

  let cash = state.metrics.cash;
  let kpi = state.metrics.kpi;
  let compliance = state.metrics.compliance;
  let morale = state.metrics.morale;
  let reputation = state.metrics.reputation;
  let bossHp = state.metrics.bossHp;

  const cashStart = cash;
  let totalIncome = 0;
  let totalExpense = 0;

  // 财务报表分项累计器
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

  let staffList: Staff[] = state.staff.map((s) => ({ ...s }));
  const companyFinCount = staffList.filter((s) => s.role === 'FIN').length;
  // 财务采购角色（FIN）降低外包分包成本：每名在职 FIN 降低 3%（公司级最高 8%）
  const companyFinDiscount = Math.min(0.08, companyFinCount * 0.03);
  let risks: AuditRisk[] = state.auditRisks.map((r) => ({ ...r }));
  const nextProjects: Project[] = [];
  const stats = { ...state.stats };

  const addExpense = (amount: number, day: number, title: string, detail: string) => {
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

  const addIncome = (amount: number, day: number, title: string, detail: string) => {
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

  // === Day 1: 固定运营费用（房租 + 云服务器 + 工位维护） ===
  const seatOverhead = roundMoney(staffList.length * 0.6);
  const fixedCost = roundMoney(BASE_OFFICE_RENT + seatOverhead);
  overheadExpense = roundMoney(overheadExpense + fixedCost);
  addExpense(
    fixedCost,
    1,
    '办公室房租与云服务器扣费',
    `写字楼物业房租与云基础资源 -${BASE_OFFICE_RENT}万，人均工位软件许可 -${seatOverhead}万`,
  );

  // === Day 3: 老板过劳住院通知 ===
  let hospitalizedNotice: string | undefined;
  let bossHospitalizedThisTurn = false;
  if (state.bossHospitalizedNextTurn) {
    bossHospitalizedThisTurn = true;
    kpi = clampMetric(kpi - 8);
    bossHp = Math.max(bossHp, 45);
    hospitalizedNotice =
      '因上月过度透支精力触发【过劳送医】，本月住院挂水恢复至 45 HP，内部考核 -8，且本月将强制跳过管理层自由事项！';
    dailyLogs.push({
      day: 3,
      title: '老板过劳急诊挂水通知',
      detail: '集团通报“管理层健康预警”，考核分 -8，本月自由事项强制跳过',
      tone: 'warning',
    });
  }

  // === Day 4-28: 在建项目推进、道具效果、外包成本扣减与验收 ===
  const staffMap = new Map(staffList.map((s) => [s.id, s]));

  state.activeProjects.forEach((rawProj, index) => {
    const proj: Project = {
      ...rawProj,
      assignedStaffIds: [...rawProj.assignedStaffIds],
      lockedStaffIds: [...(rawProj.lockedStaffIds ?? [])],
      activeBuffs: [...rawProj.activeBuffs],
    };

    const assignedStaff = proj.assignedStaffIds
      .map((id) => staffMap.get(id))
      .filter((s): s is Staff => Boolean(s));

    const progressBefore = proj.progress;
    const stepDayBase = Math.min(21, 5 + index * 3);
    const isOutsourcedMgmt = proj.deliveryMode === 'OUTSOURCED_MGMT';
    const outsourced = isOutsourcedProject(proj);
    const hasFinOnProject = assignedStaff.some((s) => s.role === 'FIN');
    const fdeSkillsOnProject = assignedStaff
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
    // 财务采购（FIN）砍价 + FDE 生态控场被动降低外包成本（保底成本率 38%，保持经济平衡）
    const totalOutDiscount = isOutsourcedMgmt
      ? roundMoney(
          companyFinDiscount +
            (hasFinOnProject ? 0.03 : 0) +
            (hasFdeVendorWhisperer ? 0.02 : 0),
        )
      : 0;
    const costRate = isOutsourcedMgmt
      ? Math.max(0.38, roundMoney(baseCostRate - totalOutDiscount))
      : 0;
    const costPct = Math.round(costRate * 100);
    const marginPct = 100 - costPct;

    // FDE 专属被动月度触发（温和平衡）
    if (hasFdeVendorWhisperer) {
      otherRevenue = roundMoney(otherRevenue + 2);
      addIncome(
        2,
        stepDayBase + 1,
        `FDE 被动【生态控场专家】节流`,
        `《${proj.name}》省下差旅与接口杂费 +2万`,
      );
      fdePassiveTriggers.push(`【生态控场专家】《${proj.name}》节流 +2万`);
    }
    if (hasFdeMentorAura && assignedStaff.length >= 2) {
      morale = clampMetric(morale + 2);
      fdePassiveTriggers.push(`【传帮带导师光环】《${proj.name}》鼓舞团队士气 +2`);
    }
    if (hasFdeArchTemplate && !isOutsourcedMgmt && proj.category !== 'OUTSOURCING') {
      fdePassiveTriggers.push(`【架构复用大师】《${proj.name}》自研额外 +4% 进度`);
    }

    // 1) 预算档位开销（仅非外包自研项目生效）
    const tierCost = getBudgetTierMonthlyCost(proj);
    if (tierCost > 0) {
      projectDirectCost = roundMoney(projectDirectCost + tierCost);
      addExpense(
        tierCost,
        4 + index,
        `《${proj.name}》砸钱加速专项款`,
        `追加外协/加急费 -${tierCost}万，本月进度额外 +16%`,
      );
    } else if (tierCost < 0) {
      otherRevenue = roundMoney(otherRevenue + Math.abs(tierCost));
      addIncome(
        Math.abs(tierCost),
        4 + index,
        `《${proj.name}》抠门压缩成本`,
        `精简差旅与测试开销节省 +${Math.abs(tierCost)}万（进度 -15%）`,
      );
      if (Math.random() < 0.3) {
        risks.push(
          createAuditRisk(
            `《${proj.name}》低配缩水交付隐患`,
            '抠门省钱档位',
            'LOW',
            settledTurn,
            9,
            7,
            4,
          ),
        );
      }
    }

    // 2) 增益道具全面生效（效果已合理降低）
    if (proj.activeBuffs.includes('AI_BOOST')) {
      dailyLogs.push({
        day: stepDayBase,
        title: `《${proj.name}》启用【AI 平台提质增效】`,
        detail: '大模型辅助交付生效，本月进度额外 +18%',
        tone: 'progress',
      });
      if (Math.random() < 0.2) {
        risks.push(
          createAuditRisk(
            `《${proj.name}》AI 辅助生成代码/数据脱敏不规范`,
            'AI 平台提质增效',
            'MEDIUM',
            settledTurn,
            13,
            9,
            4,
          ),
        );
        dailyLogs.push({
          day: stepDayBase + 1,
          title: `《${proj.name}》AI 工具链触发合规提醒`,
          detail: '大模型接口上传了部分业务表结构，后台台账记入 1 条隐患',
          tone: 'warning',
        });
      }
    }

    if (proj.activeBuffs.includes('OVERTIME_ORDER')) {
      morale = clampMetric(morale - 10);
      dailyLogs.push({
        day: stepDayBase + 1,
        title: `《${proj.name}》执行【加班命令】`,
        detail: '全员周末爆肝冲刺（进度 +12%），团队怨气上涨（士气 -10）',
        tone: 'warning',
      });
    }

    if (proj.activeBuffs.includes('SECRETARY_ADVICE')) {
      proj.complianceShield = Math.min(20, proj.complianceShield + 8);
      proj.secretaryShieldActive = true;
      dailyLogs.push({
        day: stepDayBase,
        title: `《${proj.name}》落实【书记的规劝】`,
        detail: '提前完成合规自查：项目合规护盾 +8，交付审计暴雷惩罚减半',
        tone: 'milestone',
      });
    }

    if (proj.activeBuffs.includes('VENDOR_COUPON') && !proj.vendorCouponApplied) {
      proj.vendorCouponApplied = true;
      const baseForRebate =
        proj.upfrontCost > 0 ? proj.upfrontCost : proj.totalBudget * 0.12;
      const rebate = Math.min(15, Math.max(3, Math.round(baseForRebate * 0.12)));
      otherRevenue = roundMoney(otherRevenue + rebate);
      addIncome(
        rebate,
        stepDayBase,
        `《${proj.name}》供应商折扣返利`,
        `【供应商友情折扣券】生效：折抵 12% 成本返还 +${rebate}万，伙伴梦游惩罚减半`,
      );
    }

    if (proj.activeBuffs.includes('TEMP_TEAM_PERMIT')) {
      dailyLogs.push({
        day: stepDayBase,
        title: `《${proj.name}》激活【组建团队的许可】`,
        detail: '集团借调专家本月到岗，临时补齐 1 个岗位缺口（按 70 效率出力）',
        tone: 'progress',
      });
    }

    if (
      proj.activeBuffs.includes('PRODUCTIZATION_KIT') &&
      proj.deliveryMode === 'IN_HOUSE'
    ) {
      dailyLogs.push({
        day: stepDayBase,
        title: `《${proj.name}》启用【自研产品化资产包】`,
        detail: '复用通用产品架构与沉淀组件，自研项目进度直接 +22%（零副作用）',
        tone: 'milestone',
      });
    }

    // 3) 计算本月推进
    const est = estimateMonthlyProgress(proj, assignedStaff, morale);
    let actualGain = est.estimatedGain;

    const hasFde = assignedStaff.some((s) => s.role === 'FDE');
    const riskChanceExtra = assignedStaff.reduce(
      (sum, s) =>
        sum + s.traits.reduce((tSum, t) => tSum + (t.riskChanceDelta ?? 0), 0),
      0,
    );
    if (riskChanceExtra > 0 && Math.random() < riskChanceExtra) {
      risks.push(
        createAuditRisk(
          `《${proj.name}》过程文档缺失/交付偏差隐患`,
          '员工词条副作用',
          'LOW',
          settledTurn,
          8,
          6,
          3,
        ),
      );
    }

    // 集成 / 弱电 / 外包管理单的伙伴梦游检查
    if (
      (proj.category === 'INTEGRATION' || proj.category === 'ELV' || isOutsourcedMgmt) &&
      actualGain > 8 &&
      !hasFde
    ) {
      const sleepwalkProb = state.vendorDinnerShieldTurns > 0 ? 0.06 : 0.17;
      if (Math.random() < sleepwalkProb) {
        const rawLost = Math.min(actualGain - 4, 10);
        const lost = proj.vendorCouponApplied ? Math.max(2, Math.round(rawLost * 0.5)) : rawLost;
        actualGain = Math.max(4, actualGain - lost);
        dailyLogs.push({
          day: stepDayBase + 2,
          title: `《${proj.name}》遭遇分包伙伴梦游`,
          detail: proj.vendorCouponApplied
            ? `合作方接口拖延，幸有折扣券客情兜底惩罚减半，仅少推进 ${lost}%`
            : `合作方/外包商联调延期拖后腿，本月进度少推进 ${lost}%`,
          tone: 'warning',
        });
      }
    }

    proj.elapsedMonths += 1;
    proj.progress = Math.min(100, proj.progress + actualGain);

    // 4) 人员外包类结算（支持外包管理模式 10% 利润 vs 自研自派模式）
    if (proj.category === 'OUTSOURCING') {
      const hasStaff =
        assignedStaff.length > 0 || proj.activeBuffs.includes('TEMP_TEAM_PERMIT');
      let payout = 0;
      let subCost = 0;

      if (hasStaff) {
        payout = proj.monthlyPayout;
        if (isOutsourcedMgmt) {
          outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + payout);
          subCost = roundMoney(payout * costRate);
          subcontractCost = roundMoney(subcontractCost + subCost);
          addIncome(
            payout,
            24,
            `《${proj.name}》外包管理月度合同收款`,
            `合同月结入账 +${payout}万`,
          );
          addExpense(
            subCost,
            24,
            `《${proj.name}》分包成本结算 (${costPct}%)`,
            `外包管理模式扣减 ${costPct}% 成本 -${subCost}万，本月净利 +${roundMoney(payout - subCost)}万 (${marginPct}%)`,
          );
        } else {
          staffOutsourcingRevenue = roundMoney(staffOutsourcingRevenue + payout);
          addIncome(
            payout,
            24,
            `《${proj.name}》自派驻场月度回款`,
            `按人月考勤稳定到账 +${payout}万（团队士气 -3）`,
          );
        }
        morale = clampMetric(morale - 3);
      } else {
        dailyLogs.push({
          day: 24,
          title: `《${proj.name}》驻场缺人空岗`,
          detail: '未指派驻场/统筹人员，本月无回款且口碑 -3',
          tone: 'warning',
        });
        reputation = clampMetric(reputation - 3);
      }

      const completed = proj.elapsedMonths >= proj.durationMonths;
      let kpiDelta = 0;
      let repDelta = 0;
      if (completed) {
        proj.progress = 100;
        kpiDelta = proj.kpiReward;
        repDelta = proj.reputationReward;
        kpi = clampMetric(kpi + kpiDelta);
        reputation = clampMetric(reputation + repDelta);
        stats.completedProjects += 1;
        if (isOutsourcedMgmt) stats.outsourcedMgmtCompleted += 1;
        else stats.inHouseCompleted += 1;
        if (proj.isInternal) {
          stats.internalProjectsCompleted += 1;
          internalCompletedThisQuarter += 1;
        }

        for (const sid of proj.assignedStaffIds) {
          const member = staffMap.get(sid);
          if (member) {
            member.assignedProjectId = null;
            member.status = member.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE';
          }
        }
        dailyLogs.push({
          day: 28,
          title: `《${proj.name}》驻场框架期满结项`,
          detail: `人员全部归建！考核 +${kpiDelta}，口碑 +${repDelta}`,
          tone: 'milestone',
          projectId: proj.id,
          projectProgressAfter: 100,
        });
      } else {
        // 外包项目次月起已选人员锁死不可撤换减少，但仍可继续增派
        if (outsourced) {
          const lockedSet = new Set([...proj.lockedStaffIds, ...proj.assignedStaffIds]);
          proj.lockedStaffIds = Array.from(lockedSet);
          for (const sid of proj.lockedStaffIds) {
            const member = staffMap.get(sid);
            if (member) {
              member.status = 'LOCKED_OUTSOURCING';
            }
          }
        }
        proj.activeBuffs = [];
        proj.bossRescuedThisTurn = false;
        nextProjects.push(proj);
      }

      projectSummaries.push({
        projectId: proj.id,
        projectName: proj.name,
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
        statusStamp: completed ? '期满结项' : '月度结算',
      });
      return;
    }

    // 非外包类项目推进日志
    if (actualGain > 0) {
      dailyLogs.push({
        day: stepDayBase + 2,
        title: `《${proj.name}》阶段推进 +${actualGain}%`,
        detail: est.hardGateBlocked
          ? `缺少硬门槛岗位导致受阻，当前总进度 ${proj.progress}%`
          : `${isOutsourcedMgmt ? '外包商交付统筹' : '自研团队联调'}推进，当前总进度 ${proj.progress}%`,
        tone: 'progress',
        projectId: proj.id,
        projectProgressAfter: proj.progress,
      });
    } else {
      dailyLogs.push({
        day: stepDayBase + 2,
        title: `《${proj.name}》本月停滞不前`,
        detail: '未安排有效交付人员或被岗位硬门槛卡死，进度 0%',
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
      const effectiveCompliance = compliance + proj.complianceShield;
      const complianceGap = proj.complianceRequirement - effectiveCompliance;
      const acceptDay = 26 + (index % 2);

      if (proj.category === 'CYBERSECURITY' && complianceGap > 8) {
        // 网安合规未达标暴雷（书记规劝可使处罚减半！）
        const penaltyScale = proj.secretaryShieldActive ? 0.5 : 1.0;
        const penaltyComp = Math.round(16 * penaltyScale);
        const penaltyRep = Math.round(8 * penaltyScale);
        const penaltyKpi = Math.round(8 * penaltyScale);
        compliance = clampMetric(compliance - penaltyComp);
        reputation = clampMetric(reputation - penaltyRep);
        kpi = clampMetric(kpi - penaltyKpi);
        payoutCash = Math.round(proj.totalBudget * (proj.secretaryShieldActive ? 0.78 : 0.6));

        if (isOutsourcedMgmt) {
          outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + payoutCash);
          subCost = roundMoney(proj.totalBudget * costRate);
          subcontractCost = roundMoney(subcontractCost + subCost);
          addIncome(
            payoutCash,
            acceptDay,
            `《${proj.name}》测评整改扣款回款`,
            `安全红线未达标遭甲方扣款${proj.secretaryShieldActive ? '（书记规劝已减半处罚）' : ''}，回款 +${payoutCash}万，合规 -${penaltyComp}`,
          );
          addExpense(
            subCost,
            acceptDay,
            `《${proj.name}》外包分包成本结算`,
            `需向分包商支付合同 ${costPct}% 成本 -${subCost}万`,
          );
        } else {
          inHouseProjectRevenue = roundMoney(inHouseProjectRevenue + payoutCash);
          addIncome(
            payoutCash,
            acceptDay,
            `《${proj.name}》测评整改扣款结算`,
            `安全合规红线未达标遭甲方扣款${proj.secretaryShieldActive ? '（书记规劝减半处罚）' : ''}，回款 +${payoutCash}万，合规 -${penaltyComp}，口碑 -${penaltyRep}`,
          );
        }
        statusStamp = '整改扣款';
        stats.completedProjects += 1;
        if (isOutsourcedMgmt) {
          stats.outsourcedMgmtCompleted += 1;
        } else {
          stats.inHouseCompleted += 1;
          inHouseProductCounter += 1;
        }
      } else {
        // 正常验收通过！
        let finalPayout = proj.totalBudget;
        let tailNote = '验收一次通过，全额回款到账！';
        if (
          !isOutsourcedMgmt &&
          proj.category === 'ELV' &&
          Math.random() < 0.22 &&
          !proj.vendorCouponApplied
        ) {
          finalPayout = Math.round(proj.totalBudget * 0.88);
          tailNote = '验收通过，甲方暂扣 12% 施工质保尾款';
        }
        payoutCash = finalPayout;
        kpiDelta = proj.kpiReward;
        repDelta = proj.reputationReward;
        kpi = clampMetric(kpi + kpiDelta);
        reputation = clampMetric(reputation + repDelta);
        morale = clampMetric(morale + 2);

        if (isOutsourcedMgmt) {
          // 外包管理项目：验收当月扣减分包成本（免DEV 80% / 含DEV 50%-70%），净利 20% 或 30%-50%
          outsourcedMgmtRevenue = roundMoney(outsourcedMgmtRevenue + payoutCash);
          subCost = roundMoney(payoutCash * costRate);
          subcontractCost = roundMoney(subcontractCost + subCost);
          const netMargin = roundMoney(payoutCash - subCost);

          addIncome(
            payoutCash,
            acceptDay,
            `《${proj.name}》外包管理终验回款`,
            `合同款到账 +${payoutCash}万（考核 +${kpiDelta}，口碑 +${repDelta}）`,
          );
          addExpense(
            subCost,
            acceptDay,
            `《${proj.name}》外包分包成本结算 (${costPct}%)`,
            `扣除分包采购与实施成本 -${subCost}万${
              totalOutDiscount > 0
                ? `（含财务采购/生态砍价省 ${Math.round(totalOutDiscount * 100)}%）`
                : ''
            }，本项目毛利 +${netMargin}万（${marginPct}%）`,
          );
          statusStamp = `外包验收(${marginPct}%利)`;
          stats.outsourcedMgmtCompleted += 1;
        } else {
          inHouseProjectRevenue = roundMoney(inHouseProjectRevenue + payoutCash);
          addIncome(
            payoutCash,
            acceptDay,
            `《${proj.name}》自研终验回款`,
            `${tailNote} +${payoutCash}万，考核 +${kpiDelta}，口碑 +${repDelta}`,
          );
          statusStamp = '自研验收';
          stats.inHouseCompleted += 1;
          inHouseProductCounter += 1;
        }

        // FDE 验收触发型被动（温和平衡）
        if (hasFdeComplianceGuardian) {
          compliance = clampMetric(compliance + 2);
          fdePassiveTriggers.push(`【规范代码洁癖】《${proj.name}》验收合规 +2`);
        }
        if (hasFdeClientCharmer) {
          reputation = clampMetric(reputation + 1);
          kpi = clampMetric(kpi + 1);
          fdePassiveTriggers.push(`【甲方定心丸】《${proj.name}》验收口碑 +1 / 考核 +1`);
        }

        stats.completedProjects += 1;
        if (proj.isInternal) {
          stats.internalProjectsCompleted += 1;
          internalCompletedThisQuarter += 1;
        }
      }

      // 每完成 3 单自研项目，自动沉淀 1-2 次消耗品【自研产品化资产包】
      while (inHouseProductCounter >= 3) {
        inHouseProductCounter -= 3;
        const charges = Math.random() < 0.5 ? 1 : 2;
        nextInventory.PRODUCTIZATION_KIT =
          (nextInventory.PRODUCTIZATION_KIT ?? 0) + charges;
        productizationAwardedCount += charges;
        dailyLogs.push({
          day: 29,
          title: `自研产品化突破！获得【自研产品化资产包】×${charges}`,
          detail:
            '每完成 3 个自研项目自动沉淀通用组件库，可用于后续自研项目直接加速 +22%（无副作用）',
          tone: 'milestone',
        });
      }

      for (const sid of proj.assignedStaffIds) {
        const member = staffMap.get(sid);
        if (member) {
          member.assignedProjectId = null;
          member.status = member.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE';
        }
      }
    } else if (overdue) {
      const overdueMonths = proj.elapsedMonths - proj.durationMonths;
      if (overdueMonths >= 1) {
        // 超期宽限后仍未完工 -> 强制违约解约
        const breachRatio = proj.isLargeOrder ? 0.2 : 0.12;
        const breachPenalty = Math.round(proj.totalBudget * breachRatio);
        overdueFine = breachPenalty;
        fineAndAuditExpense = roundMoney(fineAndAuditExpense + breachPenalty);
        stats.totalOverdueFines = roundMoney(stats.totalOverdueFines + breachPenalty);

        addExpense(
          breachPenalty,
          28,
          `《${proj.name}》严重逾期遭甲方解约`,
          `${proj.isLargeOrder ? '大单违约重罚！' : ''}支付解约违约金 -${breachPenalty}万，考核 -12，口碑 -10`,
        );
        kpi = clampMetric(kpi - 12);
        reputation = clampMetric(reputation - 10);
        morale = clampMetric(morale - 8);
        stats.failedOrOverdueProjects += 1;
        statusStamp = '逾期解约';

        for (const sid of proj.assignedStaffIds) {
          const member = staffMap.get(sid);
          if (member) {
            member.assignedProjectId = null;
            member.status = member.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE';
          }
        }
      } else {
        // 首次逾期：大单直接收取严厉逾期罚款！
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
            `《${proj.name}》大单逾期违约罚款！`,
            `合同额 ${proj.totalBudget}万 未按期交付，甲方按 ${Math.round(fineRate * 100)}% 罚没 -${overdueFine}万（考核 -6，口碑 -6）`,
          );
          statusStamp = `逾期罚${overdueFine}万`;
        } else {
          kpi = clampMetric(kpi - 5);
          reputation = clampMetric(reputation - 4);
          dailyLogs.push({
            day: 27,
            title: `《${proj.name}》工期逾期警告！`,
            detail: '未按期完工，考核 -5、口碑 -4，下月若仍未完工将被强行解约',
            tone: 'warning',
            projectId: proj.id,
            projectProgressAfter: proj.progress,
          });
          statusStamp = '逾期预警';
        }
        if (outsourced) {
          const lockedSet = new Set([...proj.lockedStaffIds, ...proj.assignedStaffIds]);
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
      if (outsourced) {
        const lockedSet = new Set([...proj.lockedStaffIds, ...proj.assignedStaffIds]);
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
      projectName: proj.name,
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

  // === Day 15: 发薪日 ===
  const totalPayroll = roundMoney(
    staffList.reduce((sum, s) => sum + s.monthlySalary, 0),
  );
  if (totalPayroll > 0) {
    payrollExpense = roundMoney(payrollExpense + totalPayroll);
    addExpense(
      totalPayroll,
      15,
      '发薪日！支付全员薪酬',
      `本月在职 ${staffList.length} 人，实发工资与五险一金合计 -${totalPayroll}万`,
    );
  }

  // === Day 19-20: 空闲 PMO / SEC 被动技能（适当加大考核与合规难度） ===
  let pmoClearedRiskTitle: string | undefined;
  let secMitigatedRiskTitle: string | undefined;

  const idlePmos = staffList.filter((s) => s.role === 'PMO' && s.status === 'IDLE');
  if (idlePmos.length > 0) {
    const kpiGain = idlePmos.length; // 从 +2 下调为 +1
    kpi = clampMetric(kpi + kpiGain);
    let clearedCount = 0;
    for (let i = 0; i < idlePmos.length && risks.length > 0; i += 1) {
      const removed = risks.shift();
      if (removed) {
        clearedCount += 1;
        pmoClearedRiskTitle = removed.title;
      }
    }
    dailyLogs.push({
      day: 19,
      title: '合规中台 PMO 开展台账清零',
      detail:
        clearedCount > 0
          ? `自动核销 ${clearedCount} 条审计隐患（如「${pmoClearedRiskTitle}」），考核 +${kpiGain}`
          : `台账无积压，顺带做好集团向上管理（考核 +${kpiGain}，合规 +1）`,
      tone: 'milestone',
    });
    if (clearedCount === 0) {
      compliance = clampMetric(compliance + 1);
    }
  }

  const idleSecs = staffList.filter((s) => s.role === 'SEC' && s.status === 'IDLE');
  if (idleSecs.length > 0) {
    const compGain = idleSecs.length * 2; // 从 +3 下调为 +2
    compliance = clampMetric(compliance + compGain);
    if (risks.length > 0 && Math.random() < 0.4) {
      const removed = risks.shift();
      if (removed) secMitigatedRiskTitle = removed.title;
    }
    dailyLogs.push({
      day: 20,
      title: '网安专家 SEC 挂机巡检加固',
      detail: secMitigatedRiskTitle
        ? `排查并闭环 1 条隐患，合规值 +${compGain}`
        : `完成全司内网基线扫描与漏洞封堵，合规值 +${compGain}`,
      tone: 'milestone',
    });
  }

  // === Day 21: 空闲 FIN（财务采购）梳理票据与招采合规 ===
  let finComplianceNote: string | undefined;
  const idleFins = staffList.filter((s) => s.role === 'FIN' && s.status === 'IDLE');
  if (idleFins.length > 0) {
    const compGain = idleFins.length * 2;
    compliance = clampMetric(compliance + compGain);
    let clearedLow = false;
    const lowIdx = risks.findIndex((r) => r.severity === 'LOW');
    if (lowIdx !== -1 && Math.random() < 0.3) {
      risks.splice(lowIdx, 1);
      clearedLow = true;
    }
    finComplianceNote = clearedLow
      ? `梳理发票与采购台账，合规值 +${compGain} 并顺手核销 1 条低危票据隐患`
      : `完善招采比价与财务凭证规范，审计合规值 +${compGain}`;
    dailyLogs.push({
      day: 21,
      title: '财务采购 FIN 规范票据与招采合规',
      detail: finComplianceNote,
      tone: 'milestone',
    });
  }

  // === Day 22: FDE 培养毕业 ===
  const graduatedFdeNames: string[] = [];
  staffList = staffList.map((member) => {
    if (member.status === 'TRAINING_FDE' && member.fdeTrainingRemaining > 0) {
      const left = member.fdeTrainingRemaining - 1;
      if (left <= 0) {
        graduatedFdeNames.push(member.name);
        stats.fdeCultivatedCount += 1;
        return {
          ...member,
          role: 'FDE',
          tier: 'ACE',
          monthlySalary: roundMoney(Math.min(5.0, member.monthlySalary + 0.9)),
          efficiency: Math.max(138, member.efficiency + 22),
          loyalty: 95,
          hasFdePotential: false,
          fdeTrainingRemaining: 0,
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
    morale = clampMetric(morale + 5);
    dailyLogs.push({
      day: 22,
      title: `SSR 金卡诞生！${graduatedFdeNames.join('、')} 晋升 FDE`,
      detail: '3 回合内部培养圆满毕业，全能交付效率 +30% 且自带高忠诚度！（士气 +5）',
      tone: 'milestone',
    });
  }

  // === Day 25: 士气 < 20 触发离职潮 ===
  const attritionStaffNames: string[] = [];
  if (morale < 20 && staffList.length > 1) {
    const candidates = staffList
      .filter((s) => s.status !== 'LOCKED_OUTSOURCING' && s.loyalty < 90)
      .sort((a, b) => a.loyalty - b.loyalty);
    const leaveCount = Math.min(candidates.length, morale < 10 ? 2 : 1);
    const leavers = candidates.slice(0, leaveCount);
    const leaverIds = new Set(leavers.map((l) => l.id));

    for (const l of leavers) {
      attritionStaffNames.push(`${l.name}(${l.role})`);
      for (const proj of nextProjects) {
        proj.assignedStaffIds = proj.assignedStaffIds.filter((id) => id !== l.id);
      }
    }
    staffList = staffList.filter((s) => !leaverIds.has(s.id));

    if (attritionStaffNames.length > 0) {
      reputation = clampMetric(reputation - 5);
      dailyLogs.push({
        day: 25,
        title: '士气崩盘触发核心离职潮！',
        detail: `${attritionStaffNames.join('、')} 提交离职申请离开公司，市场口碑 -5`,
        tone: 'warning',
      });
    }
  }

  // === Day 29: 老板自然微回血 ===
  if (!bossHospitalizedThisTurn) {
    bossHp = clampMetric(bossHp + 10);
  }

  // === Day 30: 季度抽查 / 年度审计与考核清算（加大考核与审计难度） ===
  let auditLiquidation: AuditLiquidationSummary | undefined;
  const isQuarterEnd = settledTurn % 3 === 0;
  const isYearEnd = settledTurn % 12 === 0;

  if (isQuarterEnd) {
    const fiscalYear = Math.ceil(settledTurn / 12);
    const quarterNum = ((settledTurn / 3 - 1) % 4) + 1;
    const quarterLabel = isYearEnd
      ? `第 ${fiscalYear} 财年终期大审计与年度考核`
      : `FY${fiscalYear} Q${quarterNum} 季度审计抽查`;

    const drawCount = isYearEnd ? Math.min(risks.length, 4) : Math.min(risks.length, 2);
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
      // 加大审计合规难度：隐患更难蒙混过关
      const defuseChance =
        (compliance >= 88 ? 0.16 : 0.03) +
        (hasPmo ? 0.12 : 0) -
        (risk.severity === 'HIGH' ? 0.25 : risk.severity === 'MEDIUM' ? 0.12 : 0);
      const exploded = Math.random() >= Math.max(0.03, defuseChance);

      if (exploded) {
        stats.risksExploded += 1;
        compliance = clampMetric(compliance - risk.compliancePenalty);
        cash = roundMoney(cash - risk.cashPenalty);
        totalExpense = roundMoney(totalExpense + risk.cashPenalty);
        fineAndAuditExpense = roundMoney(fineAndAuditExpense + risk.cashPenalty);
        kpi = clampMetric(kpi - risk.kpiPenalty);

        totalCompDelta -= risk.compliancePenalty;
        totalCashDelta = roundMoney(totalCashDelta - risk.cashPenalty);
        totalKpiDelta -= risk.kpiPenalty;

        items.push({
          riskId: risk.id,
          title: risk.title,
          source: risk.source,
          severity: risk.severity,
          exploded: true,
          resolutionText: `审计翻牌爆雷！罚款 -${risk.cashPenalty}万，合规 -${risk.compliancePenalty}，考核 -${risk.kpiPenalty}`,
          complianceDelta: -risk.compliancePenalty,
          cashDelta: -risk.cashPenalty,
          kpiDelta: -risk.kpiPenalty,
        });
      } else {
        items.push({
          riskId: risk.id,
          title: risk.title,
          source: risk.source,
          severity: risk.severity,
          exploded: false,
          resolutionText: '凭借完整备查台账与及时说明，惊险过关核销！',
          complianceDelta: 0,
          cashDelta: 0,
          kpiDelta: 0,
        });
      }
    }

    // 季度考核承压：若本季度未完成任何内部考核单，考核办扣 3 分
    let quarterKpiPenaltyNote: string | undefined;
    if (internalCompletedThisQuarter === 0) {
      kpi = clampMetric(kpi - 3);
      totalKpiDelta -= 3;
      quarterKpiPenaltyNote = '本季度未交付任何内部考核单，集团考核办通报扣分 -3';
    }
    internalCompletedThisQuarter = 0;

    let annualKpiPassed: boolean | undefined;
    let annualBonusCash: number | undefined;

    if (isYearEnd) {
      annualKpiPassed = kpi >= 60;
      if (annualKpiPassed && settledTurn < state.maxTurns) {
        annualBonusCash = kpi >= 80 ? 30 : 18;
        otherRevenue = roundMoney(otherRevenue + annualBonusCash);
        addIncome(
          annualBonusCash,
          30,
          `第 ${fiscalYear} 财年考核达标奖励`,
          `集团颁发年度经营达标激励金 +${annualBonusCash}万！`,
        );
      }
    }

    if (drawnRisks.length === 0) {
      compliance = clampMetric(compliance + 1);
      totalCompDelta += 1;
    }

    stats.auditsSurvived += 1;
    auditLiquidation = {
      type: isYearEnd ? 'ANNUAL' : 'QUARTERLY',
      quarterLabel,
      items,
      totalComplianceDelta: totalCompDelta,
      totalCashDelta,
      totalKpiDelta,
      annualKpiTarget: isYearEnd ? 60 : undefined,
      annualKpiPassed,
      annualBonusCash,
      quarterKpiPenaltyNote,
    };

    dailyLogs.push({
      day: 30,
      title: `${quarterLabel}完成`,
      detail:
        drawnRisks.length === 0
          ? `零隐患抽检通过（合规 +1）${quarterKpiPenaltyNote ? '；' + quarterKpiPenaltyNote : ''}`
          : `抽查 ${drawnRisks.length} 条隐患，爆雷 ${items.filter((i) => i.exploded).length} 条`,
      tone: items.some((i) => i.exploded) || quarterKpiPenaltyNote ? 'warning' : 'milestone',
    });
  }

  dailyLogs.sort((a, b) => a.day - b.day);

  // 生成本月随机推进弹窗（0~2 次，可整月不出现）
  const midMonthEvents = rollMidMonthEvents(settledTurn);

  // 组装月结财务报表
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
  });

  // 胜负判定（现金流连续 3 个月 < 0 才破产；游戏周期为 2 年 24 回合）
  const nextNegativeCashStreak = cash < 0 ? state.negativeCashStreak + 1 : 0;
  let ending: EndingType | null = null;
  let endingReason: string | null = null;

  if (compliance < 20) {
    ending = 'AUDIT_MELTDOWN';
    endingReason = `审计合规值跌破红线（当前 ${compliance}/100），触发“审计熔断”，公司业务被紧急叫停并移交集团调查！`;
  } else if (nextNegativeCashStreak >= 3) {
    ending = 'BANKRUPT';
    endingReason = `账面现金连续 3 个回合为负（当前 ${cash}万），发不出工资与供应商货款，触发资金链断裂破产！`;
  } else if (isYearEnd && kpi < 60) {
    ending = 'KPI_DISMISSED';
    endingReason = `第 ${Math.ceil(settledTurn / 12)} 财年末内部考核分仅 ${kpi}/100（未达及格线 60 分），董事会宣布考核不达标就地免职！`;
  } else if (settledTurn >= state.maxTurns) {
    if (cash >= 360 && reputation >= 65 && kpi >= 78) {
      ending = 'VICTORY_UNICORN';
      endingReason = `历经 24 个月惊涛骇浪，公司账面现金高达 ${cash}万、口碑 ${reputation}、考核 ${kpi}，成为集团内外公认的科技标杆独角兽！`;
    } else if (kpi >= 72 && compliance >= 68) {
      ending = 'VICTORY_STEADY';
      endingReason = `两年稳扎稳打、合规经营，完美平衡内部考核与外部市场，荣升集团核心数字化柱石！`;
    } else {
      ending = 'VICTORY_SURVIVOR';
      endingReason = `顶住领导转向、友商梦游与审计风暴，你硬生生在夹缝中带领《何以美好》完整活过了全部 24 个月（2 个财年）！`;
    }
  }

  const netCashFlow = roundMoney(totalIncome - totalExpense);
  stats.totalRevenue = roundMoney(stats.totalRevenue + totalIncome);
  stats.totalExpense = roundMoney(stats.totalExpense + totalExpense);

  // 评估三档公司规模与员工工位上限（12 -> 18 -> 25 人封顶）
  const scaleResult = evaluateCompanyScale(
    stats.completedProjects,
    cash,
    stats.totalRevenue,
    state.companyScaleTier,
  );
  let companyScaleUpgradedTo: MonthlyReport['companyScaleUpgradedTo'];
  if (scaleResult.tier > state.companyScaleTier) {
    companyScaleUpgradedTo = {
      tier: scaleResult.tier,
      label: scaleResult.label,
      newMaxHeadcount: scaleResult.maxHeadcount,
    };
    dailyLogs.push({
      day: 29,
      title: `🏢 公司规模晋升：${scaleResult.label}！`,
      detail: `凭借出色交付规模与盈利能力，公司扩租新楼层，员工工位上限提升至 ${scaleResult.maxHeadcount} 人！`,
      tone: 'milestone',
    });
    dailyLogs.sort((a, b) => a.day - b.day);
  }

  const metricDeltas: MetricDelta = {
    cash: roundMoney(cash - state.metrics.cash),
    kpi: kpi - state.metrics.kpi,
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
    fdePassiveTriggers: fdePassiveTriggers.length > 0 ? fdePassiveTriggers : undefined,
    productizationAwardedCount:
      productizationAwardedCount > 0 ? productizationAwardedCount : undefined,
    graduatedFdeNames,
    attritionStaffNames,
    hospitalizedNotice,
    auditLiquidation,
  };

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
        financialStatement.totalDirectCost + financialStatement.totalOperatingExpense,
      ),
      netProfit: financialStatement.netProfit,
    },
  ];

  const nextState: GameState = {
    ...state,
    turn: settledTurn + 1,
    phase: 'SETTLEMENT',
    metrics: {
      cash,
      kpi,
      compliance,
      morale,
      reputation,
      bossHp,
    },
    negativeCashStreak: nextNegativeCashStreak,
    companyScaleTier: scaleResult.tier,
    maxHeadcount: scaleResult.maxHeadcount,
    internalCompletedThisQuarter,
    inHouseProductCounter,
    staff: staffList,
    activeProjects: nextProjects,
    buffInventory: nextInventory,
    auditRisks: risks,
    pendingReport: report,
    hrCandidates: [],
    hrRerolledThisTurn: false,
    headhuntBoostActive: state.headhuntBoostNextTurn,
    headhuntBoostNextTurn: false,
    projectOpportunities: [],
    vendorDinnerShieldTurns: Math.max(0, state.vendorDinnerShieldTurns - 1),
    currentEvent: null,
    selectedEventOptionId: null,
    lastEventResult: null,
    execActionsUsed: [],
    execActionLogs: [],
    bossHospitalizedThisTurn,
    bossHospitalizedNextTurn: false,
    history: nextHistory,
    stats,
    ending,
    endingReason,
  };

  return { nextState, report };
}
