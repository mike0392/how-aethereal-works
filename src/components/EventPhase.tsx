import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Dices,
  Sparkles,
} from 'lucide-react';
import { getCompanyScaleConfig } from '../data/buffItems';
import {
  getEffectiveEventOptionEffects,
  getTechModifiers,
} from '../data/techTree';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
import type { EventCategory, EventOption, GameState } from '../types/game';
import { ComicStamp, NpcComicAvatar } from './ComicVisuals';
import { SketchArtwork } from './SketchArtwork';

interface EventPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const CATEGORY_STAMP: Record<
  EventCategory,
  { text: string; tone: 'red' | 'amber' | 'violet' | 'blue' | 'green' }
> = {
  LEADER_PIVOT: { text: '领导转向', tone: 'amber' },
  PARTNER_SLEEPWALK: { text: '伙伴梦游', tone: 'violet' },
  AUDIT_STORM: { text: '审计风暴', tone: 'red' },
  CLIENT_CHAOS: { text: '甲方风云', tone: 'blue' },
  TEAM_CRISIS: { text: '团队风波', tone: 'red' },
  HK_SPECIAL: { text: '香港商政', tone: 'blue' },
  POSITIVE_OPPORTUNITY: { text: '正向红利', tone: 'green' },
};

function formatOptionBadges(
  opt: EventOption,
  state: GameState,
): { text: string; positive: boolean }[] {
  const badges: { text: string; positive: boolean }[] = [];
  const e = getEffectiveEventOptionEffects(
    opt.effects,
    state.gameMode,
    state.unlockedTechIds,
  );
  if (e.cash) {
    badges.push({
      text: `现金 ${e.cash > 0 ? '+' : ''}${e.cash}万`,
      positive: e.cash > 0,
    });
  }
  if (e.kpi) {
    badges.push({
      text: `考核 ${e.kpi > 0 ? '+' : ''}${e.kpi}`,
      positive: e.kpi > 0,
    });
  }
  if (e.compliance) {
    badges.push({
      text: `合规 ${e.compliance > 0 ? '+' : ''}${e.compliance}`,
      positive: e.compliance > 0,
    });
  }
  if (e.morale) {
    badges.push({
      text: `士气 ${e.morale > 0 ? '+' : ''}${e.morale}`,
      positive: e.morale > 0,
    });
  }
  if (e.reputation) {
    badges.push({
      text: `口碑 ${e.reputation > 0 ? '+' : ''}${e.reputation}`,
      positive: e.reputation > 0,
    });
  }
  if (e.bossHp) {
    badges.push({
      text: `精力 ${e.bossHp > 0 ? '+' : ''}${e.bossHp} HP`,
      positive: e.bossHp > 0,
    });
  }
  if (opt.projectProgressDelta) {
    badges.push({
      text: `项目进度 ${opt.projectProgressDelta > 0 ? '+' : ''}${opt.projectProgressDelta}%`,
      positive: opt.projectProgressDelta > 0,
    });
  }
  if (opt.grantBuff) {
    badges.push({ text: '🎁 获赠战略道具', positive: true });
  }
  return badges;
}

