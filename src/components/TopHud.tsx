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

const NORMAL_PHASE_STEPS: {
  id: TurnPhase;
  step: number;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘', shortLabel: '月结' },
  { id: 'HR', step: 2, label: '人事调配', shortLabel: '人事' },
  { id: 'PROJECTS', step: 3, label: '项目运筹', shortLabel: '项目' },
  { id: 'EVENT', step: 4, label: '突发事件', shortLabel: '事件' },
  { id: 'EXEC_ACTION', step: 5, label: '领导行动', shortLabel: '行动' },
];

const TALENT_PHASE_STEPS: {
  id: TurnPhase;
  step: number;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'SETTLEMENT', step: 1, label: '月结复盘', shortLabel: '月结' },
  { id: 'TALENT', step: 2, label: '运营天赋', shortLabel: '天赋' },
  { id: 'HR', step: 3, label: '人事调配', shortLabel: '人事' },
  { id: 'PROJECTS', step: 4, label: '项目运筹', shortLabel: '项目' },
  { id: 'EVENT', step: 5, label: '突发事件', shortLabel: '事件' },
  { id: 'EXEC_ACTION', step: 6, label: '领导行动', shortLabel: '行动' },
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
        {/* Row 1: Compact Month + Audit Risk Pill & Minimal Icon Controls */}
        <div className="flex items-center justify-between gap-2 pb-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {/* Month Pill */}
            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#C59449]/55 bg-[#2A1C12]/95 px-2.5 py-0.5 text-[11px] font-black text-[#FAF3E0]">
              <span className="rounded-full bg-[#D97724] px-1.5 py-0.2 text-[10px] text-white">
                FY{fiscalYear}·{monthInYear}月
              </span>
              <span className="tabular-nums text-amber-100/90">
                <span className="hidden sm:inline">第 </span>
                {displayTurn}/{maxTurns}
                <span className="hidden sm:inline"> 回合</span>
              </span>
            </div>

            {/* Unclosed Audit Risks Pill */}
            <div
              className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-black ${
                auditRisks.length >= 4
                  ? 'border-red-400 bg-red-950/85 text-red-200'
                  : auditRisks.length > 0
                    ? 'border-amber-400/75 bg-amber-950/75 text-amber-200'
                    : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200'
              }`}
              title="后台台账隐患队列将在季度/年度审计时翻牌清算；零隐患通过奖励合规 +5。"
            >
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span className="tabular-nums">
                <span className="hidden sm:inline">未闭环</span>隐患：{auditRisks.length} 条
              </span>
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

        {/* Row 2: Compact 6 Metrics (Mobile 3×2 / Desktop 6×1) — Liquid Bars with Inline value/max */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {/* 1. Cash */}
          <div
            className={`octo-metric-card flex flex-col justify-between rounded-lg px-2 py-1 ${
              metrics.cash < 0
                ? 'border-red-400 ring-1 ring-red-500'
                : metrics.cash < 40
                  ? 'border-amber-400'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#EBD8B5]">
              <span className="flex shrink-0 items-center gap-0.5">
                <Wallet className="h-3 w-3 text-emerald-400" />
                账面现金
              </span>
              {negativeCashStreak > 0 && (
                <span className="shrink-0 rounded bg-red-600 px-1 text-[9px] font-black text-white">
                  负债{negativeCashStreak}/3
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-1">
              <span
                className={`text-xs font-black leading-tight tabular-nums sm:text-sm ${
                  metrics.cash < 0 ? 'text-red-400' : 'text-[#FAF3E0]'
                }`}
              >
                {metrics.cash}
                <span className="ml-0.5 text-[10px] font-bold text-amber-200/80">
                  万
                </span>
              </span>
              {pendingRecTotal > 0 && (
                <span
                  className="rounded bg-amber-500/25 px-1 text-[9px] font-black text-amber-200 tabular-nums"
                  title="政府 10% 尾款及企业延期回款，到期自动入账"
                >
                  在途 {pendingRecTotal}万
                </span>
              )}
            </div>
          </div>

          {/* 2. KPI (Liquid Bar with value/max inside + <60 danger hint) */}
          <LiquidGaugeMetric
            icon={<Target className="h-3 w-3 text-sky-300" />}
            label="内部考核分"
            shortLabel="考核"
            value={metrics.kpi}
            max={100}
            gradient={
              metrics.kpi < 60
                ? 'linear-gradient(90deg, #991B1B 0%, #EF4444 45%, #F87171 55%, #991B1B 100%)'
                : 'linear-gradient(90deg, #2B5B84 0%, #5CA4D6 45%, #8CC8F0 55%, #2B5B84 100%)'
            }
            thresholdMark={60}
            hint={metrics.kpi < 60 ? '<60免职!' : '底线60'}
            hintTone={metrics.kpi < 60 ? 'danger' : 'muted'}
          />

          {/* 3. Compliance (Liquid Bar with value/max inside + <20 danger hint) */}
          <LiquidGaugeMetric
            icon={<ShieldCheck className="h-3 w-3 text-purple-300" />}
            label="审计合规值"
            shortLabel="合规"
            value={metrics.compliance}
            max={100}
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
                ? `红线${lowComplianceStreak}/2`
                : metrics.compliance < 20
                  ? '<20熔断!'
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
            label="团队士气"
            shortLabel="士气"
            value={metrics.morale}
            max={100}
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
                ? '<20离职潮!'
                : metrics.morale >= 90
                  ? '≥90防离职'
                  : undefined
            }
            hintTone={metrics.morale >= 90 ? 'positive' : 'danger'}
          />

          {/* 5. Reputation (Restored Liquid Bar with value/max inside) */}
          <LiquidGaugeMetric
            icon={<Sparkles className="h-3 w-3 text-amber-300" />}
            label="市场口碑"
            shortLabel="口碑"
            value={metrics.reputation}
            max={100}
            gradient="linear-gradient(90deg, #9A630F 0%, #E5A93C 45%, #FDE68A 55%, #9A630F 100%)"
          />

          {/* 6. Boss HP (Restored Liquid Bar with value/max inside) */}
          <LiquidGaugeMetric
            icon={<BatteryCharging className="h-3 w-3 text-emerald-300" />}
            label="领导精力"
            shortLabel="精力"
            value={metrics.bossHp}
            max={metrics.maxBossHp}
            gradient={
              metrics.bossHp <= 25
                ? 'linear-gradient(90deg, #991B1B 0%, #EF4444 45%, #F87171 55%, #991B1B 100%)'
                : 'linear-gradient(90deg, #1E6B4B 0%, #48A878 45%, #7CD6A8 55%, #1E6B4B 100%)'
            }
            hint={
              state.bossHospitalizedThisTurn
                ? '住院中'
                : metrics.bossHp <= 20
                  ? '防过劳!'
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
                    ? '天赋·满'
                    : item.shortLabel}
                </span>
                <span className="font-storybook hidden truncate sm:inline">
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

function LiquidGaugeMetric({
  icon,
  label,
  shortLabel,
  value,
  max,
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
  gradient: string;
  thresholdMark?: number;
  hint?: string;
  hintTone?: 'danger' | 'positive' | 'muted';
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="octo-metric-card flex flex-col justify-between rounded-lg px-2 py-1">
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
