import { useState } from 'react';
import {
  Award,
  BarChart3,
  Crown,
  RotateCcw,
  Skull,
  TrendingUp,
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
import { evaluateFinalRun } from '../data/endings';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
import type { EndingType, EvaluationGrade, GameState } from '../types/game';
import { ComicStamp } from './ComicVisuals';

interface EndingModalProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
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
  { title: string; headline: string; stamp: string }
> = {
  BANKRUPT: {
    title: '资金链断裂 · 宣告破产',
    headline: '《突发！何以美好 IT 子公司现金连续三月赤字，正式启动清算！》',
    stamp: '资金断裂',
  },
  KPI_DISMISSED: {
    title: '年度考核未达标 · 就地免职',
    headline: '《集团人事快报：因财年末内部考核未及 60 分，子公司总经理即刻调离！》',
    stamp: '考核免职',
  },
  AUDIT_MELTDOWN: {
    title: '审计合规熔断 · 停业调查',
    headline: '《重磅通报！内控合规值跌破 20 红线，全司业务紧急封存核查！》',
    stamp: '审计熔断',
  },
};

function isFailureEnding(
  e: EndingType,
): e is 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN' {
  return e === 'BANKRUPT' || e === 'KPI_DISMISSED' || e === 'AUDIT_MELTDOWN';
}

export function EndingModal({ state, dispatch }: EndingModalProps) {
  const [chartTab, setChartTab] = useState<'METRICS' | 'CASH'>('METRICS');

  if (!state.ending) return null;

  const isFailure = isFailureEnding(state.ending);
  const evalReport = !isFailure ? evaluateFinalRun(state) : null;
  const failMeta = isFailureEnding(state.ending)
    ? {
        ...FAILURE_META[state.ending],
        headline: FAILURE_META[state.ending].headline.replace(
          /何以美好/g,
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

  const handleRestart = () => {
    audioEngine.playSfx('click');
    dispatch({ type: 'RESET_GAME' });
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
                  ? `第 ${Math.min(state.turn - 1, state.maxTurns)} 月 · 经营终结特刊`
                  : evalReport?.ending.isHidden
                    ? 'SECRET ENDING UNLOCKED · 隐藏结局触发'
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
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left: Octopath Ending Artwork */}
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#241810] shadow-[4px_4px_0px_#322318]">
                  <img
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
                        运营管理评价（非财务 · S 级需四项全 ≥90）
                      </div>
                      <div className="font-storybook mt-1 text-base font-black text-[#322318]">
                        {evalReport.management.title}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-[#664F3B]">
                        四项非财务最低值：
                        <strong className="text-[#322318]">
                          {evalReport.minNonFinancialMetric} / 100
                        </strong>
                        （考核 {state.metrics.kpi} · 合规 {state.metrics.compliance} · 士气{' '}
                        {state.metrics.morale} · 口碑 {state.metrics.reputation}）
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
                        盈利财务评价（财务 · S 级需最终盈利 &gt;2000万）
                      </div>
                      <div className="font-storybook mt-1 text-base font-black text-[#322318]">
                        {evalReport.operation.title}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-[#664F3B]">
                        最终累计盈利：
                        <strong
                          className={
                            evalReport.finalNetProfit > 2000
                              ? 'text-[#1F5447]'
                              : 'text-[#8B4A1B]'
                          }
                        >
                          {evalReport.finalNetProfit >= 0 ? '+' : ''}
                          {evalReport.finalNetProfit} 万
                        </strong>
                        （S&gt;2000万 / A&gt;1500万 / B&gt;1000万 / C&gt;500万 / D≤500万）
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
          ) : (
            <div className="rounded-2xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-5">
              <div className="font-storybook text-lg font-black text-[#8C1D18]">
                {failMeta?.headline}
              </div>
              <p className="mt-2 text-sm font-bold leading-relaxed text-[#4B3626]">
                {state.endingReason}
              </p>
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
              ['期末现金', `${state.metrics.cash} 万`],
              ['累计总营收', `${state.stats.totalRevenue} 万`],
              ['验收总项目', `${state.stats.completedProjects} 单`],
              ['公司最终规模', `${state.companyScaleTier} 档 (${state.staff.length}人)`],
              ['自研 / 外包完工', `${state.stats.inHouseCompleted} / ${state.stats.outsourcedMgmtCompleted}`],
              ['被挖角 / 中彩票', `${state.stats.poachedCount} / ${state.stats.lotteryWinnersCount} 人`],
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

          {/* Restart CTA */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={handleRestart}
              className="victorian-primary-btn px-9 py-3 text-base"
            >
              <RotateCcw className="h-5 w-5" />
              开启全新 24 个月征程（冲刺其他结局！）
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
