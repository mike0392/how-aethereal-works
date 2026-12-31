import {
  BUFF_ITEMS,
  COMPANY_SCALE_TIERS,
  MAX_BUFF_STACK,
} from '../data/buffItems';
import { evaluateFinalRun } from '../data/endings';
import {
  buildAnnualBonusOptions,
  drawContextualEvent,
} from '../data/events';
import {
  calculateEffectiveBidWinRate,
  createStarterProject,
  drawProjectOpportunities,
} from '../data/projects';
import {
  calculateSeveranceCost,
  createStarterStaff,
  drawHrCandidates,
} from '../data/staffPool';
import {
  canStartResearch,
  getBranchNodes,
  getEffectiveBuffPrice,
  getEffectiveEventOptionEffects,
  getEffectiveExecHpCost,
  getTechModifiers,
  TECH_NODE_MAP,
} from '../data/techTree';
import { formatMoney, getLanguage, isEn, L } from '../i18n';
import {
  getBuffItemLocalized,
  localizeAnnualBonusOptions,
  localizeCompetitorName,
  localizeEventCard,
  localizeMidMonthEvent,
  localizeProjectDisplay,
} from '../i18n/localize';
import type {
  BudgetTier,
  BuffItemId,
  EndingType,
  ExecActionId,
  ExecActionLog,
  FdeRaiseRequest,
  GameMode,
  GameState,
  MetricDelta,
  TechBranchId,
  TechId,
} from '../types/game';
import {
  clampMetric,
  computeAutoFillStaffIds,
  createAuditRisk,
  evaluateCompanyScale,
  getProjectEstimatedProfit,
  isOutsourcedProject,
  isStarterStaff,
  isVipVoucherDeadlineValid,
  recomputeFinancialStatement,
  roundMoney,
  simulateMonth,
} from './monthlySimulator';

export const SAVE_STORAGE_KEY = 'how_aethereal_works_save_v6';
const GAME_VERSION = 6;
export const DEFAULT_COMPANY_NAME = 'Aethereal';

export function normalizeCompanyName(raw?: string): string {
  const cleaned = (raw ?? '').trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : DEFAULT_COMPANY_NAME;
}

export const HR_REROLL_COST = 15; // 高阶猎头专场重抽成本：15万（发3张牌且100%过滤管培生与摸鱼新人）
export const FDE_TRAINING_COST = 30; // FDE 培养成本：30万

const PR_PROMOTION_FLAVOR_POOL: { zh: string; en: string }[] = [
  {
    zh: '受邀在维港科技峰会发表主题演讲，会后微信加上了十几位甲方信息总监！',
    en: 'Delivered a keynote at the Victoria Harbour Tech Summit and collected a dozen client CIOs on LinkedIn!',
  },
  {
    zh: '带队参加人工智能创新展并接受科技媒体专访，公司品牌曝光度大涨！',
    en: 'Led the team at the AI Innovation Expo and landed a tech-media feature interview — brand buzz surged!',
  },
  {
    zh: '在政企客户闭门沙龙上分享实战避坑指南，口碑在圈内迅速传开！',
    en: 'Shared battle-tested war stories at a closed-door enterprise salon — word of mouth spread fast!',
  },
  {
    zh: '联合行业协会举办技术开放日并发布白皮书，赢得一众甲方点赞！',
    en: 'Co-hosted a Tech Open Day and published a whitepaper with the industry guild — clients loved it!',
  },
];

const BEGGING_FLAVOR_POOL: { zh: string; en: string }[] = [
  {
    zh: '找集团信息化兄弟单位凑了笔“联合预研共建费”，附赠对方处长一顿吐槽。',
    en: 'Scrounged a "joint R&D co-funding grant" from a sister Group IT unit — along with a 40-minute rant from their director.',
  },
  {
    zh: '向科创中心申请到一笔小微数字化示范应急补贴，财务笑得合不拢嘴。',
    en: 'Scored an emergency SME digital-transformation grant from the Innovation Hub — Finance is grinning ear to ear.',
  },
  {
    zh: '靠老同事关系接了个加急架构咨询私活，周末两天手搓 80 页 PPT 落袋！',
    en: 'Called in an old favor for a rush architecture advisory gig — cranked out an 80-slide deck over the weekend!',
  },
  {
    zh: '把闲置测试机柜租给隔壁创业团队跑模型测试，赚了笔零花钱。',
    en: 'Subleased idle test racks to the startup next door for model training — easy pocket money.',
  },
  {
    zh: '在集团季度预算评审会上声泪俱下哭穷半小时，总部特批了一笔周转金。',
    en: 'Delivered a tear-jerking 30-minute poverty pitch at Group Budget Review — HQ wired an emergency bridge fund.',
  },
];

export type GameAction =
  | {
      type: 'RESET_GAME';
      companyName?: string;
      gameMode?: GameMode;
      selectedTechBranch?: TechBranchId | null;
    }
  | { type: 'SET_COMPANY_NAME'; companyName: string }
  | { type: 'SELECT_TECH_BRANCH'; branch: TechBranchId }
  | { type: 'START_TECH_RESEARCH'; techId: TechId }
  | { type: 'RESOLVE_MID_MONTH_EVENT'; eventId: string; accept: boolean }
  | { type: 'RESOLVE_FDE_RAISE'; requestId: string; accept: boolean }
  | { type: 'RESOLVE_TRAINEE_PROMOTION'; requestId: string; promote: boolean }
  | { type: 'RESOLVE_ANNUAL_BONUS'; optionId: 'NONE' | 'NORMAL' | 'GENEROUS' }
  | { type: 'DISMISS_LOTTERY_POPUP' }
  | { type: 'CONFIRM_SETTLEMENT' }
  | { type: 'FINISH_TALENT_PHASE' }
  // Phase 2: HR
  | { type: 'REVEAL_CANDIDATE'; candidateId: string }
  | { type: 'HIRE_CANDIDATE'; candidateId: string }
  | { type: 'REROLL_HR' }
  | { type: 'FIRE_STAFF'; staffId: string }
  | { type: 'START_FDE_TRAINING'; staffId: string }
  | { type: 'FINISH_HR_PHASE' }
  // Phase 3: PROJECTS
  | { type: 'REVEAL_PROJECT'; opportunityId: string }
  | { type: 'ACCEPT_PROJECT'; opportunityId: string }
  | { type: 'SKIP_PROJECT'; opportunityId: string }
  | { type: 'ASSIGN_STAFF_TO_PROJECT'; projectId: string; staffId: string }
  | { type: 'UNASSIGN_STAFF_FROM_PROJECT'; projectId: string; staffId: string }
  | { type: 'AUTO_FILL_PROJECT'; projectId: string }
  | { type: 'CLEAR_PROJECT_STAFF'; projectId: string }
  | { type: 'SET_PROJECT_BUDGET_TIER'; projectId: string; tier: BudgetTier }
  | {
      type: 'APPLY_BUFF_TO_PROJECT';
      projectId: string;
      buffId: BuffItemId;
      buyIfMissing: boolean;
    }
  | { type: 'REMOVE_BUFF_FROM_PROJECT'; projectId: string; buffId: BuffItemId }
  | { type: 'BUY_BUFF_TO_INVENTORY'; buffId: BuffItemId }
  | { type: 'FINISH_PROJECTS_PHASE' }
  // Phase 4: EVENT（支持确认前反复切换选项；英雄 L5B 支持每回合重掷一次！）
  | { type: 'SELECT_EVENT_OPTION'; optionId: string }
  | { type: 'REROLL_EVENT' }
  | { type: 'CONFIRM_EVENT_OPTION' }
  | { type: 'FINISH_EVENT_PHASE' }
  // Phase 5: EXEC_ACTION
  | {
      type: 'RUN_EXEC_ACTION';
      actionId: ExecActionId;
      targetProjectId?: string;
      lotteryStake?: 50 | 100 | 200;
    }
  | {
      type: 'RESOLVE_BLACKJACK_GAME';
      outcome: 'BLACKJACK_WIN' | 'WIN' | 'PUSH' | 'LOSE';
      playerScore: number;
      dealerScore: number;
    }
  | { type: 'END_MONTH' }
  // Debugger
  | {
      type: 'DEBUG_PATCH';
      cashDelta?: number;
      kpiDelta?: number;
      complianceDelta?: number;
      moraleDelta?: number;
      reputationDelta?: number;
      bossHpSet?: number;
      addSampleRisk?: boolean;
      clearAllRisks?: boolean;
      jumpToTurn?: number;
    };

export function createInitialGameState(
  companyName?: string,
  gameMode: GameMode = 'NORMAL',
  selectedTechBranch: TechBranchId | null = null,
): GameState {
  const starterStaff = createStarterStaff();
  const starterProject = createStarterProject();

  const assignedIds = new Set(starterProject.assignedStaffIds);
  const initializedStaff = starterStaff.map((s) =>
    assignedIds.has(s.id)
      ? { ...s, status: 'ASSIGNED' as const, assignedProjectId: starterProject.id }
      : s,
  );

  const tier1 = COMPANY_SCALE_TIERS[1];
  const effectiveBranch = gameMode === 'TALENT' ? selectedTechBranch : null;

  return {
    version: GAME_VERSION,
    companyName: normalizeCompanyName(companyName),
    gameMode,
    turn: 1,
    maxTurns: 24,
    phase: 'SETTLEMENT',
    metrics: {
      cash: 200,
      kpi: 60,
      compliance: 60,
      morale: 60,
      reputation: 20,
      bossHp: 100,
      maxBossHp: 100,
    },
    negativeCashStreak: 0,
    lowComplianceStreak: 0,
    companyScaleTier: 1,
    maxHeadcount: tier1.maxHeadcount, // 10
    maxActiveProjects: tier1.maxActiveProjects, // 5
    projectFlipQuota: tier1.projectFlipQuota, // 3
    projectFlipsUsed: 0,
    internalCompletedThisQuarter: 0,
    inHouseProductCounter: 0,
    staff: initializedStaff,
    activeProjects: [starterProject],
    pendingReceivables: [],
    completedTemplateIds: [],
    buffInventory: {
      AI_BOOST: 0,
      OVERTIME_ORDER: 0,
      SECRETARY_ADVICE: 1,
      VENDOR_COUPON: 0,
      TEMP_TEAM_PERMIT: 0,
      PRODUCTIZATION_KIT: 0,
      VIP_GIFT_VOUCHER: 0,
    },
    auditRisks: [
      createAuditRisk(
        L(
          '前任留下的历史招待费单据缺验收人签字',
          'Legacy hospitality receipts left by predecessor missing approver signature',
        ),
        L('前任历史遗留', 'Predecessor Legacy'),
        'LOW',
        1,
        8,
        5,
        3,
      ),
    ],
    selectedTechBranch: effectiveBranch,
    unlockedTechIds: [],
    activeTechResearch: null,
    eventRerolledThisTurn: false,
    firefightUsesThisTurn: 0,
    lotteryUsesThisTurn: 0,
    vipGiftVoucherBoughtThisTurn: false,
    pendingReport: null,
    hrCandidates: [],
    hrRerolledThisTurn: false,
    headhuntBoostActive: false,
    headhuntBoostNextTurn: false,
    projectOpportunities: [],
    vendorDinnerShieldTurns: 0,
    vendorPerfectShieldNextTurn: false,
    outsourceCostBonusDiscountNextTurn: 0,
    currentEvent: null,
    draftEventOptionId: null,
    selectedEventOptionId: null,
    lastEventResult: null,
    recentEventIds: [],
    execActionsLimitThisTurn: 2,
    execActionsLimitNextTurn: 2,
    execActionsUsed: [],
    execActionLogs: [],
    bossHospitalizedThisTurn: false,
    bossHospitalizedNextTurn: false,
    history: [
      {
        turn: 0,
        cash: 200,
        kpi: 60,
        compliance: 60,
        morale: 60,
        reputation: 20,
        headcount: initializedStaff.length,
        revenue: 0,
        expense: 0,
        netProfit: 0,
      },
    ],
    stats: {
      totalRevenue: 0,
      totalExpense: 0,
      inHouseRevenueTotal: 0,
      outsourcedMgmtRevenueTotal: 0,
      staffOutsourcingRevenueTotal: 0,
      otherRevenueTotal: 0,
      subcontractCostTotal: 0,
      projectDirectCostTotal: 0,
      payrollExpenseTotal: 0,
      overheadExpenseTotal: 0,
      moraleWelfareExpenseTotal: 0,
      fineAndAuditExpenseTotal: 0,
      completedProjects: 0,
      internalProjectsCompleted: 0,
      outsourcedMgmtCompleted: 0,
      inHouseCompleted: 0,
      failedOrOverdueProjects: 0,
      totalOverdueFines: 0,
      hiredCount: 0,
      firedCount: 0,
      fdeCultivatedCount: 0,
      traineesPromotedCount: 0,
      attritionCount: 0,
      auditsSurvived: 0,
      risksExploded: 0,
      beggingCount: 0,
      poachedCount: 0,
      lotteryWinnersCount: 0,
      gamblingCount: 0,
      firedStarterIds: [],
      hiredTraineeCount: 0,
      bidLostCount: 0,
      eventsResolvedCount: 0,
      parentMeetingCount: 0,
      firefightCount: 0,
      prCampaignCount: 0,
      fdeRaiseAcceptedCount: 0,
      fdeRaiseRejectedCount: 0,
      annualBonusNoneCount: 0,
      annualBonusGenerousCount: 0,
      overtimeOrderUsedCount: 0,
      negativeCashFlowMonths: 0,
      strategicTurnaroundCount: 0,
    },
    ending: null,
    endingReason: null,
    endingDeferredUntilReportAck: false,
  };
}

function applyMetricDelta(
  metrics: GameState['metrics'],
  delta: MetricDelta,
): GameState['metrics'] {
  return {
    cash: roundMoney(metrics.cash + (delta.cash ?? 0)),
    kpi: clampMetric(metrics.kpi + (delta.kpi ?? 0)),
    compliance: clampMetric(metrics.compliance + (delta.compliance ?? 0)),
    morale: clampMetric(metrics.morale + (delta.morale ?? 0)),
    reputation: clampMetric(metrics.reputation + (delta.reputation ?? 0)),
    bossHp: clampMetric(metrics.bossHp + (delta.bossHp ?? 0), 0, metrics.maxBossHp),
    maxBossHp: metrics.maxBossHp,
  };
}

