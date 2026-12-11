import { BUFF_ITEMS } from '../data/buffItems';
import { drawContextualEvent } from '../data/events';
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
import type {
  BudgetTier,
  BuffItemId,
  ExecActionId,
  GameState,
  MetricDelta,
} from '../types/game';
import {
  clampMetric,
  createAuditRisk,
  evaluateCompanyScale,
  isOutsourcedProject,
  recomputeFinancialStatement,
  roundMoney,
  simulateMonth,
} from './monthlySimulator';

export const SAVE_STORAGE_KEY = 'how_aethereal_works_save_v5';
const GAME_VERSION = 5;

const PR_PROMOTION_FLAVOR_POOL = [
  '受邀在行业数字化峰会发表主题演讲，会后微信加上了十几位甲方信息总监！',
  '带队参加区域人工智能创新展并接受科技媒体专访，公司品牌曝光度大涨！',
  '在政企客户闭门沙龙上分享实战避坑指南，口碑在圈内迅速传开！',
  '联合行业协会举办技术开放日并发布白皮书，赢得一众甲方点赞！',
];

const BEGGING_FLAVOR_POOL = [
  '找集团信息化兄弟单位凑了笔“联合预研共建费”，附赠对方处长一顿吐槽。',
  '向区科创中心申请到一笔小微数字化示范应急补贴，财务笑得合不拢嘴。',
  '靠老板十年前老同事关系接了个加急咨询私活，周末两天手搓 80 页 PPT 落袋！',
  '把闲置测试机柜租给隔壁创业团队跑合规模型测试，赚了笔零花钱。',
  '在集团季度预算评审会上声泪俱下哭穷半小时，总部特批了一笔小额周转金。',
];

export type GameAction =
  | { type: 'RESET_GAME' }
  | { type: 'RESOLVE_MID_MONTH_EVENT'; eventId: string; accept: boolean }
  | { type: 'CONFIRM_SETTLEMENT' }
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
  | { type: 'SET_PROJECT_BUDGET_TIER'; projectId: string; tier: BudgetTier }
  | { type: 'APPLY_BUFF_TO_PROJECT'; projectId: string; buffId: BuffItemId; buyIfMissing: boolean }
  | { type: 'BUY_BUFF_TO_INVENTORY'; buffId: BuffItemId }
  | { type: 'FINISH_PROJECTS_PHASE' }
  // Phase 4: EVENT
  | { type: 'CHOOSE_EVENT_OPTION'; optionId: string }
  | { type: 'FINISH_EVENT_PHASE' }
  // Phase 5: EXEC_ACTION
  | { type: 'RUN_EXEC_ACTION'; actionId: ExecActionId; targetProjectId?: string }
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