export function EventPhase({ state, dispatch }: EventPhaseProps) {
  const {
    currentEvent,
    draftEventOptionId,
    selectedEventOptionId,
    lastEventResult,
    companyScaleTier,
  } = state;

  if (!currentEvent) {
    return null;
  }

  const catInfo = CATEGORY_STAMP[currentEvent.category];
  const scaleMult = getCompanyScaleConfig(companyScaleTier).eventMoneyMultiplier;
  const isConfirmed = Boolean(selectedEventOptionId);
  const techMods = getTechModifiers(state.unlockedTechIds);
  const canReroll =
    !isConfirmed && techMods.canRerollEvent && !state.eventRerolledThisTurn;

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <div className="storybook-panel overflow-hidden">
        {/* Top Dark Espresso Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] bg-[#322318] px-5 py-3 text-[#FAF3E0]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#D97724] px-3 py-0.5 text-xs font-black text-white">
              阶段 4 · 突发事件
            </span>
            <h1 className="font-storybook text-base font-black tracking-wide sm:text-lg">
              {currentEvent.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {state.gameMode === 'TALENT' && (
              <span className="rounded-full border border-[#EF4444]/70 bg-[#5C1A1A] px-2.5 py-0.5 text-[10px] font-bold text-[#FECACA]">
                天赋模式 · 维度扣减加重
              </span>
            )}
            {scaleMult > 1 && (
              <span className="rounded-full border border-[#C59449] bg-[#4A3320] px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                {companyScaleTier}档规模金额 ×{scaleMult}
              </span>
            )}
            <ComicStamp text={catInfo.text} tone={catInfo.tone} size="sm" />
          </div>
        </div>

        {/* Event Visual Scene + NPC Speech Bubble */}
        <div className="grid gap-4 border-b-2 border-[#322318]/25 bg-[#F5EAD2] p-5 md:grid-cols-12">
          {/* Left: Bespoke Hand-Drawn Sketch Illustration */}
          <div className="md:col-span-5">
            <SketchArtwork
              src={currentEvent.sketchImage}
              sceneKey={currentEvent.id}
              title={currentEvent.title}
              subtitle={`${catInfo.text} · 现场手绘记录`}
              category={currentEvent.category}
              className="aspect-[16/10] w-full"
            />
          </div>

          {/* Right: NPC Portrait + Speech Bubble */}
          <div className="flex flex-col justify-center gap-3 md:col-span-7">
            <div className="flex items-center gap-3">
              <NpcComicAvatar type={currentEvent.npcAvatar} size={64} />
              <div>
                <div className="font-storybook text-base font-black text-[#322318]">
                  {currentEvent.npcName}
                </div>
                <div className="text-xs font-bold text-[#7A614A]">
                  {currentEvent.npcRole}
                </div>
              </div>
            </div>

            <div className="speech-bubble rounded-2xl border-2 border-[#322318] bg-[#FAF3E0] p-4 shadow-[3px_3px_0px_#322318]">
              <p className="text-sm font-black leading-relaxed text-[#322318] sm:text-base">
                {currentEvent.dialogue}
              </p>
              <div className="mt-2.5 border-t border-dashed border-[#322318]/25 pt-2 text-xs font-bold text-[#664F3B]">
                📝 现场注记：{currentEvent.contextNote}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Re-Selectable Options */}
        <div className="space-y-3 bg-[#FAF3E0] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-[#5C4532]">
            <span>
              {isConfirmed
                ? '✅ 事件处置已拍板落印：'
                : '请选择你的应对策略（点击下方确认按钮前，可随时反复改选）：'}
            </span>
            {!isConfirmed && draftEventOptionId && (
              <span className="rounded-full bg-[#F3E2BA] px-2.5 py-0.5 text-[11px] text-[#8A440B]">
                已预选方案，点下方按钮正式批复
              </span>
            )}
          </div>

          <div className="grid gap-3">
            {currentEvent.options.map((opt, idx) => {
              const badges = formatOptionBadges(opt, state);
              const isDrafted = !isConfirmed && draftEventOptionId === opt.id;
              const isFinalChosen = selectedEventOptionId === opt.id;
              const letter = ['A', 'B', 'C'][idx];

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isConfirmed}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    dispatch({ type: 'SELECT_EVENT_OPTION', optionId: opt.id });
                  }}
                  className={`comic-btn w-full rounded-2xl p-4 text-left transition ${
                    isFinalChosen
                      ? 'bg-[#F5E1B5] ring-2 ring-[#D97724]'
                      : isDrafted
                        ? 'bg-[#FCEAC6] ring-2 ring-[#D97724]'
                        : isConfirmed
                          ? 'bg-[#EFE4CE]/60 opacity-55'
                          : 'bg-white/95 hover:bg-[#FAF0D7]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#322318] text-xs font-black ${
                          isDrafted || isFinalChosen
                            ? 'bg-[#D97724] text-white'
                            : 'bg-[#322318] text-amber-200'
                        }`}
                      >
                        {letter}
                      </span>
                      <div>
                        <div className="text-sm font-black text-[#322318]">
                          {opt.label}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-[#664F3B]">
                          {opt.flavorText}
                        </p>
                      </div>
                    </div>

                    {isFinalChosen && (
                      <ComicStamp
                        text={opt.stampText}
                        tone={opt.stampTone}
                        size="sm"
                        animate
                      />
                    )}
                    {isDrafted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D97724] px-2.5 py-0.5 text-[11px] font-black text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        当前选中
                      </span>
                    )}
                  </div>

                  {/* Effects & Risk Hint */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-8">
                    {badges.map((b, bIdx) => (
                      <span
                        key={bIdx}
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-black ${
                          b.positive
                            ? 'border-[#2E6B5E] bg-[#E7F4EE] text-[#1F5447]'
                            : 'border-[#9B2C2C] bg-[#FDF2EE] text-[#8C1D18]'
                        }`}
                      >
                        {b.text}
                      </span>
                    ))}
                    {opt.riskHint && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309] bg-[#FEF3DC] px-2 py-0.5 text-[11px] font-black text-[#8A440B]">
                        <AlertTriangle className="h-3 w-3" />
                        {opt.riskHint}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Pre-Confirm Action Bar */}
          {!isConfirmed && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#7A614A]">
                  💡 提示：点击确认前可随时改选其他方案，绝不误触锁死。
                </span>
                {techMods.canRerollEvent && (
                  <button
                    type="button"
                    disabled={!canReroll}
                    onClick={() => {
                      audioEngine.playSfx('flip');
                      dispatch({ type: 'REROLL_EVENT' });
                    }}
                    className={`comic-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-black ${
                      canReroll
                        ? 'bg-[#7A3E10] text-amber-100 hover:bg-[#994F14]'
                        : 'bg-[#E3D5BA] text-[#7A614A]'
                    }`}
                  >
                    <Dices className="h-3.5 w-3.5" />
                    {canReroll ? '重掷命运（免费换事件）' : '本月已重掷命运'}
                  </button>
                )}
              </div>
              <button
                type="button"
                disabled={!draftEventOptionId}
                onClick={() => {
                  audioEngine.playSfx('stamp');
                  dispatch({ type: 'CONFIRM_EVENT_OPTION' });
                }}
                className="victorian-primary-btn px-7 py-2.5 text-sm"
              >
                <Sparkles className="h-4 w-4" />
                确认事件处置并盖章生效
              </button>
            </div>
          )}

          {/* Post-Confirm Result Summary */}
          {lastEventResult && (
            <div className="animate-pop-in mt-3 rounded-2xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ComicStamp
                    text={lastEventResult.stampText}
                    tone={lastEventResult.stampTone}
                    size="md"
                    animate
                  />
                  <span className="text-sm font-black text-[#322318]">
                    已执行：{lastEventResult.optionLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    dispatch({ type: 'FINISH_EVENT_PHASE' });
                  }}
                  className="victorian-primary-btn px-6 py-2 text-sm"
                >
                  进入【阶段 5：领导行动】
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {lastEventResult.summaryLines.map((line, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-[#322318]/40 bg-[#FAF3E0] px-3 py-1 text-xs font-black text-[#322318]"
                  >
                    {line}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
