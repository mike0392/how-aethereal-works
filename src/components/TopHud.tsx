import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  BookOpen,
  Bug,
  ChevronDown,
  FileWarning,
  Heart,
  Home,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { COMPANY_SCALE_TIERS } from '../data/buffItems';
import {
  audioEngine,
  type AudioPrefs,
  type BgmMood,
} from '../engine/audioEngine';
import { getBranchNodes, getTechModifiers } from '../data/techTree';
import type { GameAction } from '../engine/gameReducer';
import {
  estimateMonthlyProgress,
  getBudgetTierMonthlyCost,
  getProjectEstimatedProfit,
  isOutsourcedProject,
  roundMoney,
} from '../engine/monthlySimulator';
import { formatMoney, useLanguage, type Language } from '../i18n';
import {
  getBgmMoodLocalized,
  localizeProjectDisplay,
} from '../i18n/localize';
import type { AuditRisk, GameState, TurnPhase } from '../types/game';
import { LanguageToggle } from './LanguageToggle';

type MetricKey =
  | 'cash'
  | 'kpi'
  | 'compliance'
  | 'morale'
  | 'reputation'
  | 'bossHp';

interface MetricDeltaBadge {
  delta: number;
  seq: number;
}

function classifyVagueRiskSource(
  risk: AuditRisk,
  lang: Language,
): {
  category: string;
  vagueNote: string;
} {
  const s = `${risk.source} ${risk.title}`;
  if (/抠门|压缩|减配|AI|外包|项目|验收|分包|回款|垫资|Frugal|AI|Outsourc|Project/i.test(s)) {
    return lang === 'en'
      ? {
          category: 'Project Delivery',
          vagueNote:
            'Cost allocation or delivery documentation gap on an active/past contract; details emerge on audit.',
        }
      : {
          category: '项目交付台账',
          vagueNote: '涉及在建/过往项目的成本归集或交付文档瑕疵，细节待审计抽检核实',
        };
  }
  if (/招待|吃饭|商务|KTV|马场|发票|报销|礼品|公款|赌|Reception|Invoice|Receipt|Casino/i.test(s)) {
    return lang === 'en'
      ? {
          category: 'Expenses & Invoices',
          vagueNote:
            'Questionable hospitality claim or missing receipt trail; audit hits trigger clawbacks.',
        }
      : {
          category: '费用与票据凭证',
          vagueNote: '存在异常费用列支或原始凭据链条不完整，抽查命中将触发核减',
        };
  }
  if (/安全|数据|网安|漏洞|隐私|合规|Security|Data|Privacy|Compliance/i.test(s)) {
    return lang === 'en'
      ? {
          category: 'Security & Data',
          vagueNote:
            'Access-control or data-compliance audit trail is incomplete; flagged during special inspections.',
        }
      : {
          category: '安全与数据合规',
          vagueNote: '系统权限或数据合规留痕存在缺口，专项核查时可能被通报整改',
        };
  }
  if (/事件|突发|领导|友商|甲方|劳工|税务|廉政|Event|ICAC|Labour|IRD/i.test(s)) {
    return lang === 'en'
      ? {
          category: 'Incident Residue',
          vagueNote:
            'Unclosed follow-up item from a prior workplace incident, still inside the regulatory watch window.',
        }
      : {
          category: '突发风控遗留',
          vagueNote: '前期突发事件处置留下的未闭环事项，尚在监管观察窗口期内',
        };
  }
  return lang === 'en'
    ? {
        category: 'Internal Control',
        vagueNote:
          'Open ledger item awaiting supporting memo; will be drawn during quarterly/annual audit.',
      }
    : {
        category: '常规内控台账',
        vagueNote: '内部台账存在待补齐说明条目，将于季度/年度审计时翻牌判定',
      };
}

interface TopHudProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  onBackToTitle: () => void;
  onOpenGuide: () => void;
  onOpenTechTree: () => void;
  audioPrefs: AudioPrefs;
  currentMood: BgmMood;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
}

const NORMAL_PHASE_STEPS: {
  id: TurnPhase;
  step: number;
  label: string;
  shortLabel: string;
  enLabel: string;
  enShortLabel: string;
}[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘', shortLabel: '月结', enLabel: 'Settlement', enShortLabel: 'Report' },
  { id: 'HR', step: 2, label: '人事调配', shortLabel: '人事', enLabel: 'HR & Hiring', enShortLabel: 'HR' },
  { id: 'PROJECTS', step: 3, label: '项目运筹', shortLabel: '项目', enLabel: 'Projects', enShortLabel: 'Proj' },
  { id: 'EVENT', step: 4, label: '突发事件', shortLabel: '事件', enLabel: 'Events', enShortLabel: 'Event' },
  { id: 'EXEC_ACTION', step: 5, label: '领导行动', shortLabel: '行动', enLabel: 'Exec Ops', enShortLabel: 'Exec' },
];

const TALENT_PHASE_STEPS: {
  id: TurnPhase;
  step: number;
  label: string;
  shortLabel: string;
  enLabel: string;
  enShortLabel: string;
}[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘', shortLabel: '月结', enLabel: 'Settlement', enShortLabel: 'Report' },
  { id: 'TALENT', step: 2, label: '运营天赋', shortLabel: '天赋', enLabel: 'Talents', enShortLabel: 'Talent' },
  { id: 'HR', step: 3, label: '人事调配', shortLabel: '人事', enLabel: 'HR & Hiring', enShortLabel: 'HR' },
  { id: 'PROJECTS', step: 4, label: '项目运筹', shortLabel: '项目', enLabel: 'Projects', enShortLabel: 'Proj' },
  { id: 'EVENT', step: 5, label: '突发事件', shortLabel: '事件', enLabel: 'Events', enShortLabel: 'Event' },
  { id: 'EXEC_ACTION', step: 6, label: '领导行动', shortLabel: '行动', enLabel: 'Exec Ops', enShortLabel: 'Exec' },
];

