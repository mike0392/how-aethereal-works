import { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Bug,
  ChevronDown,
  ChevronUp,
  Heart,
  Home,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react';
import type { GameAction } from '../engine/gameReducer';
import type { GameState, TurnPhase } from '../types/game';

interface TopHudProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  onBackToTitle: () => void;
}

const PHASE_STEPS: { id: TurnPhase; step: number; label: string }[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘' },
  { id: 'HR', step: 2, label: '人事调配' },
  { id: 'PROJECTS', step: 3, label: '项目运筹' },
  { id: 'EVENT', step: 4, label: '突发风控' },
  { id: 'EXEC_ACTION', step: 5, label: '老板行动' },
];

export function TopHud({ state, dispatch, onBackToTitle }: TopHudProps) {
  const [debugOpen, setDebugOpen] = useState(false);
  const { metrics, turn, maxTurns, phase, auditRisks, negativeCashStreak } = state;

  const displayTurn = Math.min(turn, maxTurns);
  const fiscalYear = Math.ceil(displayTurn / 12);
  const monthInYear = ((displayTurn - 1) % 12) + 1;
  const monthsToQuarter = (3 - (displayTurn % 3)) % 3;

  const currentPhaseIdx = PHASE_STEPS.findIndex((p) => p.id === phase);

  const handleReset = () => {
    if (window.confirm('确定清空当前存档，重新开启《何以美好》24 个月（2 财年）挑战吗？')) {
      dispatch({ type: 'RESET_GAME' });
    }
  };

  return (
    <header className="octo-hud sticky top-0 z-30 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-5">
        {/* Top Row: Octopath Gold Branding, Calendar, Risk Counter, Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToTitle}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-amber-400/60 bg-gradient-to-r from-[#1d2740] to-[#111829] px-3 py-1 text-amber-200 shadow-md transition hover:border-amber-300"
              title="返回标题首页（当前进度已自动保存）"
            >
              <span className="font-octo-serif text-sm font-black tracking-[0.16em] text-amber-200">
                《何以美好》
              </span>
              <span className="font-octo-latin hidden text-[10px] font-bold tracking-[0.18em] text-amber-100/70 sm:inline">
                HOW AETHEREAL WORKS
              </span>
            </button>

            <div className="flex items-center gap-2 rounded-md border border-amber-300/35 bg-[#162036]/90 px-2.5 py-1 text-xs font-extrabold text-amber-50">
              <span className="rounded bg-amber-300 px-1.5 py-0.5 text-zinc-950">
                FY{fiscalYear} · {monthInYear}月
              </span>
              <span className="text-amber-100/90">
                第 {displayTurn} / {maxTurns} 回合
              </span>
              <span className="hidden text-amber-200/30 md:inline">|</span>
              <span className="hidden text-[11px] font-bold text-amber-300/90 md:inline">
                {monthsToQuarter === 0
                  ? '本月月末：审计清算！'
                  : `距下次审计抽查：${monthsToQuarter} 回合`}
              </span>
            </div>

            {/* Company Scale & Headcount Pill */}
            <div className="hidden items-center gap-1.5 rounded-md border border-amber-300/35 bg-[#162036]/90 px-2.5 py-1 text-xs font-black text-amber-200 xl:flex">
              <span>
                🏢 {state.companyScaleTier}档 · {state.staff.length}/{state.maxHeadcount}人
              </span>
            </div>

            {/* Audit Risk Counter */}
            <div
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-black ${
                auditRisks.length >= 4
                  ? 'border-red-400 bg-red-950/85 text-red-200'
                  : auditRisks.length > 0
                    ? 'border-amber-400/70 bg-amber-950/75 text-amber-200'
                    : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200'
              }`}
              title="后台台账隐患队列将在季度/年度审计时翻牌清算，空闲 PMO/SEC 可自动排查闭环。"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>未闭环隐患：{auditRisks.length} 条</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden items-center gap-1 text-[11px] font-bold text-amber-200/60 lg:inline-flex">
              <Save className="h-3.5 w-3.5" />
              已存档
            </span>
            <button
              type="button"
              onClick={onBackToTitle}
              className="flex cursor-pointer items-center gap-1 rounded border border-amber-300/40 bg-[#1a243b] px-2 py-1 text-xs font-bold text-amber-100 hover:border-amber-300 hover:bg-[#23314f]"
            >
              <Home className="h-3.5 w-3.5" />
              首页
            </button>
            <button
              type="button"
              onClick={() => setDebugOpen((v) => !v)}
              className="flex cursor-pointer items-center gap-1 rounded border border-amber-300/40 bg-[#1a243b] px-2 py-1 text-xs font-bold text-amber-100 hover:border-amber-300 hover:bg-[#23314f]"
            >
              <Bug className="h-3.5 w-3.5" />
              调试器
              {debugOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex cursor-pointer items-center gap-1 rounded border border-rose-400/50 bg-rose-950/70 px-2 py-1 text-xs font-bold text-rose-100 hover:bg-rose-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重开
            </button>
          </div>
        </div>

        {/* 6 Core Metrics Row — Octopath II Dark-Gold Jewel Gauges */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {/* 1. Cash */}
          <div
            className={`octo-metric-card rounded-md px-2.5 py-1.5 ${
              metrics.cash < 0
                ? 'border-red-400 ring-1 ring-red-500'
                : metrics.cash < 40
                  ? 'border-amber-400'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-100/75">
              <span className="flex items-center gap-1">
                <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                账面现金
              </span>
              {negativeCashStreak > 0 && (
                <span className="rounded bg-red-600 px-1 text-[10px] font-black text-white">
                  负债 {negativeCashStreak}/3
                </span>
              )}
            </div>
            <div
              className={`mt-0.5 text-base font-black tabular-nums ${
                metrics.cash < 0 ? 'text-red-400' : 'text-amber-50'
              }`}
            >
              {metrics.cash} <span className="text-xs font-bold text-amber-200/80">万</span>
            </div>
          </div>

          {/* 2. KPI */}
          <MetricGaugeCard
            icon={<Target className="h-3.5 w-3.5 text-sky-400" />}
            label="内部考核分"
            value={metrics.kpi}
            barClass={metrics.kpi < 60 ? 'bg-red-500' : 'bg-sky-400'}
            warning={metrics.kpi < 60 ? '低于年底60线' : undefined}
            thresholdMark={60}
          />

          {/* 3. Compliance */}
          <MetricGaugeCard
            icon={<ShieldCheck className="h-3.5 w-3.5 text-violet-400" />}
            label="审计合规值"
            value={metrics.compliance}
            barClass={metrics.compliance < 35 ? 'bg-red-500' : 'bg-violet-400'}
            warning={metrics.compliance < 35 ? '<20即熔断!' : undefined}
            thresholdMark={20}
          />

          {/* 4. Morale */}
          <MetricGaugeCard
            icon={<Heart className="h-3.5 w-3.5 text-rose-400" />}
            label="团队士气"
            value={metrics.morale}
            barClass={metrics.morale < 30 ? 'bg-red-500' : 'bg-rose-400'}
            warning={metrics.morale < 25 ? '<20离职潮!' : undefined}
            thresholdMark={20}
          />

          {/* 5. Reputation */}
          <MetricGaugeCard
            icon={<Sparkles className="h-3.5 w-3.5 text-amber-400" />}
            label="市场口碑"
            value={metrics.reputation}
            barClass="bg-amber-400"
          />

          {/* 6. Boss HP */}
          <MetricGaugeCard
            icon={<BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />}
            label="老板精力 HP"
            value={metrics.bossHp}
            barClass={metrics.bossHp <= 25 ? 'bg-red-500' : 'bg-emerald-400'}
            warning={
              state.bossHospitalizedThisTurn
                ? '本月住院中'
                : metrics.bossHp <= 20
                  ? '谨防过劳!'
                  : undefined
            }
          />
        </div>

        {/* 5-Step Octopath Chronicle Phase Bar */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {PHASE_STEPS.map((item, idx) => {
            const isCurrent = item.id === phase;
            const isDone = idx < currentPhaseIdx;
            return (
              <div
                key={item.id}
                className={`flex min-w-[104px] flex-1 items-center justify-center gap-1.5 rounded border px-2 py-1 text-xs font-black transition-all ${
                  isCurrent
                    ? 'border-amber-200 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-zinc-950 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                    : isDone
                      ? 'border-emerald-400/50 bg-emerald-950/65 text-emerald-200'
                      : 'border-amber-200/20 bg-[#141d31]/80 text-amber-100/45'
                }`}
              >
                <span
                  className={`flex h-4 w-4 rotate-45 items-center justify-center border text-[9px] ${
                    isCurrent
                      ? 'border-zinc-900 bg-zinc-900 text-amber-300'
                      : isDone
                        ? 'border-emerald-300 bg-emerald-600 text-white'
                        : 'border-amber-200/30 bg-[#0d1424] text-amber-200/60'
                  }`}
                >
                  <span className="-rotate-45">{item.step}</span>
                </span>
                <span className="font-octo-serif truncate tracking-wider">{item.label}</span>
              </div>
            );
          })}
        </div>

        {/* Collapsible Debugger Drawer */}
        {debugOpen && (
          <div className="mt-2.5 rounded-md border border-amber-400/50 bg-[#0a101d] p-3 text-xs text-zinc-100">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-700 pb-2">
              <span className="font-black text-amber-300">
                🛠️ 桌游后台调试器（Inspect & Quick Patch）
              </span>
              <span className="text-[11px] text-zinc-400">
                当前阶段：{phase} | 在职：{state.staff.length}/{state.maxHeadcount} | 在建项目：
                {state.activeProjects.length}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', cashDelta: 100 })}
                className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 font-bold hover:bg-zinc-700"
              >
                +100万现金
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', cashDelta: -100 })}
                className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 font-bold hover:bg-zinc-700"
              >
                -100万现金
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', kpiDelta: 15 })}
                className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 font-bold hover:bg-zinc-700"
              >
                +15 考核分
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', reputationDelta: 15 })}
                className="rounded border border-amber-500/60 bg-amber-950/60 px-2 py-1 font-bold text-amber-200 hover:bg-amber-900"
              >
                +15 市场口碑
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', complianceDelta: -20 })}
                className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 font-bold hover:bg-zinc-700"
              >
                -20 合规值
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', bossHpSet: 100 })}
                className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 font-bold hover:bg-zinc-700"
              >
                回满老板HP
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', addSampleRisk: true })}
                className="rounded border border-amber-500/60 bg-amber-950/60 px-2 py-1 font-bold text-amber-200 hover:bg-amber-900"
              >
                +1 测试隐患
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', clearAllRisks: true })}
                className="rounded border border-emerald-500/60 bg-emerald-950/60 px-2 py-1 font-bold text-emerald-200 hover:bg-emerald-900"
              >
                清空隐患队列
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', jumpToTurn: 3 })}
                className="rounded border border-violet-500/60 bg-violet-950/60 px-2 py-1 font-bold text-violet-200 hover:bg-violet-900"
              >
                跳至第3月(季审)
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', jumpToTurn: 12 })}
                className="rounded border border-violet-500/60 bg-violet-950/60 px-2 py-1 font-bold text-violet-200 hover:bg-violet-900"
              >
                跳至第12月(年审)
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEBUG_PATCH', jumpToTurn: 24 })}
                className="rounded border border-cyan-500/60 bg-cyan-950/60 px-2 py-1 font-bold text-cyan-200 hover:bg-cyan-900"
              >
                跳至第24月(终局)
              </button>
            </div>

            {auditRisks.length > 0 && (
              <div className="mt-2 rounded bg-zinc-800/80 p-2">
                <div className="mb-1 text-[11px] font-bold text-amber-300">
                  后台隐藏台账隐患队列（前台默认保密）：
                </div>
                <ul className="space-y-0.5 text-[11px] text-zinc-300">
                  {auditRisks.map((r) => (
                    <li key={r.id}>
                      [{r.severity}] {r.title}（来源：{r.source}，M{r.createdTurn}）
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

function MetricGaugeCard({
  icon,
  label,
  value,
  barClass,
  warning,
  thresholdMark,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  barClass: string;
  warning?: string;
  thresholdMark?: number;
}) {
  return (
    <div className="octo-metric-card rounded-md px-2.5 py-1.5">
      <div className="flex items-center justify-between text-[11px] font-bold text-amber-100/75">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="font-black text-amber-50 tabular-nums">{value}/100</span>
      </div>
      <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full border border-amber-200/30 bg-[#0a0f1c]">
        <div
          className={`h-full transition-all duration-300 ${barClass}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
        {thresholdMark !== undefined && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-200/90"
            style={{ left: `${thresholdMark}%` }}
            title={`警戒线 ${thresholdMark}`}
          />
        )}
      </div>
      {warning && (
        <div className="mt-0.5 text-[10px] font-black text-red-400">{warning}</div>
      )}
    </div>
  );
}
