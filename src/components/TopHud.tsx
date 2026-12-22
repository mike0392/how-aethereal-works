import { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  BookOpen,
  Bug,
  ChevronDown,
  ChevronUp,
  Cpu,
  Heart,
  Home,
  Music,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import {
  BGM_MOOD_META,
  type AudioPrefs,
  type BgmMood,
} from '../engine/audioEngine';
import {
  getBranchNodes,
  TECH_BRANCH_META,
  TECH_NODE_MAP,
} from '../data/techTree';
import type { GameAction } from '../engine/gameReducer';
import type { GameState, TurnPhase } from '../types/game';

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

const NORMAL_PHASE_STEPS: { id: TurnPhase; step: number; label: string }[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘' },
  { id: 'HR', step: 2, label: '人事调配' },
  { id: 'PROJECTS', step: 3, label: '项目运筹' },
  { id: 'EVENT', step: 4, label: '突发事件' },
  { id: 'EXEC_ACTION', step: 5, label: '领导行动' },
];

const TALENT_PHASE_STEPS: { id: TurnPhase; step: number; label: string }[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘' },
  { id: 'TALENT', step: 2, label: '运营天赋' },
  { id: 'HR', step: 3, label: '人事调配' },
  { id: 'PROJECTS', step: 4, label: '项目运筹' },
  { id: 'EVENT', step: 5, label: '突发事件' },
  { id: 'EXEC_ACTION', step: 6, label: '领导行动' },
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
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugAuthorized, setDebugAuthorized] = useState(false);
  const [debugAuthOpen, setDebugAuthOpen] = useState(false);
  const [debugPasswordInput, setDebugPasswordInput] = useState('');
  const [debugPasswordError, setDebugPasswordError] = useState('');
  const {
    metrics,
    turn,
    maxTurns,
    phase,
    auditRisks,
    negativeCashStreak,
    lowComplianceStreak = 0,
  } = state;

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
      setDebugPasswordError('管理员密码错误，无法打开后台调试器');
    }
  };

  const displayTurn = Math.min(turn, maxTurns);
  const fiscalYear = Math.ceil(displayTurn / 12);
  const monthInYear = ((displayTurn - 1) % 12) + 1;
  const monthsToQuarter = (3 - (displayTurn % 3)) % 3;
  const phaseSteps =
    state.gameMode === 'TALENT' ? TALENT_PHASE_STEPS : NORMAL_PHASE_STEPS;
  const currentPhaseIdx = phaseSteps.findIndex((p) => p.id === phase);
  const moodMeta = BGM_MOOD_META[currentMood];

  const handleReset = () => {
    if (
      window.confirm(
        `确定清空当前存档，重新开启「${state.companyName}」24 个月（2 财年）挑战吗？`,
      )
    ) {
      dispatch({ type: 'RESET_GAME', companyName: state.companyName });
    }
  };

  return (
    <header className="octo-hud sticky top-0 z-30 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-5">
        {/* Top Row: Espresso-Gold Branding, Calendar, Scale, Risks & Circular Brass Icon Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToTitle}
              className="flex items-center gap-2 rounded-full border border-[#C59449] bg-[#241810] px-3.5 py-1 text-[#FAF3E0] shadow-md transition hover:border-amber-300"
              title="返回标题首页（进度自动保存）"
            >
              <span className="font-storybook text-sm font-black tracking-[0.12em] text-amber-200">
                {state.companyName}
              </span>
              <span className="hidden text-[10px] font-bold tracking-[0.12em] text-amber-100/70 sm:inline">
                《何以美好》
              </span>
            </button>

            <div className="flex items-center gap-2 rounded-full border border-[#C59449]/45 bg-[#2A1C12]/90 px-3 py-1 text-xs font-extrabold text-[#FAF3E0]">
              <span className="rounded-full bg-[#D97724] px-2 py-0.5 text-[11px] font-black text-white">
                FY{fiscalYear} · {monthInYear}月
              </span>
              <span className="text-amber-100">
                第 {displayTurn}/{maxTurns} 回合
              </span>
              <span className="hidden text-amber-200/30 md:inline">|</span>
              <span className="hidden text-[11px] font-bold text-amber-300 md:inline">
                {monthsToQuarter === 0
                  ? '本月末：审计清算！'
                  : `距审计抽查：${monthsToQuarter} 月`}
              </span>
            </div>

            {/* Company Scale Tier Pill */}
            <div className="hidden items-center gap-1.5 rounded-full border border-[#C59449]/45 bg-[#2A1C12]/90 px-3 py-1 text-xs font-black text-amber-200 xl:flex">
              <span>
                🏛️ {state.companyScaleTier}档 · 人力 {state.staff.length}/{state.maxHeadcount} · 项目 {state.activeProjects.length}/{state.maxActiveProjects}
              </span>
            </div>

            {/* Audit Risk Counter */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black ${
                auditRisks.length >= 4
                  ? 'border-red-400 bg-red-950/85 text-red-200'
                  : auditRisks.length > 0
                    ? 'border-amber-400/75 bg-amber-950/75 text-amber-200'
                    : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200'
              }`}
              title="后台台账隐患队列将在季度/年度审计时翻牌清算；若当期零隐患通过抽查，奖励合规值 +5。"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>未闭环隐患：{auditRisks.length} 条</span>
            </div>
          </div>

          {/* Right Circular Brass-Rimmed Vector Controls */}
          <div className="flex items-center gap-1.5">
            {state.gameMode === 'TALENT' &&
              (() => {
                const branch = state.selectedTechBranch;
                const unlockedCnt = branch
                  ? getBranchNodes(branch).filter((n) =>
                      state.unlockedTechIds.includes(n.id),
                    ).length
                  : 0;
                const activeNode = state.activeTechResearch
                  ? TECH_NODE_MAP[state.activeTechResearch.techId]
                  : null;
                return (
                  <button
                    type="button"
                    onClick={onOpenTechTree}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black transition ${
                      activeNode
                        ? 'border-amber-300 bg-[#4A2E14] text-amber-100 hover:bg-[#5E3A19]'
                        : 'border-[#F2C96B] bg-[#D97724] text-white shadow-[0_0_10px_rgba(217,119,36,0.45)] hover:bg-[#C26519]'
                    }`}
                    title={
                      activeNode
                        ? `修炼中：${activeNode.name}（剩 ${state.activeTechResearch?.remainingMonths} 月）`
                        : branch
                          ? `点击打开「${TECH_BRANCH_META[branch].name}」运营天赋面板`
                          : '点击选择本局运营天赋路线'
                    }
                  >
                    <Cpu className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {activeNode
                        ? `修炼中 ${state.activeTechResearch?.remainingMonths}月`
                        : branch
                          ? `运营天赋 ${unlockedCnt}/10`
                          : '选运营天赋！'}
                    </span>
                  </button>
                );
              })()}

            <button
              type="button"
              onClick={onToggleBgm}
              className="flex items-center gap-1.5 rounded-full border border-[#C59449]/70 bg-[#2A1C12] px-2.5 py-1 text-[11px] font-bold text-[#FAF3E0] transition hover:border-amber-300"
              title={`切换背景音乐（当前情景：${moodMeta.label} · ${moodMeta.subtitle}）`}
            >
              <Music className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden md:inline">
                {audioPrefs.bgmEnabled ? moodMeta.label : 'BGM已静音'}
              </span>
              {audioPrefs.bgmEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-rose-300" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
              title={`音效开关（当前：${audioPrefs.sfxEnabled ? '开启' : '关闭'}）`}
            >
              <span className="text-[10px] font-black">
                {audioPrefs.sfxEnabled ? '声' : '静'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
              title="打开游戏说明手账"
            >
              <BookOpen className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
              title="返回标题首页"
            >
              <Home className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleDebug}
              className="brass-icon-btn flex h-8 items-center gap-0.5 px-2 text-xs font-black text-[#322318]"
              title={
                debugAuthorized
                  ? '展开/收起调试器'
                  : '输入管理员密码以打开后台调试器'
              }
            >
              <Bug className="h-3.5 w-3.5" />
              {debugOpen ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#322318] bg-[#9B2C2C] text-[#FAF3E0] shadow-[2px_2px_0px_#1a100a] transition hover:bg-[#B83232]"
              title="清空存档重新开局"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 6 Core Metrics Row */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {/* 1. Cash */}
          <div
            className={`octo-metric-card rounded-xl px-3 py-1.5 ${
              metrics.cash < 0
                ? 'border-red-400 ring-1 ring-red-500'
                : metrics.cash < 40
                  ? 'border-amber-400'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-[#EBD8B5]">
              <span className="flex items-center gap-1">
                <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                账面现金
              </span>
              {negativeCashStreak > 0 && (
                <span className="rounded-full bg-red-600 px-1.5 text-[10px] font-black text-white">
                  负债 {negativeCashStreak}/3
                </span>
              )}
            </div>
            <div
              className={`mt-0.5 text-base font-black tabular-nums ${
                metrics.cash < 0 ? 'text-red-400' : 'text-[#FAF3E0]'
              }`}
            >
              {metrics.cash}{' '}
              <span className="text-xs font-bold text-amber-200/80">万</span>
              {(state.pendingReceivables?.length ?? 0) > 0 && (
                <span
                  className="ml-1.5 rounded-full bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200"
                  title="企业单延期 1-3 个月的待收回款，到期自动入账"
                >
                  +待收
                  {Math.round(
                    state.pendingReceivables.reduce((s, r) => s + r.amount, 0),
                  )}
                  万
                </span>
              )}
            </div>
          </div>

          {/* 2. KPI */}
          <MetricGaugeCard
            icon={<Target className="h-3.5 w-3.5 text-sky-300" />}
            label="内部考核分"
            value={metrics.kpi}
            max={100}
            barClass={metrics.kpi < 60 ? 'bg-red-500' : 'bg-[#6495B8]'}
            warning={metrics.kpi < 60 ? '低于年底60线' : undefined}
            thresholdMark={60}
          />

          {/* 3. Compliance */}
          <MetricGaugeCard
            icon={<ShieldCheck className="h-3.5 w-3.5 text-purple-300" />}
            label="审计合规值"
            value={metrics.compliance}
            max={100}
            barClass={
              metrics.compliance < 20 || lowComplianceStreak > 0
                ? 'bg-red-500'
                : metrics.compliance < 35
                  ? 'bg-amber-500'
                  : 'bg-[#9476A8]'
            }
            warning={
              lowComplianceStreak > 0
                ? `红线预警 ${lowComplianceStreak}/2`
                : metrics.compliance < 20
                  ? '低于20! 连2月熔断'
                  : metrics.compliance < 35
                    ? '<20连两月熔断'
                    : undefined
            }
            thresholdMark={20}
          />

          {/* 4. Morale */}
          <MetricGaugeCard
            icon={<Heart className="h-3.5 w-3.5 text-rose-300" />}
            label="团队士气"
            value={metrics.morale}
            max={100}
            barClass={
              metrics.morale >= 90
                ? 'bg-emerald-400'
                : metrics.morale < 30
                  ? 'bg-red-500'
                  : 'bg-[#D97B73]'
            }
            warning={
              metrics.morale < 25
                ? '<20离职潮!'
                : metrics.morale >= 90
                  ? '✨ ≥90 免疫挖角离职'
                  : undefined
            }
            warningPositive={metrics.morale >= 90}
            thresholdMark={20}
          />

          {/* 5. Reputation */}
          <MetricGaugeCard
            icon={<Sparkles className="h-3.5 w-3.5 text-amber-300" />}
            label="市场口碑"
            value={metrics.reputation}
            max={100}
            barClass="bg-[#D99B26]"
          />

          {/* 6. Boss HP */}
          <MetricGaugeCard
            icon={<BatteryCharging className="h-3.5 w-3.5 text-emerald-300" />}
            label="领导精力 HP"
            value={metrics.bossHp}
            max={metrics.maxBossHp}
            barClass={metrics.bossHp <= 25 ? 'bg-red-500' : 'bg-[#5E9C76]'}
            warning={
              state.bossHospitalizedThisTurn
                ? '本月住院中'
                : metrics.bossHp <= 20
                  ? '谨防过劳!'
                  : undefined
            }
          />
        </div>

        {/* 5-Step Victorian Phase Pill Bar */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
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

            const pillClass = `flex min-w-[104px] flex-1 items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-black transition-all ${
              isCurrent
                ? 'border-[#FAF3E0] bg-gradient-to-r from-[#E68A2E] via-[#F2A640] to-[#D97724] text-[#FFFDF5] shadow-[0_0_12px_rgba(217,119,36,0.48)]'
                : isDone
                  ? 'border-emerald-400/50 bg-[#253C31] text-emerald-200'
                  : 'border-[#C59449]/25 bg-[#261910]/85 text-[#D2BA94]/60'
            } ${isTalentStep ? 'cursor-pointer hover:border-amber-300 hover:brightness-110' : ''}`;

            const inner = (
              <>
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border text-[10px] ${
                    isCurrent
                      ? 'border-[#FFFDF5] bg-[#322318] text-amber-200'
                      : isDone
                        ? 'border-emerald-300 bg-emerald-700 text-white'
                        : 'border-[#C59449]/35 bg-[#1B120B] text-amber-200/60'
                  }`}
                >
                  {isTalentStep && allBranchTechsUnlocked ? '✓' : item.step}
                </span>
                <span className="font-storybook truncate tracking-wider">
                  {isTalentStep && allBranchTechsUnlocked
                    ? '运营天赋·全满'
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
                      ? '本路线运营天赋已全部研发完成（回合中自动跳过，点击随时查看天赋树）'
                      : '点击查看当前运营天赋树'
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

        {/* Admin Password Prompt for Debugger */}
        {debugAuthOpen && !debugAuthorized && (
          <form
            onSubmit={handleDebugPasswordSubmit}
            className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C59449]/70 bg-[#1B120B] px-3.5 py-2.5 text-xs text-[#FAF3E0]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-black text-amber-300">
                🔐 后台调试器管理员验证
              </span>
              <input
                type="password"
                value={debugPasswordInput}
                onChange={(e) => {
                  setDebugPasswordInput(e.target.value);
                  if (debugPasswordError) setDebugPasswordError('');
                }}
                placeholder="请输入管理员密码"
                autoFocus
                className="w-44 rounded-lg border border-[#C59449]/60 bg-[#2C1E14] px-2.5 py-1 text-xs font-bold text-[#FAF3E0] placeholder-amber-200/45 outline-none focus:border-amber-300"
              />
              <button
                type="submit"
                className="rounded-full border border-amber-300 bg-[#D97724] px-3 py-1 font-black text-white hover:bg-[#C26519] cursor-pointer"
              >
                验证进入
              </button>
              <button
                type="button"
                onClick={() => {
                  setDebugAuthOpen(false);
                  setDebugPasswordInput('');
                  setDebugPasswordError('');
                }}
                className="rounded-full border border-[#C59449]/40 bg-[#2C1E14] px-2.5 py-1 font-bold text-amber-200/80 hover:bg-[#3E2A1C] cursor-pointer"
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
          <div className="mt-2.5 rounded-xl border border-[#C59449]/60 bg-[#1B120B] p-3 text-xs text-[#FAF3E0]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C59449]/30 pb-2">
              <span className="font-black text-amber-300">
                🛠️ 桌游后台调试器（Inspect & Quick Patch）
              </span>
              <span className="text-[11px] text-amber-100/70">
                阶段：{phase} | 人力：{state.staff.length}/{state.maxHeadcount} | 项目：
                {state.activeProjects.length}/{state.maxActiveProjects} | 下月行动上限：
                {state.execActionsLimitNextTurn}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: '+100万现金', patch: { cashDelta: 100 } },
                { label: '-100万现金', patch: { cashDelta: -100 } },
                { label: '+15 考核分', patch: { kpiDelta: 15 } },
                { label: '+15 市场口碑', patch: { reputationDelta: 15 } },
                { label: '+15 士气', patch: { moraleDelta: 15 } },
                { label: '-20 合规值', patch: { complianceDelta: -20 } },
                { label: '回满精力', patch: { bossHpSet: metrics.maxBossHp } },
                { label: '+1 测试隐患', patch: { addSampleRisk: true } },
                { label: '清空隐患', patch: { clearAllRisks: true } },
                { label: '跳至第4月(复活节)', patch: { jumpToTurn: 4 } },
                { label: '跳至第12月(圣诞/年审)', patch: { jumpToTurn: 12 } },
                { label: '跳至第24月(终局)', patch: { jumpToTurn: 24 } },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => dispatch({ type: 'DEBUG_PATCH', ...btn.patch })}
                  className="rounded-full border border-[#C59449]/50 bg-[#2C1E14] px-2.5 py-1 font-bold text-amber-100 hover:bg-[#3E2A1C]"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {auditRisks.length > 0 && (
              <div className="mt-2 rounded-lg bg-[#271A11] p-2">
                <div className="mb-1 text-[11px] font-bold text-amber-300">
                  后台隐藏台账隐患队列：
                </div>
                <ul className="space-y-0.5 text-[11px] text-amber-100/80">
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
  max,
  barClass,
  warning,
  warningPositive,
  thresholdMark,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  max: number;
  barClass: string;
  warning?: string;
  warningPositive?: boolean;
  thresholdMark?: number;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="octo-metric-card rounded-xl px-3 py-1.5">
      <div className="flex items-center justify-between text-[11px] font-bold text-[#EBD8B5]">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="font-black text-[#FAF3E0] tabular-nums">
          {value}/{max}
        </span>
      </div>
      <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full border border-[#C59449]/35 bg-[#1B120B]">
        <div
          className={`h-full transition-all duration-300 ${barClass}`}
          style={{ width: `${pct}%` }}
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
        <div
          className={`mt-0.5 text-[10px] font-black ${
            warningPositive ? 'text-emerald-300' : 'text-red-400'
          }`}
        >
          {warning}
        </div>
      )}
    </div>
  );
}