export function createInitialGameState(): GameState {
  const starterStaff = createStarterStaff();
  const starterProject = createStarterProject();

  const assignedIds = new Set(starterProject.assignedStaffIds);
  const initializedStaff = starterStaff.map((s) =>
    assignedIds.has(s.id)
      ? { ...s, status: 'ASSIGNED' as const, assignedProjectId: starterProject.id }
      : s,
  );

  return {
    version: GAME_VERSION,
    turn: 1,
    maxTurns: 24, // 2 年 24 回合
    phase: 'SETTLEMENT',
    metrics: {
      cash: 200,
      kpi: 60,
      compliance: 80,
      morale: 75,
      reputation: 15, // 初期仅刷小单；口碑 25 解锁中单，50 解锁大单，65 解锁超级大单
      bossHp: 100,
    },
    negativeCashStreak: 0,
    companyScaleTier: 1,
    internalCompletedThisQuarter: 0,
    inHouseProductCounter: 0,
    maxHeadcount: 12,
    maxActiveProjects: 5,
    staff: initializedStaff,
    activeProjects: [starterProject],
    buffInventory: {
      AI_BOOST: 0,
      OVERTIME_ORDER: 0,
      SECRETARY_ADVICE: 1,
      VENDOR_COUPON: 0,
      TEMP_TEAM_PERMIT: 0,
      PRODUCTIZATION_KIT: 0,
    },
    auditRisks: [
      createAuditRisk(
        '前任留下的历史招待费单据缺验收人签字',
        '前任历史遗留',
        'LOW',
        1,
        8,
        5,
        3,
      ),
    ],
    pendingReport: null,
    hrCandidates: [],
    hrRerolledThisTurn: false,
    headhuntBoostActive: false,
    headhuntBoostNextTurn: false,
    projectOpportunities: [],
    vendorDinnerShieldTurns: 0,
    currentEvent: null,
    selectedEventOptionId: null,
    lastEventResult: null,
    recentEventIds: [],
    execActionsUsed: [],
    execActionLogs: [],
    bossHospitalizedThisTurn: false,
    bossHospitalizedNextTurn: false,
    history: [
      {
        turn: 0,
        cash: 200,
        kpi: 60,
        compliance: 80,
        morale: 75,
        reputation: 15,
        headcount: initializedStaff.length,
        revenue: 0,
        expense: 0,
        netProfit: 0,
      },
    ],
    stats: {
      totalRevenue: 0,
      totalExpense: 0,
      completedProjects: 0,
      internalProjectsCompleted: 0,
      outsourcedMgmtCompleted: 0,
      inHouseCompleted: 0,
      failedOrOverdueProjects: 0,
      totalOverdueFines: 0,
      hiredCount: 0,
      firedCount: 0,
      fdeCultivatedCount: 0,
      auditsSurvived: 0,
      risksExploded: 0,
      beggingCount: 0,
    },
    ending: null,
    endingReason: null,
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
    bossHp: clampMetric(metrics.bossHp + (delta.bossHp ?? 0)),
  };
}