function isFailureEndingType(ending: EndingType | null): boolean {
  return (
    ending === 'BANKRUPT' ||
    ending === 'KPI_DISMISSED' ||
    ending === 'AUDIT_MELTDOWN'
  );
}

/**
 * 月结阶段内发生任何交互（月中随机抉择、年终奖、FDE加薪、管培生转正）后，
 * 统一重算当月终局判定，确保：
 * 1) 第 24 月绝不会因月中回款/抉择导致 ending 被清空而穿透进入第 25 月；
 * 2) 若月中事件导致破产或连续 2 月合规 <20，会正确覆盖通关判定触发淘汰；
 * 3) 若第 24 月指标变动导致评价等级变化，state.ending 同步刷新。
 */
function recomputeSettlementEnding(
  nextState: GameState,
  settledTurn: number,
): GameState {
  const mods = getTechModifiers(nextState.unlockedTechIds);
  const isYearEnd = settledTurn % 12 === 0;
  const fiscalYear = Math.ceil(settledTurn / 12);
  const lastHist = nextState.history[nextState.history.length - 1];
  const yearEndKpi =
    lastHist && lastHist.turn === settledTurn
      ? lastHist.kpi
      : nextState.metrics.kpi;

  let ending: EndingType | null = null;
  let endingReason: string | null = null;

  if ((nextState.lowComplianceStreak ?? 0) >= 2 && !mods.immuneAuditMeltdown) {
    ending = 'AUDIT_MELTDOWN';
    endingReason = L(
      `审计合规值连续 2 个回合不满 20 分（当前 ${nextState.metrics.compliance}/100），触发“审计熔断”，公司业务被紧急叫停并移交集团调查！`,
      `Audit Compliance stayed below 20 for 2 consecutive months (now ${nextState.metrics.compliance}/100), triggering an "Audit Meltdown" — operations frozen and handed to Group Investigation!`,
    );
  } else if (nextState.negativeCashStreak >= mods.bankruptStreakLimit) {
    ending = 'BANKRUPT';
    endingReason = L(
      `账面现金连续 ${mods.bankruptStreakLimit} 个回合为负（当前 ${nextState.metrics.cash}万），发不出工资与供应商货款，触发资金链断裂破产！`,
      `Cash remained negative for ${mods.bankruptStreakLimit} consecutive months (now ${formatMoney(nextState.metrics.cash, 'en')}) — unable to cover payroll or vendors, triggering insolvency!`,
    );
  } else if (isYearEnd && yearEndKpi < mods.annualKpiTarget) {
    ending = 'KPI_DISMISSED';
    endingReason = L(
      `第 ${fiscalYear} 财年末内部考核分仅 ${yearEndKpi}/100（未达及格线 ${mods.annualKpiTarget} 分），董事会宣布考核不达标就地免职！`,
      `FY${fiscalYear} year-end KPI was only ${yearEndKpi}/100 (below the ${mods.annualKpiTarget} passing bar) — the Board voted for immediate dismissal!`,
    );
  } else if (settledTurn >= nextState.maxTurns) {
    const evalRes = evaluateFinalRun(nextState);
    ending = evalRes.ending.type;
    endingReason = evalRes.ending.epilogue;
  }

  // 若第 12 月原本因赤字被判淘汰、后经月中抉择救活且年终考核过关，确保第 2 财年考核分重置为 60
  const adjustedMetrics =
    !ending && settledTurn === 12 && nextState.metrics.kpi !== 60
      ? { ...nextState.metrics, kpi: 60 }
      : nextState.metrics;

  return {
    ...nextState,
    metrics: adjustedMetrics,
    ending,
    endingReason,
    endingDeferredUntilReportAck: Boolean(ending),
  };
}

