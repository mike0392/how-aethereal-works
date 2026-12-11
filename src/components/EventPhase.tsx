import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { EVENT_CATEGORY_META } from '../data/buffItems';
import type { GameAction } from '../engine/gameReducer';
import type { EventOption, GameState } from '../types/game';
import { ComicStamp, NpcComicAvatar } from './ComicVisuals';

interface EventPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

function renderEffectPills(opt: EventOption) {
  const pills: { label: string; positive: boolean }[] = [];
  const e = opt.effects;
  if (e.cash) pills.push({ label: `现金 ${e.cash > 0 ? '+' : ''}${e.cash}万`, positive: e.cash > 0 });
  if (e.kpi) pills.push({ label: `考核 ${e.kpi > 0 ? '+' : ''}${e.kpi}`, positive: e.kpi > 0 });
  if (e.compliance)
    pills.push({
      label: `合规 ${e.compliance > 0 ? '+' : ''}${e.compliance}`,
      positive: e.compliance > 0,
    });
  if (e.morale)
    pills.push({
      label: `士气 ${e.morale > 0 ? '+' : ''}${e.morale}`,
      positive: e.morale > 0,
    });
  if (e.reputation)
    pills.push({
      label: `口碑 ${e.reputation > 0 ? '+' : ''}${e.reputation}`,
      positive: e.reputation > 0,
    });
  if (e.bossHp)
    pills.push({
      label: `老板HP ${e.bossHp > 0 ? '+' : ''}${e.bossHp}`,
      positive: e.bossHp > 0,
    });
  if (opt.projectProgressDelta)
    pills.push({
      label: `项目进度 ${opt.projectProgressDelta > 0 ? '+' : ''}${opt.projectProgressDelta}%`,
      positive: opt.projectProgressDelta > 0,
    });
  if (opt.grantBuff) {
    pills.push({ label: '赠【供应商友情折扣券】×1', positive: true });
  }
  return pills;
}

export function EventPhase({ state, dispatch }: EventPhaseProps) {
  const { currentEvent, selectedEventOptionId, lastEventResult } = state;

  if (!currentEvent) return null;

  const catMeta = EVENT_CATEGORY_META[currentEvent.category];

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <div className="comic-box relative overflow-hidden rounded-xl p-5 sm:p-6">
        {/* Top Comic Strip Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-zinc-900 pb-3">
          <div>
            <span className="inline-block rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-black text-amber-300">
              ⚡ 阶段 4：职场突发风控事件（三选一）
            </span>
            <h1 className="font-octo-serif mt-1.5 text-xl font-black tracking-wide text-zinc-950 sm:text-2xl">
              《{currentEvent.title}》
            </h1>
          </div>
          <span className={`comic-stamp text-xs ${catMeta.stampClass}`}>
            {catMeta.label}
          </span>
        </div>

        {/* Comic Panel: Avatar + Speech Bubble */}
        <div className="mt-5 flex flex-col items-start gap-4 sm:flex-row">
          <div className="flex flex-row items-center gap-3 sm:w-28 sm:flex-col sm:text-center">
            <NpcComicAvatar type={currentEvent.npcAvatar} size={88} />
            <div>
              <div className="text-xs font-black text-zinc-950">
                {currentEvent.npcName}
              </div>
              <div className="text-[11px] font-bold text-zinc-500">
                {currentEvent.npcRole}
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="speech-bubble comic-box-sm rounded-xl bg-white p-4">
              <p className="text-base font-black leading-relaxed text-zinc-900">
                {currentEvent.dialogue}
              </p>
            </div>
            <div className="mt-2.5 rounded-md border border-dashed border-zinc-400 bg-[#FAF6EE] px-3 py-2 text-xs font-bold text-zinc-600">
              📌 现场背景：{currentEvent.contextNote}
            </div>
          </div>
        </div>

        {/* 3 Choices */}
        <div className="mt-6 space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-zinc-500">
            请老板立刻拍板批示：
          </div>
          {currentEvent.options.map((opt, idx) => {
            const isChosen = selectedEventOptionId === opt.id;
            const disabled = selectedEventOptionId !== null;
            const pills = renderEffectPills(opt);

            return (
              <button
                key={opt.id}
                type="button"
                disabled={disabled}
                onClick={() =>
                  dispatch({ type: 'CHOOSE_EVENT_OPTION', optionId: opt.id })
                }
                className={`comic-btn relative flex w-full flex-col rounded-xl p-4 text-left transition-all ${
                  isChosen
                    ? 'bg-amber-100 ring-2 ring-zinc-900'
                    : disabled
                      ? 'bg-zinc-50 opacity-55'
                      : 'bg-[#FAF6EE] hover:bg-amber-50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-zinc-900 bg-zinc-900 text-xs font-black text-amber-300">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <div>
                      <div className="text-sm font-black text-zinc-950">
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-zinc-600">
                        {opt.flavorText}
                      </div>
                    </div>
                  </div>
                  {isChosen && (
                    <ComicStamp
                      text={opt.stampText}
                      tone={opt.stampTone}
                      size="md"
                      animate
                    />
                  )}
                </div>

                {/* Known Immediate Impacts + Hidden Risk Warning */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-8">
                  {pills.map((p) => (
                    <span
                      key={p.label}
                      className={`rounded border border-zinc-900 px-2 py-0.5 text-[11px] font-black ${
                        p.positive
                          ? 'bg-emerald-100 text-emerald-950'
                          : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {p.label}
                    </span>
                  ))}
                  {opt.riskHint && (
                    <span className="inline-flex items-center gap-1 rounded border border-amber-700 bg-amber-200 px-2 py-0.5 text-[11px] font-black text-amber-950">
                      <AlertTriangle className="h-3 w-3" />
                      {opt.riskHint}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Resolution Banner */}
        {lastEventResult && (
          <div className="animate-pop-in comic-box-sm mt-5 rounded-xl bg-emerald-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-black text-zinc-950">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                老板批示已下达：{lastEventResult.optionLabel}
              </div>
              <ComicStamp
                text={lastEventResult.stampText}
                tone={lastEventResult.stampTone}
                size="md"
                animate
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {lastEventResult.summaryLines.map((line, i) => (
                <span
                  key={i}
                  className="rounded border border-zinc-900 bg-white px-2.5 py-1 text-xs font-black text-zinc-900"
                >
                  {line}
                </span>
              ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => dispatch({ type: 'FINISH_EVENT_PHASE' })}
                className="comic-btn flex items-center gap-2 rounded-lg bg-amber-300 px-6 py-2.5 text-sm font-black text-zinc-950 hover:bg-amber-400"
              >
                确认风控处置，进入【阶段 5：老板行动】
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
