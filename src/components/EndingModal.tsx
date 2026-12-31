import { useState } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  CheckCircle2,
  Crown,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Skull,
  Sparkles,
  TrendingUp,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ALL_STAFF_ROLES,
  STAFF_ROLE_META,
  STAFF_TIER_META,
} from '../data/buffItems';
import { evaluateFinalRun } from '../data/endings';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
import {
  getLeaderboardModeForState,
  submitLeaderboardScore,
  type LeaderboardMode,
} from '../engine/leaderboardApi';
import { roundMoney } from '../engine/monthlySimulator';
import { formatMoney, useLanguage } from '../i18n';
import {
  getFailureEndingLocalized,
  getGradeRemarkLocalized,
  getLeaderboardModeLocalized,
  getStaffRoleLocalized,
  getStaffTierLocalized,
  getVictoryEndingLocalized,
} from '../i18n/localize';
import type {
  EndingType,
  EvaluationGrade,
  GameState,
  StaffTier,
} from '../types/game';
import { ComicStamp } from './ComicVisuals';

interface EndingModalProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  isNewlyUnlocked?: boolean;
  newlyUnlockedCount?: number;
  unlockedEndingCount?: number;
  totalEndingCount?: number;
  onOpenGallery?: () => void;
  onOpenLeaderboard?: (
    mode: LeaderboardMode,
    highlightEntryId?: number | null,
  ) => void;
  onRequestNewGame?: () => void;
}

const GRADE_STYLE: Record<
  EvaluationGrade,
  { bg: string; text: string; border: string }
> = {
  S: { bg: 'bg-[#F2C96B]', text: 'text-[#322318]', border: 'border-[#8A5410]' },
  A: { bg: 'bg-[#D7EBE2]', text: 'text-[#1D4E3E]', border: 'border-[#2E6B5E]' },
  B: { bg: 'bg-[#DCE8F2]', text: 'text-[#1F4A66]', border: 'border-[#3A637B]' },
  C: { bg: 'bg-[#F5E4BE]', text: 'text-[#7A4B16]', border: 'border-[#B45309]' },
  D: { bg: 'bg-[#FDF2EE]', text: 'text-[#9B2C2C]', border: 'border-[#9B2C2C]' },
};

const FAILURE_META: Record<
  'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN',
  {
    title: string;
    subtitle: string;
    headline: string;
    stamp: string;
    artwork: string;
    epilogue: string;
  }
> = {
  BANKRUPT: {
    title: '资金链断裂 · 宣告破产',
    subtitle: '连续亏损淘汰结局 · 现金流枯竭',
    headline: '《突发！Aethereal IT 子公司现金连续三月赤字，正式启动清算！》',
    stamp: '资金断裂',
    artwork: 'images/endings/end_bankrupt.webp',
    epilogue:
      '夕阳洒进空荡荡的维港写字楼，熄灭的显示器旁堆着未拆封的催租函与工资结算单。你最后一次合上公司账本——也许下一次重来，稳住现金流才是活下去的第一铁律。',
  },
  KPI_DISMISSED: {
    title: '年度考核未达标 · 就地免职',
    subtitle: '年终考核淘汰结局 · 绩效红线失守',
    headline: '《集团人事快报：因财年末内部考核未达及格线，子公司总经理即刻调离！》',
    stamp: '考核免职',
    artwork: 'images/endings/end_kpi_dismissed.webp',
    epilogue:
      '细雨打在会议室落地窗上，投影幕布上那条刺眼的考核红线格外醒目。你抱着装满手账与工牌的纸箱走出董事会——商业战场之外，内部考核这根指挥棒同样不容小觑。',
  },
  AUDIT_MELTDOWN: {
    title: '审计合规熔断 · 停业调查',
    subtitle: '合规红线淘汰结局 · 内控全面失守',
    headline: '《重磅通报！内控合规值跌破 20 红线，全司业务紧急封存核查！》',
    stamp: '审计熔断',
    artwork: 'images/endings/end_audit_meltdown.webp',
    epilogue:
      '深夜的办公区灯火通明，一道道猩红封条贴上了机柜与档案室大门。长期堆积的隐患与踩线操作终于在今晚集中引爆，所有雄心壮志被迫按下暂停键。',
  },
};

function isFailureEnding(
  e: EndingType,
): e is 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN' {
  return e === 'BANKRUPT' || e === 'KPI_DISMISSED' || e === 'AUDIT_MELTDOWN';
}

