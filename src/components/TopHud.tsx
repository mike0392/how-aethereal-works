import { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  BookOpen,
  Bug,
  Heart,
  Home,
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
import { getBranchNodes } from '../data/techTree';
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
  { id: 'SETTLEMENT', step: 1, label: '月结' },
  { id: 'HR', step: 2, label: '人事' },
  { id: 'PROJECTS', step: 3, label: '项目' },
  { id: 'EVENT', step: 4, label: '事件' },
  { id: 'EXEC_ACTION', step: 5, label: '行动' },
];

const TALENT_PHASE_STEPS: { id: TurnPhase; step: number; label: string }[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结' },
  { id: 'TALENT', step: 2, label: '天赋' },
  { id: 'HR', step: 3, label: '人事' },
  { id: 'PROJECTS', step: 4, label: '项目' },
  { id: 'EVENT', step: 5, label: '事件' },
  { id: 'EXEC_ACTION', step: 6, label: '行动' },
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

  const displayTurn = Math.min(turn, maxTurns);
  const fiscalYear = Math.ceil(displayTurn / 12);
  const monthInYear = ((displayTurn - 1) % 12) + 1;
  const phaseSteps =
    state.gameMode === 'TALENT' ? TALENT_PHASE_STEPS : NORMAL_PHASE_STEPS;
  const currentPhaseIdx = phaseSteps.findIndex((p) => p.id === phase);
  const moodMeta = BGM_MOOD_META[currentMood];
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
        {/* Row 1: Compact Month + Risk Pill & Minimal Icon Controls */}
        <div className="flex items-center justify-between gap-2 pb-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {/* Month Pill */}
            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#C59449]/55 bg-[#2A1C12]/95 px-2.5 py-0.5 text-[11px] font-black text-[#FAF3E0]">
              <span className="rounded-full bg-[#D97724] px-1.5 py-0.2 text-[10px] text-white">
                FY{fiscalYear}·{monthInYear}月
              </span>
              <span className="tabular-nums text-amber-100/90">
                {displayTurn}/{maxTurns}
              </span>
            </div>

            {/* Audit Risk Pill */}
            <div
              className={`flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-black ${
                auditRisks.length >= 4
                  ? 'border-red-400 bg-red-950/85 text-red-200'
                  : auditRisks.length > 0
                    ? 'border-amber-400/75 bg-amber-950/75 text-amber-200'
                    : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200'
              }`}
              title="未闭环台账隐患数（季末/年末抽查清算）"
            >
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span className="tabular-nums">隐患 {auditRisks.length}</span>
            </div>
          </div>

          {/* Minimal Circular Brass Icons: Guide, Sound, Home (+ discreet Admin Debug) */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenGuide}
              className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
              title="游戏手账说明"
              aria-label="游戏手账说明"
            >
              <BookOpen className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
              title={
                soundOn
                  ? `关闭声音（当前：${moodMeta.label}）`
                  : '开启音乐与音效'
              }
              aria-label="声音开关"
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
              title="回到主页（进度自动保存）"
              aria-label="回到主页"
            >
              <Home className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleDebug}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C59449]/40 bg-[#2A1C12]/80 text-amber-200/70 transition hover:border-amber-300 hover:text-amber-200"
              title="管理员调试器"
              aria-label="管理员调试器"
            >
              <Bug className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Row 2: Ultra-Compact 6 Metrics (Mobile 3×2 / Desktop 6×1; HP & Reputation numeric-only, no bars) */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {/* 1. Cash */}
          <div
            className={`octo-metric-card flex flex-col justify-center rounded-lg px-2 py-1 ${
              metrics.cash < 0
                ? 'border-red-400 ring-1 ring-red-500'
                : metrics.cash < 40
                  ? 'border-amber-400'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-[#EBD8B5]">
              <span className="flex items-center gap-0.5">
                <Wallet className="h-3 w-3 text-emerald-400" />
                现金
              </span>
              {negativeCashStreak > 0 ? (
                <span className="rounded bg-red-600 px-1 text-[9px] font-black text-white">
                  负{negativeCashStreak}/3
                </span>
              ) : pendingRecTotal > 0 ? (
                <span
                  className="text-[9px] font-bold text-amber-300"
                  title="在途应收账款"
                >
                  +{pendingRecTotal}
                </span>
              ) : null}
            </div>
            <div
              className={`text-xs font-black leading-tight tabular-nums sm:text-sm ${
                metrics.cash < 0 ? 'text-red-400' : 'text-[#FAF3E0]'
              }`}
            >
              {metrics.cash}
              <span className="ml-0.5 text-[10px] font-bold text-amber-200/80">
                万
              </span>
            </div>
          </div>

          {/* 2. KPI (with slim bar) */}
          <CompactBarMetric
            icon={<Target className="h-3 w-3 text-sky-300" />}
            label="考核"
            value={metrics.kpi}
            barClass={metrics.kpi < 60 ? 'bg-red-500' : 'bg-[#6495B8]'}
            thresholdMark={60}
            danger={metrics.kpi < 60}
          />

          {/* 3. Compliance (with slim bar) */}
          <CompactBarMetric
            icon={<ShieldCheck className="h-3 w-3 text-purple-300" />}
            label="合规"
            value={metrics.compliance}
            barClass={
              metrics.compliance < 20 || lowComplianceStreak > 0
                ? 'bg-red-500'
                : metrics.compliance < 35
                  ? 'bg-amber-500'
                  : 'bg-[#9476A8]'
            }
            thresholdMark={20}
            badge={
              lowComplianceStreak > 0 ? `险${lowComplianceStreak}/2` : undefined
            }
            danger={metrics.compliance < 20 || lowComplianceStreak > 0}
          />

          {/* 4. Morale (with slim bar) */}
          <CompactBarMetric
            icon={<Heart className="h-3 w-3 text-rose-300" />}
            label="士气"
            value={metrics.morale}
            barClass={
              metrics.morale >= 90
                ? 'bg-emerald-400'
                : metrics.morale < 30
                  ? 'bg-red-500'
                  : 'bg-[#D97B73]'
            }
            thresholdMark={20}
            badge={metrics.morale >= 90 ? '稳' : undefined}
            badgePositive
            danger={metrics.morale < 25}
          />

          {/* 5. Reputation (Numeric ONLY — no bar) */}
          <div className="octo-metric-card flex flex-col justify-center rounded-lg px-2 py-1">
            <div className="flex items-center gap-0.5 text-[10px] font-bold text-[#EBD8B5]">
              <Sparkles className="h-3 w-3 text-amber-300" />
              <span>口碑</span>
            </div>
            <div className="text-xs font-black leading-tight tabular-nums text-amber-200 sm:text-sm">
              {metrics.reputation}
            </div>
          </div>

          {/* 6. Boss HP (Numeric ONLY — no bar) */}
          <div
            className={`octo-metric-card flex flex-col justify-center rounded-lg px-2 py-1 ${
              state.bossHospitalizedThisTurn ? 'border-red-400' : ''
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-[#EBD8B5]">
              <span className="flex items-center gap-0.5">
                <BatteryCharging className="h-3 w-3 text-emerald-300" />
                精力
              </span>
              {state.bossHospitalizedThisTurn && (
                <span className="rounded bg-red-600 px-1 text-[9px] font-black text-white">
                  住院
                </span>
              )}
            </div>
            <div
              className={`text-xs font-black leading-tight tabular-nums sm:text-sm ${
                metrics.bossHp <= 25 ? 'text-red-400' : 'text-emerald-200'
              }`}
            >
              {metrics.bossHp}
              <span className="text-[10px] font-bold text-amber-200/70">
                /{metrics.maxBossHp}
              </span>
            </div>
          </div>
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
                <span className="font-storybook truncate">
                  {isTalentStep && allBranchTechsUnlocked ? '天赋·满' : item.label}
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

function CompactBarMetric({
  icon,
  label,
  value,
  barClass,
  thresholdMark,
  badge,
  badgePositive,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  barClass: string;
  thresholdMark?: number;
  badge?: string;
  badgePositive?: boolean;
  danger?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="octo-metric-card flex flex-col justify-center rounded-lg px-2 py-1">
      <div className="flex items-center justify-between text-[10px] font-bold text-[#EBD8B5]">
        <span className="flex items-center gap-0.5">
          {icon}
          {label}
        </span>
        <span className="flex items-center gap-1">
          {badge && (
            <span
              className={`rounded px-1 text-[8px] font-black ${
                badgePositive
                  ? 'bg-emerald-700 text-emerald-100'
                  : 'bg-red-600 text-white'
              }`}
            >
              {badge}
            </span>
          )}
          <span
            className={`font-black tabular-nums ${
              danger ? 'text-red-400' : 'text-[#FAF3E0]'
            }`}
          >
            {value}
          </span>
        </span>
      </div>
      <div className="relative mt-1 h-1.5 w-full overflow-hidden rounded-full border border-[#C59449]/35 bg-[#1B120B]">
        <div
          className={`h-full transition-all duration-300 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
        {thresholdMark !== undefined && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-200/90"
            style={{ left: `${thresholdMark}%` }}
          />
        )}
      </div>
    </div>
  );
}