export function TopHud({
  state,
  dispatch,
  onBackToTitle,
  onOpenGuide,
  onOpenTechTree,
  audioPrefs,
  currentMood,
  onToggleBgm,
  onToggleSfx,
}: TopHudProps) {
  const { lang, isEn, t } = useLanguage();
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugAuthorized, setDebugAuthorized] = useState(false);
  const [debugAuthOpen, setDebugAuthOpen] = useState(false);
  const [debugPasswordInput, setDebugPasswordInput] = useState('');
  const [debugPasswordError, setDebugPasswordError] = useState('');
  const [cashForecastOpen, setCashForecastOpen] = useState(false);
  const [riskDrawerOpen, setRiskDrawerOpen] = useState(false);
  const [metricDeltas, setMetricDeltas] = useState<
    Partial<Record<MetricKey, MetricDeltaBadge>>
  >({});
  const prevMetricsRef = useRef<{
    turn: number;
    values: Record<MetricKey, number>;
  } | null>(null);
  const deltaSeqRef = useRef(0);
  const {
    metrics,
    turn,
    maxTurns,
    phase,
    auditRisks,
    negativeCashStreak,
    lowComplianceStreak = 0,
  } = state;

  // 切换回合或阶段时自动收起顶部抽屉，避免遮挡新阶段内容
  useEffect(() => {
    setCashForecastOpen(false);
    setRiskDrawerOpen(false);
  }, [phase, turn]);

  // 监测 6 大数值变动并触发飘字与卡片闪烁反馈
  useEffect(() => {
    const current: Record<MetricKey, number> = {
      cash: metrics.cash,
      kpi: metrics.kpi,
      compliance: metrics.compliance,
      morale: metrics.morale,
      reputation: metrics.reputation,
      bossHp: metrics.bossHp,
    };
    const prev = prevMetricsRef.current;
    prevMetricsRef.current = { turn, values: current };
    if (!prev) return;
    // 新局重置（回合回退到 1）时不弹飘字
    if (turn === 1 && prev.turn > 1) {
      setMetricDeltas({});
      return;
    }

    const changedKeys: MetricKey[] = [];
    const nextBadges: Partial<Record<MetricKey, MetricDeltaBadge>> = {};
    (Object.keys(current) as MetricKey[]).forEach((k) => {
      const diff = roundMoney(current[k] - prev.values[k]);
      if (diff !== 0) {
        deltaSeqRef.current += 1;
        nextBadges[k] = { delta: diff, seq: deltaSeqRef.current };
        changedKeys.push(k);
      }
    });
    if (changedKeys.length === 0) return;

    setMetricDeltas((old) => ({ ...old, ...nextBadges }));
    const capturedSeqs = Object.fromEntries(
      changedKeys.map((k) => [k, nextBadges[k]!.seq]),
    );
    const timer = window.setTimeout(() => {
      setMetricDeltas((old) => {
        const copy = { ...old };
        let modified = false;
        for (const k of changedKeys) {
          if (copy[k]?.seq === capturedSeqs[k]) {
            delete copy[k];
            modified = true;
          }
        }
        return modified ? copy : old;
      });
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [
    metrics.cash,
    metrics.kpi,
    metrics.compliance,
    metrics.morale,
    metrics.reputation,
    metrics.bossHp,
    turn,
  ]);

  // 未来 3 个月现金流预测（含固定房租/薪酬、在途应收与在建项目预计回款）
  const cashForecast = useMemo(() => {
    const techMods = getTechModifiers(state.unlockedTechIds);
    const tierRent = COMPANY_SCALE_TIERS[state.companyScaleTier].monthlyRent;
    const seatOverhead = roundMoney(state.staff.length * 0.6);
    const basePayroll = roundMoney(
      state.staff.reduce((sum, s) => sum + s.monthlySalary, 0),
    );
    const corruptExtra =
      techMods.corruptStaffPayrollSurcharge > 0
        ? roundMoney(basePayroll * techMods.corruptStaffPayrollSurcharge)
        : 0;
    const fixedMonthlyOut = roundMoney(
      tierRent + seatOverhead + basePayroll + corruptExtra,
    );

    const staffMap = new Map(state.staff.map((s) => [s.id, s]));
    const companyFinCount = state.staff.filter(
      (s) => s.role === 'FIN' && s.activeDebuff?.type !== 'SICK_LEAVE',
    ).length;
    const companyFinDiscount = Math.min(0.08, companyFinCount * 0.03);
    const projectPlans = state.activeProjects.map((proj) => {
      const assigned = proj.assignedStaffIds
        .map((id) => staffMap.get(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s));
      const est = estimateMonthlyProgress(
        proj,
        assigned,
        metrics.morale,
        state.unlockedTechIds,
      );
      const isOutMgmt = proj.deliveryMode === 'OUTSOURCED_MGMT';
      const isOutStaff = proj.category === 'OUTSOURCING';
      const monthsToFinish =
        !isOutStaff && est.estimatedGain > 0
          ? Math.ceil(Math.max(1, 100 - proj.progress) / est.estimatedGain)
          : null;
      const tierCost = getBudgetTierMonthlyCost(proj, state.unlockedTechIds);
      const estProfit = getProjectEstimatedProfit(proj);
      const frugalRemainingCap = Math.max(
        0,
        roundMoney(estProfit * 0.3 - (proj.frugalSavedTotal ?? 0)),
      );
      const estCostRate = isOutMgmt
        ? Math.max(
            0.35,
            roundMoney(
              1 -
                proj.profitMarginRate -
                companyFinDiscount -
                techMods.outsourceCostExtraDiscount,
            ),
          )
        : 0;
      // 政府外包管理单当月先收合同额 90% 同时需付全额分包成本，非政府单收全额扣分包成本
      const expectedFinishInflow = proj.earlyPaidAmount
        ? 0
        : isOutMgmt
          ? proj.clientType === 'GOVERNMENT'
            ? roundMoney(proj.totalBudget * (0.9 - estCostRate))
            : roundMoney(proj.totalBudget * (1 - estCostRate))
          : proj.clientType === 'GOVERNMENT'
            ? roundMoney(proj.totalBudget * 0.9)
            : proj.totalBudget;
      return {
        proj,
        est,
        isOutStaff,
        isOutMgmt,
        estCostRate,
        monthsToFinish,
        tierCost,
        frugalRemainingCap,
        expectedFinishInflow,
      };
    });

    const startTurn = Math.min(turn, maxTurns);
    const months: {
      offset: number;
      targetTurn: number;
      receivablesIn: number;
      projectIn: number;
      fixedOut: number;
      projectTierDelta: number;
      netFlow: number;
      endCash: number;
      finishingNames: string[];
    }[] = [];

    let runningCash = metrics.cash;
    const frugalCapLeft = new Map(
      projectPlans.map((p) => [p.proj.id, p.frugalRemainingCap]),
    );
    for (let m = 1; m <= 3; m++) {
      const targetTurn = startTurn + m - 1;
      if (targetTurn > maxTurns) break;

      const receivablesIn = roundMoney(
        (state.pendingReceivables ?? [])
          .filter((r) =>
            m === 1 ? r.dueTurn <= targetTurn : r.dueTurn === targetTurn,
          )
          .reduce((s, r) => s + r.amount, 0),
      );

      let projectIn = 0;
      let projectTierDelta = 0;
      const finishingNames: string[] = [];

      for (const plan of projectPlans) {
        if (plan.isOutStaff) {
          if (
            plan.est.estimatedGain > 0 &&
            plan.proj.elapsedMonths + m <= plan.proj.durationMonths
          ) {
            const isFinalMonth =
              plan.proj.elapsedMonths + m === plan.proj.durationMonths;
            const grossFactor =
              plan.proj.clientType === 'GOVERNMENT' && isFinalMonth ? 0.9 : 1.0;
            const monthlyNet = plan.isOutMgmt
              ? roundMoney(
                  plan.proj.monthlyPayout * (grossFactor - plan.estCostRate),
                )
              : roundMoney(plan.proj.monthlyPayout * grossFactor);
            projectIn = roundMoney(projectIn + monthlyNet);
          }
        } else {
          if (plan.monthsToFinish !== null && m <= plan.monthsToFinish) {
            if (!isOutsourcedProject(plan.proj)) {
              if (plan.tierCost < 0) {
                const capLeft = frugalCapLeft.get(plan.proj.id) ?? 0;
                const actualSave = Math.min(Math.abs(plan.tierCost), capLeft);
                frugalCapLeft.set(
                  plan.proj.id,
                  Math.max(0, roundMoney(capLeft - actualSave)),
                );
                projectTierDelta = roundMoney(projectTierDelta + actualSave);
              } else if (plan.tierCost > 0) {
                projectTierDelta = roundMoney(projectTierDelta - plan.tierCost);
              }
            }
          }
          if (plan.monthsToFinish === m) {
            projectIn = roundMoney(projectIn + plan.expectedFinishInflow);
            finishingNames.push(localizeProjectDisplay(plan.proj, lang).name);
          }
        }
      }

      const netFlow = roundMoney(
        receivablesIn + projectIn + projectTierDelta - fixedMonthlyOut,
      );
      runningCash = roundMoney(runningCash + netFlow);
      months.push({
        offset: m,
        targetTurn,
        receivablesIn,
        projectIn,
        fixedOut: fixedMonthlyOut,
        projectTierDelta,
        netFlow,
        endCash: runningCash,
        finishingNames,
      });
    }

    return {
      tierRent,
      seatOverhead,
      basePayroll,
      corruptExtra,
      fixedMonthlyOut,
      months,
    };
  }, [
    state.unlockedTechIds,
    state.companyScaleTier,
    state.staff,
    state.activeProjects,
    state.pendingReceivables,
    metrics.morale,
    metrics.cash,
    turn,
    maxTurns,
    lang,
  ]);

  const nextAuditTurn = Math.min(maxTurns, Math.ceil(Math.min(turn, maxTurns) / 3) * 3);
  const kpiTarget = getTechModifiers(state.unlockedTechIds).annualKpiTarget;

  const displayTurn = Math.min(turn, maxTurns);
  const fiscalYear = Math.ceil(displayTurn / 12);
  const monthInYear = ((displayTurn - 1) % 12) + 1;
  const phaseSteps =
    state.gameMode === 'TALENT' ? TALENT_PHASE_STEPS : NORMAL_PHASE_STEPS;
  const currentPhaseIdx = phaseSteps.findIndex((p) => p.id === phase);
  const moodMeta = getBgmMoodLocalized(currentMood, lang);
  const soundOn = audioPrefs.bgmEnabled || audioPrefs.sfxEnabled;

  const handleToggleSound = () => {
    if (soundOn) {
      if (audioPrefs.bgmEnabled) onToggleBgm();
      if (audioPrefs.sfxEnabled) onToggleSfx();
    } else {
      if (!audioPrefs.bgmEnabled) onToggleBgm();
      if (!audioPrefs.sfxEnabled) onToggleSfx();
    }
  };

  const handleToggleDebug = () => {
    if (debugOpen) {
      setDebugOpen(false);
      return;
    }
    if (debugAuthorized) {
      setDebugOpen(true);
      return;
    }
    setDebugPasswordInput('');
    setDebugPasswordError('');
    setDebugAuthOpen((v) => !v);
  };

  const handleDebugPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debugPasswordInput === 'Abcd1234') {
      setDebugAuthorized(true);
      setDebugAuthOpen(false);
      setDebugOpen(true);
      setDebugPasswordInput('');
      setDebugPasswordError('');
    } else {
      setDebugPasswordError('管理员密码错误');
    }
  };

  const pendingRecTotal = Math.round(
    (state.pendingReceivables ?? []).reduce((s, r) => s + r.amount, 0),
  );

  return (
    <header className="octo-hud sticky top-0 z-30 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-2.5 py-1.5 sm:px-4">
        {/* Row 1: Compact Month + Audit Risk Pill & Minimal Icon Controls */}
        <div className="flex items-center justify-between gap-2 pb-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {/* Month Pill */}
            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#C59449]/55 bg-[#2A1C12]/95 px-2.5 py-0.5 text-[11px] font-black text-[#FAF3E0]">
              <span className="rounded-full bg-[#D97724] px-1.5 py-0.2 text-[10px] text-white">
                {isEn ? `FY${fiscalYear}·M${monthInYear}` : `FY${fiscalYear}·${monthInYear}月`}
              </span>
              <span className="tabular-nums text-amber-100/90">
                <span className="hidden sm:inline">{t('第 ', 'Turn ')}</span>
                {displayTurn}/{maxTurns}
                <span className="hidden sm:inline">{t(' 回合', '')}</span>
              </span>
            </div>

            {/* Unclosed Audit Risks Pill (Clickable Drawer Trigger) */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tab');
                setRiskDrawerOpen((v) => !v);
                setCashForecastOpen(false);
              }}
              className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-black transition hover:brightness-110 ${
                riskDrawerOpen ? 'ring-2 ring-amber-300' : ''
              } ${
                auditRisks.length >= 4
                  ? 'border-red-400 bg-red-950/85 text-red-200'
                  : auditRisks.length > 0
                    ? 'border-amber-400/75 bg-amber-950/75 text-amber-200'
                    : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200'
              }`}
              title={t(
                '点击展开台账隐患抽屉（查看来源与风险等级）',
                'Click to inspect open audit risks (source & severity)',
              )}
            >
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span className="tabular-nums">
                {isEn ? (
                  <>
                    <span className="hidden sm:inline">Audit </span>Risks: {auditRisks.length}
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">未闭环</span>隐患：{auditRisks.length} 条
                  </>
                )}
              </span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${
                  riskDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Minimal Circular Brass Icons: Language, Guide, Sound, Home (+ discreet Admin Debug) */}
          <div className="flex shrink-0 items-center gap-1.5">
            <LanguageToggle size="sm" />

            <button
              type="button"
              onClick={onOpenGuide}
              className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
              title={t('游戏手账说明', 'Game Handbook')}
              aria-label={t('游戏手账说明', 'Game Handbook')}
            >
              <BookOpen className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
              title={
                soundOn
                  ? isEn
                    ? `Mute Audio (${moodMeta.label})`
                    : `关闭声音（当前：${moodMeta.label}）`
                  : t('开启音乐与音效', 'Unmute BGM & SFX')
              }
              aria-label={t('声音开关', 'Toggle Audio')}
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#1F5447]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#9B2C2C]" />
              )}
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
              title={t('回到主页（进度自动保存）', 'Back to Title (Auto-Saved)')}
              aria-label={t('回到主页', 'Back to Title')}
            >
              <Home className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleDebug}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C59449]/40 bg-[#2A1C12]/80 text-amber-200/70 transition hover:border-amber-300 hover:text-amber-200"
              title={t('管理员调试器', 'Admin Debugger')}
              aria-label={t('管理员调试器', 'Admin Debugger')}
            >
              <Bug className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Row 2: Compact 6 Metrics (Mobile 3×2 / Desktop 6×1) — Liquid Bars with Inline value/max & Float Deltas */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {/* 1. Cash (Clickable for 3-Month Cash Forecast) */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tab');
              setCashForecastOpen((v) => !v);
              setRiskDrawerOpen(false);
            }}
            className={`octo-metric-card relative flex flex-col justify-between rounded-lg px-2 py-1 text-left transition hover:border-amber-300 ${
              cashForecastOpen ? 'ring-2 ring-amber-300' : ''
            } ${
              metrics.cash < 0
                ? 'border-red-400 ring-1 ring-red-500'
                : metrics.cash < 40
                  ? 'border-amber-400'
                  : ''
            } ${
              metricDeltas.cash
                ? metricDeltas.cash.delta > 0
                  ? 'metric-flash-up'
                  : 'metric-flash-down'
                : ''
            }`}
            title={t(
              '点击展开未来 3 个月现金流预测',
              'Click to view 3-month cashflow forecast',
            )}
          >
            {metricDeltas.cash && (
              <span
                key={metricDeltas.cash.seq}
                className={`metric-float-delta ${
                  metricDeltas.cash.delta > 0
                    ? 'bg-emerald-500 text-white'
                    : 'bg-red-600 text-white'
                }`}
              >
                {formatMoney(metricDeltas.cash.delta, lang, { signed: true })}
              </span>
            )}
            <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#EBD8B5]">
              <span className="flex shrink-0 items-center gap-0.5">
                <Wallet className="h-3 w-3 text-emerald-400" />
                {t('账面现金', 'Cash')}
                <TrendingUp className="ml-0.5 h-2.5 w-2.5 text-amber-300/80" />
              </span>
              {negativeCashStreak > 0 && (
                <span className="shrink-0 rounded bg-red-600 px-1 text-[9px] font-black text-white">
                  {isEn ? `Debt ${negativeCashStreak}/3` : `负债${negativeCashStreak}/3`}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-1">
              <span
                className={`text-xs font-black leading-tight tabular-nums sm:text-sm ${
                  metrics.cash < 0 ? 'text-red-400' : 'text-[#FAF3E0]'
                }`}
              >
                {isEn ? (
                  formatMoney(metrics.cash, 'en')
                ) : (
                  <>
                    {metrics.cash}
                    <span className="ml-0.5 text-[10px] font-bold text-amber-200/80">
                      万
                    </span>
                  </>
                )}
              </span>
              {pendingRecTotal > 0 && (
                <span
                  className="rounded bg-amber-500/25 px-1 text-[9px] font-black text-amber-200 tabular-nums"
                  title={t(
                    '政府 10% 尾款及企业延期回款，到期自动入账',
                    'Pending Gov 10% retention & delayed enterprise receivables',
                  )}
                >
                  {isEn
                    ? `AR ${formatMoney(pendingRecTotal, 'en', { compact: true })}`
                    : `在途 ${pendingRecTotal}万`}
                </span>
              )}
            </div>
          </button>

          {/* 2. KPI (Liquid Bar with value/max inside + dynamic annualKpiTarget danger hint) */}
          <LiquidGaugeMetric
            icon={<Target className="h-3 w-3 text-sky-300" />}
            label={t('内部考核分', 'Internal KPI')}
            shortLabel={t('考核', 'KPI')}
            value={metrics.kpi}
            max={100}
            deltaBadge={metricDeltas.kpi}
            gradient={
              metrics.kpi < kpiTarget
                ? 'linear-gradient(90deg, #991B1B 0%, #EF4444 45%, #F87171 55%, #991B1B 100%)'
                : 'linear-gradient(90deg, #2B5B84 0%, #5CA4D6 45%, #8CC8F0 55%, #2B5B84 100%)'
            }
            thresholdMark={kpiTarget}
            hint={
              metrics.kpi < kpiTarget
                ? isEn
                  ? `<${kpiTarget} Fired!`
                  : `<${kpiTarget}免职!`
                : isEn
                  ? `Min ${kpiTarget}`
                  : `底线${kpiTarget}`
            }
            hintTone={metrics.kpi < kpiTarget ? 'danger' : 'muted'}
          />

          {/* 3. Compliance (Liquid Bar with value/max inside + <20 danger hint) */}
          <LiquidGaugeMetric
            icon={<ShieldCheck className="h-3 w-3 text-purple-300" />}
            label={t('审计合规值', 'Compliance')}
            shortLabel={t('合规', 'Comp')}
            value={metrics.compliance}
            max={100}
            deltaBadge={metricDeltas.compliance}
            gradient={
              metrics.compliance < 20 || lowComplianceStreak > 0
                ? 'linear-gradient(90deg, #991B1B 0%, #EF4444 45%, #FCA5A5 55%, #991B1B 100%)'
                : metrics.compliance < 35
                  ? 'linear-gradient(90deg, #B45309 0%, #F59E0B 45%, #FCD34D 55%, #B45309 100%)'
                  : 'linear-gradient(90deg, #5B3E78 0%, #966FD6 45%, #B794F4 55%, #5B3E78 100%)'
            }
            thresholdMark={20}
            hint={
              lowComplianceStreak > 0
                ? isEn
                  ? `Red ${lowComplianceStreak}/2`
                  : `红线${lowComplianceStreak}/2`
                : metrics.compliance < 20
                  ? isEn
                    ? '<20 Halt!'
                    : '<20熔断!'
                  : isEn
                    ? 'Min 20'
                    : '红线20'
            }
            hintTone={
              lowComplianceStreak > 0 || metrics.compliance < 20
                ? 'danger'
                : 'muted'
            }
          />

          {/* 4. Morale (Liquid Bar with value/max inside) */}
          <LiquidGaugeMetric
            icon={<Heart className="h-3 w-3 text-rose-300" />}
            label={t('团队士气', 'Morale')}
            shortLabel={t('士气', 'Morale')}
            value={metrics.morale}
            max={100}
            deltaBadge={metricDeltas.morale}
            gradient={
              metrics.morale >= 90
                ? 'linear-gradient(90deg, #166534 0%, #34D399 45%, #6EE7B7 55%, #166534 100%)'
                : metrics.morale < 30
                  ? 'linear-gradient(90deg, #991B1B 0%, #EF4444 45%, #F87171 55%, #991B1B 100%)'
                  : 'linear-gradient(90deg, #9F3A38 0%, #E07A73 45%, #F2A29B 55%, #9F3A38 100%)'
            }
            thresholdMark={20}
            hint={
              metrics.morale < 25
                ? isEn
                  ? '<20 Quits!'
                  : '<20离职潮!'
                : metrics.morale >= 90
                  ? isEn
                    ? '≥90 Loyal'
                    : '≥90防离职'
                  : undefined
            }
            hintTone={metrics.morale >= 90 ? 'positive' : 'danger'}
          />

          {/* 5. Reputation (Restored Liquid Bar with value/max inside) */}
          <LiquidGaugeMetric
            icon={<Sparkles className="h-3 w-3 text-amber-300" />}
            label={t('市场口碑', 'Reputation')}
            shortLabel={t('口碑', 'Rep')}
            value={metrics.reputation}
            max={100}
            deltaBadge={metricDeltas.reputation}
            gradient="linear-gradient(90deg, #9A630F 0%, #E5A93C 45%, #FDE68A 55%, #9A630F 100%)"
          />

          {/* 6. Boss HP (Restored Liquid Bar with value/max inside) */}
          <LiquidGaugeMetric
            icon={<BatteryCharging className="h-3 w-3 text-emerald-300" />}
            label={t('领导精力', 'Boss HP')}
            shortLabel={t('精力', 'HP')}
            value={metrics.bossHp}
            max={metrics.maxBossHp}
            deltaBadge={metricDeltas.bossHp}
            gradient={
              metrics.bossHp <= 25
                ? 'linear-gradient(90deg, #991B1B 0%, #EF4444 45%, #F87171 55%, #991B1B 100%)'
                : 'linear-gradient(90deg, #1E6B4B 0%, #48A878 45%, #7CD6A8 55%, #1E6B4B 100%)'
            }
            hint={
              state.bossHospitalizedThisTurn
                ? t('住院中', 'ER Ward')
                : metrics.bossHp <= 20
                  ? t('防过劳!', 'Burnout!')
                  : undefined
            }
            hintTone="danger"
          />
        </div>

        {/* Row 3: Slim Phase Step Bar */}
        <div className="mt-1.5 flex items-center gap-1 overflow-x-auto">
          {phaseSteps.map((item, idx) => {
            const isCurrent = item.id === phase;
            const isTalentStep = item.id === 'TALENT';
            const allBranchTechsUnlocked =
              state.gameMode === 'TALENT' &&
              Boolean(state.selectedTechBranch) &&
              getBranchNodes(state.selectedTechBranch!).every((n) =>
                state.unlockedTechIds.includes(n.id),
              );
            const isDone =
              idx < currentPhaseIdx || (isTalentStep && allBranchTechsUnlocked);

            const pillClass = `flex min-w-0 flex-1 items-center justify-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-black transition-all sm:text-[11px] ${
              isCurrent
                ? 'border-[#FAF3E0] bg-gradient-to-r from-[#E68A2E] via-[#F2A640] to-[#D97724] text-[#FFFDF5] shadow-[0_0_8px_rgba(217,119,36,0.45)]'
                : isDone
                  ? 'border-emerald-400/50 bg-[#253C31] text-emerald-200'
                  : 'border-[#C59449]/25 bg-[#261910]/85 text-[#D2BA94]/60'
            } ${isTalentStep ? 'cursor-pointer hover:border-amber-300 hover:brightness-110' : ''}`;

            const inner = (
              <>
                <span
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border text-[9px] ${
                    isCurrent
                      ? 'border-[#FFFDF5] bg-[#322318] text-amber-200'
                      : isDone
                        ? 'border-emerald-300 bg-emerald-700 text-white'
                        : 'border-[#C59449]/35 bg-[#1B120B] text-amber-200/60'
                  }`}
                >
                  {isTalentStep && allBranchTechsUnlocked ? '✓' : item.step}
                </span>
                <span className="font-storybook truncate sm:hidden">
                  {isTalentStep && allBranchTechsUnlocked
                    ? t('天赋·满', 'Max')
                    : isEn
                      ? item.enShortLabel
                      : item.shortLabel}
                </span>
                <span className="font-storybook hidden truncate sm:inline">
                  {isTalentStep && allBranchTechsUnlocked
                    ? t('运营天赋·全满', 'Talents · Maxed')
                    : isEn
                      ? item.enLabel
                      : item.label}
                </span>
              </>
            );

            if (isTalentStep) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={onOpenTechTree}
                  className={pillClass}
                  title={
                    allBranchTechsUnlocked
                      ? '天赋已全部研发完成（点击随时查看）'
                      : '点击查看运营天赋树'
                  }
                >
                  {inner}
                </button>
              );
            }

            return (
              <div key={item.id} className={pillClass}>
                {inner}
              </div>
            );
          })}
        </div>

        {/* 未来 3 个月现金流预测抽屉 */}
        {cashForecastOpen && (
          <div className="animate-pop-in mt-2 max-h-[65vh] overflow-y-auto rounded-xl border-2 border-[#C59449] bg-[#FAF3E0] p-3 text-xs text-[#322318] shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#322318]/20 pb-2">
              <div className="flex items-center gap-1.5 font-black text-[#322318]">
                <TrendingUp className="h-4 w-4 text-[#B45309]" />
                <span>
                  {t(
                    '未来 3 个月现金流预测（不含突发事件与新投标垫资）',
                    '3-Month Cashflow Forecast (Excl. Events & New Bids)',
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#664F3B]">
                <span className="tabular-nums">
                  {isEn
                    ? `Fixed Burn: -${formatMoney(cashForecast.fixedMonthlyOut, 'en')}/mo (Payroll ${formatMoney(cashForecast.basePayroll + cashForecast.corruptExtra, 'en')} + Rent/Seats ${formatMoney(roundMoney(cashForecast.tierRent + cashForecast.seatOverhead), 'en')})`
                    : `月固定开销：-${cashForecast.fixedMonthlyOut}万（薪资 ${cashForecast.basePayroll}${cashForecast.corruptExtra > 0 ? `+${cashForecast.corruptExtra}` : ''}万 + 房租工位 ${roundMoney(cashForecast.tierRent + cashForecast.seatOverhead)}万）`}
                </span>
                <button
                  type="button"
                  onClick={() => setCashForecastOpen(false)}
                  className="rounded-full p-0.5 text-[#664F3B] hover:bg-[#EBDCC0] hover:text-[#322318]"
                  aria-label={t('关闭现金流预测', 'Close cashflow forecast')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              {cashForecast.months.map((m) => {
                const danger = m.endCash < 0;
                const low = !danger && m.endCash < 40;
                return (
                  <div
                    key={m.targetTurn}
                    className={`rounded-xl border-2 p-2.5 ${
                      danger
                        ? 'border-[#9B2C2C] bg-[#FDF2EE]'
                        : low
                          ? 'border-[#B45309] bg-[#FEF7E6]'
                          : 'border-[#322318]/35 bg-white/90'
                    }`}
                  >
                    <div className="flex items-center justify-between font-black">
                      <span>
                        {isEn ? `Month ${m.targetTurn}` : `第 ${m.targetTurn} 月`}
                        <span className="ml-1 text-[10px] font-bold text-[#7A614A]">
                          {m.offset === 1
                            ? t('（本月结算）', ' (This Mo)')
                            : isEn
                              ? ` (+${m.offset - 1}m)`
                              : `（+${m.offset - 1}月）`}
                        </span>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                          m.netFlow >= 0
                            ? 'bg-[#D7EBE2] text-[#1D4E3E]'
                            : 'bg-[#FDE2E2] text-[#9B2C2C]'
                        }`}
                      >
                        {t('净流 ', 'Net ')}
                        {formatMoney(m.netFlow, lang, { signed: true })}
                      </span>
                    </div>

                    <div className="mt-1.5 space-y-0.5 text-[11px] font-bold text-[#5C4532] tabular-nums">
                      <div className="flex justify-between">
                        <span>{t('固定薪酬与房租', 'Payroll & Overhead')}</span>
                        <span className="text-[#9B2C2C]">
                          -{formatMoney(m.fixedOut, lang)}
                        </span>
                      </div>
                      {m.receivablesIn > 0 && (
                        <div className="flex justify-between">
                          <span>{t('在途应收回款', 'Scheduled AR')}</span>
                          <span className="text-[#1F5447]">
                            +{formatMoney(m.receivablesIn, lang)}
                          </span>
                        </div>
                      )}
                      {m.projectIn > 0 && (
                        <div className="flex justify-between">
                          <span>{t('预计项目回款', 'Est. Project Payout')}</span>
                          <span className="text-[#1F5447]">
                            +{formatMoney(m.projectIn, lang)}
                          </span>
                        </div>
                      )}
                      {m.projectTierDelta !== 0 && (
                        <div className="flex justify-between">
                          <span>{t('预算档位净影响', 'Budget Tier Delta')}</span>
                          <span
                            className={
                              m.projectTierDelta > 0
                                ? 'text-[#1F5447]'
                                : 'text-[#9B2C2C]'
                            }
                          >
                            {formatMoney(m.projectTierDelta, lang, { signed: true })}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-dashed border-[#322318]/20 pt-1.5 font-black tabular-nums">
                      <span className="text-[10px] text-[#664F3B]">
                        {t('预计月末结余', 'Est. Ending Cash')}
                      </span>
                      <span
                        className={`text-sm ${
                          danger
                            ? 'text-[#9B2C2C]'
                            : low
                              ? 'text-[#B45309]'
                              : 'text-[#1F5447]'
                        }`}
                      >
                        {formatMoney(m.endCash, lang)}{' '}
                        {danger ? t('⚠️负债', '⚠️Debt') : ''}
                      </span>
                    </div>

                    {m.finishingNames.length > 0 && (
                      <div className="mt-1 truncate text-[10px] font-bold text-[#2E6B5E]">
                        🎯 {t('预计结项：', 'Est. Delivery: ')}
                        {m.finishingNames.join(isEn ? ', ' : '、')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 台账隐患详情抽屉（保留悬念，仅展示风险等级与模糊来源） */}
        {riskDrawerOpen && (
          <div className="animate-pop-in mt-2 max-h-[65vh] overflow-y-auto rounded-xl border-2 border-[#C59449] bg-[#FAF3E0] p-3 text-xs text-[#322318] shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#322318]/20 pb-2">
              <div className="flex items-center gap-1.5 font-black text-[#322318]">
                <FileWarning className="h-4 w-4 text-[#9B2C2C]" />
                <span>
                  {isEn
                    ? `Open Audit Risks (${auditRisks.length} · Next Audit: End of Month ${nextAuditTurn})`
                    : `未闭环台账隐患抽屉（共 ${auditRisks.length} 条 · 下次审计：第 ${nextAuditTurn} 月末）`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setRiskDrawerOpen(false)}
                className="rounded-full p-0.5 text-[#664F3B] hover:bg-[#EBDCC0] hover:text-[#322318]"
                aria-label={t('关闭隐患抽屉', 'Close audit risk drawer')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {auditRisks.length === 0 ? (
              <div className="mt-2 rounded-lg border border-dashed border-[#4F7768]/60 bg-[#EAF4EE] px-3 py-2.5 text-center text-xs font-bold text-[#1F5447]">
                {isEn ? (
                  <>
                    ✨ Clean ledger! Passing the Month {nextAuditTurn} audit with
                    0 open risks grants a bonus <strong>+5 Compliance</strong>.
                  </>
                ) : (
                  <>
                    ✨ 当前台账干干净净！若保持 0 隐患通过第 {nextAuditTurn}{' '}
                    月末季度/年度抽查，将额外奖励 <strong>+5 审计合规值</strong>。
                  </>
                )}
              </div>
            ) : (
              <div className="mt-2 max-h-52 space-y-1.5 overflow-y-auto pr-1">
                {auditRisks.map((risk, idx) => {
                  const vague = classifyVagueRiskSource(risk, lang);
                  const sevStyle =
                    risk.severity === 'HIGH'
                      ? 'border-[#9B2C2C] bg-[#FDE2E2] text-[#8C1D18]'
                      : risk.severity === 'MEDIUM'
                        ? 'border-[#B45309] bg-[#FEF3DC] text-[#8A440B]'
                        : 'border-[#64748B] bg-[#F1F5F9] text-[#334155]';
                  const sevLabel =
                    risk.severity === 'HIGH'
                      ? t('高危', 'HIGH')
                      : risk.severity === 'MEDIUM'
                        ? t('中危', 'MED')
                        : t('低危', 'LOW');
                  return (
                    <div
                      key={risk.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#322318]/25 bg-white/90 px-2.5 py-1.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="text-[10px] font-black text-[#7A614A] tabular-nums">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black ${sevStyle}`}
                        >
                          {sevLabel}
                        </span>
                        <span className="shrink-0 rounded bg-[#EFE2C6] px-1.5 py-0.5 text-[10px] font-black text-[#5C3A16]">
                          {vague.category}
                        </span>
                        <span className="truncate text-[11px] font-bold text-[#5C4532]">
                          {vague.vagueNote}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-[#7A614A] tabular-nums">
                        {isEn ? `Logged M${risk.createdTurn}` : `第 ${risk.createdTurn} 月留痕`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Admin Password Prompt for Debugger */}
        {debugAuthOpen && !debugAuthorized && (
          <form
            onSubmit={handleDebugPasswordSubmit}
            className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C59449]/70 bg-[#1B120B] px-3 py-2 text-xs text-[#FAF3E0]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-black text-amber-300">🔐 管理员验证</span>
              <input
                type="password"
                value={debugPasswordInput}
                onChange={(e) => {
                  setDebugPasswordInput(e.target.value);
                  if (debugPasswordError) setDebugPasswordError('');
                }}
                placeholder="输入密码"
                autoFocus
                className="w-36 rounded-lg border border-[#C59449]/60 bg-[#2C1E14] px-2 py-1 text-xs font-bold text-[#FAF3E0] placeholder-amber-200/45 outline-none focus:border-amber-300"
              />
              <button
                type="submit"
                className="rounded-full border border-amber-300 bg-[#D97724] px-2.5 py-0.5 font-black text-white hover:bg-[#C26519] cursor-pointer"
              >
                验证
              </button>
              <button
                type="button"
                onClick={() => {
                  setDebugAuthOpen(false);
                  setDebugPasswordInput('');
                  setDebugPasswordError('');
                }}
                className="rounded-full border border-[#C59449]/40 bg-[#2C1E14] px-2 py-0.5 font-bold text-amber-200/80 hover:bg-[#3E2A1C] cursor-pointer"
              >
                取消
              </button>
            </div>
            {debugPasswordError && (
              <span className="text-[11px] font-black text-rose-400">
                ⚠️ {debugPasswordError}
              </span>
            )}
          </form>
        )}

        {/* Collapsible Debugger Drawer */}
        {debugOpen && debugAuthorized && (
          <div className="mt-2 rounded-xl border border-[#C59449]/60 bg-[#1B120B] p-2.5 text-xs text-[#FAF3E0]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C59449]/30 pb-1.5">
              <span className="font-black text-amber-300">🛠️ 后台调试器</span>
              <span className="text-[11px] text-amber-100/70">
                {phase} | 人力 {state.staff.length}/{state.maxHeadcount} | 项目{' '}
                {state.activeProjects.length}/{state.maxActiveProjects}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: '+100万', patch: { cashDelta: 100 } },
                { label: '-100万', patch: { cashDelta: -100 } },
                { label: '+15 考核', patch: { kpiDelta: 15 } },
                { label: '+15 口碑', patch: { reputationDelta: 15 } },
                { label: '+15 士气', patch: { moraleDelta: 15 } },
                { label: '-20 合规', patch: { complianceDelta: -20 } },
                { label: '满精力', patch: { bossHpSet: metrics.maxBossHp } },
                { label: '+1隐患', patch: { addSampleRisk: true } },
                { label: '清隐患', patch: { clearAllRisks: true } },
                { label: '跳M4', patch: { jumpToTurn: 4 } },
                { label: '跳M12', patch: { jumpToTurn: 12 } },
                { label: '跳M24', patch: { jumpToTurn: 24 } },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => dispatch({ type: 'DEBUG_PATCH', ...btn.patch })}
                  className="rounded-full border border-[#C59449]/50 bg-[#2C1E14] px-2 py-0.5 text-[11px] font-bold text-amber-100 hover:bg-[#3E2A1C]"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {auditRisks.length > 0 && (
              <div className="mt-2 rounded-lg bg-[#271A11] p-2">
                <ul className="space-y-0.5 text-[10px] text-amber-100/80">
                  {auditRisks.map((r) => (
                    <li key={r.id}>
                      [{r.severity}] {r.title}（M{r.createdTurn}）
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

function LiquidGaugeMetric({
  icon,
  label,
  shortLabel,
  value,
  max,
  deltaBadge,
  gradient,
  thresholdMark,
  hint,
  hintTone = 'danger',
}: {
  icon: React.ReactNode;
  label: string;
  shortLabel: string;
  value: number;
  max: number;
  deltaBadge?: MetricDeltaBadge;
  gradient: string;
  thresholdMark?: number;
  hint?: string;
  hintTone?: 'danger' | 'positive' | 'muted';
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div
      className={`octo-metric-card relative flex flex-col justify-between rounded-lg px-2 py-1 ${
        deltaBadge
          ? deltaBadge.delta > 0
            ? 'metric-flash-up'
            : 'metric-flash-down'
          : ''
      }`}
    >
      {deltaBadge && (
        <span
          key={deltaBadge.seq}
          className={`metric-float-delta ${
            deltaBadge.delta > 0
              ? 'bg-emerald-500 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {deltaBadge.delta > 0 ? `+${deltaBadge.delta}` : deltaBadge.delta}
        </span>
      )}
      <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#EBD8B5]">
        <span className="flex min-w-0 items-center gap-0.5 truncate">
          {icon}
          <span className="truncate sm:hidden">{shortLabel}</span>
          <span className="hidden truncate sm:inline">{label}</span>
        </span>
        {hint && (
          <span
            className={`shrink-0 rounded px-1 text-[8.5px] font-black leading-tight ${
              hintTone === 'positive'
                ? 'bg-emerald-700/90 text-emerald-100'
                : hintTone === 'muted'
                  ? 'border border-amber-300/35 bg-amber-950/75 text-amber-200/90'
                  : 'bg-red-600/95 text-white'
            }`}
          >
            {hint}
          </span>
        )}
      </div>

      {/* 加粗流水状容器 + 居中内嵌 当前/最大 数值 */}
      <div className="liquid-gauge-track mt-1 h-[17px] w-full rounded-full border border-[#C59449]/50 bg-[#170F09]">
        <div
          className="liquid-gauge-fill"
          style={{
            width: `${pct}%`,
            backgroundImage: gradient,
          }}
        />
        {thresholdMark !== undefined && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-[3] w-[1.5px] bg-amber-200/90"
            style={{ left: `${thresholdMark}%` }}
            title={`警戒线 ${thresholdMark}`}
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center text-[10px] font-black tracking-wide text-[#FFFDF5] tabular-nums"
          style={{
            textShadow: '0 1px 2px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.8)',
          }}
        >
          {value}/{max}
        </div>
      </div>
    </div>
  );
}