export function EndingModal({
  state,
  dispatch,
  isNewlyUnlocked = false,
  newlyUnlockedCount = 0,
  unlockedEndingCount = 0,
  totalEndingCount = 15,
  onOpenGallery,
  onOpenLeaderboard,
  onRequestNewGame,
}: EndingModalProps) {
  const { lang, isEn, t } = useLanguage();
  const [chartTab, setChartTab] = useState<'METRICS' | 'CASH'>('METRICS');
  const [submitCompanyName, setSubmitCompanyName] = useState<string>(
    () => state.companyName || 'Aethereal',
  );
  const [submitStatus, setSubmitStatus] = useState<
    'IDLE' | 'SUBMITTING' | 'DONE' | 'ERROR'
  >('IDLE');
  const [submitResult, setSubmitResult] = useState<{
    qualified: boolean;
    rank: number | null;
    entryId: number | null;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (
    !state.ending ||
    (state.endingDeferredUntilReportAck &&
      state.phase === 'SETTLEMENT' &&
      Boolean(state.pendingReport))
  ) {
    return null;
  }

  const companyName = state.companyName || 'Aethereal';
  const isFailure = isFailureEnding(state.ending);
  const evalReport = !isFailure ? evaluateFinalRun(state) : null;
  const localizedEnding =
    evalReport && !isFailureEnding(evalReport.ending.type)
      ? getVictoryEndingLocalized(evalReport.ending.type, lang, companyName)
      : evalReport?.ending ?? null;
  const localizedHiddenEndings = evalReport
    ? evalReport.hiddenEndings.map((hidden) =>
        !isFailureEnding(hidden.type)
          ? getVictoryEndingLocalized(hidden.type, lang, companyName)
          : hidden,
      )
    : [];
  const mgmtRemark = evalReport
    ? getGradeRemarkLocalized('MGMT', evalReport.management.grade, lang)
    : null;
  const opRemark = evalReport
    ? getGradeRemarkLocalized('OP', evalReport.operation.grade, lang)
    : null;
  const mgmtTitle =
    isEn && mgmtRemark && 'label' in mgmtRemark
      ? mgmtRemark.label
      : evalReport?.management.title ?? '';
  const mgmtComment =
    isEn && mgmtRemark ? mgmtRemark.comment : evalReport?.management.comment ?? '';
  const opTitle =
    isEn && opRemark && 'label' in opRemark
      ? opRemark.label
      : evalReport?.operation.title ?? '';
  const opComment =
    isEn && opRemark ? opRemark.comment : evalReport?.operation.comment ?? '';

  const failMeta = isFailureEnding(state.ending)
    ? (() => {
        const enFail = getFailureEndingLocalized(state.ending, lang, companyName);
        if (enFail) {
          return {
            ...FAILURE_META[state.ending],
            ...enFail,
          };
        }
        return {
          ...FAILURE_META[state.ending],
          headline: FAILURE_META[state.ending].headline.replace(
            /Aethereal|何以美好/g,
            companyName,
          ),
        };
      })()
    : null;

  const localizedEndingReason = (() => {
    if (!isEn) return state.endingReason;
    if (state.endingReason && !/[\u4e00-\u9fff]/.test(state.endingReason)) {
      return state.endingReason;
    }
    if (state.ending === 'BANKRUPT') {
      return 'Cash remained in deficit for 3 consecutive months, triggering formal insolvency and liquidation.';
    }
    if (state.ending === 'KPI_DISMISSED') {
      return 'Group KPI fell below the passing threshold at fiscal year-end, leading to immediate dismissal by HQ.';
    }
    if (state.ending === 'AUDIT_MELTDOWN') {
      return 'Audit Compliance remained below 20 for 2 consecutive months, forcing an emergency operational freeze.';
    }
    return state.endingReason;
  })();

  const chartData = state.history.map((h) => ({
    name: h.turn === 0 ? t('开局', 'Start') : `M${h.turn}`,
    cash: h.cash,
    netProfit: h.netProfit,
    kpi: h.kpi,
    compliance: h.compliance,
    morale: h.morale,
    reputation: h.reputation,
  }));

  // 整体财务报表汇总计算
  const openingCash = state.history[0]?.cash ?? 200;
  const closingCash = roundMoney(state.metrics.cash);
  const netCashChange = roundMoney(closingCash - openingCash);
  const totalRev = roundMoney(state.stats.totalRevenue);
  const totalExp = roundMoney(state.stats.totalExpense);
  const netProfitTotal = roundMoney(totalRev - totalExp);
  const netMarginPct =
    totalRev > 0 ? Math.round((netProfitTotal / totalRev) * 1000) / 10 : 0;

  const inHouseRev = roundMoney(state.stats.inHouseRevenueTotal ?? 0);
  const outsourcedMgmtRev = roundMoney(state.stats.outsourcedMgmtRevenueTotal ?? 0);
  const staffOutsourcingRev = roundMoney(
    state.stats.staffOutsourcingRevenueTotal ?? 0,
  );
  const trackedRev = roundMoney(
    inHouseRev + outsourcedMgmtRev + staffOutsourcingRev,
  );
  const otherAndEventRev = roundMoney(Math.max(0, totalRev - trackedRev));

  const subCostTotal = roundMoney(state.stats.subcontractCostTotal ?? 0);
  const directCostTotal = roundMoney(state.stats.projectDirectCostTotal ?? 0);
  const payrollTotal = roundMoney(state.stats.payrollExpenseTotal ?? 0);
  const overheadTotal = roundMoney(state.stats.overheadExpenseTotal ?? 0);
  const welfareTotal = roundMoney(state.stats.moraleWelfareExpenseTotal ?? 0);
  const fineTotal = roundMoney(
    Math.max(
      state.stats.fineAndAuditExpenseTotal ?? 0,
      state.stats.totalOverdueFines,
    ),
  );
  const trackedExp = roundMoney(
    subCostTotal +
      directCostTotal +
      payrollTotal +
      overheadTotal +
      welfareTotal +
      fineTotal,
  );
  const otherOpsExp = roundMoney(Math.max(0, totalExp - trackedExp));

  const pendingReceivablesTotal = roundMoney(
    (state.pendingReceivables ?? []).reduce((sum, r) => sum + r.amount, 0),
  );
  const pendingGovTotal = roundMoney(
    (state.pendingReceivables ?? [])
      .filter((r) => r.paymentKind === 'GOV_RETENTION')
      .reduce((sum, r) => sum + r.amount, 0),
  );
  const pendingEntTotal = roundMoney(pendingReceivablesTotal - pendingGovTotal);

  // 整体人事报表汇总计算
  const activeHeadcount = state.staff.length;
  const totalMonthlyPayroll = roundMoney(
    state.staff.reduce((sum, s) => sum + s.monthlySalary, 0),
  );
  const avgEfficiency =
    activeHeadcount > 0
      ? Math.round(
          state.staff.reduce((sum, s) => sum + s.efficiency, 0) / activeHeadcount,
        )
      : 0;
  const traineeCount = state.staff.filter((s) => s.tier === 'TRAINEE').length;
  const traineePct =
    activeHeadcount > 0 ? Math.round((traineeCount / activeHeadcount) * 100) : 0;
  const fdeCount = state.staff.filter((s) => s.role === 'FDE').length;
  const tierOrder: StaffTier[] = ['ACE', 'ELITE', 'STANDARD', 'JUNIOR', 'TRAINEE'];

  const leaderboardMode = getLeaderboardModeForState(state);
  const leaderboardModeMeta = getLeaderboardModeLocalized(leaderboardMode, lang);

  const handleUploadScore = async () => {
    if (!evalReport || state.usedDebug || submitStatus === 'SUBMITTING' || submitStatus === 'DONE') {
      return;
    }
    audioEngine.playSfx('click');
    setSubmitStatus('SUBMITTING');
    setSubmitError(null);
    try {
      const cleanedName =
        submitCompanyName.trim().slice(0, 24) || state.companyName || 'Aethereal';
      const res = await submitLeaderboardScore({
        mode: leaderboardMode,
        companyName: cleanedName,
        finalAssets: evalReport.finalLiquidAssets,
        opGrade: evalReport.operation.grade,
        mgmtGrade: evalReport.management.grade,
        endingTitle: evalReport.ending.title,
      });
      setSubmitResult({
        qualified: res.qualified,
        rank: res.rank,
        entryId: res.entryId,
      });
      setSubmitStatus('DONE');
      audioEngine.playSfx('stamp');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : t('上传战绩失败，请稍后重试。', 'Failed to upload score. Please try again.'),
      );
      setSubmitStatus('ERROR');
    }
  };

  const handleRestart = () => {
    audioEngine.playSfx('click');
    if (onRequestNewGame) {
      onRequestNewGame();
    } else {
      dispatch({ type: 'RESET_GAME' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1A110A]/85 p-3 backdrop-blur-sm sm:p-5">
      <div className="storybook-panel animate-pop-in my-auto max-h-[94vh] w-full max-w-5xl overflow-y-auto">
        {/* Top Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] px-6 py-4 text-[#FAF3E0] ${
            isFailure ? 'bg-[#7A1E1A]' : 'bg-[#322318]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="brass-icon-btn flex h-10 w-10 items-center justify-center text-[#322318]">
              {isFailure ? (
                <Skull className="h-5 w-5 text-[#9B2C2C]" />
              ) : (
                <Crown className="h-5 w-5 text-[#8A5410]" />
              )}
            </span>
            <div>
              <div className="text-[11px] font-black tracking-[0.2em] text-amber-200 uppercase">
                {isFailure
                  ? t(
                      `第 ${Math.max(1, Math.min(state.turn - 1, state.maxTurns))} 月 · 经营终结特刊`,
                      `Month ${Math.max(1, Math.min(state.turn - 1, state.maxTurns))} · Special Termination Issue`,
                    )
                  : evalReport && evalReport.hiddenEndings.length > 0
                    ? t(
                        '24 MONTHS COMPLETE · 通关评价 + 隐藏结局双达成',
                        '24 MONTHS COMPLETE · Victory Rating + Secret Ending',
                      )
                    : t(
                        '24 MONTHS COMPLETE · 两年大通关终局结算',
                        '24 MONTHS COMPLETE · 2-Year Final Settlement',
                      )}
              </div>
              <h1 className="font-storybook text-xl font-black sm:text-2xl">
                {localizedEnding ? localizedEnding.title : failMeta?.title}
              </h1>
            </div>
          </div>

          <ComicStamp
            text={
              localizedEnding
                ? localizedEnding.stamp
                : failMeta?.stamp ?? t('终局', 'FINALE')
            }
            tone={isFailure ? 'red' : 'amber'}
            size="lg"
            animate
          />
        </div>

        <div className="space-y-5 bg-[#FAF3E0] p-5 sm:p-6">
          {/* Victory Hand-Drawn Octopath Ending Artwork + Dual Grade Review */}
          {evalReport && localizedEnding ? (
            <>
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left: Octopath Ending Artwork */}
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#241810] shadow-[4px_4px_0px_#322318]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={localizedEnding.artwork}
                    alt={localizedEnding.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="border-t-2 border-[#C59449] bg-[#322318] px-4 py-3 text-[#FAF3E0]">
                    <div className="text-[11px] font-bold text-amber-300">
                      {localizedEnding.subtitle}
                    </div>
                    <div className="font-storybook mt-0.5 text-sm font-black">
                      {localizedEnding.headline}
                    </div>
                  </div>
                </div>
                <p className="mt-3 rounded-xl border-2 border-[#322318]/40 bg-[#F5EAD2] p-3.5 text-xs font-bold leading-relaxed text-[#322318]">
                  {localizedEnding.epilogue}
                </p>
              </div>

              {/* Right: Dual Grade Cards (Management S-D + Operation S-D) */}
              <div className="flex flex-col justify-between gap-3.5 lg:col-span-6">
                {/* 1. Management / Non-Financial Evaluation */}
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[3px_3px_0px_#322318]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#664F3B]">
                        <Award className="h-4 w-4 text-[#2E6B5E]" />
                        {t(
                          '运营管理评价（非财务 · S 级需最低 ≥85 且均分 ≥90）',
                          'Governance Rating (Non-Financial · S: Min ≥85 & Avg ≥90)',
                        )}
                      </div>
                      <div className="font-storybook mt-1 text-base font-black text-[#322318]">
                        {mgmtTitle}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-[#664F3B]">
                        {isEn ? (
                          <>
                            Lowest Non-Financial Metric:{' '}
                            <strong className="text-[#322318]">
                              {evalReport.minNonFinancialMetric} / 100
                            </strong>{' '}
                            (Avg {evalReport.management.score})
                          </>
                        ) : (
                          <>
                            四项非财务最低值：
                            <strong className="text-[#322318]">
                              {evalReport.minNonFinancialMetric} / 100
                            </strong>
                            （四项均分 {evalReport.management.score} 分）
                          </>
                        )}
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[11px]">
                        {[
                          [t('内部考核', 'Group KPI'), evalReport.nonFinancialBreakdown.kpi, 'text-[#22425D]'],
                          [t('审计合规', 'Compliance'), evalReport.nonFinancialBreakdown.compliance, 'text-[#5B2C6F]'],
                          [t('团队士气', 'Morale'), evalReport.nonFinancialBreakdown.morale, 'text-[#9B2C2C]'],
                          [t('市场口碑', 'Reputation'), evalReport.nonFinancialBreakdown.reputation, 'text-[#8B4A1B]'],
                        ].map(([label, val, cls]) => (
                          <div
                            key={String(label)}
                            className="rounded-lg border border-[#322318]/25 bg-[#FAF3E0] px-1.5 py-1"
                          >
                            <div className="text-[10px] font-bold text-[#7A614A]">
                              {label}
                            </div>
                            <div className={`font-black tabular-nums ${cls}`}>
                              {val}
                              <span className="text-[9px] font-bold text-[#7A614A]">
                                /100
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div
                      className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 shadow-[2px_2px_0px_#322318] ${GRADE_STYLE[evalReport.management.grade].bg} ${GRADE_STYLE[evalReport.management.grade].border} ${GRADE_STYLE[evalReport.management.grade].text}`}
                    >
                      <span className="font-octo-latin text-2xl font-black leading-none">
                        {evalReport.management.grade}
                      </span>
                      <span className="text-[10px] font-black">
                        {t(
                          `均分${evalReport.management.score}`,
                          `Avg ${evalReport.management.score}`,
                        )}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2.5 rounded-xl bg-[#FAF3E0] p-3 text-xs font-bold leading-relaxed text-[#4B3626]">
                    {isEn ? `"${mgmtComment}"` : `“${mgmtComment}”`}
                  </p>
                </div>

                {/* 2. Profit / Financial Evaluation */}
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[3px_3px_0px_#322318]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#664F3B]">
                        <TrendingUp className="h-4 w-4 text-[#D97724]" />
                        {t(
                          '盈利财务评价（期末现金 + 待收应收账款 · S 级需 >2200万）',
                          'Financial Rating (Ending Cash + Pending AR · S: > HK$22M)',
                        )}
                      </div>
                      <div className="font-storybook mt-1 text-base font-black text-[#322318]">
                        {opTitle}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-[#664F3B]">
                        {isEn ? (
                          <>
                            Final Liquid Assets:{' '}
                            <strong
                              className={
                                evalReport.finalLiquidAssets > 2200
                                  ? 'text-[#1F5447]'
                                  : 'text-[#8B4A1B]'
                              }
                            >
                              {formatMoney(evalReport.finalLiquidAssets, 'en')}
                            </strong>{' '}
                            (Cash {formatMoney(evalReport.finalCash, 'en')}
                            {evalReport.pendingReceivablesTotal > 0
                              ? ` + Pending AR ${formatMoney(evalReport.pendingReceivablesTotal, 'en')}`
                              : ''}
                            {' | '}S&gt;HK$22M / A&gt;HK$16M / B&gt;HK$11M / C&gt;HK$6.5M / D≤HK$6.5M)
                          </>
                        ) : (
                          <>
                            期末总流动资产：
                            <strong
                              className={
                                evalReport.finalLiquidAssets > 2200
                                  ? 'text-[#1F5447]'
                                  : 'text-[#8B4A1B]'
                              }
                            >
                              {evalReport.finalLiquidAssets} 万
                            </strong>
                            （现金 {evalReport.finalCash}万
                            {evalReport.pendingReceivablesTotal > 0
                              ? ` + 在途应收 ${evalReport.pendingReceivablesTotal}万`
                              : ''}
                            ｜S&gt;2200万 / A&gt;1600万 / B&gt;1100万 / C&gt;650万 / D≤650万）
                          </>
                        )}
                      </div>
                    </div>
                    <div
                      className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 shadow-[2px_2px_0px_#322318] ${GRADE_STYLE[evalReport.operation.grade].bg} ${GRADE_STYLE[evalReport.operation.grade].border} ${GRADE_STYLE[evalReport.operation.grade].text}`}
                    >
                      <span className="font-octo-latin text-2xl font-black leading-none">
                        {evalReport.operation.grade}
                      </span>
                      <span className="text-[10px] font-black">
                        {t(
                          `${evalReport.operation.score}分`,
                          `${evalReport.operation.score} pts`,
                        )}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2.5 rounded-xl bg-[#FAF3E0] p-3 text-xs font-bold leading-relaxed text-[#4B3626]">
                    {isEn ? `"${opComment}"` : `“${opComment}”`}
                  </p>
                </div>
              </div>
            </div>
            {localizedHiddenEndings.length > 0 && (
              <div className="space-y-3 rounded-2xl border-2 border-[#63456B] bg-gradient-to-br from-[#F7F1F9] via-[#FAF3E0] to-[#F5E8D0] p-4 shadow-[4px_4px_0px_#322318]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#63456B]/30 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-[#63456B]" />
                    <span className="font-storybook text-base font-black text-[#3B2142]">
                      {t(
                        '✨ 同时达成神秘隐藏结局！（与通关评价结局双收录）',
                        '✨ Secret Ending Also Unlocked! (Recorded Alongside Main Ending)',
                      )}
                    </span>
                  </div>
                  <span className="rounded-full border border-[#63456B] bg-[#63456B] px-3 py-0.5 text-[11px] font-black text-[#FAF3E0]">
                    {t(
                      `隐藏结局 ×${localizedHiddenEndings.length}`,
                      `Secret ×${localizedHiddenEndings.length}`,
                    )}
                  </span>
                </div>

                <div
                  className={`grid gap-4 ${
                    localizedHiddenEndings.length > 1
                      ? 'lg:grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {localizedHiddenEndings.map((hidden) => (
                    <div
                      key={hidden.type}
                      className="grid gap-4 rounded-2xl border-2 border-[#322318] bg-white/95 p-3.5 shadow-[3px_3px_0px_#322318] sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5">
                        <div className="relative overflow-hidden rounded-xl border-2 border-[#322318] bg-[#241810]">
                          <img
                            loading="lazy"
                            decoding="async"
                            src={hidden.artwork}
                            alt={hidden.title}
                            className="aspect-[16/9] w-full object-cover"
                          />
                          <div className="absolute right-2 top-2">
                            <ComicStamp
                              text={hidden.stamp}
                              tone="violet"
                              size="sm"
                              animate
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between gap-2 sm:col-span-7">
                        <div>
                          <div className="text-[11px] font-black text-[#63456B]">
                            {hidden.subtitle}
                          </div>
                          <h3 className="font-storybook text-base font-black text-[#322318]">
                            {hidden.title}
                          </h3>
                          <div className="mt-1 text-xs font-black text-[#8B4A1B]">
                            {hidden.headline}
                          </div>
                        </div>
                        <p className="rounded-xl bg-[#FAF3E0] p-2.5 text-xs font-bold leading-relaxed text-[#4B3626]">
                          {hidden.epilogue}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </>
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left: Hand-Drawn Failure Ending Artwork */}
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#241810] shadow-[4px_4px_0px_#322318]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={failMeta?.artwork}
                    alt={failMeta?.title ?? t('淘汰结局', 'Game Over Ending')}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="border-t-2 border-[#C59449] bg-[#322318] px-4 py-3 text-[#FAF3E0]">
                    <div className="text-[11px] font-bold text-red-300">
                      {failMeta?.subtitle}
                    </div>
                    <div className="font-storybook mt-0.5 text-sm font-black">
                      {failMeta?.headline}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Failure Reason + Epilogue */}
              <div className="flex flex-col justify-between gap-3.5 lg:col-span-6">
                <div className="rounded-2xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-5 shadow-[3px_3px_0px_#322318]">
                  <div className="flex items-center gap-2 text-xs font-black text-[#9B2C2C]">
                    <Skull className="h-4 w-4" />
                    {t('出局原因通告', 'Termination Notice')}
                  </div>
                  <div className="font-storybook mt-1.5 text-lg font-black text-[#8C1D18]">
                    {failMeta?.title}
                  </div>
                  <p className="mt-2 text-sm font-bold leading-relaxed text-[#4B3626]">
                    {localizedEndingReason}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#322318]/40 bg-[#F5EAD2] p-4 shadow-[3px_3px_0px_#322318]">
                  <div className="text-xs font-black text-[#7A4B16]">
                    {t('📜 维港终章纪实', '📜 Victoria Harbour Epilogue')}
                  </div>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed text-[#322318]">
                    {failMeta?.epilogue}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black text-[#5C4532]">
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      {t(
                        `期末现金：${closingCash} 万`,
                        `Ending Cash: ${formatMoney(closingCash, 'en')}`,
                      )}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      {t(`考核：${state.metrics.kpi}`, `KPI: ${state.metrics.kpi}`)}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      {t(
                        `合规：${state.metrics.compliance}`,
                        `Compliance: ${state.metrics.compliance}`,
                      )}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      {t(
                        `士气：${state.metrics.morale}`,
                        `Morale: ${state.metrics.morale}`,
                      )}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      {t(
                        `口碑：${state.metrics.reputation}`,
                        `Reputation: ${state.metrics.reputation}`,
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 24-Month Multi-Metric Recharts Line Chart */}
          <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[3px_3px_0px_#322318]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#8B4A1B]" />
                <h2 className="font-storybook text-sm font-black text-[#322318]">
                  {t(
                    '📈 24 个月经营指标演变折线图',
                    '📈 24-Month Performance Trend',
                  )}
                </h2>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setChartTab('METRICS')}
                  className={`rounded-full border px-3 py-1 text-xs font-black ${
                    chartTab === 'METRICS'
                      ? 'border-[#322318] bg-[#322318] text-amber-200'
                      : 'border-[#322318]/40 bg-[#FAF3E0] text-[#5C4532]'
                  }`}
                >
                  {t('四维管理指标（0–100）', '4D Management Metrics (0–100)')}
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('CASH')}
                  className={`rounded-full border px-3 py-1 text-xs font-black ${
                    chartTab === 'CASH'
                      ? 'border-[#322318] bg-[#322318] text-amber-200'
                      : 'border-[#322318]/40 bg-[#FAF3E0] text-[#5C4532]'
                  }`}
                >
                  {t('现金与月净利曲线（万元）', 'Cash & Monthly Net Profit (HK$)')}
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartTab === 'METRICS' ? (
                  <LineChart
                    data={chartData}
                    margin={{ top: 6, right: 18, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D3B8" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5C4532' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#5C4532' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF3E0',
                        border: '2px solid #322318',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="kpi" name={t('考核', 'KPI')} stroke="#3A637B" strokeWidth={2.4} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="compliance" name={t('合规', 'Compliance')} stroke="#6E4F7D" strokeWidth={2.4} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="morale" name={t('士气', 'Morale')} stroke="#B84B4B" strokeWidth={2.4} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="reputation" name={t('口碑', 'Reputation')} stroke="#D97724" strokeWidth={2.4} dot={{ r: 2.5 }} />
                  </LineChart>
                ) : (
                  <LineChart
                    data={chartData}
                    margin={{ top: 6, right: 18, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D3B8" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5C4532' }} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#5C4532' }}
                      tickFormatter={(v) =>
                        isEn ? formatMoney(Number(v), 'en', { compact: true }) : String(v)
                      }
                    />
                    <Tooltip
                      formatter={(val) =>
                        isEn ? formatMoney(Number(val), 'en') : `${val}万`
                      }
                      contentStyle={{
                        backgroundColor: '#FAF3E0',
                        border: '2px solid #322318',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="cash" name={t('现金', 'Cash')} stroke="#2E6B5E" strokeWidth={2.8} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="netProfit" name={t('净利', 'Net Profit')} stroke="#D97724" strokeWidth={2.2} dot={{ r: 2.5 }} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Career Summary Strip */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {[
              [t('期末现金', 'Ending Cash'), isEn ? formatMoney(closingCash, 'en') : `${closingCash} 万`],
              [t('累计总营收', 'Total Revenue'), isEn ? formatMoney(totalRev, 'en') : `${totalRev} 万`],
              [
                t('累计净盈利', 'Total Net Profit'),
                isEn
                  ? formatMoney(netProfitTotal, 'en', { signed: true })
                  : `${netProfitTotal >= 0 ? '+' : ''}${netProfitTotal} 万`,
              ],
              [
                t('验收总项目', 'Delivered Projects'),
                isEn ? `${state.stats.completedProjects}` : `${state.stats.completedProjects} 单`,
              ],
              [
                t('公司最终规模', 'Final Company Tier'),
                isEn
                  ? `Tier ${state.companyScaleTier} (${activeHeadcount} staff)`
                  : `${state.companyScaleTier} 档 (${activeHeadcount}人)`,
              ],
              [
                t('未到账应收款', 'Pending AR'),
                isEn ? formatMoney(pendingReceivablesTotal, 'en') : `${pendingReceivablesTotal} 万`,
              ],
            ].map(([label, val]) => (
              <div
                key={label}
                className="rounded-xl border border-[#322318]/40 bg-[#F5EAD2] px-3 py-2 text-center"
              >
                <div className="text-[10px] font-bold text-[#7A614A]">{label}</div>
                <div className="mt-0.5 text-sm font-black text-[#322318]">
                  {val}
                </div>
              </div>
            ))}
          </div>

          {/* 整体财务报表 & 整体人事报表 */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* 1. 整体财务报表 */}
            <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[3px_3px_0px_#322318]">
              <div className="mb-3 flex items-center justify-between border-b-2 border-[#322318]/20 pb-2">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-[#2E6B5E]" />
                  <h2 className="font-storybook text-sm font-black text-[#322318]">
                    {t('📊 整体财务报表（全周期汇总）', '📊 Full-Term Financial Statement')}
                  </h2>
                </div>
                <span className="rounded-full border border-[#322318]/40 bg-[#F5EAD2] px-2.5 py-0.5 text-[10px] font-black text-[#5C4532]">
                  {t('单位：万元', 'Currency: HK$')}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* 现金流总览 */}
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#322318]/25 bg-[#FAF3E0] p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('期初现金', 'Opening Cash')}
                    </div>
                    <div className="font-black text-[#322318]">
                      {formatMoney(openingCash, lang)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('期末现金', 'Ending Cash')}
                    </div>
                    <div
                      className={`font-black ${
                        closingCash >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                      }`}
                    >
                      {formatMoney(closingCash, lang)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('现金净变动', 'Net Cash Change')}
                    </div>
                    <div
                      className={`font-black ${
                        netCashChange >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                      }`}
                    >
                      {formatMoney(netCashChange, lang, { signed: true })}
                    </div>
                  </div>
                </div>

                {/* 收入明细 */}
                <div className="rounded-xl border border-[#322318]/20 bg-[#F7FBF8] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between font-black text-[#1F5447]">
                    <span>{t('一、累计营业收入', 'I. Cumulative Revenue')}</span>
                    <span>+{formatMoney(totalRev, lang)}</span>
                  </div>
                  <div className="space-y-1 text-[11px] font-bold text-[#4B3626]">
                    <div className="flex justify-between">
                      <span>{t('• 自研交付项目回款', '• In-House Delivery Billings')}</span>
                      <span>+{formatMoney(inHouseRev, lang)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('• 外包管理项目回款', '• Outsourced Mgmt Billings')}</span>
                      <span>+{formatMoney(outsourcedMgmtRev, lang)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('• 人力外包驻场回款', '• Staff Augmentation Billings')}</span>
                      <span>+{formatMoney(staffOutsourcingRev, lang)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>
                        {t(
                          '• 其他收入（化缘/补贴/奖励/事件）',
                          '• Other Income (Grants / Subsidies / Events)',
                        )}
                      </span>
                      <span>+{formatMoney(otherAndEventRev, lang)}</span>
                    </div>
                  </div>
                </div>

                {/* 支出明细 */}
                <div className="rounded-xl border border-[#322318]/20 bg-[#FDF7F4] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between font-black text-[#9B2C2C]">
                    <span>{t('二、累计成本与运营支出', 'II. Cumulative Costs & OpEx')}</span>
                    <span>-{formatMoney(totalExp, lang)}</span>
                  </div>
                  <div className="space-y-1 text-[11px] font-bold text-[#4B3626]">
                    <div className="flex justify-between">
                      <span>{t('• 外包分包结算成本', '• Vendor Subcontracting Costs')}</span>
                      <span>-{formatMoney(subCostTotal, lang)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('• 全员薪酬与年终奖', '• Staff Payroll & Year-End Bonuses')}</span>
                      <span>-{formatMoney(payrollTotal, lang)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('• 房租、云资源与工位运维', '• Office Rent, Cloud & Workstation Ops')}</span>
                      <span>-{formatMoney(overheadTotal, lang)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>
                        {t(
                          '• 项目直投 / 团建福利 / 违约审计罚款',
                          '• Direct Costs / Team Welfare / Audit & Overdue Fines',
                        )}
                      </span>
                      <span>
                        -{formatMoney(roundMoney(directCostTotal + welfareTotal + fineTotal), lang)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>
                        {t(
                          '• 垫资、招聘培养、道具、科技与事件支出',
                          '• Advances, Hiring/Training, Items, Talents & Events',
                        )}
                      </span>
                      <span>-{formatMoney(otherOpsExp, lang)}</span>
                    </div>
                  </div>
                </div>

                {/* 盈利与未收尾款 */}
                <div className="space-y-1 rounded-xl border border-[#322318]/30 bg-[#F5EAD2] p-2.5 text-[11px] font-bold text-[#322318]">
                  <div className="flex justify-between text-xs font-black">
                    <span>
                      {t(
                        `累计净盈利（综合净利率 ${netMarginPct}%）`,
                        `Cumulative Net Profit (Net Margin ${netMarginPct}%)`,
                      )}
                    </span>
                    <span
                      className={
                        netProfitTotal >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                      }
                    >
                      {formatMoney(netProfitTotal, lang, { signed: true })}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5C4532]">
                    <span>
                      {t(
                        `期末在途应收账款（政府10%尾款 ${pendingGovTotal}万 / 企业延期 ${pendingEntTotal}万）`,
                        `Pending AR (Gov 10% Retention ${formatMoney(pendingGovTotal, 'en')} / Corp Deferred ${formatMoney(pendingEntTotal, 'en')})`,
                      )}
                    </span>
                    <span className="font-black text-[#8B4A1B]">
                      {formatMoney(pendingReceivablesTotal, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5C4532]">
                    <span>
                      {t(
                        `交付战绩：验收 ${state.stats.completedProjects} 单（自研 ${state.stats.inHouseCompleted} / 外包 ${state.stats.outsourcedMgmtCompleted} / 内部 ${state.stats.internalProjectsCompleted}）`,
                        `Delivery: ${state.stats.completedProjects} Done (In-House ${state.stats.inHouseCompleted} / Outsourced ${state.stats.outsourcedMgmtCompleted} / Internal ${state.stats.internalProjectsCompleted})`,
                      )}
                    </span>
                    <span className="text-[#9B2C2C]">
                      {t(
                        `逾期/解约 ${state.stats.failedOrOverdueProjects} 单`,
                        `Overdue/Cancelled: ${state.stats.failedOrOverdueProjects}`,
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. 整体人事报表 */}
            <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[3px_3px_0px_#322318]">
              <div className="mb-3 flex items-center justify-between border-b-2 border-[#322318]/20 pb-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#8B4A1B]" />
                  <h2 className="font-storybook text-sm font-black text-[#322318]">
                    {t('👥 整体人事报表（全周期汇总）', '👥 Full-Term HR & Roster Report')}
                  </h2>
                </div>
                <span className="rounded-full border border-[#322318]/40 bg-[#F5EAD2] px-2.5 py-0.5 text-[10px] font-black text-[#5C4532]">
                  {t(
                    `编制 ${activeHeadcount}/${state.maxHeadcount} 人`,
                    `Headcount ${activeHeadcount}/${state.maxHeadcount}`,
                  )}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* 期末人力概况 */}
                <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-[#322318]/25 bg-[#FAF3E0] p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('期末在职', 'Active Staff')}
                    </div>
                    <div className="font-black text-[#322318]">
                      {isEn ? activeHeadcount : `${activeHeadcount}人`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('月薪总包', 'Monthly Payroll')}
                    </div>
                    <div className="font-black text-[#8B4A1B]">
                      {formatMoney(totalMonthlyPayroll, lang)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('平均能力', 'Avg Efficiency')}
                    </div>
                    <div className="font-black text-[#1F5447]">{avgEfficiency}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">
                      {t('管培占比', 'Trainee Share')}
                    </div>
                    <div
                      className={`font-black ${
                        traineeCount > activeHeadcount / 2
                          ? 'text-[#9B2C2C]'
                          : 'text-[#322318]'
                      }`}
                    >
                      {traineePct}% ({isEn ? traineeCount : `${traineeCount}人`})
                    </div>
                  </div>
                </div>

                {/* 全周期流动统计 */}
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {[
                    [
                      t('累计新招聘', 'Total Hired'),
                      isEn ? `${state.stats.hiredCount}` : `${state.stats.hiredCount} 人`,
                      'bg-[#EEF6F1] text-[#1F5447]',
                    ],
                    [
                      t('累计辞退优化', 'Total Laid Off'),
                      isEn ? `${state.stats.firedCount}` : `${state.stats.firedCount} 人`,
                      'bg-[#FDF2EE] text-[#9B2C2C]',
                    ],
                    [
                      t('内部培养 FDE', 'FDEs Cultivated'),
                      isEn
                        ? `${state.stats.fdeCultivatedCount} (${fdeCount} active)`
                        : `${state.stats.fdeCultivatedCount} 人 (现有${fdeCount})`,
                      'bg-[#FEF3DC] text-[#8A440B]',
                    ],
                    [
                      t('管培生转正', 'Trainees Converted'),
                      isEn
                        ? `${state.stats.traineesPromotedCount ?? 0}`
                        : `${state.stats.traineesPromotedCount ?? 0} 人`,
                      'bg-[#EEF5F8] text-[#22425D]',
                    ],
                    [
                      t('被高薪挖角', 'Poached by Rivals'),
                      isEn ? `${state.stats.poachedCount}` : `${state.stats.poachedCount} 人`,
                      'bg-[#F8F0F8] text-[#5B2C6F]',
                    ],
                    [
                      t('离职潮 / 中彩票', 'Quits / Mark Six'),
                      isEn
                        ? `${state.stats.attritionCount ?? 0} / ${state.stats.lotteryWinnersCount}`
                        : `${state.stats.attritionCount ?? 0} / ${state.stats.lotteryWinnersCount} 人`,
                      'bg-[#F5EAD2] text-[#5C4532]',
                    ],
                  ].map(([k, v, cls]) => (
                    <div
                      key={k}
                      className={`rounded-lg border border-[#322318]/20 px-2 py-1.5 ${cls}`}
                    >
                      <div className="text-[10px] opacity-80">{k}</div>
                      <div className="font-black">{v}</div>
                    </div>
                  ))}
                </div>

                {/* 岗位与职级分布 */}
                <div className="space-y-1.5 rounded-xl border border-[#322318]/20 bg-[#FAF3E0] p-2.5 text-[11px]">
                  <div className="font-black text-[#322318]">
                    {t('岗位分布', 'Role Breakdown')}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {ALL_STAFF_ROLES.map((role) => {
                      const cnt = state.staff.filter((s) => s.role === role).length;
                      const roleLabel = getStaffRoleLocalized(role, lang).label;
                      return (
                        <span
                          key={role}
                          className={`rounded-full border border-[#322318]/40 px-2 py-0.5 text-[10px] font-black ${STAFF_ROLE_META[role].badgeClass} ${
                            cnt === 0 ? 'opacity-45' : ''
                          }`}
                        >
                          {roleLabel}: {cnt}
                        </span>
                      );
                    })}
                  </div>
                  <div className="pt-1 font-black text-[#322318]">
                    {t('职级结构', 'Seniority Breakdown')}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {tierOrder.map((tier) => {
                      const cnt = state.staff.filter((s) => s.tier === tier).length;
                      const tierLabel = getStaffTierLocalized(tier, lang).label;
                      return (
                        <span
                          key={tier}
                          className={`rounded-full border border-[#322318]/35 px-2 py-0.5 text-[10px] font-black ${STAFF_TIER_META[tier].badgeClass} ${
                            cnt === 0 ? 'opacity-45' : ''
                          }`}
                        >
                          {tierLabel}: {cnt}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* 期末在职花名册明细 */}
                <div className="max-h-36 overflow-y-auto rounded-xl border border-[#322318]/25 bg-white">
                  <table className="w-full text-left text-[11px]">
                    <thead className="sticky top-0 bg-[#EADBC0] text-[10px] font-black text-[#322318]">
                      <tr>
                        <th className="px-2.5 py-1.5">{t('姓名', 'Name')}</th>
                        <th className="px-2 py-1.5">{t('岗位', 'Role')}</th>
                        <th className="px-2 py-1.5">{t('职级', 'Tier')}</th>
                        <th className="px-2 py-1.5 text-right">{t('能力', 'Eff.')}</th>
                        <th className="px-2.5 py-1.5 text-right">{t('月薪', 'Salary')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#322318]/10 font-bold text-[#4B3626]">
                      {state.staff.map((m) => (
                        <tr key={m.id}>
                          <td className="px-2.5 py-1 font-black text-[#322318]">
                            {m.name}
                          </td>
                          <td className="px-2 py-1">
                            {getStaffRoleLocalized(m.role, lang).label}
                          </td>
                          <td className="px-2 py-1">
                            {getStaffTierLocalized(m.tier, lang).label}
                          </td>
                          <td className="px-2 py-1 text-right">{m.efficiency}</td>
                          <td className="px-2.5 py-1 text-right">
                            {formatMoney(m.monthlySalary, lang)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Online Leaderboard Upload Card (24-Month Victory Only) */}
          {!isFailure && evalReport && (
            <div className="rounded-2xl border-2 border-[#322318] bg-gradient-to-r from-[#FFF8E6] via-[#FAF3E0] to-[#F5EAD2] p-4 shadow-[3px_3px_0px_#322318]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#B45309]" />
                  <h3 className="font-storybook text-sm font-black text-[#322318] sm:text-base">
                    {t(
                      `线上排行榜 · 上传本局战绩（${leaderboardModeMeta.icon} ${leaderboardModeMeta.label} TOP 10）`,
                      `Online Leaderboard · Submit Run (${leaderboardModeMeta.icon} ${leaderboardModeMeta.label} TOP 10)`,
                    )}
                  </h3>
                </div>
                <span className="rounded-full border border-[#322318]/40 bg-white/85 px-2.5 py-0.5 text-[11px] font-black text-[#5C4532]">
                  {t(
                    `最终现金资产：${evalReport.finalLiquidAssets} 万 · 经营 ${evalReport.operation.grade} / 管理 ${evalReport.management.grade}`,
                    `Final Liquid Assets: ${formatMoney(evalReport.finalLiquidAssets, 'en')} · Profit ${evalReport.operation.grade} / Ops ${evalReport.management.grade}`,
                  )}
                </span>
              </div>

              {state.usedDebug ? (
                <p className="mt-2.5 rounded-xl border border-[#9B2C2C]/40 bg-[#FDF2EE] px-3 py-2 text-xs font-bold text-[#9B2C2C]">
                  {t(
                    '⚠️ 本局使用过后台调试器修改数据，为保证榜单公平，无法上传至线上排行榜。',
                    '⚠️ Debug console was used during this run. Score submission is disabled to keep the leaderboard fair.',
                  )}
                </p>
              ) : submitStatus === 'DONE' && submitResult ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border-2 border-[#2E6B5E] bg-[#E7F4EE] px-3.5 py-2.5 text-xs font-black text-[#1D4E3E]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {submitResult.qualified && submitResult.rank
                      ? t(
                          `恭喜上榜！当前位列【${leaderboardModeMeta.label}】第 ${submitResult.rank} 名！`,
                          `Ranked! You placed #${submitResult.rank} on [${leaderboardModeMeta.label}]!`,
                        )
                      : t(
                          `战绩已核验！本次未能进入【${leaderboardModeMeta.label}】前 10 名，欢迎再战！`,
                          `Score verified! Just outside the [${leaderboardModeMeta.label}] Top 10 — try again!`,
                        )}
                  </span>
                  {onOpenLeaderboard && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('tab');
                        onOpenLeaderboard(leaderboardMode, submitResult.entryId);
                      }}
                      className="rounded-full border border-[#1D4E3E] bg-white px-3 py-1 text-[11px] font-black text-[#1D4E3E] hover:bg-[#FAF3E0]"
                    >
                      {t(
                        `查看【${leaderboardModeMeta.label}】榜单 →`,
                        `View [${leaderboardModeMeta.label}] Board →`,
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-2 rounded-xl border-2 border-[#322318]/60 bg-white px-3 py-1.5">
                    <span className="shrink-0 text-xs font-black text-[#6E5641]">
                      {t('上榜公司名', 'Company Name')}
                    </span>
                    <input
                      type="text"
                      maxLength={24}
                      value={submitCompanyName}
                      onChange={(e) => setSubmitCompanyName(e.target.value)}
                      placeholder={state.companyName || 'Aethereal'}
                      className="min-w-0 flex-1 bg-transparent text-xs font-black text-[#322318] outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleUploadScore()}
                    disabled={submitStatus === 'SUBMITTING'}
                    className="victorian-primary-btn inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs disabled:opacity-60"
                  >
                    {submitStatus === 'SUBMITTING' ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        {t('上传中...', 'Submitting...')}
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" />
                        {t('上传战绩冲击 TOP 10', 'Submit Score for TOP 10')}
                      </>
                    )}
                  </button>
                </div>
              )}

              {submitError && (
                <p className="mt-2 text-xs font-bold text-[#9B2C2C]">
                  {t('上传失败：', 'Upload failed: ')}
                  {submitError}
                </p>
              )}
            </div>
          )}

          {/* Restart & Gallery CTA */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {isNewlyUnlocked && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#B45309] bg-[#FEF3C7] px-3.5 py-1.5 text-xs font-black text-[#78350F] shadow-[2px_2px_0px_#322318]">
                <Sparkles className="h-3.5 w-3.5 text-[#D97724]" />
                {newlyUnlockedCount > 1
                  ? t(
                      `新解锁 ${newlyUnlockedCount} 个结局，已同时收录至图鉴！（${unlockedEndingCount}/${totalEndingCount}）`,
                      `${newlyUnlockedCount} new endings unlocked & added to Gallery! (${unlockedEndingCount}/${totalEndingCount})`,
                    )
                  : t(
                      `新结局已收录至图鉴！（${unlockedEndingCount}/${totalEndingCount}）`,
                      `New ending unlocked & added to Gallery! (${unlockedEndingCount}/${totalEndingCount})`,
                    )}
              </span>
            )}
            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tab');
                  onOpenLeaderboard(
                    leaderboardMode,
                    submitResult?.entryId ?? null,
                  );
                }}
                className="comic-btn inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-5 py-3 text-sm font-black text-[#322318] hover:bg-[#FDE68A]"
              >
                <Trophy className="h-4 w-4 text-[#B45309]" />
                {t('线上排行榜', 'Leaderboard')}
              </button>
            )}
            {onOpenGallery && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tab');
                  onOpenGallery();
                }}
                className="comic-btn inline-flex items-center gap-2 rounded-full bg-[#F5EAD2] px-6 py-3 text-sm font-black text-[#322318] hover:bg-[#EADBC0]"
              >
                <BookMarked className="h-4 w-4 text-[#8B4A1B]" />
                {t(
                  `查看结局图鉴（${unlockedEndingCount}/${totalEndingCount}）`,
                  `Ending Gallery (${unlockedEndingCount}/${totalEndingCount})`,
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="victorian-primary-btn px-9 py-3 text-base"
            >
              <RotateCcw className="h-5 w-5" />
              {t(
                '开启全新 24 个月征程（选择模式重开）',
                'Start a New 24-Month Run (Select Mode)',
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
