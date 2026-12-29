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
  LEADERBOARD_MODE_MAP,
  submitLeaderboardScore,
  type LeaderboardMode,
} from '../engine/leaderboardApi';
import { roundMoney } from '../engine/monthlySimulator';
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
    artwork: '/images/endings/end_bankrupt.webp',
    epilogue:
      '夕阳洒进空荡荡的维港写字楼，熄灭的显示器旁堆着未拆封的催租函与工资结算单。你最后一次合上公司账本——也许下一次重来，稳住现金流才是活下去的第一铁律。',
  },
  KPI_DISMISSED: {
    title: '年度考核未达标 · 就地免职',
    subtitle: '年终考核淘汰结局 · 绩效红线失守',
    headline: '《集团人事快报：因财年末内部考核未达及格线，子公司总经理即刻调离！》',
    stamp: '考核免职',
    artwork: '/images/endings/end_kpi_dismissed.webp',
    epilogue:
      '细雨打在会议室落地窗上，投影幕布上那条刺眼的考核红线格外醒目。你抱着装满手账与工牌的纸箱走出董事会——商业战场之外，内部考核这根指挥棒同样不容小觑。',
  },
  AUDIT_MELTDOWN: {
    title: '审计合规熔断 · 停业调查',
    subtitle: '合规红线淘汰结局 · 内控全面失守',
    headline: '《重磅通报！内控合规值跌破 20 红线，全司业务紧急封存核查！》',
    stamp: '审计熔断',
    artwork: '/images/endings/end_audit_meltdown.webp',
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

  const isFailure = isFailureEnding(state.ending);
  const evalReport = !isFailure ? evaluateFinalRun(state) : null;
  const failMeta = isFailureEnding(state.ending)
    ? {
        ...FAILURE_META[state.ending],
        headline: FAILURE_META[state.ending].headline.replace(
          /Aethereal|何以美好/g,
          state.companyName || 'Aethereal',
        ),
      }
    : null;
  const chartData = state.history.map((h) => ({
    name: h.turn === 0 ? '开局' : `M${h.turn}`,
    现金: h.cash,
    净利: h.netProfit,
    考核: h.kpi,
    合规: h.compliance,
    士气: h.morale,
    口碑: h.reputation,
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
  const leaderboardModeMeta = LEADERBOARD_MODE_MAP[leaderboardMode];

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
        err instanceof Error ? err.message : '上传战绩失败，请稍后重试。',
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
                  ? `第 ${Math.max(1, Math.min(state.turn - 1, state.maxTurns))} 月 · 经营终结特刊`
                  : evalReport && evalReport.hiddenEndings.length > 0
                    ? '24 MONTHS COMPLETE · 通关评价 + 隐藏结局双达成'
                    : '24 MONTHS COMPLETE · 两年大通关终局结算'}
              </div>
              <h1 className="font-storybook text-xl font-black sm:text-2xl">
                {evalReport ? evalReport.ending.title : failMeta?.title}
              </h1>
            </div>
          </div>

          <ComicStamp
            text={evalReport ? evalReport.ending.stamp : failMeta?.stamp ?? '终局'}
            tone={isFailure ? 'red' : 'amber'}
            size="lg"
            animate
          />
        </div>

        <div className="space-y-5 bg-[#FAF3E0] p-5 sm:p-6">
          {/* Victory Hand-Drawn Octopath Ending Artwork + Dual Grade Review */}
          {evalReport ? (
            <>
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left: Octopath Ending Artwork */}
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#241810] shadow-[4px_4px_0px_#322318]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={evalReport.ending.artwork}
                    alt={evalReport.ending.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="border-t-2 border-[#C59449] bg-[#322318] px-4 py-3 text-[#FAF3E0]">
                    <div className="text-[11px] font-bold text-amber-300">
                      {evalReport.ending.subtitle}
                    </div>
                    <div className="font-storybook mt-0.5 text-sm font-black">
                      {evalReport.ending.headline}
                    </div>
                  </div>
                </div>
                <p className="mt-3 rounded-xl border-2 border-[#322318]/40 bg-[#F5EAD2] p-3.5 text-xs font-bold leading-relaxed text-[#322318]">
                  {evalReport.ending.epilogue}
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
                        运营管理评价（非财务 · S 级需最低 ≥85 且均分 ≥90）
                      </div>
                      <div className="font-storybook mt-1 text-base font-black text-[#322318]">
                        {evalReport.management.title}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-[#664F3B]">
                        四项非财务最低值：
                        <strong className="text-[#322318]">
                          {evalReport.minNonFinancialMetric} / 100
                        </strong>
                        （四项均分 {evalReport.management.score} 分）
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[11px]">
                        {[
                          ['内部考核', evalReport.nonFinancialBreakdown.kpi, 'text-[#22425D]'],
                          ['审计合规', evalReport.nonFinancialBreakdown.compliance, 'text-[#5B2C6F]'],
                          ['团队士气', evalReport.nonFinancialBreakdown.morale, 'text-[#9B2C2C]'],
                          ['市场口碑', evalReport.nonFinancialBreakdown.reputation, 'text-[#8B4A1B]'],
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
                        均分{evalReport.management.score}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2.5 rounded-xl bg-[#FAF3E0] p-3 text-xs font-bold leading-relaxed text-[#4B3626]">
                    “{evalReport.management.comment}”
                  </p>
                </div>

                {/* 2. Profit / Financial Evaluation */}
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[3px_3px_0px_#322318]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#664F3B]">
                        <TrendingUp className="h-4 w-4 text-[#D97724]" />
                        盈利财务评价（期末现金 + 待收应收账款 · S 级需 &gt;2200万）
                      </div>
                      <div className="font-storybook mt-1 text-base font-black text-[#322318]">
                        {evalReport.operation.title}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-[#664F3B]">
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
                      </div>
                    </div>
                    <div
                      className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 shadow-[2px_2px_0px_#322318] ${GRADE_STYLE[evalReport.operation.grade].bg} ${GRADE_STYLE[evalReport.operation.grade].border} ${GRADE_STYLE[evalReport.operation.grade].text}`}
                    >
                      <span className="font-octo-latin text-2xl font-black leading-none">
                        {evalReport.operation.grade}
                      </span>
                      <span className="text-[10px] font-black">
                        {evalReport.operation.score}分
                      </span>
                    </div>
                  </div>
                  <p className="mt-2.5 rounded-xl bg-[#FAF3E0] p-3 text-xs font-bold leading-relaxed text-[#4B3626]">
                    “{evalReport.operation.comment}”
                  </p>
                </div>
              </div>
            </div>
            {evalReport.hiddenEndings.length > 0 && (
              <div className="space-y-3 rounded-2xl border-2 border-[#63456B] bg-gradient-to-br from-[#F7F1F9] via-[#FAF3E0] to-[#F5E8D0] p-4 shadow-[4px_4px_0px_#322318]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#63456B]/30 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-[#63456B]" />
                    <span className="font-storybook text-base font-black text-[#3B2142]">
                      ✨ 同时达成神秘隐藏结局！（与通关评价结局双收录）
                    </span>
                  </div>
                  <span className="rounded-full border border-[#63456B] bg-[#63456B] px-3 py-0.5 text-[11px] font-black text-[#FAF3E0]">
                    隐藏结局 ×{evalReport.hiddenEndings.length}
                  </span>
                </div>

                <div
                  className={`grid gap-4 ${
                    evalReport.hiddenEndings.length > 1
                      ? 'lg:grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {evalReport.hiddenEndings.map((hidden) => (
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
                    alt={failMeta?.title ?? '淘汰结局'}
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
                    出局原因通告
                  </div>
                  <div className="font-storybook mt-1.5 text-lg font-black text-[#8C1D18]">
                    {failMeta?.title}
                  </div>
                  <p className="mt-2 text-sm font-bold leading-relaxed text-[#4B3626]">
                    {state.endingReason}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#322318]/40 bg-[#F5EAD2] p-4 shadow-[3px_3px_0px_#322318]">
                  <div className="text-xs font-black text-[#7A4B16]">
                    📜 维港终章纪实
                  </div>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed text-[#322318]">
                    {failMeta?.epilogue}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black text-[#5C4532]">
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      期末现金：{closingCash} 万
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      考核：{state.metrics.kpi}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      合规：{state.metrics.compliance}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      士气：{state.metrics.morale}
                    </span>
                    <span className="rounded-full border border-[#322318]/30 bg-white/80 px-2.5 py-0.5">
                      口碑：{state.metrics.reputation}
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
                  📈 24 个月经营指标演变折线图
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
                  四维管理指标（0–100）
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
                  现金与月净利曲线（万元）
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
                    <Line type="monotone" dataKey="考核" stroke="#3A637B" strokeWidth={2.4} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="合规" stroke="#6E4F7D" strokeWidth={2.4} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="士气" stroke="#B84B4B" strokeWidth={2.4} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="口碑" stroke="#D97724" strokeWidth={2.4} dot={{ r: 2.5 }} />
                  </LineChart>
                ) : (
                  <LineChart
                    data={chartData}
                    margin={{ top: 6, right: 18, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D3B8" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5C4532' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#5C4532' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF3E0',
                        border: '2px solid #322318',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="现金" stroke="#2E6B5E" strokeWidth={2.8} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="净利" stroke="#D97724" strokeWidth={2.2} dot={{ r: 2.5 }} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Career Summary Strip */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {[
              ['期末现金', `${closingCash} 万`],
              ['累计总营收', `${totalRev} 万`],
              ['累计净盈利', `${netProfitTotal >= 0 ? '+' : ''}${netProfitTotal} 万`],
              ['验收总项目', `${state.stats.completedProjects} 单`],
              ['公司最终规模', `${state.companyScaleTier} 档 (${activeHeadcount}人)`],
              ['未到账应收款', `${pendingReceivablesTotal} 万`],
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
                    📊 整体财务报表（全周期汇总）
                  </h2>
                </div>
                <span className="rounded-full border border-[#322318]/40 bg-[#F5EAD2] px-2.5 py-0.5 text-[10px] font-black text-[#5C4532]">
                  单位：万元
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* 现金流总览 */}
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#322318]/25 bg-[#FAF3E0] p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">期初现金</div>
                    <div className="font-black text-[#322318]">{openingCash}万</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">期末现金</div>
                    <div
                      className={`font-black ${
                        closingCash >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                      }`}
                    >
                      {closingCash}万
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">现金净变动</div>
                    <div
                      className={`font-black ${
                        netCashChange >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                      }`}
                    >
                      {netCashChange >= 0 ? '+' : ''}
                      {netCashChange}万
                    </div>
                  </div>
                </div>

                {/* 收入明细 */}
                <div className="rounded-xl border border-[#322318]/20 bg-[#F7FBF8] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between font-black text-[#1F5447]">
                    <span>一、累计营业收入</span>
                    <span>+{totalRev}万</span>
                  </div>
                  <div className="space-y-1 text-[11px] font-bold text-[#4B3626]">
                    <div className="flex justify-between">
                      <span>• 自研交付项目回款</span>
                      <span>+{inHouseRev}万</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 外包管理项目回款</span>
                      <span>+{outsourcedMgmtRev}万</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 人力外包驻场回款</span>
                      <span>+{staffOutsourcingRev}万</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 其他收入（化缘/补贴/奖励/事件）</span>
                      <span>+{otherAndEventRev}万</span>
                    </div>
                  </div>
                </div>

                {/* 支出明细 */}
                <div className="rounded-xl border border-[#322318]/20 bg-[#FDF7F4] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between font-black text-[#9B2C2C]">
                    <span>二、累计成本与运营支出</span>
                    <span>-{totalExp}万</span>
                  </div>
                  <div className="space-y-1 text-[11px] font-bold text-[#4B3626]">
                    <div className="flex justify-between">
                      <span>• 外包分包结算成本</span>
                      <span>-{subCostTotal}万</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 全员薪酬与年终奖</span>
                      <span>-{payrollTotal}万</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 房租、云资源与工位运维</span>
                      <span>-{overheadTotal}万</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 项目直投 / 团建福利 / 违约审计罚款</span>
                      <span>
                        -{roundMoney(directCostTotal + welfareTotal + fineTotal)}万
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>• 垫资、招聘培养、道具、科技与事件支出</span>
                      <span>-{otherOpsExp}万</span>
                    </div>
                  </div>
                </div>

                {/* 盈利与未收尾款 */}
                <div className="space-y-1 rounded-xl border border-[#322318]/30 bg-[#F5EAD2] p-2.5 text-[11px] font-bold text-[#322318]">
                  <div className="flex justify-between text-xs font-black">
                    <span>累计净盈利（综合净利率 {netMarginPct}%）</span>
                    <span
                      className={
                        netProfitTotal >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                      }
                    >
                      {netProfitTotal >= 0 ? '+' : ''}
                      {netProfitTotal}万
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5C4532]">
                    <span>期末在途应收账款（政府10%尾款 {pendingGovTotal}万 / 企业延期 {pendingEntTotal}万）</span>
                    <span className="font-black text-[#8B4A1B]">
                      {pendingReceivablesTotal}万
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5C4532]">
                    <span>交付战绩：验收 {state.stats.completedProjects} 单（自研 {state.stats.inHouseCompleted} / 外包 {state.stats.outsourcedMgmtCompleted} / 内部 {state.stats.internalProjectsCompleted}）</span>
                    <span className="text-[#9B2C2C]">
                      逾期/解约 {state.stats.failedOrOverdueProjects} 单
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
                    👥 整体人事报表（全周期汇总）
                  </h2>
                </div>
                <span className="rounded-full border border-[#322318]/40 bg-[#F5EAD2] px-2.5 py-0.5 text-[10px] font-black text-[#5C4532]">
                  编制 {activeHeadcount}/{state.maxHeadcount} 人
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* 期末人力概况 */}
                <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-[#322318]/25 bg-[#FAF3E0] p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">期末在职</div>
                    <div className="font-black text-[#322318]">{activeHeadcount}人</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">月薪总包</div>
                    <div className="font-black text-[#8B4A1B]">{totalMonthlyPayroll}万</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">平均能力</div>
                    <div className="font-black text-[#1F5447]">{avgEfficiency}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#7A614A]">管培占比</div>
                    <div
                      className={`font-black ${
                        traineeCount > activeHeadcount / 2
                          ? 'text-[#9B2C2C]'
                          : 'text-[#322318]'
                      }`}
                    >
                      {traineePct}% ({traineeCount}人)
                    </div>
                  </div>
                </div>

                {/* 全周期流动统计 */}
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {[
                    ['累计新招聘', `${state.stats.hiredCount} 人`, 'bg-[#EEF6F1] text-[#1F5447]'],
                    ['累计辞退优化', `${state.stats.firedCount} 人`, 'bg-[#FDF2EE] text-[#9B2C2C]'],
                    ['内部培养 FDE', `${state.stats.fdeCultivatedCount} 人 (现有${fdeCount})`, 'bg-[#FEF3DC] text-[#8A440B]'],
                    ['管培生转正', `${state.stats.traineesPromotedCount ?? 0} 人`, 'bg-[#EEF5F8] text-[#22425D]'],
                    ['被高薪挖角', `${state.stats.poachedCount} 人`, 'bg-[#F8F0F8] text-[#5B2C6F]'],
                    ['离职潮 / 中彩票', `${state.stats.attritionCount ?? 0} / ${state.stats.lotteryWinnersCount} 人`, 'bg-[#F5EAD2] text-[#5C4532]'],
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
                  <div className="font-black text-[#322318]">岗位分布</div>
                  <div className="flex flex-wrap gap-1">
                    {ALL_STAFF_ROLES.map((role) => {
                      const cnt = state.staff.filter((s) => s.role === role).length;
                      return (
                        <span
                          key={role}
                          className={`rounded-full border border-[#322318]/40 px-2 py-0.5 text-[10px] font-black ${STAFF_ROLE_META[role].badgeClass} ${
                            cnt === 0 ? 'opacity-45' : ''
                          }`}
                        >
                          {STAFF_ROLE_META[role].label}: {cnt}
                        </span>
                      );
                    })}
                  </div>
                  <div className="pt-1 font-black text-[#322318]">职级结构</div>
                  <div className="flex flex-wrap gap-1">
                    {tierOrder.map((tier) => {
                      const cnt = state.staff.filter((s) => s.tier === tier).length;
                      return (
                        <span
                          key={tier}
                          className={`rounded-full border border-[#322318]/35 px-2 py-0.5 text-[10px] font-black ${STAFF_TIER_META[tier].badgeClass} ${
                            cnt === 0 ? 'opacity-45' : ''
                          }`}
                        >
                          {STAFF_TIER_META[tier].label}: {cnt}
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
                        <th className="px-2.5 py-1.5">姓名</th>
                        <th className="px-2 py-1.5">岗位</th>
                        <th className="px-2 py-1.5">职级</th>
                        <th className="px-2 py-1.5 text-right">能力</th>
                        <th className="px-2.5 py-1.5 text-right">月薪</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#322318]/10 font-bold text-[#4B3626]">
                      {state.staff.map((m) => (
                        <tr key={m.id}>
                          <td className="px-2.5 py-1 font-black text-[#322318]">
                            {m.name}
                          </td>
                          <td className="px-2 py-1">{STAFF_ROLE_META[m.role].label}</td>
                          <td className="px-2 py-1">{STAFF_TIER_META[m.tier].label}</td>
                          <td className="px-2 py-1 text-right">{m.efficiency}</td>
                          <td className="px-2.5 py-1 text-right">{m.monthlySalary}万</td>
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
                    线上排行榜 · 上传本局战绩（{leaderboardModeMeta.icon} {leaderboardModeMeta.label} TOP 10）
                  </h3>
                </div>
                <span className="rounded-full border border-[#322318]/40 bg-white/85 px-2.5 py-0.5 text-[11px] font-black text-[#5C4532]">
                  最终现金资产：{evalReport.finalLiquidAssets} 万 · 经营 {evalReport.operation.grade} / 管理 {evalReport.management.grade}
                </span>
              </div>

              {state.usedDebug ? (
                <p className="mt-2.5 rounded-xl border border-[#9B2C2C]/40 bg-[#FDF2EE] px-3 py-2 text-xs font-bold text-[#9B2C2C]">
                  ⚠️ 本局使用过后台调试器修改数据，为保证榜单公平，无法上传至线上排行榜。
                </p>
              ) : submitStatus === 'DONE' && submitResult ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border-2 border-[#2E6B5E] bg-[#E7F4EE] px-3.5 py-2.5 text-xs font-black text-[#1D4E3E]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {submitResult.qualified && submitResult.rank
                      ? `恭喜上榜！当前位列【${leaderboardModeMeta.label}】第 ${submitResult.rank} 名！`
                      : `战绩已核验！本次未能进入【${leaderboardModeMeta.label}】前 10 名，欢迎再战！`}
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
                      查看【{leaderboardModeMeta.label}】榜单 →
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-2 rounded-xl border-2 border-[#322318]/60 bg-white px-3 py-1.5">
                    <span className="shrink-0 text-xs font-black text-[#6E5641]">
                      上榜公司名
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
                        上传中...
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" />
                        上传战绩冲击 TOP 10
                      </>
                    )}
                  </button>
                </div>
              )}

              {submitError && (
                <p className="mt-2 text-xs font-bold text-[#9B2C2C]">
                  上传失败：{submitError}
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
                  ? `新解锁 ${newlyUnlockedCount} 个结局，已同时收录至图鉴！`
                  : '新结局已收录至图鉴！'}
                （{unlockedEndingCount}/{totalEndingCount}）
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
                线上排行榜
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
                查看结局图鉴（{unlockedEndingCount}/{totalEndingCount}）
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="victorian-primary-btn px-9 py-3 text-base"
            >
              <RotateCcw className="h-5 w-5" />
              开启全新 24 个月征程（选择模式重开）
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