function checkImmediateFailure(state: GameState): GameState {
  // 审计合规值不满 20 需连续 2 个回合才触发审计熔断（于月结统一结算），不再当回合立即出局
  return state;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESET_GAME') {
    const nextMode: GameMode = action.gameMode ?? state.gameMode ?? 'NORMAL';
    const nextBranch =
      nextMode === 'TALENT'
        ? action.selectedTechBranch !== undefined
          ? action.selectedTechBranch
          : state.selectedTechBranch
        : null;
    return createInitialGameState(
      action.companyName ?? state.companyName,
      nextMode,
      nextBranch,
    );
  }

  if (action.type === 'SET_COMPANY_NAME') {
    return {
      ...state,
      companyName: normalizeCompanyName(action.companyName),
    };
  }

  if (action.type === 'SELECT_TECH_BRANCH') {
    if (
      state.ending ||
      state.gameMode !== 'TALENT' ||
      state.selectedTechBranch !== null
    ) {
      return state;
    }
    return {
      ...state,
      selectedTechBranch: action.branch,
    };
  }

  if (action.type === 'START_TECH_RESEARCH') {
    if (
      state.ending ||
      state.gameMode !== 'TALENT' ||
      state.phase !== 'TALENT'
    ) {
      return state;
    }
    const check = canStartResearch(
      action.techId,
      state.selectedTechBranch,
      state.unlockedTechIds,
      state.activeTechResearch,
      state.metrics.cash,
    );
    if (!check.ok) return state;
    const node = TECH_NODE_MAP[action.techId];
    return {
      ...state,
      metrics: {
        ...state.metrics,
        cash: roundMoney(state.metrics.cash - node.cost),
      },
      activeTechResearch: {
        techId: node.id,
        totalMonths: node.durationMonths,
        remainingMonths: node.durationMonths,
        startedTurn: state.turn,
      },
      stats: {
        ...state.stats,
        totalExpense: roundMoney(state.stats.totalExpense + node.cost),
      },
    };
  }

  if (action.type === 'DEBUG_PATCH') {
    const nextMetrics = applyMetricDelta(state.metrics, {
      cash: action.cashDelta,
      kpi: action.kpiDelta,
      compliance: action.complianceDelta,
      morale: action.moraleDelta,
      reputation: action.reputationDelta,
    });
    if (action.bossHpSet !== undefined) {
      nextMetrics.bossHp = clampMetric(action.bossHpSet, 0, nextMetrics.maxBossHp);
    }
    let nextRisks = [...state.auditRisks];
    if (action.clearAllRisks) nextRisks = [];
    if (action.addSampleRisk) {
      nextRisks.push(
        createAuditRisk(
          L(
            '调试注入：未走比价流程的紧急硬件采购单',
            'Debug: Unquoted urgent hardware PO bypassing tender',
          ),
          L('Debug 控制台', 'Debug Console'),
          'MEDIUM',
          state.turn,
          14,
          12,
          6,
        ),
      );
    }
    const nextTurn =
      action.jumpToTurn !== undefined
        ? Math.max(1, Math.min(state.maxTurns, action.jumpToTurn))
        : state.turn;
    const scale = evaluateCompanyScale(
      state.stats.completedProjects,
      nextMetrics.cash,
      state.stats.totalRevenue,
      state.companyScaleTier,
    );
    return checkImmediateFailure({
      ...state,
      turn: nextTurn,
      metrics: nextMetrics,
      auditRisks: nextRisks,
      usedDebug: true,
      companyScaleTier: scale.tier,
      maxHeadcount: scale.maxHeadcount,
      maxActiveProjects: scale.maxActiveProjects,
      projectFlipQuota: scale.projectFlipQuota,
    });
  }

  // ================= 月结交互：中六合彩弹窗关闭 =================
  if (action.type === 'DISMISS_LOTTERY_POPUP') {
    if (!state.pendingReport?.lotteryWinnerPopup) return state;
    return {
      ...state,
      pendingReport: {
        ...state.pendingReport,
        lotteryWinnerPopup: {
          ...state.pendingReport.lotteryWinnerPopup,
          dismissed: true,
        },
      },
    };
  }

  // ================= 月结交互：FDE 加薪诉求处理 =================
  if (action.type === 'RESOLVE_FDE_RAISE') {
    if (
      state.phase !== 'SETTLEMENT' ||
      !state.pendingReport ||
      isFailureEndingType(state.ending)
    ) {
      return state;
    }
    const report = state.pendingReport;
    const req = report.fdeRaiseRequests.find((r) => r.id === action.requestId);
    if (!req || req.status !== 'PENDING') return state;

    let nextStaff = [...state.staff];
    let nextProjects = state.activeProjects.map((p) => ({
      ...p,
      assignedStaffIds: [...p.assignedStaffIds],
      lockedStaffIds: [...p.lockedStaffIds],
    }));
    let nextMetrics = { ...state.metrics };
    let newStatus: FdeRaiseRequest['status'];
    let outcomeNote = '';

    if (action.accept) {
      newStatus = 'ACCEPTED';
      nextMetrics.morale = clampMetric(nextMetrics.morale + 2);
      nextStaff = nextStaff.map((s) =>
        s.id === req.staffId
          ? {
              ...s,
              monthlySalary: req.proposedSalary,
              loyalty: Math.min(100, s.loyalty + 8),
              nextRaiseDemandTurn: report.settledTurn + 6,
            }
          : s,
      );
      outcomeNote = L(
        `已同意调薪至 ${req.proposedSalary}万/月（+${req.raisePct}%）！未来 6 个月不再要求加薪，全员士气 +2。`,
        `Raise approved to ${formatMoney(req.proposedSalary, 'en')}/mo (+${req.raisePct}%)! Locked in for 6 months; team Morale +2.`,
      );
    } else {
      const staffMember = nextStaff.find((s) => s.id === req.staffId);
      const nextRefusalCount = (staffMember?.raiseRefusalCount ?? 0) + 1;
      const techMods = getTechModifiers(state.unlockedTechIds);
      const starterStays =
        Boolean(staffMember && isStarterStaff(staffMember)) &&
        nextMetrics.morale > 0;
      // 创始元老在士气归零前绝不离职；或士气 >= 90（英雄 L5A 为 75）时全员免疫离职
      if (
        starterStays ||
        nextMetrics.morale >= techMods.moraleQuitShieldThreshold
      ) {
        newStatus = 'REFUSED_STAYED';
        nextStaff = nextStaff.map((s) =>
          s.id === req.staffId
            ? {
                ...s,
                raiseRefusalCount: nextRefusalCount,
                nextRaiseDemandTurn: report.settledTurn + 3,
              }
            : s,
        );
        outcomeNote = starterStays
          ? L(
              `虽然婉拒加薪，但创始元老 ${req.staffName} 与公司共进退（士气归零前绝不离职），决定继续留守！（3 个月后再次评估）`,
              `Raise declined, but founding veteran ${req.staffName} stands by the company until Morale hits 0 and chose to stay! (Next review in 3 mo)`,
            )
          : L(
              `虽然婉拒加薪，但因公司士气高达 ${nextMetrics.morale}（≥${techMods.moraleQuitShieldThreshold}），${req.staffName} 感念团队氛围决定留守！（3 个月后再次评估）`,
              `Raise declined, but with company Morale at ${nextMetrics.morale} (≥${techMods.moraleQuitShieldThreshold}), ${req.staffName} stayed for the culture! (Next review in 3 mo)`,
            );
      } else {
        const mustQuit = nextRefusalCount >= 2;
        const quitRoll = mustQuit || Math.random() < 0.35; // 30-40% 离职率，第二次必离职
        if (quitRoll) {
          newStatus = 'REFUSED_QUIT';
          nextStaff = nextStaff.filter((s) => s.id !== req.staffId);
          nextProjects = nextProjects.map((p) => ({
            ...p,
            assignedStaffIds: p.assignedStaffIds.filter((id) => id !== req.staffId),
            lockedStaffIds: p.lockedStaffIds.filter((id) => id !== req.staffId),
          }));
          nextMetrics.morale = clampMetric(nextMetrics.morale - 4);
          outcomeNote = mustQuit
            ? L(
                `已连续两次拒绝调薪，${req.staffName} 失望离职（士气 -4）！`,
                `Declined twice in a row — ${req.staffName} resigned in disappointment (Morale -4)!`,
              )
            : L(
                `婉拒加薪触发离职概率，${req.staffName} 递交辞呈离开公司（士气 -4）！`,
                `Declining the raise triggered a quit roll — ${req.staffName} handed in their resignation (Morale -4)!`,
              );
        } else {
          newStatus = 'REFUSED_STAYED';
          nextStaff = nextStaff.map((s) =>
            s.id === req.staffId
              ? {
                  ...s,
                  raiseRefusalCount: nextRefusalCount,
                  loyalty: Math.max(40, s.loyalty - 10),
                  nextRaiseDemandTurn: report.settledTurn + 3,
                }
              : s,
          );
          outcomeNote = L(
            `${req.staffName} 虽略有失落但暂且留下（3 个月后将再次提出加薪，若再次拒绝将必定离职！）。`,
            `${req.staffName} is disappointed but staying for now (will ask again in 3 mo — a second refusal guarantees resignation!).`,
          );
        }
      }
    }

    const nextHistory = state.history.map((h, i) =>
      i === state.history.length - 1
        ? { ...h, morale: nextMetrics.morale, headcount: nextStaff.length }
        : h,
    );

    const updatedFdeState: GameState = {
      ...state,
      metrics: nextMetrics,
      staff: nextStaff,
      activeProjects: nextProjects,
      history: nextHistory,
      stats: {
        ...state.stats,
        fdeRaiseAcceptedCount:
          (state.stats.fdeRaiseAcceptedCount ?? 0) + (action.accept ? 1 : 0),
        fdeRaiseRejectedCount:
          (state.stats.fdeRaiseRejectedCount ?? 0) + (!action.accept ? 1 : 0),
        attritionCount:
          (state.stats.attritionCount ?? 0) +
          (newStatus === 'REFUSED_QUIT' ? 1 : 0),
      },
      pendingReport: {
        ...report,
        fdeRaiseRequests: report.fdeRaiseRequests.map((r) =>
          r.id === req.id ? { ...r, status: newStatus, outcomeNote } : r,
        ),
      },
    };
    return report.settledTurn >= state.maxTurns
      ? recomputeSettlementEnding(updatedFdeState, report.settledTurn)
      : updatedFdeState;
  }

  // ================= 月结交互：管培生转正手动确认 =================
  if (action.type === 'RESOLVE_TRAINEE_PROMOTION') {
    if (
      state.phase !== 'SETTLEMENT' ||
      !state.pendingReport ||
      isFailureEndingType(state.ending)
    ) {
      return state;
    }
    const report = state.pendingReport;
    const list = report.traineePromotionRequests ?? [];
    const req = list.find((r) => r.id === action.requestId);
    if (!req || req.status !== 'PENDING') return state;

    let nextStaff = [...state.staff];
    let nextMetrics = { ...state.metrics };
    const nextStats = { ...state.stats };
    const nextHrEvents = [...report.hrEvents];
    let newStatus: 'PROMOTED' | 'KEPT_TRAINEE';
    let outcomeNote = '';

    if (action.promote) {
      newStatus = 'PROMOTED';
      nextStaff = nextStaff.map((s) =>
        s.id === req.staffId
          ? {
              ...s,
              tier: 'STANDARD',
              efficiency: req.proposedEfficiency,
              monthlySalary: req.proposedSalary,
              loyalty: Math.min(100, s.loyalty + 6),
              traineePromotionDeclined: false,
            }
          : s,
      );
      nextMetrics.morale = clampMetric(nextMetrics.morale + 1);
      nextStats.traineesPromotedCount =
        (nextStats.traineesPromotedCount ?? 0) + 1;
      outcomeNote = L(
        `已批准转正！${req.staffName} 晋升正式员工，能力跃升至 ${req.proposedEfficiency}（+35），月薪调整至 ${req.proposedSalary}万/月（团队士气 +1）。`,
        `Promotion approved! ${req.staffName} is now full-time — Eff jumped to ${req.proposedEfficiency} (+35), salary ${formatMoney(req.proposedSalary, 'en')}/mo (Morale +1).`,
      );
      nextHrEvents.push({
        id: `hr_trainee_promo_${req.staffId}_${report.settledTurn}`,
        staffName: req.staffName,
        role: req.role,
        kind: 'TRAINEE_PROMOTED',
        title: L(
          `🎓 管培生转正：${req.staffName} 晋升正式员工！`,
          `🎓 Trainee Promoted: ${req.staffName} Converted to Full-Time!`,
        ),
        detail: L(
          `老板亲自批准转正！能力提升至 ${req.proposedEfficiency}，月薪调整至 ${req.proposedSalary}万/月。`,
          `Approved by the CEO! Eff raised to ${req.proposedEfficiency}, salary adjusted to ${formatMoney(req.proposedSalary, 'en')}/mo.`,
        ),
        tone: 'positive',
      });
    } else {
      newStatus = 'KEPT_TRAINEE';
      nextStaff = nextStaff.map((s) =>
        s.id === req.staffId
          ? {
              ...s,
              traineePromotionDeclined: true,
            }
          : s,
      );
      outcomeNote = L(
        `已决定暂不转正，${req.staffName} 继续维持管培生身份与原薪资（${req.currentSalary}万/月）现状。`,
        `Kept as trainee — ${req.staffName} stays on current trainee terms (${formatMoney(req.currentSalary, 'en')}/mo).`,
      );
    }

    const nextHistory = state.history.map((h, i) =>
      i === state.history.length - 1
        ? { ...h, morale: nextMetrics.morale, headcount: nextStaff.length }
        : h,
    );

    const updatedPromoState: GameState = {
      ...state,
      metrics: nextMetrics,
      staff: nextStaff,
      history: nextHistory,
      stats: nextStats,
      pendingReport: {
        ...report,
        hrEvents: nextHrEvents,
        traineePromotionRequests: list.map((r) =>
          r.id === req.id ? { ...r, status: newStatus, outcomeNote } : r,
        ),
      },
    };
    return report.settledTurn >= state.maxTurns
      ? recomputeSettlementEnding(updatedPromoState, report.settledTurn)
      : updatedPromoState;
  }

  // ================= 月结交互：每年 12 月底年终奖拍板 =================
  if (action.type === 'RESOLVE_ANNUAL_BONUS') {
    if (
      state.phase !== 'SETTLEMENT' ||
      isFailureEndingType(state.ending) ||
      !state.pendingReport?.annualBonusDecision ||
      state.pendingReport.annualBonusDecision.chosenOptionId !== 'PENDING'
    ) {
      return state;
    }
    const report = state.pendingReport;
    const dec = report.annualBonusDecision!;
    const options = localizeAnnualBonusOptions(
      buildAnnualBonusOptions(dec.totalPayroll),
      getLanguage(),
    );
    const chosen = options.find((o) => o.id === action.optionId);
    if (!chosen) return state;

    const nextMetrics = applyMetricDelta(state.metrics, {
      cash: -chosen.cashCost,
      morale: chosen.moraleDelta,
      reputation: chosen.reputationDelta,
    });
    const nextTotalExpense = roundMoney(report.totalExpense + chosen.cashCost);
    const fs = report.financialStatement;
    const nextFs = recomputeFinancialStatement({
      inHouseProjectRevenue: fs.inHouseProjectRevenue,
      outsourcedMgmtRevenue: fs.outsourcedMgmtRevenue,
      staffOutsourcingRevenue: fs.staffOutsourcingRevenue,
      otherRevenue: fs.otherRevenue,
      subcontractCost: fs.subcontractCost,
      projectDirectCost: fs.projectDirectCost,
      payrollExpense: roundMoney(fs.payrollExpense + chosen.cashCost),
      overheadExpense: fs.overheadExpense,
      moraleWelfareExpense: fs.moraleWelfareExpense,
      fineAndAuditExpense: fs.fineAndAuditExpense,
      openingCash: fs.openingCash,
      closingCash: nextMetrics.cash,
      prevMonthRevenue: fs.prevMonthRevenue,
      prevMonthNetProfit: fs.prevMonthNetProfit,
      prevMonthCash: fs.prevMonthCash,
    });

    const outcomeNote = L(
      `已拍板【${chosen.stampText}】：支出 ${chosen.cashCost}万，士气 ${
        chosen.moraleDelta >= 0 ? '+' : ''
      }${chosen.moraleDelta}${
        chosen.reputationDelta > 0 ? `，口碑 +${chosen.reputationDelta}` : ''
      }`,
      `Decided [${chosen.stampText}]: spent ${formatMoney(chosen.cashCost, 'en')}, Morale ${
        chosen.moraleDelta >= 0 ? '+' : ''
      }${chosen.moraleDelta}${
        chosen.reputationDelta > 0 ? `, Rep +${chosen.reputationDelta}` : ''
      }`,
    );

    const nextHistory = state.history.map((h, i) =>
      i === state.history.length - 1
        ? {
            ...h,
            cash: nextMetrics.cash,
            morale: nextMetrics.morale,
            reputation: nextMetrics.reputation,
            expense: roundMoney(
              nextFs.totalDirectCost + nextFs.totalOperatingExpense,
            ),
            netProfit: nextFs.netProfit,
          }
        : h,
    );

    let nextNegativeCashStreak = state.negativeCashStreak;
    if (report.cashEnd >= 0 && nextMetrics.cash < 0) {
      nextNegativeCashStreak = state.negativeCashStreak + 1;
    }

    return recomputeSettlementEnding(
      {
        ...state,
        metrics: nextMetrics,
        negativeCashStreak: nextNegativeCashStreak,
        history: nextHistory,
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + chosen.cashCost),
          payrollExpenseTotal: roundMoney(
            (state.stats.payrollExpenseTotal ?? 0) + chosen.cashCost,
          ),
          annualBonusNoneCount:
            (state.stats.annualBonusNoneCount ?? 0) +
            (action.optionId === 'NONE' ? 1 : 0),
          annualBonusGenerousCount:
            (state.stats.annualBonusGenerousCount ?? 0) +
            (action.optionId === 'GENEROUS' ? 1 : 0),
        },
        pendingReport: {
          ...report,
          cashEnd: nextMetrics.cash,
          totalExpense: nextTotalExpense,
          netCashFlow: roundMoney(report.totalIncome - nextTotalExpense),
          financialStatement: nextFs,
          annualBonusDecision: {
            ...dec,
            chosenOptionId: action.optionId,
            outcomeNote,
          },
        },
      },
      report.settledTurn,
    );
  }

  // ================= 月结交互：月中随机抉择弹窗 =================
  if (action.type === 'RESOLVE_MID_MONTH_EVENT') {
    if (state.phase !== 'SETTLEMENT' || !state.pendingReport) return state;
    const report = state.pendingReport;
    const target = report.midMonthEvents.find((e) => e.id === action.eventId);
    if (!target || target.choice !== 'PENDING') return state;

    const updatedEvents = report.midMonthEvents.map((e) =>
      e.id === action.eventId
        ? {
            ...e,
            choice: action.accept ? ('ACCEPTED' as const) : ('REJECTED' as const),
          }
        : e,
    );

    let nextMetrics = { ...state.metrics };
    const nextRisks = [...state.auditRisks];
    const nextStats = { ...state.stats };
    let nextTotalIncome = report.totalIncome;
    let nextTotalExpense = report.totalExpense;
    const fs = { ...report.financialStatement };
    const nextLogs = [...report.dailyLogs];

    if (action.accept) {
      nextMetrics = applyMetricDelta(nextMetrics, {
        cash: target.cashDelta,
        morale: target.moraleDelta,
        compliance: target.complianceDelta,
      });

      if (target.cashDelta > 0) {
        nextTotalIncome = roundMoney(nextTotalIncome + target.cashDelta);
        fs.otherRevenue = roundMoney(fs.otherRevenue + target.cashDelta);
        nextStats.totalRevenue = roundMoney(
          nextStats.totalRevenue + target.cashDelta,
        );
        nextStats.otherRevenueTotal = roundMoney(
          (nextStats.otherRevenueTotal ?? 0) + target.cashDelta,
        );
      } else if (target.cashDelta < 0) {
        const spent = Math.abs(target.cashDelta);
        nextTotalExpense = roundMoney(nextTotalExpense + spent);
        fs.moraleWelfareExpense = roundMoney(fs.moraleWelfareExpense + spent);
        nextStats.totalExpense = roundMoney(nextStats.totalExpense + spent);
        nextStats.moraleWelfareExpenseTotal = roundMoney(
          (nextStats.moraleWelfareExpenseTotal ?? 0) + spent,
        );
      }

      const locTarget = localizeMidMonthEvent(target, getLanguage());
      let plantedRisk = false;
      if (
        target.auditRiskTitle &&
        target.auditRiskChance &&
        Math.random() < target.auditRiskChance
      ) {
        plantedRisk = true;
        nextRisks.push(
          createAuditRisk(
            locTarget.auditRiskTitle ?? target.auditRiskTitle,
            L(
              `月中抉择《${target.title}》`,
              `Mid-Month Decision "${locTarget.title}"`,
            ),
            'MEDIUM',
            report.settledTurn,
            14,
            12,
            5,
          ),
        );
      }

      const effectSummary =
        target.kind === 'EXTRA_EXPENSE_MORALE'
          ? L(
              `批准福利支出 ${target.cashDelta}万，团队士气 +${target.moraleDelta ?? 0}`,
              `Approved welfare spend ${formatMoney(target.cashDelta, 'en')}, team Morale +${target.moraleDelta ?? 0}`,
            )
          : L(
              `收下额外收入 +${target.cashDelta}万，审计合规 ${target.complianceDelta ?? 0}${
                plantedRisk ? '（⚠️ 后台埋入 1 条审计隐患）' : ''
              }`,
              `Pocketed extra income +${formatMoney(target.cashDelta, 'en')}, Compliance ${target.complianceDelta ?? 0}${
                plantedRisk ? ' (⚠️ 1 audit risk planted)' : ''
              }`,
            );

      nextLogs.push({
        day: target.day,
        title: L(
          `月中抉择【接受】：${target.title}`,
          `Mid-Month [Accepted]: ${locTarget.title}`,
        ),
        detail: effectSummary,
        tone: target.cashDelta >= 0 ? 'income' : 'expense',
        cashDelta: target.cashDelta,
      });
    } else {
      const locTarget = localizeMidMonthEvent(target, getLanguage());
      nextLogs.push({
        day: target.day,
        title: L(
          `月中抉择【婉拒】：${target.title}`,
          `Mid-Month [Declined]: ${locTarget.title}`,
        ),
        detail: L(
          '坚持稳健原则婉拒提案，财务与指标无变动',
          'Played it safe and declined — no impact on cash or metrics.',
        ),
        tone: 'progress',
      });
    }

    nextLogs.sort((a, b) => a.day - b.day);

    const nextFs = recomputeFinancialStatement({
      inHouseProjectRevenue: fs.inHouseProjectRevenue,
      outsourcedMgmtRevenue: fs.outsourcedMgmtRevenue,
      staffOutsourcingRevenue: fs.staffOutsourcingRevenue,
      otherRevenue: fs.otherRevenue,
      subcontractCost: fs.subcontractCost,
      projectDirectCost: fs.projectDirectCost,
      payrollExpense: fs.payrollExpense,
      overheadExpense: fs.overheadExpense,
      moraleWelfareExpense: fs.moraleWelfareExpense,
      fineAndAuditExpense: fs.fineAndAuditExpense,
      openingCash: fs.openingCash,
      closingCash: nextMetrics.cash,
      prevMonthRevenue: fs.prevMonthRevenue,
      prevMonthNetProfit: fs.prevMonthNetProfit,
      prevMonthCash: fs.prevMonthCash,
    });

    const nextReport = {
      ...report,
      cashEnd: nextMetrics.cash,
      totalIncome: nextTotalIncome,
      totalExpense: nextTotalExpense,
      netCashFlow: roundMoney(nextTotalIncome - nextTotalExpense),
      dailyLogs: nextLogs,
      midMonthEvents: updatedEvents,
      financialStatement: nextFs,
    };

    const nextHistory = state.history.map((h, i) =>
      i === state.history.length - 1
        ? {
            ...h,
            cash: nextMetrics.cash,
            compliance: nextMetrics.compliance,
            morale: nextMetrics.morale,
            revenue: nextFs.totalRevenue,
            expense: roundMoney(
              nextFs.totalDirectCost + nextFs.totalOperatingExpense,
            ),
            netProfit: nextFs.netProfit,
          }
        : h,
    );

    let nextNegativeCashStreak = state.negativeCashStreak;
    let nextLowComplianceStreak = state.lowComplianceStreak ?? 0;

    if (report.cashEnd < 0 && nextMetrics.cash >= 0) {
      if (state.negativeCashStreak >= 2) {
        nextStats.strategicTurnaroundCount =
          (nextStats.strategicTurnaroundCount ?? 0) + 1;
      }
      nextNegativeCashStreak = 0;
    } else if (report.cashEnd >= 0 && nextMetrics.cash < 0) {
      nextNegativeCashStreak = state.negativeCashStreak + 1;
    }

    if (state.metrics.compliance < 20 && nextMetrics.compliance >= 20) {
      nextLowComplianceStreak = 0;
    } else if (state.metrics.compliance >= 20 && nextMetrics.compliance < 20) {
      nextLowComplianceStreak = (state.lowComplianceStreak ?? 0) + 1;
    }

    return recomputeSettlementEnding(
      {
        ...state,
        metrics: nextMetrics,
        negativeCashStreak: nextNegativeCashStreak,
        lowComplianceStreak: nextLowComplianceStreak,
        auditRisks: nextRisks,
        pendingReport: nextReport,
        history: nextHistory,
        stats: nextStats,
      },
      report.settledTurn,
    );
  }

  // 若月结已产生通关/淘汰结局且正等待玩家看完 30 天滚动月结后点击确认，在此放行揭晓结局弹窗！
  if (
    action.type === 'CONFIRM_SETTLEMENT' &&
    state.ending &&
    state.endingDeferredUntilReportAck
  ) {
    return {
      ...state,
      endingDeferredUntilReportAck: false,
    };
  }

  if (state.ending) return state;

  switch (action.type) {
    // ================= Phase 1: SETTLEMENT -> TALENT (天赋模式) / HR (正常模式) =================
    case 'CONFIRM_SETTLEMENT': {
      if (state.phase !== 'SETTLEMENT') return state;
      if (state.pendingReport) {
        const hasPendingFde = state.pendingReport.fdeRaiseRequests.some(
          (r) => r.status === 'PENDING',
        );
        const hasPendingTraineePromo = (
          state.pendingReport.traineePromotionRequests ?? []
        ).some((r) => r.status === 'PENDING');
        const hasPendingBonus =
          state.pendingReport.annualBonusDecision?.chosenOptionId === 'PENDING';
        if (hasPendingFde || hasPendingTraineePromo || hasPendingBonus) {
          return state;
        }
      }
      // 天赋模式下：每月人事招聘前先进入「运营天赋确认」阶段；若所选天赋路线已全部研发完成则自动跳过该环节（仍可点顶部环节查看）
      const allBranchTechsUnlocked =
        state.gameMode === 'TALENT' &&
        Boolean(state.selectedTechBranch) &&
        getBranchNodes(state.selectedTechBranch!).every((n) =>
          state.unlockedTechIds.includes(n.id),
        );
      if (state.gameMode === 'TALENT' && !allBranchTechsUnlocked) {
        return {
          ...state,
          phase: 'TALENT',
        };
      }
      const candidates = drawHrCandidates(
        state.staff,
        state.headhuntBoostActive,
        state.unlockedTechIds,
      );
      return {
        ...state,
        phase: 'HR',
        hrCandidates: candidates,
        hrRerolledThisTurn: false,
      };
    }

    // ================= Phase 1.5 (天赋模式专属): TALENT -> HR =================
    case 'FINISH_TALENT_PHASE': {
      if (state.phase !== 'TALENT') return state;
      const candidates = drawHrCandidates(
        state.staff,
        state.headhuntBoostActive,
        state.unlockedTechIds,
      );
      return {
        ...state,
        phase: 'HR',
        hrCandidates: candidates,
        hrRerolledThisTurn: false,
      };
    }

    // ================= Phase 2: HR =================
    case 'REVEAL_CANDIDATE': {
      if (state.phase !== 'HR') return state;
      return {
        ...state,
        hrCandidates: state.hrCandidates.map((c) =>
          c.id === action.candidateId ? { ...c, revealed: true } : c,
        ),
      };
    }

    case 'HIRE_CANDIDATE': {
      if (state.phase !== 'HR') return state;
      const candidate = state.hrCandidates.find(
        (c) => c.id === action.candidateId,
      );
      if (!candidate || !candidate.revealed || candidate.hired) return state;
      if (state.staff.length >= state.maxHeadcount) return state;
      if (state.metrics.cash < candidate.signingFee) return state;

      const { revealed: _r, hired: _h, ...staffData } = candidate;
      const newStaff = {
        ...staffData,
        hiredTurn: state.turn,
        fdeActivatedTurn: candidate.role === 'FDE' ? state.turn : undefined,
        nextRaiseDemandTurn:
          candidate.role === 'FDE' ? state.turn + 6 : undefined,
      };

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - candidate.signingFee),
        },
        staff: [...state.staff, newStaff],
        hrCandidates: state.hrCandidates.map((c) =>
          c.id === action.candidateId ? { ...c, hired: true } : c,
        ),
        stats: {
          ...state.stats,
          hiredCount: state.stats.hiredCount + 1,
          hiredTraineeCount:
            (state.stats.hiredTraineeCount ?? 0) +
            (candidate.tier === 'TRAINEE' ? 1 : 0),
          totalExpense: roundMoney(
            state.stats.totalExpense + candidate.signingFee,
          ),
        },
      };
    }

    case 'REROLL_HR': {
      if (state.phase !== 'HR') return state;
      if (state.hrRerolledThisTurn) return state;
      if (state.metrics.cash < HR_REROLL_COST) return state;

      const newCandidates = drawHrCandidates(
        state.staff,
        state.headhuntBoostActive,
        state.unlockedTechIds,
        true,
      );
      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - HR_REROLL_COST),
        },
        hrCandidates: newCandidates,
        hrRerolledThisTurn: true,
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + HR_REROLL_COST),
        },
      };
    }

    case 'FIRE_STAFF': {
      if (state.phase !== 'HR') return state;
      const target = state.staff.find((s) => s.id === action.staffId);
      if (!target || target.status !== 'IDLE') return state;

      const mods = getTechModifiers(state.unlockedTechIds);
      const severance = calculateSeveranceCost(
        target,
        state.turn,
        state.unlockedTechIds,
      );
      // 辞退初始五位创始元老（Peter / CoCo / Leona / Rona / William）将大幅动摇军心，扣减大量士气值（18~22 点）
      const isStarterVeteran = Boolean(
        target.isStarter || target.id.startsWith('starter_'),
      );
      const rawMoraleLoss = isStarterVeteran
        ? 18 + Math.floor(Math.random() * 5) // 18~22
        : 3 + Math.floor(Math.random() * 3); // 3~5
      const moraleLoss = mods.freeSeveranceAndHalfMorale
        ? Math.ceil(rawMoraleLoss * 0.5)
        : rawMoraleLoss;
      const nextFiredStarterIds = isStarterVeteran
        ? Array.from(new Set([...(state.stats.firedStarterIds ?? []), target.id]))
        : state.stats.firedStarterIds ?? [];
      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - severance),
          morale: clampMetric(state.metrics.morale - moraleLoss),
        },
        staff: state.staff.filter((s) => s.id !== action.staffId),
        stats: {
          ...state.stats,
          firedCount: state.stats.firedCount + 1,
          firedStarterIds: nextFiredStarterIds,
          totalExpense: roundMoney(state.stats.totalExpense + severance),
        },
      };
    }

    case 'START_FDE_TRAINING': {
      if (state.phase !== 'HR') return state;
      const mods = getTechModifiers(state.unlockedTechIds);
      const trainCost = mods.fdeTrainingCost;
      if (state.metrics.cash < trainCost) return state;

      const target = state.staff.find((s) => s.id === action.staffId);
      if (
        !target ||
        !target.hasFdePotential ||
        target.role === 'FDE' ||
        target.status === 'LOCKED_OUTSOURCING' ||
        target.status === 'TRAINING_FDE'
      ) {
        return state;
      }
      // 初始 5 人需 9 个月后（第 10 回合）才能培养为 FDE
      if (
        target.fdePotentialUnlockTurn &&
        state.turn < target.fdePotentialUnlockTurn
      ) {
        return state;
      }

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - trainCost),
        },
        staff: state.staff.map((s) =>
          s.id === action.staffId
            ? {
                ...s,
                status: 'TRAINING_FDE',
                fdeTrainingRemaining: mods.fdeTrainingMonths,
              }
            : s,
        ),
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + trainCost),
        },
      };
    }

    case 'FINISH_HR_PHASE': {
      if (state.phase !== 'HR') return state;
      const opps = drawProjectOpportunities(
        state.metrics.reputation,
        state.activeProjects.map((p) => p.templateId),
        state.completedTemplateIds,
        state.turn,
        state.unlockedTechIds,
        state.gameMode,
      );
      const quota = COMPANY_SCALE_TIERS[state.companyScaleTier].projectFlipQuota;
      return {
        ...state,
        phase: 'PROJECTS',
        projectOpportunities: opps,
        projectFlipQuota: quota,
        projectFlipsUsed: 0,
      };
    }

    // ================= Phase 3: PROJECTS（10 张盲抽按规模翻 3/4/5 张） =================
    case 'REVEAL_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      if (state.projectFlipsUsed >= state.projectFlipQuota) return state;
      const target = state.projectOpportunities.find(
        (o) => o.id === action.opportunityId,
      );
      if (!target || target.revealed) return state;

      return {
        ...state,
        projectFlipsUsed: state.projectFlipsUsed + 1,
        projectOpportunities: state.projectOpportunities.map((o) =>
          o.id === action.opportunityId ? { ...o, revealed: true } : o,
        ),
      };
    }

    case 'ACCEPT_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const opp = state.projectOpportunities.find(
        (o) => o.id === action.opportunityId,
      );
      if (!opp || !opp.revealed || opp.decision !== 'PENDING') return state;
      if (state.activeProjects.length >= state.maxActiveProjects) return state;
      // 零垫资项目（含黑灰产恶魔卡片）即使当前账面为负也可直接承接
      if (opp.upfrontCost > 0 && state.metrics.cash < opp.upfrontCost) {
        return state;
      }
      // 政府单硬性合规门槛：合规值必须在 50 以上（黑暗 L5A 可借壳无视！）
      const mods = getTechModifiers(state.unlockedTechIds);
      if (
        opp.clientType === 'GOVERNMENT' &&
        state.metrics.compliance < 50 &&
        !mods.bypassGovComplianceGate
      ) {
        return state;
      }

      if (opp.hasCompetitor) {
        const bid = calculateEffectiveBidWinRate(
          opp,
          state.metrics,
          state.staff,
          state.unlockedTechIds,
        );
        const won = Math.random() * 100 < bid.finalRate;
        if (!won) {
          const bidFee = state.metrics.cash >= 2 ? 2 : 0;
          const compNameLoc = localizeCompetitorName(
            opp.competitorName,
            getLanguage(),
          );
          return {
            ...state,
            metrics: {
              ...state.metrics,
              cash: roundMoney(state.metrics.cash - bidFee),
            },
            projectOpportunities: state.projectOpportunities.map((o) =>
              o.id === action.opportunityId
                ? {
                    ...o,
                    decision: 'BID_LOST',
                    lastBidRollNote: L(
                      `综合中标率 ${bid.finalRate}%，惜败于「${opp.competitorName ?? '强劲对手'}」（损耗标书费 ${bidFee}万）`,
                      `Win rate ${bid.finalRate}% — narrowly lost to "${compNameLoc ?? 'a strong rival'}" (bid fee ${formatMoney(bidFee, 'en')})`,
                    ),
                  }
                : o,
            ),
            stats: {
              ...state.stats,
              bidLostCount: (state.stats.bidLostCount ?? 0) + 1,
              totalExpense: roundMoney(state.stats.totalExpense + bidFee),
            },
          };
        }
      }

      const {
        revealed: _r,
        decision: _d,
        hasCompetitor: _hc,
        baseBidWinRate: _bw,
        competitorName: _cn,
        lastBidRollNote: _bn,
        ...projData
      } = opp;
      const acceptedProject = {
        ...projData,
        acceptedTurn: state.turn,
      };

      const winNote = opp.hasCompetitor
        ? (() => {
            const winRate = calculateEffectiveBidWinRate(
              opp,
              state.metrics,
              state.staff,
              state.unlockedTechIds,
            ).finalRate;
            const compNameLoc = localizeCompetitorName(
              opp.competitorName,
              getLanguage(),
            );
            return L(
              `综合中标率 ${winRate}%，力压「${opp.competitorName ?? '竞对'}」成功中标！`,
              `Win rate ${winRate}% — outbid "${compNameLoc ?? 'the competition'}" to win the contract!`,
            );
          })()
        : undefined;

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - opp.upfrontCost),
        },
        activeProjects: [...state.activeProjects, acceptedProject],
        projectOpportunities: state.projectOpportunities.map((o) =>
          o.id === action.opportunityId
            ? { ...o, decision: 'ACCEPTED', lastBidRollNote: winNote }
            : o,
        ),
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + opp.upfrontCost),
        },
      };
    }

    case 'SKIP_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      return {
        ...state,
        projectOpportunities: state.projectOpportunities.map((o) =>
          o.id === action.opportunityId && o.revealed && o.decision === 'PENDING'
            ? { ...o, decision: 'SKIPPED' }
            : o,
        ),
      };
    }

    case 'ASSIGN_STAFF_TO_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      const staff = state.staff.find((s) => s.id === action.staffId);
      if (!proj || !staff) return state;

      if (staff.status === 'LOCKED_OUTSOURCING') return state;
      if (staff.status === 'TRAINING_FDE' && proj.clientType === 'GOVERNMENT') {
        return state;
      }
      if (proj.assignedStaffIds.includes(staff.id)) return state;
      if (staff.assignedProjectId !== null) return state;

      const newStatus =
        staff.status === 'TRAINING_FDE' ? 'TRAINING_FDE' : 'ASSIGNED';

      return {
        ...state,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? { ...p, assignedStaffIds: [...p.assignedStaffIds, staff.id] }
            : p,
        ),
        staff: state.staff.map((s) =>
          s.id === staff.id
            ? { ...s, status: newStatus, assignedProjectId: proj.id }
            : s,
        ),
      };
    }

    case 'UNASSIGN_STAFF_FROM_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      const staff = state.staff.find((s) => s.id === action.staffId);
      if (!proj || !staff) return state;
      if (
        proj.lockedStaffIds.includes(staff.id) ||
        staff.status === 'LOCKED_OUTSOURCING'
      ) {
        return state;
      }

      return {
        ...state,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? {
                ...p,
                assignedStaffIds: p.assignedStaffIds.filter(
                  (id) => id !== staff.id,
                ),
              }
            : p,
        ),
        staff: state.staff.map((s) =>
          s.id === staff.id
            ? {
                ...s,
                status: s.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE',
                assignedProjectId: null,
              }
            : s,
        ),
      };
    }

    case 'AUTO_FILL_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      if (!proj) return state;
      const pickedIds = computeAutoFillStaffIds(
        proj,
        state.staff,
        state.metrics.morale,
      );
      if (pickedIds.length === 0) return state;
      const pickedSet = new Set(pickedIds);
      return {
        ...state,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? { ...p, assignedStaffIds: [...p.assignedStaffIds, ...pickedIds] }
            : p,
        ),
        staff: state.staff.map((s) =>
          pickedSet.has(s.id)
            ? {
                ...s,
                status: s.status === 'TRAINING_FDE' ? 'TRAINING_FDE' : 'ASSIGNED',
                assignedProjectId: proj.id,
              }
            : s,
        ),
      };
    }

    case 'CLEAR_PROJECT_STAFF': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      if (!proj) return state;
      const staffMap = new Map(state.staff.map((s) => [s.id, s]));
      const removableIds = new Set(
        proj.assignedStaffIds.filter((id) => {
          const member = staffMap.get(id);
          return (
            Boolean(member) &&
            !proj.lockedStaffIds.includes(id) &&
            member!.status !== 'LOCKED_OUTSOURCING'
          );
        }),
      );
      if (removableIds.size === 0) return state;

      return {
        ...state,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? {
                ...p,
                assignedStaffIds: p.assignedStaffIds.filter(
                  (id) => !removableIds.has(id),
                ),
              }
            : p,
        ),
        staff: state.staff.map((s) =>
          removableIds.has(s.id)
            ? {
                ...s,
                status: s.fdeTrainingRemaining > 0 ? 'TRAINING_FDE' : 'IDLE',
                assignedProjectId: null,
              }
            : s,
        ),
      };
    }

    case 'SET_PROJECT_BUDGET_TIER': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      if (!proj || isOutsourcedProject(proj)) return state;
      return {
        ...state,
        activeProjects: state.activeProjects.map((p) =>
          p.id === action.projectId ? { ...p, budgetTier: action.tier } : p,
        ),
      };
    }

    case 'BUY_BUFF_TO_INVENTORY': {
      if (state.phase !== 'PROJECTS') return state;
      // 常规付费道具统一在项目卡上按规模现购，道具箱仅开放限购的【大客户的礼品券】备货
      if (action.buffId !== 'VIP_GIFT_VOUCHER') return state;
      const cfg = BUFF_ITEMS[action.buffId];
      const mods = getTechModifiers(state.unlockedTechIds);
      if (action.buffId === 'VIP_GIFT_VOUCHER') {
        if (!mods.canBuyVipGiftVoucher || state.vipGiftVoucherBoughtThisTurn) {
          return state;
        }
      }
      const effectivePrice = getEffectiveBuffPrice(
        cfg.price,
        state.unlockedTechIds,
        action.buffId,
      );
      if (!cfg.purchasable || state.metrics.cash < effectivePrice) return state;
      if ((state.buffInventory[action.buffId] ?? 0) >= MAX_BUFF_STACK) return state;

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - effectivePrice),
        },
        buffInventory: {
          ...state.buffInventory,
          [action.buffId]: (state.buffInventory[action.buffId] ?? 0) + 1,
        },
        vipGiftVoucherBoughtThisTurn:
          action.buffId === 'VIP_GIFT_VOUCHER'
            ? true
            : state.vipGiftVoucherBoughtThisTurn,
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + effectivePrice),
        },
      };
    }

    case 'APPLY_BUFF_TO_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      if (!proj) return state;
      // 明确规则：可锁死人员的人力外包项目严禁使用道具！
      if (proj.category === 'OUTSOURCING') return state;
      if (proj.activeBuffs.includes(action.buffId)) return state;
      if (
        action.buffId === 'PRODUCTIZATION_KIT' &&
        proj.deliveryMode !== 'IN_HOUSE'
      ) {
        return state;
      }
      if (action.buffId === 'VENDOR_COUPON' && proj.vendorCouponApplied) {
        return state;
      }
      const mods = getTechModifiers(state.unlockedTechIds);
      if (action.buffId === 'VIP_GIFT_VOUCHER') {
        if (
          proj.clientType !== 'ENTERPRISE' ||
          (proj.earlyPaidAmount && proj.earlyPaidAmount > 0) ||
          proj.earlyPayClawbackTriggered ||
          !isVipVoucherDeadlineValid(proj, state.turn, state.maxTurns)
        ) {
          return state;
        }
      }

      const owned = state.buffInventory[action.buffId] ?? 0;
      const cfg = BUFF_ITEMS[action.buffId];
      const effectivePrice = getEffectiveBuffPrice(
        cfg.price,
        state.unlockedTechIds,
        action.buffId,
        proj.scaleTier,
        getProjectEstimatedProfit(proj),
      );

      let nextCash = state.metrics.cash;
      const nextInventory = { ...state.buffInventory };
      let addedExpense = 0;
      let addedRevenue = 0;
      let usedPurchaseSlot = proj.purchasedBuffThisTurn;
      let purchasedId = proj.purchasedBuffIdThisTurn ?? null;
      let nextVipBought = state.vipGiftVoucherBoughtThisTurn;

      if (owned > 0) {
        nextInventory[action.buffId] = owned - 1;
      } else if (
        action.buyIfMissing &&
        cfg.purchasable &&
        !proj.purchasedBuffThisTurn &&
        state.metrics.cash >= effectivePrice &&
        (action.buffId !== 'VIP_GIFT_VOUCHER' ||
          (mods.canBuyVipGiftVoucher && !state.vipGiftVoucherBoughtThisTurn))
      ) {
        nextCash = roundMoney(nextCash - effectivePrice);
        addedExpense = effectivePrice;
        usedPurchaseSlot = true;
        purchasedId = action.buffId;
        if (action.buffId === 'VIP_GIFT_VOUCHER') {
          nextVipBought = true;
        }
      } else {
        return state;
      }

      // 运营大师 L5B【大客户的礼品券】：令企业单当月立即提前收款（并享 +10% 履约奖金，本月进度 +10%）！
      let earlyPaidAdded = 0;
      if (action.buffId === 'VIP_GIFT_VOUCHER') {
        const baseEarlyPay =
          proj.deliveryMode === 'OUTSOURCED_MGMT'
            ? Math.max(10, Math.round(proj.totalBudget * proj.profitMarginRate))
            : proj.totalBudget;
        earlyPaidAdded = Math.round(baseEarlyPay * 1.1);
        nextCash = roundMoney(nextCash + earlyPaidAdded);
        addedRevenue = earlyPaidAdded;
      }

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: nextCash,
        },
        buffInventory: nextInventory,
        vipGiftVoucherBoughtThisTurn: nextVipBought,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? {
                ...p,
                activeBuffs: [...p.activeBuffs, action.buffId],
                purchasedBuffThisTurn: usedPurchaseSlot,
                purchasedBuffIdThisTurn: purchasedId,
                earlyPaidAmount:
                  earlyPaidAdded > 0 ? earlyPaidAdded : p.earlyPaidAmount,
                earlyPayClawbackTriggered:
                  earlyPaidAdded > 0 ? false : p.earlyPayClawbackTriggered,
              }
            : p,
        ),
        stats: {
          ...state.stats,
          totalRevenue: roundMoney(state.stats.totalRevenue + addedRevenue),
          inHouseRevenueTotal:
            addedRevenue > 0 && proj.deliveryMode !== 'OUTSOURCED_MGMT'
              ? roundMoney(
                  (state.stats.inHouseRevenueTotal ?? 0) + addedRevenue,
                )
              : state.stats.inHouseRevenueTotal,
          outsourcedMgmtRevenueTotal:
            addedRevenue > 0 && proj.deliveryMode === 'OUTSOURCED_MGMT'
              ? roundMoney(
                  (state.stats.outsourcedMgmtRevenueTotal ?? 0) + addedRevenue,
                )
              : state.stats.outsourcedMgmtRevenueTotal,
          totalExpense: roundMoney(state.stats.totalExpense + addedExpense),
          projectDirectCostTotal:
            addedExpense > 0
              ? roundMoney(
                  (state.stats.projectDirectCostTotal ?? 0) + addedExpense,
                )
              : state.stats.projectDirectCostTotal,
        },
      };
    }

    case 'REMOVE_BUFF_FROM_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      if (!proj || !proj.activeBuffs.includes(action.buffId)) return state;

      const cfg = BUFF_ITEMS[action.buffId];
      const effectivePrice = getEffectiveBuffPrice(
        cfg.price,
        state.unlockedTechIds,
        action.buffId,
        proj.scaleTier,
        getProjectEstimatedProfit(proj),
      );
      const wasPurchasedDirect = proj.purchasedBuffIdThisTurn === action.buffId;
      let nextCash = state.metrics.cash;
      let refundedExpense = 0;
      let reversedRevenue = 0;
      const nextInventory = { ...state.buffInventory };
      let nextVipBought = state.vipGiftVoucherBoughtThisTurn;

      if (wasPurchasedDirect) {
        nextCash = roundMoney(nextCash + effectivePrice);
        refundedExpense = effectivePrice;
        if (action.buffId === 'VIP_GIFT_VOUCHER') {
          nextVipBought = false;
        }
      } else if (
        action.buffId === 'VIP_GIFT_VOUCHER' &&
        (nextInventory[action.buffId] ?? 0) >= MAX_BUFF_STACK &&
        state.vipGiftVoucherBoughtThisTurn
      ) {
        // 库存已满 3 张且本回合在道具箱补购过，撤回时直接退还本次补购款，避免 30 万道具被上限静默吞掉
        nextCash = roundMoney(nextCash + effectivePrice);
        refundedExpense = effectivePrice;
        nextVipBought = false;
      } else {
        nextInventory[action.buffId] = (nextInventory[action.buffId] ?? 0) + 1;
      }

      if (action.buffId === 'VIP_GIFT_VOUCHER' && proj.earlyPaidAmount) {
        const cashAfterReversal = roundMoney(nextCash - proj.earlyPaidAmount);
        // 防止同回合“贴券拿提前款 → 花掉现金接垫资大单 → 撤回刷负现金”套利漏洞
        if (cashAfterReversal < 0) {
          return state;
        }
        nextCash = cashAfterReversal;
        reversedRevenue = proj.earlyPaidAmount;
      }

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: nextCash,
        },
        buffInventory: nextInventory,
        vipGiftVoucherBoughtThisTurn: nextVipBought,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? {
                ...p,
                activeBuffs: p.activeBuffs.filter((b) => b !== action.buffId),
                purchasedBuffThisTurn: wasPurchasedDirect
                  ? false
                  : p.purchasedBuffThisTurn,
                purchasedBuffIdThisTurn: wasPurchasedDirect
                  ? null
                  : p.purchasedBuffIdThisTurn,
                earlyPaidAmount:
                  action.buffId === 'VIP_GIFT_VOUCHER' ? 0 : p.earlyPaidAmount,
                earlyPayClawbackTriggered:
                  action.buffId === 'VIP_GIFT_VOUCHER'
                    ? false
                    : p.earlyPayClawbackTriggered,
              }
            : p,
        ),
        stats: {
          ...state.stats,
          totalRevenue: roundMoney(
            Math.max(0, state.stats.totalRevenue - reversedRevenue),
          ),
          inHouseRevenueTotal:
            reversedRevenue > 0 && proj.deliveryMode !== 'OUTSOURCED_MGMT'
              ? roundMoney(
                  Math.max(
                    0,
                    (state.stats.inHouseRevenueTotal ?? 0) - reversedRevenue,
                  ),
                )
              : state.stats.inHouseRevenueTotal,
          outsourcedMgmtRevenueTotal:
            reversedRevenue > 0 && proj.deliveryMode === 'OUTSOURCED_MGMT'
              ? roundMoney(
                  Math.max(
                    0,
                    (state.stats.outsourcedMgmtRevenueTotal ?? 0) -
                      reversedRevenue,
                  ),
                )
              : state.stats.outsourcedMgmtRevenueTotal,
          totalExpense: roundMoney(
            Math.max(0, state.stats.totalExpense - refundedExpense),
          ),
          projectDirectCostTotal:
            refundedExpense > 0
              ? roundMoney(
                  Math.max(
                    0,
                    (state.stats.projectDirectCostTotal ?? 0) - refundedExpense,
                  ),
                )
              : state.stats.projectDirectCostTotal,
        },
      };
    }

    case 'FINISH_PROJECTS_PHASE': {
      if (state.phase !== 'PROJECTS') return state;
      const event = drawContextualEvent(state);
      return {
        ...state,
        phase: 'EVENT',
        currentEvent: event,
        draftEventOptionId: null,
        selectedEventOptionId: null,
        lastEventResult: null,
        eventRerolledThisTurn: false,
        // 记录本局全部已出现过的突发事件，确保 24 回合绝不重复！
        recentEventIds: [...state.recentEventIds, event.id],
      };
    }

    // ================= Phase 4: 突发事件（支持确认前反复重新选择；英雄 L5B 支持免费重掷 1 次） =================
    case 'REROLL_EVENT': {
      if (
        state.phase !== 'EVENT' ||
        !state.currentEvent ||
        state.selectedEventOptionId ||
        state.eventRerolledThisTurn
      ) {
        return state;
      }
      const mods = getTechModifiers(state.unlockedTechIds);
      if (!mods.canRerollEvent) return state;
      const newEvent = drawContextualEvent(state);
      return {
        ...state,
        currentEvent: newEvent,
        draftEventOptionId: null,
        eventRerolledThisTurn: true,
        recentEventIds: [...state.recentEventIds, newEvent.id],
      };
    }

    case 'SELECT_EVENT_OPTION': {
      if (state.phase !== 'EVENT' || !state.currentEvent || state.selectedEventOptionId) {
        return state;
      }
      const exists = state.currentEvent.options.some(
        (o) => o.id === action.optionId,
      );
      if (!exists) return state;
      return {
        ...state,
        draftEventOptionId: action.optionId,
      };
    }

    case 'CONFIRM_EVENT_OPTION': {
      if (
        state.phase !== 'EVENT' ||
        !state.currentEvent ||
        !state.draftEventOptionId ||
        state.selectedEventOptionId
      ) {
        return state;
      }
      const option = state.currentEvent.options.find(
        (o) => o.id === state.draftEventOptionId,
      );
      if (!option) return state;

      const mods = getTechModifiers(state.unlockedTechIds);
      const effectiveEffects: MetricDelta = getEffectiveEventOptionEffects(
        option.effects,
        state.gameMode,
        state.unlockedTechIds,
      );

      const lang = getLanguage();
      const locEvent = localizeEventCard(state.currentEvent, lang);
      const locOption =
        locEvent.options.find((o) => o.id === option.id) ?? option;

      const nextMetrics = applyMetricDelta(state.metrics, effectiveEffects);
      const summaryLines: string[] = [];

      if (effectiveEffects.cash) {
        summaryLines.push(
          L(
            `账面现金 ${effectiveEffects.cash > 0 ? '+' : ''}${effectiveEffects.cash}万`,
            `Cash ${formatMoney(effectiveEffects.cash, 'en', { signed: true })}`,
          ),
        );
      }
      if (effectiveEffects.kpi) {
        summaryLines.push(
          L(
            `内部考核 ${effectiveEffects.kpi > 0 ? '+' : ''}${effectiveEffects.kpi}`,
            `Internal KPI ${effectiveEffects.kpi > 0 ? '+' : ''}${effectiveEffects.kpi}`,
          ),
        );
      }
      if (effectiveEffects.compliance) {
        summaryLines.push(
          L(
            `审计合规 ${effectiveEffects.compliance > 0 ? '+' : ''}${effectiveEffects.compliance}`,
            `Compliance ${effectiveEffects.compliance > 0 ? '+' : ''}${effectiveEffects.compliance}`,
          ),
        );
      }
      if (effectiveEffects.morale) {
        summaryLines.push(
          L(
            `团队士气 ${effectiveEffects.morale > 0 ? '+' : ''}${effectiveEffects.morale}`,
            `Team Morale ${effectiveEffects.morale > 0 ? '+' : ''}${effectiveEffects.morale}`,
          ),
        );
      }
      if (effectiveEffects.reputation) {
        summaryLines.push(
          L(
            `市场口碑 ${effectiveEffects.reputation > 0 ? '+' : ''}${effectiveEffects.reputation}`,
            `Reputation ${effectiveEffects.reputation > 0 ? '+' : ''}${effectiveEffects.reputation}`,
          ),
        );
      }
      if (effectiveEffects.bossHp) {
        summaryLines.push(
          L(
            `领导精力 ${effectiveEffects.bossHp > 0 ? '+' : ''}${effectiveEffects.bossHp} HP`,
            `CEO Stamina ${effectiveEffects.bossHp > 0 ? '+' : ''}${effectiveEffects.bossHp} HP`,
          ),
        );
      }

      // 突发事件选项已取消对在建项目进度的直接增减
      const nextProjects = state.activeProjects;

      const nextInventory = { ...state.buffInventory };
      if (option.grantBuff) {
        const buffName = getBuffItemLocalized(option.grantBuff, lang).name;
        if (nextInventory[option.grantBuff] < MAX_BUFF_STACK) {
          nextInventory[option.grantBuff] += 1;
          summaryLines.push(
            L(`获得道具【${buffName}】×1`, `Received Item [${buffName}] ×1`),
          );
        } else {
          summaryLines.push(
            L(
              `道具【${buffName}】库存已满（上限 ${MAX_BUFF_STACK}）`,
              `Item [${buffName}] inventory full (max ${MAX_BUFF_STACK})`,
            ),
          );
        }
      }

      const nextRisks = [...state.auditRisks];
      let plantedRisk = false;
      const effectiveRiskChance =
        (option.auditRiskChance ?? 0) * mods.eventRiskChanceMultiplier;
      if (
        option.auditRiskDraft &&
        effectiveRiskChance > 0 &&
        Math.random() < effectiveRiskChance
      ) {
        plantedRisk = true;
        nextRisks.push(
          createAuditRisk(
            locOption.auditRiskDraft?.title ?? option.auditRiskDraft.title,
            L(
              `突发事件《${state.currentEvent.title}》`,
              `Event "${locEvent.title}"`,
            ),
            option.auditRiskDraft.severity,
            state.turn,
            option.auditRiskDraft.compliancePenalty,
            option.auditRiskDraft.cashPenalty,
            option.auditRiskDraft.kpiPenalty,
          ),
        );
        summaryLines.push(
          L(
            '⚠️ 后台台账似乎多了一条未闭环隐患…',
            '⚠️ A new unresolved audit risk quietly appeared on the ledger…',
          ),
        );
      }

      const nextStats = {
        ...state.stats,
        eventsResolvedCount: (state.stats.eventsResolvedCount ?? 0) + 1,
      };
      if (effectiveEffects.cash && effectiveEffects.cash > 0) {
        nextStats.totalRevenue = roundMoney(
          nextStats.totalRevenue + effectiveEffects.cash,
        );
      } else if (effectiveEffects.cash && effectiveEffects.cash < 0) {
        nextStats.totalExpense = roundMoney(
          nextStats.totalExpense + Math.abs(effectiveEffects.cash),
        );
      }

      const rawEventBossHp = state.metrics.bossHp + (effectiveEffects.bossHp ?? 0);
      let nextHospitalizedThisTurn = state.bossHospitalizedThisTurn;
      if (
        rawEventBossHp < 0 &&
        !state.bossHospitalizedThisTurn &&
        !mods.immuneBossHospitalize
      ) {
        const medFee = 1 + Math.floor(Math.random() * 3);
        nextHospitalizedThisTurn = true;
        nextMetrics.bossHp = 0;
        nextMetrics.cash = roundMoney(nextMetrics.cash - medFee);
        nextStats.totalExpense = roundMoney(nextStats.totalExpense + medFee);
        summaryLines.push(
          L(
            `🚑 领导精力跌破 0！立刻送医救治（支付医药费 -${medFee}万，不扣考核），本回合所有领导行动中止，下月出院后领导行动次数 -1！`,
            `🚑 CEO Stamina dropped below 0! Rushed to the ER (medical bill -${formatMoney(medFee, 'en')}, no KPI hit) — remaining actions forfeited and -1 Exec AP next month!`,
          ),
        );
      }

      return checkImmediateFailure({
        ...state,
        metrics: nextMetrics,
        activeProjects: nextProjects,
        buffInventory: nextInventory,
        auditRisks: nextRisks,
        bossHospitalizedThisTurn: nextHospitalizedThisTurn,
        selectedEventOptionId: option.id,
        lastEventResult: {
          optionLabel: locOption.label,
          stampText: locOption.stampText,
          stampTone: option.stampTone,
          summaryLines,
          plantedRisk,
        },
        stats: nextStats,
      });
    }

    case 'FINISH_EVENT_PHASE': {
      if (state.phase !== 'EVENT' || !state.selectedEventOptionId) return state;
      return {
        ...state,
        phase: 'EXEC_ACTION',
        execActionsUsed: [],
        execActionLogs: [],
        firefightUsesThisTurn: 0,
        lotteryUsesThisTurn: 0,
      };
    }

    // ================= Phase 5: 领导行动（9 项行动，受运营天赋全方位强化） =================
    case 'RUN_EXEC_ACTION': {
      if (state.phase !== 'EXEC_ACTION') return state;
      if (state.bossHospitalizedThisTurn) return state;
      const mods = getTechModifiers(state.unlockedTechIds);
      const isUnlimitedLottery =
        action.actionId === 'EMBEZZLE_LOTTERY' && mods.unlimitedLotteryMode;

      if (isUnlimitedLottery) {
        // 暗黑商人 L6【黑暗之路 · 公海赌王】：无视体力与行动次数限制连续重复博彩，上限 10 次或账面变为负资产为止
        if (state.lotteryUsesThisTurn >= 10 || state.metrics.cash < 0) {
          return state;
        }
      } else {
        if (state.execActionsUsed.length >= state.execActionsLimitThisTurn) {
          return state;
        }
        const isSecondFirefightAllowed =
          action.actionId === 'FIREFIGHT' &&
          state.firefightUsesThisTurn < mods.firefightMaxPerTurn;
        if (
          state.execActionsUsed.includes(action.actionId) &&
          !isSecondFirefightAllowed
        ) {
          return state;
        }
        if (
          state.metrics.bossHp <= 0 &&
          action.actionId !== 'REST_RECOVER' &&
          action.actionId !== 'BIZ_RECEPTION' &&
          !mods.immuneBossHospitalize
        ) {
          return state;
        }
      }

      const hpCost = (base: number) =>
        getEffectiveExecHpCost(base, state.unlockedTechIds);

      const nextMetrics = { ...state.metrics };
      let rawHpAfterAction = nextMetrics.bossHp;
      let nextProjects = state.activeProjects;
      let nextHeadhuntNext = state.headhuntBoostNextTurn;
      let nextVendorShield = state.vendorDinnerShieldTurns;
      let nextVendorPerfectShield = state.vendorPerfectShieldNextTurn;
      let nextOutsourceBonus = state.outsourceCostBonusDiscountNextTurn;
      let nextExecLimitNext = state.execActionsLimitNextTurn;
      let nextFirefightUses = state.firefightUsesThisTurn;
      let nextLotteryUses = state.lotteryUsesThisTurn;
      const nextInventory = { ...state.buffInventory };
      const nextRisks = [...state.auditRisks];
      const nextStats = { ...state.stats };
      let logTitle = '';
      let logSummary = '';
      let stampText = '';
      let stampTone: 'green' | 'red' | 'amber' = 'green';
      let specialModal: ExecActionLog['specialModal'];

      switch (action.actionId) {
        case 'FIREFIGHT': {
          const target = state.activeProjects.find(
            (p) =>
              p.id === action.targetProjectId &&
              p.category !== 'OUTSOURCING' &&
              p.progress < 100,
          );
          if (!target) return state;
          const tName = isEn()
            ? localizeProjectDisplay(target, 'en').name
            : target.name;
          const cost = hpCost(30);
          const gain = mods.firefightProgressBonus;
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          nextFirefightUses += 1;
          nextStats.firefightCount = (nextStats.firefightCount ?? 0) + 1;
          nextProjects = state.activeProjects.map((p) =>
            p.id === target.id
              ? {
                  ...p,
                  progress: Math.min(100, p.progress + gain),
                  bossRescuedThisTurn: true,
                }
              : p,
          );
          logTitle = L('亲自下场救火', 'Hands-On Firefighting');
          logSummary = L(
            `通宵改代码盯现场（-${cost} HP），《${target.name}》进度强行 +${gain}%（本月无视硬门槛卡壳）！`,
            `Pulled an all-nighter coding on-site (-${cost} HP): "${tName}" progress forced +${gain}% (bypasses hard role gate this month)!`,
          );
          stampText = L('亲自救火', 'RESCUED');
          stampTone = 'amber';
          break;
        }

        case 'HEADHUNT': {
          const cost = hpCost(15);
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          nextHeadhuntNext = true;
          logTitle = L('市场寻才挖角', 'Executive Headhunting');
          logSummary = L(
            `约圈内高手喝手冲咖啡画愿景（-${cost} HP）：下回合招聘抽卡增至 3 张，并提升 FDE 金卡出现概率（不保证必出）！`,
            `Pitched the grand vision over pour-over coffee (-${cost} HP): next month's hiring pool expands to 3 cards with boosted FDE Gold-Card odds!`,
          );
          stampText = L('慧眼寻才', 'SCOUTED');
          stampTone = 'green';
          break;
        }

        case 'BIZ_RECEPTION': {
          if (state.metrics.cash < 5) return state;
          // 商务接待不再消耗领导 HP

          // 5%-10% 概率升级为 KTV 花天酒地或马场赛马（8% 触发）
          const escalated = Math.random() < 0.08;
          if (escalated) {
            const totalCost = 10;
            nextMetrics.cash = roundMoney(nextMetrics.cash - totalCost);
            nextStats.totalExpense = roundMoney(nextStats.totalExpense + totalCost);
            const compLoss = mods.vendorUpgradeNoPenalty
              ? 0
              : 1 + Math.floor(Math.random() * 5);
            nextMetrics.compliance = clampMetric(nextMetrics.compliance - compLoss);
            nextVendorShield = 1;
            nextVendorPerfectShield = true;
            nextOutsourceBonus = mods.vendorUpgradeOutsourceDiscount;
            const outPct = Math.round(nextOutsourceBonus * 100);
            if (nextInventory.VENDOR_COUPON < MAX_BUFF_STACK) {
              nextInventory.VENDOR_COUPON += 1;
            }
            const isHorse = Math.random() < 0.5;
            logTitle = isHorse
              ? L(
                  '商务接待失控 · 跑马地赛马豪赌！',
                  'Client Dinner Escalated · Happy Valley VIP Races!',
                )
              : L(
                  '商务接待失控 · 维港 KTV 花天酒地！',
                  'Client Dinner Escalated · Victoria Harbour KTV Binge!',
                );
            logSummary = L(
              `原本只是普通商务晚宴，结果被供应商拉去${
                isHorse ? '跑马地包厢看赛马下注' : '高端 KTV 连唱带喝通宵'
              }！花费 10万${
                mods.vendorUpgradeNoPenalty
                  ? '（维港赌神护体：免扣合规！）'
                  : `，合规 -${compLoss}`
              }；下月 100% 免疫“伙伴梦游”且外包项目成本额外 -${outPct}%！`,
              `What started as a routine dinner spiraled into ${
                isHorse ? 'a Happy Valley VIP box betting spree' : 'an all-night luxury KTV marathon'
              }! Spent ${formatMoney(10, 'en')}${
                mods.vendorUpgradeNoPenalty
                  ? ' (Harbour Gambler shield: 0 compliance hit!)'
                  : `, Compliance -${compLoss}`
              }; 100% immunity to partner slip-ups next month & extra -${outPct}% subcontracting cost!`,
            );
            stampText = isHorse
              ? L('马场豪宴', 'VIP RACES')
              : L('KTV狂欢', 'KTV NIGHT');
            stampTone = 'amber';
            specialModal = {
              title: logTitle,
              description: isHorse
                ? L(
                    `饭局喝到兴起，核心供应商老板非拉着你转战跑马地马场 VIP 包厢！账单飙升到 10 万，合作方拍胸脯保证下个月全力兜底、绝不梦游，并给外包单再让利 ${outPct}%！`,
                    `Halfway through dinner, a key vendor boss dragged you to a Happy Valley VIP race box! The tab hit ${formatMoney(10, 'en')}, and they swore on their honor: zero partner slip-ups next month plus an extra ${outPct}% off subcontracting!`,
                  )
                : L(
                    `酒过三巡，生态伙伴硬拉着你转场高端 KTV 包房嗨歌到凌晨！账单飙至 10 万，酒桌上兄弟情拉满：下月完全杜绝伙伴梦游，外包成本再降 ${outPct}%！`,
                    `Three rounds in, your ecosystem partner dragged you to an upscale KTV suite until dawn! The bill hit ${formatMoney(10, 'en')}, cementing brotherhood: 0% partner slip-ups next month and -${outPct}% subcontracting cost!`,
                  ),
              image: isHorse
                ? 'images/actions/horse_racing.webp'
                : 'images/actions/ktv_party.webp',
              effectsLine: mods.vendorUpgradeNoPenalty
                ? L(
                    `现金 -10万 ｜ 维港赌神免扣合规 ｜ 下月 100% 免疫梦游 & 外包成本 -${outPct}%`,
                    `Cash -${formatMoney(10, 'en')} | Harbour Gambler: 0 Compliance Loss | Next Mo: 100% Partner Shield & -${outPct}% Subcontracting`,
                  )
                : L(
                    `现金 -10万 ｜ 合规 -${compLoss} ｜ 下月 100% 免疫梦游 & 外包成本 -${outPct}%`,
                    `Cash -${formatMoney(10, 'en')} | Compliance -${compLoss} | Next Mo: 100% Partner Shield & -${outPct}% Subcontracting`,
                  ),
            };
          } else {
            nextMetrics.cash = roundMoney(nextMetrics.cash - 5);
            nextStats.totalExpense = roundMoney(nextStats.totalExpense + 5);
            nextVendorShield = 1;
            const gainedCoupon = nextInventory.VENDOR_COUPON < MAX_BUFF_STACK;
            if (gainedCoupon) nextInventory.VENDOR_COUPON += 1;
            let invoiceWarn = '';
            if (Math.random() < 0.16 * mods.eventRiskChanceMultiplier) {
              nextRisks.push(
                createAuditRisk(
                  L(
                    '商务接待餐饮发票缺少参会人员清单',
                    'Business hospitality dining invoice missing attendee roster',
                  ),
                  L('商务接待', 'Client Hospitality'),
                  'LOW',
                  state.turn,
                  9,
                  5,
                  3,
                ),
              );
              invoiceWarn = L(
                '（⚠️ 餐费发票清单略显潦草，埋入 1 条低危隐患）',
                ' (⚠️ Sloppy dining receipt planted 1 LOW audit risk)',
              );
            }
            logTitle = L('商务接待', 'Client Hospitality');
            logSummary = L(
              `消费 5万（不扣精力）：${
                gainedCoupon
                  ? '获得【供应商友情折扣券】×1，'
                  : '（折扣券库存已满 3 张）'
              }下月伙伴梦游概率大幅下降！${invoiceWarn}`,
              `Spent ${formatMoney(5, 'en')} (0 HP): ${
                gainedCoupon
                  ? 'gained [Vendor Friendship Coupon] ×1; '
                  : '(Coupon stack full at 3) '
              }partner slip-up risk sharply reduced next month!${invoiceWarn}`,
            );
            stampText = L('客情升温', 'WARM TIES');
            stampTone = 'green';
          }
          break;
        }

        case 'BEG_FUNDS': {
          const cost = hpCost(15);
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          const minGain = Math.min(35, Math.round(8 + state.metrics.reputation * 0.28));
          const maxGain = Math.min(50, Math.round(16 + state.metrics.reputation * 0.42));
          const rawGain = Math.floor(
            minGain + Math.random() * Math.max(1, maxGain - minGain + 1),
          );
          const gain = Math.min(
            mods.beggingCap,
            Math.round(rawGain * mods.beggingMultiplier),
          );
          nextMetrics.cash = roundMoney(nextMetrics.cash + gain);
          nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + gain);
          nextStats.beggingCount += 1;
          const hitRep = Math.random() < 0.6;
          if (hitRep) {
            nextMetrics.reputation = clampMetric(nextMetrics.reputation - 2);
          } else {
            nextMetrics.kpi = clampMetric(nextMetrics.kpi - 3);
          }
          const flavorItem =
            BEGGING_FLAVOR_POOL[
              Math.floor(Math.random() * BEGGING_FLAVOR_POOL.length)
            ];
          const flavor = L(flavorItem.zh, flavorItem.en);
          logTitle = L('出去化缘', 'Scrounge Bridge Funding');
          logSummary = L(
            `${flavor} 凭借 ${state.metrics.reputation} 市场口碑化缘入账 +${gain}万（上限 ${mods.beggingCap} 万，${
              hitRep ? '口碑 -2' : '考核 -3'
            }，-${cost} HP）`,
            `${flavor} Leveraged ${state.metrics.reputation} Reputation to bring in +${formatMoney(gain, 'en')} (cap ${formatMoney(mods.beggingCap, 'en')}; ${
              hitRep ? 'Rep -2' : 'KPI -3'
            }, -${cost} HP)`,
          );
          stampText = L('化缘成功', 'FUNDED');
          stampTone = 'green';
          break;
        }

        case 'PR_PROMOTION': {
          const cost = hpCost(20);
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          const repGain = 3 + Math.floor(Math.random() * 4) + mods.prExtraReputation;
          nextMetrics.reputation = clampMetric(nextMetrics.reputation + repGain);
          nextStats.prCampaignCount = (nextStats.prCampaignCount ?? 0) + 1;
          const flavorItem =
            PR_PROMOTION_FLAVOR_POOL[
              Math.floor(Math.random() * PR_PROMOTION_FLAVOR_POOL.length)
            ];
          const flavor = L(flavorItem.zh, flavorItem.en);
          logTitle = L('投身活动 · 企业宣传', 'Industry PR & Brand Push');
          logSummary = L(
            `${flavor} 市场口碑 +${repGain}（消耗 ${cost} HP）`,
            `${flavor} Market Reputation +${repGain} (-${cost} HP)`,
          );
          stampText = L('宣传出圈', 'VIRAL PR');
          stampTone = 'green';
          break;
        }

        case 'REST_RECOVER': {
          const beforeHp = nextMetrics.bossHp;
          rawHpAfterAction = nextMetrics.bossHp + mods.restRecoverHp;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          const recovered = nextMetrics.bossHp - beforeHp;
          if (Math.random() < 0.15) {
            nextMetrics.cash = roundMoney(nextMetrics.cash - 2);
            nextStats.totalExpense = roundMoney(nextStats.totalExpense + 2);
            nextMetrics.morale = clampMetric(nextMetrics.morale + 10);
            logTitle = L(
              '休息变团建 · 全员聚餐！',
              'Day Off Turned Team Feast!',
            );
            logSummary = L(
              `本想独自休息回血（+${recovered} HP），结果碰上同事下班顺手拉全员吃了顿海鲜大排档！花费 2万，团队士气大涨 +10！`,
              `Planned a quiet recharge (+${recovered} HP), bumped into the crew after work and treated everyone to a dai pai dong seafood feast! Spent ${formatMoney(2, 'en')}, Morale +10!`,
            );
            stampText = L('惊喜团建', 'TEAM FEAST');
            stampTone = 'green';
          } else {
            const moraleGain = 1 + Math.floor(Math.random() * 3);
            nextMetrics.morale = clampMetric(nextMetrics.morale + moraleGain);
            logTitle = L('闭关休息 / 摸鱼回血', 'Rest & Recharge');
            logSummary = L(
              `偷得浮生半日闲，精力恢复 +${recovered} HP；老板休假大家压力也小了，团队士气 +${moraleGain}！`,
              `Took a well-earned breather (+${recovered} HP). With the boss offline, the whole office relaxed — Morale +${moraleGain}!`,
            );
            stampText = L('回血成功', 'RECHARGED');
            stampTone = 'green';
          }
          break;
        }

        case 'HQ_MEETING': {
          const cost = hpCost(30);
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          nextMetrics.compliance = clampMetric(nextMetrics.compliance + 10);
          const totalHqKpiGain = 5 + mods.parentMeetingExtraKpi;
          nextMetrics.kpi = clampMetric(nextMetrics.kpi + totalHqKpiGain);
          nextStats.parentMeetingCount = (nextStats.parentMeetingCount ?? 0) + 1;
          let injectNote = '';
          if (Math.random() < mods.parentInjectChance) {
            const minInj = mods.parentInjectCap > 50 ? 30 : 20;
            const inject = Math.floor(
              minInj + Math.random() * (mods.parentInjectCap - minInj + 1),
            );
            nextMetrics.cash = roundMoney(nextMetrics.cash + inject);
            nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + inject);
            injectNote = L(
              ` 🎉 惊喜！集团领导心情大好，特批母公司专项注资 +${inject}万！`,
              ` 🎉 Bonus! HQ brass was in high spirits and approved a special capital injection of +${formatMoney(inject, 'en')}!`,
            );
          }
          logTitle = L('和母公司开会疏通关系', 'HQ Alignment & Lobbying');
          logSummary = L(
            `赴集团总部逐项汇报内控整改，审计合规 +10、内部考核 +${totalHqKpiGain}（消耗 ${cost} HP）。${injectNote}`,
            `Briefed HQ on internal controls: Compliance +10, Internal KPI +${totalHqKpiGain} (-${cost} HP).${injectNote}`,
          );
          stampText = injectNote
            ? L('喜获注资', 'HQ FUNDED')
            : L('合规疏通', 'ALIGNED');
          stampTone = 'green';
          break;
        }

        case 'EMBEZZLE_LOTTERY': {
          const stake: 50 | 100 | 200 =
            mods.lotteryMultiStakeMode &&
            (action.lotteryStake === 100 || action.lotteryStake === 200)
              ? action.lotteryStake
              : 50;
          if (!isUnlimitedLottery && state.metrics.cash <= stake) return state;
          const cost = isUnlimitedLottery ? 0 : hpCost(10);
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          nextMetrics.compliance = clampMetric(nextMetrics.compliance - 5);
          nextLotteryUses += 1;
          nextStats.gamblingCount = (nextStats.gamblingCount ?? 0) + 1;
          const hpCostTag = isUnlimitedLottery
            ? L(
                `公海赌王第 ${nextLotteryUses}/10 局 · 押注 ${stake}万 · 免体力免行动点`,
                `High-Seas Hand ${nextLotteryUses}/10 · Stake ${formatMoney(stake, 'en')} · 0 HP / 0 AP`,
              )
            : `-${cost} HP`;
          const roll = Math.random();
          // 经典/常规模式回归高风险赌博（0.5% 百倍 / 12% 翻倍 / 28% 保本 / 59.5% 亏光）；公海赌王保留原高爽感概率
          const p100 = isUnlimitedLottery ? 0.01 : 0.005;
          const p2 = isUnlimitedLottery ? 0.2 : 0.125;
          const pEven = isUnlimitedLottery ? 0.5 : 0.405;
          if (roll < p100) {
            const jackpot = stake * 100;
            nextMetrics.cash = roundMoney(nextMetrics.cash + jackpot);
            nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + jackpot);
            logTitle = L(
              `挪用公款进入公海赌博（${stake}万注）· 世纪头奖！`,
              `Offshore Casino Cruise (${formatMoney(stake, 'en')} Stake) · 100x JACKPOT!`,
            );
            logSummary = L(
              `逆天改命！${stake} 万本金在公海赌船狂赢 100 倍超级大满贯 +${jackpot}万！！财务连夜买断整栋写字楼（${hpCostTag}，合规 -5）！`,
              `Against all odds! Your ${formatMoney(stake, 'en')} stake hit a 100x grand slam for +${formatMoney(jackpot, 'en')}!! Finance is buying the whole office tower tonight (${hpCostTag}, Compliance -5)!`,
            );
            stampText = L('百倍神话', '100x LEGEND');
            stampTone = 'green';
            specialModal = {
              title: L(
                '🎰 世纪神迹！公海赌船 100 倍超级大满贯！',
                '🎰 Miracle of the Century! 100x High-Seas Jackpot!',
              ),
              description: L(
                `整艘公海豪华赌船今晚为你沸腾！你颤抖着把 ${jackpot.toLocaleString()} 万赢利悄悄划回公司对公账户，从此全香港金融圈都在猜测这家 IT 公司到底掌握了什么外星科技！`,
                `The entire offshore casino ship erupted in cheers! Hands shaking, you wired +${formatMoney(jackpot, 'en')} back to the corporate account — leaving all of Central wondering what alien tech your IT firm built!`,
              ),
              image: 'images/actions/lottery_win.webp',
              effectsLine: L(
                `账面现金 +${jackpot}万 ｜ ${hpCostTag} ｜ 审计合规 -5`,
                `Cash +${formatMoney(jackpot, 'en')} | ${hpCostTag} | Compliance -5`,
              ),
            };
          } else if (roll < p2) {
            const profit = stake;
            nextMetrics.cash = roundMoney(nextMetrics.cash + profit);
            nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + profit);
            logTitle = L(
              `挪用公款进入公海赌博（${stake}万注）· 翻倍落袋！`,
              `Offshore Casino Cruise (${formatMoney(stake, 'en')} Stake) · Doubled Up!`,
            );
            logSummary = L(
              `公海牌桌手气爆棚！赢回 ${stake * 2} 万（净赚 +${profit}万），悄悄归还公款毫发无伤（${hpCostTag}，合规 -5）！`,
              `Hot streak on the high seas! Walked away with ${formatMoney(stake * 2, 'en')} (net +${formatMoney(profit, 'en')}) and quietly returned the principal (${hpCostTag}, Compliance -5)!`,
            );
            stampText = L('翻倍落袋', 'DOUBLED');
            stampTone = 'green';
          } else if (roll < pEven) {
            logTitle = L(
              `挪用公款进入公海赌博（${stake}万注）· 虚惊一场`,
              `Offshore Casino Cruise (${formatMoney(stake, 'en')} Stake) · Broke Even`,
            );
            logSummary = L(
              `有赢有输刚好保本带回 ${stake} 万，无事发生净盈亏 0 万，赶紧把钱放回保险柜（${hpCostTag}，合规 -5）。`,
              `Up and down, walked off dead even with ${formatMoney(stake, 'en')} — rushed it straight back into the vault (${hpCostTag}, Compliance -5).`,
            );
            stampText = L('保本退场', 'BREAK EVEN');
            stampTone = 'amber';
          } else {
            nextMetrics.cash = roundMoney(nextMetrics.cash - stake);
            nextStats.totalExpense = roundMoney(nextStats.totalExpense + stake);
            logTitle = L(
              `挪用公款进入公海赌博（${stake}万注）· 血本无归！`,
              `Offshore Casino Cruise (${formatMoney(stake, 'en')} Stake) · Wiped Out!`,
            );
            logSummary = L(
              `公海赌船满盘皆输！${stake} 万公款彻底打水漂，财务拿着账本站在门口脸色发青（-${stake}万，${hpCostTag}，合规 -5）！`,
              `Cleaned out on the high seas! ${formatMoney(stake, 'en')} of company funds vanished — Finance is pale at your door (-${formatMoney(stake, 'en')}, ${hpCostTag}, Compliance -5)!`,
            );
            stampText = L('血本无归', 'WIPED OUT');
            stampTone = 'red';
          }
          break;
        }

        case 'WORKOUT': {
          const cost = hpCost(30);
          rawHpAfterAction = nextMetrics.bossHp - cost;
          nextMetrics.bossHp = clampMetric(
            rawHpAfterAction,
            0,
            nextMetrics.maxBossHp,
          );
          nextMetrics.maxBossHp = Math.min(
            220,
            nextMetrics.maxBossHp + mods.workoutMaxHpBonus,
          );
          if (mods.workoutMoraleBonus > 0) {
            nextMetrics.morale = clampMetric(
              nextMetrics.morale + mods.workoutMoraleBonus,
            );
          }
          nextExecLimitNext = 3 + mods.extraExecActionsPerTurn;
          logTitle = L('锻炼身体 · 体能升级', 'Executive Fitness & Stamina Boost');
          logSummary = L(
            `去维多利亚公园跑完十公里加核心力量训练（-${cost} HP）：永久提升精力上限至 ${nextMetrics.maxBossHp} HP（+${mods.workoutMaxHpBonus}）${
              mods.workoutMoraleBonus > 0 ? `、士气 +${mods.workoutMoraleBonus}` : ''
            }，且下个月可执行 ${nextExecLimitNext} 次领导行动！`,
            `Crushed a 10K run & core session at Victoria Park (-${cost} HP): Max Stamina permanently raised to ${nextMetrics.maxBossHp} HP (+${mods.workoutMaxHpBonus})${
              mods.workoutMoraleBonus > 0 ? `, Morale +${mods.workoutMoraleBonus}` : ''
            }, and next month unlocks ${nextExecLimitNext} CEO actions!`,
          );
          stampText = L('体能突破', 'LEVEL UP');
          stampTone = 'green';
          break;
        }
      }

      // 领导精力 < 0 时立刻送院（不再扣考核分，改支付 1-3 万元医药费；英雄终极科技 HERO_L6 永久免疫过劳送医！）
      let hospitalizedNow: boolean = false;
      if (rawHpAfterAction < 0 && !mods.immuneBossHospitalize) {
        const medFee = 1 + Math.floor(Math.random() * 3);
        hospitalizedNow = true;
        nextMetrics.bossHp = 0;
        nextMetrics.cash = roundMoney(nextMetrics.cash - medFee);
        nextStats.totalExpense = roundMoney(nextStats.totalExpense + medFee);
        logSummary += L(
          ` 🚑 精力透支跌破 0 已紧急送医！支付医药费 -${medFee}万（不扣考核），本回合剩余行动点即刻作废，下月出院休养行动次数 -1！`,
          ` 🚑 Stamina dropped below 0 — rushed to the ER! Paid -${formatMoney(medFee, 'en')} medical bill (no KPI hit); remaining actions forfeited and -1 Exec AP next month!`,
        );
        stampText = L('过劳送医', 'ER VISIT');
        stampTone = 'red';
      }

      return checkImmediateFailure({
        ...state,
        metrics: nextMetrics,
        activeProjects: nextProjects,
        headhuntBoostNextTurn: nextHeadhuntNext,
        vendorDinnerShieldTurns: nextVendorShield,
        vendorPerfectShieldNextTurn: nextVendorPerfectShield,
        outsourceCostBonusDiscountNextTurn: nextOutsourceBonus,
        execActionsLimitNextTurn: nextExecLimitNext,
        firefightUsesThisTurn: nextFirefightUses,
        lotteryUsesThisTurn: nextLotteryUses,
        buffInventory: nextInventory,
        auditRisks: nextRisks,
        bossHospitalizedThisTurn: hospitalizedNow,
        execActionsUsed: isUnlimitedLottery
          ? state.execActionsUsed
          : [...state.execActionsUsed, action.actionId],
        execActionLogs: [
          ...state.execActionLogs,
          {
            actionId: action.actionId,
            title: logTitle,
            summary: logSummary,
            stampText,
            stampTone,
            specialModal,
          },
        ],
        stats: nextStats,
      });
    }

    case 'RESOLVE_BLACKJACK_GAME': {
      if (state.phase !== 'EXEC_ACTION') return state;
      if (state.bossHospitalizedThisTurn) return state;
      const mods = getTechModifiers(state.unlockedTechIds);
      if (!mods.blackjackCasinoMode) return state;
      if (state.execActionsUsed.length >= state.execActionsLimitThisTurn) {
        return state;
      }
      if (state.execActionsUsed.includes('EMBEZZLE_LOTTERY')) return state;
      if (state.metrics.cash <= 50) return state;

      const cost = getEffectiveExecHpCost(10, state.unlockedTechIds);
      const nextMetrics = { ...state.metrics };
      const rawHpAfterAction = nextMetrics.bossHp - cost;
      nextMetrics.bossHp = clampMetric(
        rawHpAfterAction,
        0,
        nextMetrics.maxBossHp,
      );
      nextMetrics.compliance = clampMetric(nextMetrics.compliance - 5);

      const nextStats = {
        ...state.stats,
        gamblingCount: (state.stats.gamblingCount ?? 0) + 1,
      };
      let logTitle = '';
      let logSummary = '';
      let stampText = '';
      let stampTone: 'green' | 'red' | 'amber' = 'amber';

      if (action.outcome === 'BLACKJACK_WIN') {
        nextMetrics.cash = roundMoney(nextMetrics.cash + 500);
        nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + 500);
        logTitle = L(
          '维港赌神 21 点对决 · 天选 21 点暴赢！',
          'Victoria Harbour Blackjack · Natural 21 Jackpot!',
        );
        logSummary = L(
          `你以精准 21 点完胜庄家（${action.playerScore} vs ${action.dealerScore}）！豪取 +500万 奖金入账（-${cost} HP，合规 -5）！`,
          `Hit a crisp 21 against the dealer (${action.playerScore} vs ${action.dealerScore})! Swept +${formatMoney(500, 'en')} (-${cost} HP, Compliance -5)!`,
        );
        stampText = L('21点赢500万', '21! +HK$5M');
        stampTone = 'green';
      } else if (action.outcome === 'WIN') {
        nextMetrics.cash = roundMoney(nextMetrics.cash + 100);
        nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + 100);
        logTitle = L(
          '维港赌神 21 点对决 · 稳赢庄家！',
          'Victoria Harbour Blackjack · Beat the Dealer!',
        );
        logSummary = L(
          `牌技在线击败庄家（你 ${action.playerScore} 点 vs 庄家 ${action.dealerScore > 21 ? `${action.dealerScore}爆牌` : `${action.dealerScore}点`}）！净赚 +100万（-${cost} HP，合规 -5）！`,
          `Outplayed the house (${action.playerScore} vs dealer ${action.dealerScore > 21 ? `${action.dealerScore} bust` : action.dealerScore})! Won +${formatMoney(100, 'en')} (-${cost} HP, Compliance -5)!`,
        );
        stampText = L('赢取100万', '+HK$1M');
        stampTone = 'green';
      } else if (action.outcome === 'PUSH') {
        logTitle = L(
          '维港赌神 21 点对决 · 平局走水',
          'Victoria Harbour Blackjack · Push',
        );
        logSummary = L(
          `与庄家同为 ${action.playerScore} 点打平，筹码原样退回无事发生（-${cost} HP，合规 -5）。`,
          `Tied the dealer at ${action.playerScore} — chips returned, no harm done (-${cost} HP, Compliance -5).`,
        );
        stampText = L('平局走水', 'PUSH');
        stampTone = 'amber';
      } else {
        nextMetrics.cash = roundMoney(nextMetrics.cash - 50);
        nextStats.totalExpense = roundMoney(nextStats.totalExpense + 50);
        logTitle = L(
          '维港赌神 21 点对决 · 惜败赔付',
          'Victoria Harbour Blackjack · House Wins',
        );
        logSummary = L(
          `本局落败（你 ${action.playerScore > 21 ? `${action.playerScore}爆牌` : `${action.playerScore}点`} vs 庄家 ${action.dealerScore}点），赔付 -50万（-${cost} HP，合规 -5）。`,
          `Lost the hand (${action.playerScore > 21 ? `${action.playerScore} bust` : action.playerScore} vs dealer ${action.dealerScore}) — paid -${formatMoney(50, 'en')} (-${cost} HP, Compliance -5).`,
        );
        stampText = L('惜败-50万', '-HK$500K');
        stampTone = 'red';
      }

      const newLog: ExecActionLog = {
        actionId: 'EMBEZZLE_LOTTERY',
        title: logTitle,
        summary: logSummary,
        stampText,
        stampTone,
      };

      const triggeredHospitalize =
        rawHpAfterAction < 0 && !mods.immuneBossHospitalize;
      if (triggeredHospitalize) {
        const medFee = 1 + Math.floor(Math.random() * 3);
        nextMetrics.bossHp = 0;
        nextMetrics.cash = roundMoney(nextMetrics.cash - medFee);
        nextStats.totalExpense = roundMoney(nextStats.totalExpense + medFee);
        newLog.summary += L(
          ` 🚑 精力透支送医！支付医药费 -${medFee}万（不扣考核），本回合剩余行动点作废，下月出院休养行动次数 -1！`,
          ` 🚑 Stamina hit 0 — rushed to the ER! Paid -${formatMoney(medFee, 'en')} medical bill (no KPI hit); remaining actions forfeited and -1 Exec AP next month!`,
        );
      }

      return checkImmediateFailure({
        ...state,
        metrics: nextMetrics,
        stats: nextStats,
        execActionsUsed: [...state.execActionsUsed, 'EMBEZZLE_LOTTERY'],
        execActionLogs: [...state.execActionLogs, newLog],
        bossHospitalizedThisTurn: triggeredHospitalize
          ? true
          : state.bossHospitalizedThisTurn,
        bossHospitalizedNextTurn: triggeredHospitalize
          ? true
          : state.bossHospitalizedNextTurn,
      });
    }

    case 'END_MONTH': {
      if (state.phase !== 'EXEC_ACTION') return state;
      const { nextState } = simulateMonth(state);
      return nextState;
    }

    default:
      return state;
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== GAME_VERSION || !parsed.metrics) {
      return null;
    }
    // 平滑兼容 v6 早期存档字段
    const inferredMode: GameMode =
      parsed.gameMode ??
      (parsed.selectedTechBranch || (parsed.unlockedTechIds?.length ?? 0) > 0
        ? 'TALENT'
        : 'NORMAL');
    return {
      ...parsed,
      companyName: normalizeCompanyName(parsed.companyName),
      gameMode: inferredMode,
      selectedTechBranch:
        inferredMode === 'TALENT' ? (parsed.selectedTechBranch ?? null) : null,
      unlockedTechIds:
        inferredMode === 'TALENT' ? (parsed.unlockedTechIds ?? []) : [],
      activeTechResearch:
        inferredMode === 'TALENT' ? (parsed.activeTechResearch ?? null) : null,
      eventRerolledThisTurn: parsed.eventRerolledThisTurn ?? false,
      lowComplianceStreak: parsed.lowComplianceStreak ?? 0,
      firefightUsesThisTurn: parsed.firefightUsesThisTurn ?? 0,
      lotteryUsesThisTurn: parsed.lotteryUsesThisTurn ?? 0,
      vipGiftVoucherBoughtThisTurn: parsed.vipGiftVoucherBoughtThisTurn ?? false,
      buffInventory: {
        AI_BOOST: parsed.buffInventory?.AI_BOOST ?? 0,
        OVERTIME_ORDER: parsed.buffInventory?.OVERTIME_ORDER ?? 0,
        SECRETARY_ADVICE: parsed.buffInventory?.SECRETARY_ADVICE ?? 0,
        VENDOR_COUPON: parsed.buffInventory?.VENDOR_COUPON ?? 0,
        TEMP_TEAM_PERMIT: parsed.buffInventory?.TEMP_TEAM_PERMIT ?? 0,
        PRODUCTIZATION_KIT: parsed.buffInventory?.PRODUCTIZATION_KIT ?? 0,
        VIP_GIFT_VOUCHER: parsed.buffInventory?.VIP_GIFT_VOUCHER ?? 0,
      },
      pendingReceivables: parsed.pendingReceivables ?? [],
      activeProjects: (parsed.activeProjects ?? []).map((p) => ({
        ...p,
        clientType: p.clientType ?? (p.isInternal ? 'INTERNAL' : 'ENTERPRISE'),
        purchasedBuffIdThisTurn: p.purchasedBuffIdThisTurn ?? null,
      })),
    };
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}