function checkImmediateFailure(state: GameState): GameState {
  if (state.ending) return state;
  if (state.metrics.compliance < 20) {
    return {
      ...state,
      ending: 'AUDIT_MELTDOWN',
      endingReason: `审计合规值骤降至 ${state.metrics.compliance}/100（跌破 20 红线），触发“审计熔断”立即出局！`,
    };
  }
  return state;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESET_GAME') {
    return createInitialGameState();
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
      nextMetrics.bossHp = clampMetric(action.bossHpSet);
    }
    let nextRisks = [...state.auditRisks];
    if (action.clearAllRisks) nextRisks = [];
    if (action.addSampleRisk) {
      nextRisks.push(
        createAuditRisk(
          '调试注入：未走比价流程的紧急硬件采购单',
          'Debug 控制台',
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
      companyScaleTier: scale.tier,
      maxHeadcount: scale.maxHeadcount,
    });
  }

  // 月结时间推进中弹窗抉择允许在尚未展示结局模态框前的 SETTLEMENT 阶段处理
  if (action.type === 'RESOLVE_MID_MONTH_EVENT') {
    if (state.phase !== 'SETTLEMENT' || !state.pendingReport) return state;
    const report = state.pendingReport;
    const target = report.midMonthEvents.find((e) => e.id === action.eventId);
    if (!target || target.choice !== 'PENDING') return state;

    const updatedEvents = report.midMonthEvents.map((e) =>
      e.id === action.eventId
        ? { ...e, choice: action.accept ? ('ACCEPTED' as const) : ('REJECTED' as const) }
        : e,
    );

    let nextMetrics = { ...state.metrics };
    let nextRisks = [...state.auditRisks];
    let nextStats = { ...state.stats };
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
        nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + target.cashDelta);
      } else if (target.cashDelta < 0) {
        const spent = Math.abs(target.cashDelta);
        nextTotalExpense = roundMoney(nextTotalExpense + spent);
        fs.moraleWelfareExpense = roundMoney(fs.moraleWelfareExpense + spent);
        nextStats.totalExpense = roundMoney(nextStats.totalExpense + spent);
      }

      let plantedRisk = false;
      if (
        target.auditRiskTitle &&
        target.auditRiskChance &&
        Math.random() < target.auditRiskChance
      ) {
        plantedRisk = true;
        nextRisks.push(
          createAuditRisk(
            target.auditRiskTitle,
            `月中抉择《${target.title}》`,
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
          ? `批准福利支出 ${target.cashDelta}万，团队士气 +${target.moraleDelta ?? 0}`
          : `收下额外收入 +${target.cashDelta}万，审计合规 ${target.complianceDelta ?? 0}${
              plantedRisk ? '（⚠️ 后台埋入 1 条审计隐患）' : ''
            }`;

      nextLogs.push({
        day: target.day,
        title: `月中抉择【接受】：${target.title}`,
        detail: effectSummary,
        tone: target.cashDelta >= 0 ? 'income' : 'expense',
        cashDelta: target.cashDelta,
      });
    } else {
      nextLogs.push({
        day: target.day,
        title: `月中抉择【婉拒】：${target.title}`,
        detail: '老板坚持稳健原则婉拒提案，财务与指标无变动',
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

    // 同步更新最新一条历史曲线记录
    const nextHistory = state.history.map((h, i) =>
      i === state.history.length - 1
        ? {
            ...h,
            cash: nextMetrics.cash,
            compliance: nextMetrics.compliance,
            morale: nextMetrics.morale,
            revenue: nextFs.totalRevenue,
            expense: roundMoney(nextFs.totalDirectCost + nextFs.totalOperatingExpense),
            netProfit: nextFs.netProfit,
          }
        : h,
    );

    // 重新校验合规熔断与现金流破产状态（例如月中增收救回负现金或额外支出跌破负现金）
    let nextNegativeCashStreak = state.negativeCashStreak;
    let ending = state.ending;
    let endingReason = state.endingReason;

    if (report.cashEnd < 0 && nextMetrics.cash >= 0) {
      nextNegativeCashStreak = 0;
      if (ending === 'BANKRUPT') {
        ending = null;
        endingReason = null;
      }
    } else if (report.cashEnd >= 0 && nextMetrics.cash < 0) {
      nextNegativeCashStreak = state.negativeCashStreak + 1;
      if (!ending && nextNegativeCashStreak >= 3) {
        ending = 'BANKRUPT';
        endingReason = `月中额外支出导致账面现金连续 3 回合为负（当前 ${nextMetrics.cash}万），资金链断裂破产！`;
      }
    }

    if (!ending && nextMetrics.compliance < 20) {
      ending = 'AUDIT_MELTDOWN';
      endingReason = `月中灰色创收导致审计合规值跌破 20 红线（当前 ${nextMetrics.compliance}/100），触发“审计熔断”！`;
    }

    return {
      ...state,
      metrics: nextMetrics,
      negativeCashStreak: nextNegativeCashStreak,
      auditRisks: nextRisks,
      pendingReport: nextReport,
      history: nextHistory,
      stats: nextStats,
      ending,
      endingReason,
    };
  }

  if (state.ending) return state;

  switch (action.type) {
    // ================= Phase 1: SETTLEMENT -> HR =================
    case 'CONFIRM_SETTLEMENT': {
      if (state.phase !== 'SETTLEMENT') return state;
      const candidates = drawHrCandidates(state.staff, state.headhuntBoostActive);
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
      const candidate = state.hrCandidates.find((c) => c.id === action.candidateId);
      if (!candidate || !candidate.revealed || candidate.hired) return state;
      if (state.staff.length >= state.maxHeadcount) return state;
      if (state.metrics.cash < candidate.signingFee) return state;

      const { revealed: _r, hired: _h, ...staffData } = candidate;
      const newStaff = {
        ...staffData,
        hiredTurn: state.turn,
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
          totalExpense: roundMoney(state.stats.totalExpense + candidate.signingFee),
        },
      };
    }

    case 'REROLL_HR': {
      if (state.phase !== 'HR') return state;
      if (state.hrRerolledThisTurn) return state;
      const rerollCost = 5;
      if (state.metrics.cash < rerollCost) return state;

      const newCandidates = drawHrCandidates(state.staff, state.headhuntBoostActive);
      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - rerollCost),
        },
        hrCandidates: newCandidates,
        hrRerolledThisTurn: true,
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + rerollCost),
        },
      };
    }

    case 'FIRE_STAFF': {
      if (state.phase !== 'HR') return state;
      const target = state.staff.find((s) => s.id === action.staffId);
      if (!target || target.status !== 'IDLE') return state;

      // 解雇成本统一为 1 个月工资，士气惩罚降至 3~5 点
      const severance = calculateSeveranceCost(target, state.turn);
      const moraleLoss = 3 + Math.floor(Math.random() * 3); // 3, 4, or 5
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
          totalExpense: roundMoney(state.stats.totalExpense + severance),
        },
      };
    }

    case 'START_FDE_TRAINING': {
      if (state.phase !== 'HR') return state;
      const trainingCost = 15;
      if (state.metrics.cash < trainingCost) return state;

      const target = state.staff.find((s) => s.id === action.staffId);
      if (
        !target ||
        !target.hasFdePotential ||
        target.status === 'LOCKED_OUTSOURCING' ||
        target.status === 'TRAINING_FDE' ||
        !['DEV', 'SI_ENG', 'BD'].includes(target.role)
      ) {
        return state;
      }

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - trainingCost),
        },
        staff: state.staff.map((s) =>
          s.id === action.staffId
            ? {
                ...s,
                status: 'TRAINING_FDE',
                fdeTrainingRemaining: 3,
              }
            : s,
        ),
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + trainingCost),
        },
      };
    }

    case 'FINISH_HR_PHASE': {
      if (state.phase !== 'HR') return state;
      const opps = drawProjectOpportunities(
        state.metrics.reputation,
        state.activeProjects.map((p) => p.templateId),
        state.turn,
      );
      return {
        ...state,
        phase: 'PROJECTS',
        projectOpportunities: opps,
      };
    }

    // ================= Phase 3: PROJECTS =================
    case 'REVEAL_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      return {
        ...state,
        projectOpportunities: state.projectOpportunities.map((o) =>
          o.id === action.opportunityId ? { ...o, revealed: true } : o,
        ),
      };
    }

    case 'ACCEPT_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const opp = state.projectOpportunities.find((o) => o.id === action.opportunityId);
      if (!opp || !opp.revealed || opp.decision !== 'PENDING') return state;
      if (state.activeProjects.length >= state.maxActiveProjects) return state;
      if (state.metrics.cash < opp.upfrontCost) return state;

      // 竞争者中标判定（市场口碑 >= 60 后的大单/超大单，含财务采购 FIN 现金流资信加成）
      if (opp.hasCompetitor) {
        const bid = calculateEffectiveBidWinRate(opp, state.metrics, state.staff);
        const won = Math.random() * 100 < bid.finalRate;
        if (!won) {
          const bidFee = state.metrics.cash >= 2 ? 2 : 0;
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
                    lastBidRollNote: `综合中标率 ${bid.finalRate}%，惜败于「${opp.competitorName ?? '强劲对手'}」（损耗标书费 ${bidFee}万）`,
                  }
                : o,
            ),
            stats: {
              ...state.stats,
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
        ? `综合中标率 ${calculateEffectiveBidWinRate(opp, state.metrics, state.staff).finalRate}%，力压「${opp.competitorName ?? '竞对'}」成功中标！`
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
          o.id === action.opportunityId && o.decision === 'PENDING'
            ? { ...o, decision: 'SKIPPED', revealed: true }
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
      if (staff.status === 'TRAINING_FDE' && proj.category === 'OUTSOURCING') return state;
      if (proj.assignedStaffIds.includes(staff.id)) return state;
      if (staff.assignedProjectId !== null) return state;

      // 外包项目首月可自由增减替换（状态先保持 ASSIGNED，待首月月结后再锁死）；次月起新增人员仍可加入并在月末锁定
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
      // 外包项目次月起已锁定的员工不可撤换减少；首月（lockedStaffIds 为空）允许自由增减替换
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
                assignedStaffIds: p.assignedStaffIds.filter((id) => id !== staff.id),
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
      const cfg = BUFF_ITEMS[action.buffId];
      if (!cfg.purchasable || state.metrics.cash < cfg.price) return state;

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: roundMoney(state.metrics.cash - cfg.price),
        },
        buffInventory: {
          ...state.buffInventory,
          [action.buffId]: state.buffInventory[action.buffId] + 1,
        },
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + cfg.price),
        },
      };
    }

    case 'APPLY_BUFF_TO_PROJECT': {
      if (state.phase !== 'PROJECTS') return state;
      const proj = state.activeProjects.find((p) => p.id === action.projectId);
      if (!proj) return state;
      if (proj.activeBuffs.includes(action.buffId)) return state;
      // 产品化资产包仅限自研项目（非人员外包类）使用
      if (
        action.buffId === 'PRODUCTIZATION_KIT' &&
        (proj.deliveryMode !== 'IN_HOUSE' || proj.category === 'OUTSOURCING')
      ) {
        return state;
      }

      const owned = state.buffInventory[action.buffId];
      const cfg = BUFF_ITEMS[action.buffId];

      let nextCash = state.metrics.cash;
      const nextInventory = { ...state.buffInventory };
      let addedExpense = 0;

      if (owned > 0) {
        nextInventory[action.buffId] = owned - 1;
      } else if (action.buyIfMissing && cfg.purchasable && state.metrics.cash >= cfg.price) {
        nextCash = roundMoney(nextCash - cfg.price);
        addedExpense = cfg.price;
      } else {
        return state;
      }

      return {
        ...state,
        metrics: {
          ...state.metrics,
          cash: nextCash,
        },
        buffInventory: nextInventory,
        activeProjects: state.activeProjects.map((p) =>
          p.id === proj.id
            ? { ...p, activeBuffs: [...p.activeBuffs, action.buffId] }
            : p,
        ),
        stats: {
          ...state.stats,
          totalExpense: roundMoney(state.stats.totalExpense + addedExpense),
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
        selectedEventOptionId: null,
        lastEventResult: null,
        recentEventIds: [...state.recentEventIds.slice(-8), event.id],
      };
    }

    // ================= Phase 4: EVENT =================
    case 'CHOOSE_EVENT_OPTION': {
      if (state.phase !== 'EVENT' || !state.currentEvent || state.selectedEventOptionId) {
        return state;
      }
      const option = state.currentEvent.options.find((o) => o.id === action.optionId);
      if (!option) return state;

      const nextMetrics = applyMetricDelta(state.metrics, option.effects);
      const summaryLines: string[] = [];

      if (option.effects.cash) {
        summaryLines.push(
          `账面现金 ${option.effects.cash > 0 ? '+' : ''}${option.effects.cash}万`,
        );
      }
      if (option.effects.kpi) {
        summaryLines.push(
          `内部考核 ${option.effects.kpi > 0 ? '+' : ''}${option.effects.kpi}`,
        );
      }
      if (option.effects.compliance) {
        summaryLines.push(
          `审计合规 ${option.effects.compliance > 0 ? '+' : ''}${option.effects.compliance}`,
        );
      }
      if (option.effects.morale) {
        summaryLines.push(
          `团队士气 ${option.effects.morale > 0 ? '+' : ''}${option.effects.morale}`,
        );
      }
      if (option.effects.reputation) {
        summaryLines.push(
          `市场口碑 ${option.effects.reputation > 0 ? '+' : ''}${option.effects.reputation}`,
        );
      }
      if (option.effects.bossHp) {
        summaryLines.push(
          `老板精力 ${option.effects.bossHp > 0 ? '+' : ''}${option.effects.bossHp} HP`,
        );
      }

      let nextProjects = state.activeProjects;
      if (option.projectProgressDelta && state.activeProjects.length > 0) {
        const matched = option.projectCategoryTarget
          ? state.activeProjects.find((p) => p.category === option.projectCategoryTarget)
          : state.activeProjects.find((p) => p.category !== 'OUTSOURCING') ??
            state.activeProjects[0];

        if (matched) {
          const delta = option.projectProgressDelta;
          nextProjects = state.activeProjects.map((p) =>
            p.id === matched.id
              ? { ...p, progress: clampMetric(p.progress + delta, 0, 99) }
              : p,
          );
          summaryLines.push(
            `《${matched.name}》进度 ${delta > 0 ? '+' : ''}${delta}%`,
          );
        }
      }

      const nextInventory = { ...state.buffInventory };
      if (option.grantBuff) {
        nextInventory[option.grantBuff] += 1;
        summaryLines.push(`获得道具【${BUFF_ITEMS[option.grantBuff].name}】×1`);
      }

      const nextRisks = [...state.auditRisks];
      let plantedRisk = false;
      if (
        option.auditRiskDraft &&
        option.auditRiskChance &&
        Math.random() < option.auditRiskChance
      ) {
        plantedRisk = true;
        nextRisks.push(
          createAuditRisk(
            option.auditRiskDraft.title,
            `突发事件《${state.currentEvent.title}》`,
            option.auditRiskDraft.severity,
            state.turn,
            option.auditRiskDraft.compliancePenalty,
            option.auditRiskDraft.cashPenalty,
            option.auditRiskDraft.kpiPenalty,
          ),
        );
        summaryLines.push('⚠️ 后台台账似乎多了一条未闭环隐患…');
      }

      let nextBossHospitalized = state.bossHospitalizedNextTurn;
      if (nextMetrics.bossHp <= 0) {
        nextBossHospitalized = true;
        summaryLines.push('🚑 老板精力见底！下回合将触发【过劳送医】！');
      }

      const nextStats = { ...state.stats };
      if (option.effects.cash && option.effects.cash > 0) {
        nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + option.effects.cash);
      } else if (option.effects.cash && option.effects.cash < 0) {
        nextStats.totalExpense = roundMoney(
          nextStats.totalExpense + Math.abs(option.effects.cash),
        );
      }

      return checkImmediateFailure({
        ...state,
        metrics: nextMetrics,
        activeProjects: nextProjects,
        buffInventory: nextInventory,
        auditRisks: nextRisks,
        bossHospitalizedNextTurn: nextBossHospitalized,
        selectedEventOptionId: option.id,
        lastEventResult: {
          optionLabel: option.label,
          stampText: option.stampText,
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
      };
    }

    // ================= Phase 5: EXEC_ACTION =================
    case 'RUN_EXEC_ACTION': {
      if (state.phase !== 'EXEC_ACTION') return state;
      if (state.bossHospitalizedThisTurn) return state;
      if (state.execActionsUsed.length >= 2) return state;
      if (state.execActionsUsed.includes(action.actionId)) return state;
      if (state.metrics.bossHp <= 0 && action.actionId !== 'REST_RECOVER') return state;

      const nextMetrics = { ...state.metrics };
      let nextProjects = state.activeProjects;
      let nextHeadhuntNext = state.headhuntBoostNextTurn;
      let nextVendorShield = state.vendorDinnerShieldTurns;
      const nextInventory = { ...state.buffInventory };
      const nextRisks = [...state.auditRisks];
      const nextStats = { ...state.stats };
      let logTitle = '';
      let logSummary = '';
      let stampText = '';
      let stampTone: 'green' | 'red' | 'amber' = 'green';

      switch (action.actionId) {
        case 'FIREFIGHT': {
          const target = state.activeProjects.find(
            (p) => p.id === action.targetProjectId && p.category !== 'OUTSOURCING',
          );
          if (!target) return state;
          nextMetrics.bossHp = clampMetric(nextMetrics.bossHp - 40);
          nextProjects = state.activeProjects.map((p) =>
            p.id === target.id
              ? {
                  ...p,
                  progress: Math.min(100, p.progress + 25),
                  bossRescuedThisTurn: true,
                }
              : p,
          );
          logTitle = '亲自下场救火';
          logSummary = `老板通宵改代码盯现场，消耗 40 HP，《${target.name}》进度强行 +25%（无视岗位缺口）！`;
          stampText = '极限救火';
          stampTone = 'amber';
          break;
        }

        case 'HEADHUNT': {
          nextMetrics.bossHp = clampMetric(nextMetrics.bossHp - 15);
          nextHeadhuntNext = true;
          logTitle = '市场寻才挖角';
          logSummary =
            '约了大牛喝手冲咖啡画愿景（-15 HP）：下回合招聘抽卡增至 3 张，且大幅提高精英/SEC/FDE 出现概率！';
          stampText = '慧眼挖角';
          stampTone = 'green';
          break;
        }

        case 'DINE_VENDOR': {
          if (state.metrics.cash < 4) return state;
          nextMetrics.bossHp = clampMetric(nextMetrics.bossHp - 25);
          nextMetrics.cash = roundMoney(nextMetrics.cash - 4);
          nextStats.totalExpense = roundMoney(nextStats.totalExpense + 4);
          nextInventory.VENDOR_COUPON += 1;
          nextVendorShield = 1;
          let invoiceWarn = '';
          if (Math.random() < 0.2) {
            nextRisks.push(
              createAuditRisk(
                '供应商业务招待费餐饮发票缺少参会人员清单',
                '请供应商吃饭',
                'LOW',
                state.turn,
                9,
                5,
                3,
              ),
            );
            invoiceWarn = '（⚠️ 餐费发票清单略显潦草，疑似埋入 1 条低危隐患）';
          }
          logTitle = '请供应商吃饭';
          logSummary = `推杯换盏消费 4万 & 25 HP：获得【供应商友情折扣券】×1，且下回合“伙伴梦游”概率降低！${invoiceWarn}`;
          stampText = '酒桌拿券';
          stampTone = 'green';
          break;
        }

        case 'BEG_FUNDS': {
          nextMetrics.bossHp = clampMetric(nextMetrics.bossHp - 15);
          const gain = Math.floor(8 + Math.random() * 11);
          nextMetrics.cash = roundMoney(nextMetrics.cash + gain);
          nextStats.totalRevenue = roundMoney(nextStats.totalRevenue + gain);
          nextStats.beggingCount += 1;
          const hitRep = Math.random() < 0.6;
          if (hitRep) {
            nextMetrics.reputation = clampMetric(nextMetrics.reputation - 2);
          } else {
            nextMetrics.kpi = clampMetric(nextMetrics.kpi - 3);
          }
          const flavor =
            BEGGING_FLAVOR_POOL[
              Math.floor(Math.random() * BEGGING_FLAVOR_POOL.length)
            ];
          logTitle = '出去化缘';
          logSummary = `${flavor} 入账 +${gain}万（${hitRep ? '口碑 -2' : '考核 -3'}，-15 HP）`;
          stampText = '化缘成功';
          stampTone = 'green';
          break;
        }

        case 'PR_PROMOTION': {
          nextMetrics.bossHp = clampMetric(nextMetrics.bossHp - 20);
          const repGain = 2 + Math.floor(Math.random() * 4); // 2..5 点市场口碑
          nextMetrics.reputation = clampMetric(nextMetrics.reputation + repGain);
          const flavor =
            PR_PROMOTION_FLAVOR_POOL[
              Math.floor(Math.random() * PR_PROMOTION_FLAVOR_POOL.length)
            ];
          logTitle = '投身活动 · 企业宣传';
          logSummary = `${flavor} 市场口碑 +${repGain}（消耗 20 HP）`;
          stampText = '宣传出圈';
          stampTone = 'green';
          break;
        }

        case 'REST_RECOVER': {
          const beforeHp = nextMetrics.bossHp;
          nextMetrics.bossHp = clampMetric(nextMetrics.bossHp + 45);
          nextMetrics.morale = clampMetric(nextMetrics.morale + 3);
          logTitle = '闭关休息 / 摸鱼回血';
          logSummary = `老板去温泉山庄闭关一天，精力恢复 +${nextMetrics.bossHp - beforeHp} HP（老板不在公司，大家都很开心，士气 +3）！`;
          stampText = '满血回蓝';
          stampTone = 'green';
          break;
        }
      }

      const hospitalizedNext =
        state.bossHospitalizedNextTurn || nextMetrics.bossHp <= 0;

      return {
        ...state,
        metrics: nextMetrics,
        activeProjects: nextProjects,
        headhuntBoostNextTurn: nextHeadhuntNext,
        vendorDinnerShieldTurns: nextVendorShield,
        buffInventory: nextInventory,
        auditRisks: nextRisks,
        bossHospitalizedNextTurn: hospitalizedNext,
        execActionsUsed: [...state.execActionsUsed, action.actionId],
        execActionLogs: [
          ...state.execActionLogs,
          {
            actionId: action.actionId,
            title: logTitle,
            summary: logSummary,
            stampText,
            stampTone,
          },
        ],
        stats: nextStats,
      };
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
    return parsed;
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
