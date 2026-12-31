import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cog,
  Cpu,
  Crown,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import {
  canStartResearch,
  getBranchNodes,
  TECH_BRANCH_META,
  TECH_BRANCH_ORDER,
  TECH_NODE_MAP,
  type TechNodeConfig,
} from '../data/techTree';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
import { formatMoney, useLanguage } from '../i18n';
import {
  getTechBranchLocalized,
  getTechNodeLocalized,
} from '../i18n/localize';
import type { GameState, TechBranchId } from '../types/game';

interface TechTreeModalProps {
  open: boolean;
  onClose: () => void;
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  /** 是否作为每回合人事招聘前的独立【运营天赋确认】阶段内嵌展示 */
  inlinePhase?: boolean;
  onConfirmPhase?: () => void;
}

export const TechTreeModal: React.FC<TechTreeModalProps> = ({
  open,
  onClose,
  state,
  dispatch,
  inlinePhase = false,
  onConfirmPhase,
}) => {
  const { lang, isEn, t } = useLanguage();
  const [viewingBranch, setViewingBranch] = useState<TechBranchId>(
    state.selectedTechBranch ?? 'ROYAL',
  );

  useEffect(() => {
    if (open && state.selectedTechBranch) {
      setViewingBranch(state.selectedTechBranch);
    }
  }, [open, state.selectedTechBranch]);

  if (!open || state.gameMode !== 'TALENT') return null;

  const selectedBranch = state.selectedTechBranch;
  const selectedBranchMeta = selectedBranch
    ? getTechBranchLocalized(selectedBranch, lang)
    : null;
  const activeResearch = state.activeTechResearch;
  const activeNodeRaw = activeResearch
    ? TECH_NODE_MAP[activeResearch.techId]
    : null;
  const activeNode = activeNodeRaw
    ? getTechNodeLocalized(activeNodeRaw, lang)
    : null;

  const branchMeta = getTechBranchLocalized(viewingBranch, lang);
  const nodes = getBranchNodes(viewingBranch);
  const l1Node = nodes.find((n) => n.tier === 1)!;
  const l6Node = nodes.find((n) => n.tier === 6)!;
  const leftLaneNodes = [2, 3, 4, 5].map(
    (tier) => nodes.find((n) => n.tier === tier && n.lane === 'LEFT')!,
  );
  const rightLaneNodes = [2, 3, 4, 5].map(
    (tier) => nodes.find((n) => n.tier === tier && n.lane === 'RIGHT')!,
  );

  const unlockedInSelected = selectedBranch
    ? getBranchNodes(selectedBranch).filter((n) =>
        state.unlockedTechIds.includes(n.id),
      ).length
    : 0;

  const handleSelectBranch = (branch: TechBranchId) => {
    audioEngine.playSfx('stamp');
    dispatch({ type: 'SELECT_TECH_BRANCH', branch });
    setViewingBranch(branch);
  };

  const handleStartResearch = (node: TechNodeConfig) => {
    audioEngine.playSfx('coin');
    dispatch({ type: 'START_TECH_RESEARCH', techId: node.id });
  };

  const renderNodeCard = (node: TechNodeConfig, wide = false) => {
    const locNode = getTechNodeLocalized(node, lang);
    const unlocked = state.unlockedTechIds.includes(node.id);
    const isResearching = activeResearch?.techId === node.id;
    const isOwnBranch = selectedBranch === node.branch;
    const check = canStartResearch(
      node.id,
      selectedBranch,
      state.unlockedTechIds,
      activeResearch,
      state.metrics.cash,
    );

    const getCheckReasonText = (): string | undefined => {
      if (!isEn) return check.reason;
      if (!selectedBranch) return 'Select a talent track first';
      if (node.branch !== selectedBranch) {
        return 'Another track is locked for this run';
      }
      if (unlocked) return 'Already mastered & active';
      if (activeResearch) {
        return 'Another talent is currently researching (max 1 at a time)';
      }
      const missingPrereqs = node.prerequisites.filter(
        (pre) => !state.unlockedTechIds.includes(pre),
      );
      if (missingPrereqs.length > 0) {
        const names = missingPrereqs
          .map((p) => getTechNodeLocalized(TECH_NODE_MAP[p], 'en').name)
          .join(' + ');
        return `Requires prerequisite: ${names}`;
      }
      if (state.metrics.cash < node.cost) {
        return `Insufficient cash (needs ${formatMoney(node.cost, 'en')})`;
      }
      return check.reason;
    };

    const cardTone = unlocked
      ? 'border-[#2E6B5E] bg-[#EDF7F2] shadow-[3px_3px_0px_#1F5447]'
      : isResearching
        ? 'border-[#C57B27] bg-[#FFF8E6] shadow-[3px_3px_0px_#8A5410] ring-2 ring-[#E5A93C]/50'
        : check.ok
          ? 'border-[#322318] bg-[#FAF3E0] shadow-[3px_3px_0px_#322318] hover:-translate-y-0.5'
          : 'border-[#322318]/40 bg-[#EFE4CC]/75 opacity-85';

    return (
      <div
        key={node.id}
        className={`relative rounded-xl border-2 p-3.5 transition ${cardTone} ${
          wide ? 'mx-auto w-full max-w-2xl' : 'w-full'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border border-[#322318] px-2 py-0.5 text-[10px] font-black ${
                node.tier === 6
                  ? 'bg-[#F2C96B] text-[#322318]'
                  : branchMeta.badgeClass
              }`}
            >
              L{node.tier}
              {node.tier === 1
                ? t(' 启蒙', ' Foundation')
                : node.tier === 6
                  ? t(' 终极奥义', ' Capstone')
                  : node.lane === 'LEFT'
                    ? t(' 左轨', ' Left')
                    : t(' 右轨', ' Right')}
            </span>
            <h4 className="font-storybook text-sm font-black text-[#322318] sm:text-base">
              {locNode.name}
            </h4>
            <span className="rounded-md bg-[#322318]/10 px-1.5 py-0.5 text-[10px] font-extrabold text-[#5C4532]">
              {locNode.shortTag}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-black">
            <span className="flex items-center gap-0.5 rounded-full border border-[#322318]/40 bg-white/85 px-2 py-0.5 text-[#5C4532]">
              <Clock className="h-3 w-3 text-[#B45309]" />
              {isEn ? `${node.durationMonths}mo` : `${node.durationMonths}月`}
            </span>
            <span className="rounded-full border border-[#322318]/40 bg-[#F5E4BE] px-2 py-0.5 text-[#7A4B16]">
              {formatMoney(node.cost, lang)}
            </span>
          </div>
        </div>

        <p className="mt-2 text-xs font-bold leading-relaxed text-[#3D2B1F]">
          {locNode.effectSummary}
        </p>
        <p className="mt-1 text-[11px] italic text-[#7A614A]">{locNode.flavorText}</p>

        {/* Action / Status Footer */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#322318]/15 pt-2">
          {unlocked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2E6B5E] px-2.5 py-0.5 text-[11px] font-black text-[#FAF3E0]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t('已掌握生效', 'Mastered & Active')}
            </span>
          ) : isResearching ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D97724] px-2.5 py-0.5 text-[11px] font-black text-white">
              <Cog className="h-3.5 w-3.5 animate-spin" />
              {t(
                `修炼中（还剩 ${activeResearch.remainingMonths} / ${activeResearch.totalMonths} 个月）`,
                `Researching (${activeResearch.remainingMonths}/${activeResearch.totalMonths} mo left)`,
              )}
            </span>
          ) : !isOwnBranch ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A614A]">
              <Lock className="h-3 w-3" />
              {t(
                '预览模式（本局已锁定其他天赋路线）',
                'Preview Only (Another track is locked for this run)',
              )}
            </span>
          ) : state.phase !== 'TALENT' ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A614A]">
              <Lock className="h-3 w-3" />
              {t(
                '仅限每月【运营天赋确认】阶段开启新研发',
                'New research can only start during the monthly [Ops Talent] phase',
              )}
            </span>
          ) : check.ok ? (
            <button
              type="button"
              onClick={() => handleStartResearch(node)}
              className="victorian-primary-btn px-3.5 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t(
                `投入修炼（-${node.cost}万 · ${node.durationMonths}月）`,
                `Start Research (-${formatMoney(node.cost, 'en')} · ${node.durationMonths}mo)`,
              )}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8C1D18]">
              <Lock className="h-3 w-3 shrink-0" />
              {getCheckReasonText()}
            </span>
          )}

          {node.prerequisites.length > 0 && !unlocked && (
            <span className="text-[10px] font-bold text-[#6E5641]">
              {t('前置：', 'Prereq: ')}
              {node.prerequisites
                .map((p) => getTechNodeLocalized(TECH_NODE_MAP[p], lang).name)
                .join(isEn ? ' + ' : ' ＋ ')}
            </span>
          )}
        </div>
      </div>
    );
  };

  const wrapperClass = inlinePhase
    ? 'mx-auto max-w-6xl'
    : 'fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/80 p-2.5 backdrop-blur-xs sm:p-5';
  const panelClass = inlinePhase
    ? 'storybook-panel relative flex w-full flex-col overflow-hidden'
    : 'storybook-panel animate-pop-in relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden';

  const canProceedFromPhase = Boolean(selectedBranch);
  const proceedButtonLabel = activeNode
    ? t('确认研发进度，进入【人事调配】', 'Confirm Research & Enter [HR Staffing]')
    : unlockedInSelected >= 10
      ? t('天赋已全满，进入【人事调配】', 'All Talents Mastered · Enter [HR Staffing]')
      : t('暂不研发，进入【人事调配】', 'Skip Research & Enter [HR Staffing]');

  return (
    <div className={wrapperClass}>
      <div className={panelClass}>
        {/* Top Espresso Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
          <div className="flex items-center gap-3">
            <span className="brass-icon-btn flex h-9 w-9 items-center justify-center text-[#322318]">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-storybook flex flex-wrap items-center gap-2 text-lg font-black tracking-wide">
                {inlinePhase
                  ? t(
                      `阶段 2：第 ${state.turn} 月运营天赋确认`,
                      `Phase 2: Month ${state.turn} Ops Talent Review`,
                    )
                  : t('企业运营天赋', 'Corporate Ops Talents')}
                {selectedBranch && selectedBranchMeta && (
                  <span
                    className={`rounded-full border border-amber-200/50 px-2.5 py-0.5 text-[11px] font-black ${TECH_BRANCH_META[selectedBranch].badgeClass}`}
                  >
                    {selectedBranchMeta.icon} {selectedBranchMeta.name}
                    {isEn
                      ? ` (${unlockedInSelected}/10)`
                      : `（${unlockedInSelected}/10）`}
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-[#E6CFA3]">
                {activeNode
                  ? t(
                      `✨ 当前正在研发：【${activeNode.name}】（剩余 ${activeResearch?.remainingMonths} 个月完成）· 账面现金 ${state.metrics.cash} 万`,
                      `✨ Researching: [${activeNode.name}] (${activeResearch?.remainingMonths} mo left) · Cash: ${formatMoney(state.metrics.cash, 'en')}`,
                    )
                  : selectedBranch
                    ? state.phase === 'TALENT'
                      ? t(
                          `⚠️ 当前暂无正在研发的天赋（需手动点击下方节点启动研发，系统不会自动运行）· 账面现金 ${state.metrics.cash} 万`,
                          `⚠️ No active research (click an available node below to start — never auto-starts) · Cash: ${formatMoney(state.metrics.cash, 'en')}`,
                        )
                      : t(
                          `👀 当前为只读查阅模式（开启新研发请于下月【运营天赋确认】阶段操作）· 账面现金 ${state.metrics.cash} 万`,
                          `👀 Read-only preview (start new research during next month's [Ops Talent] phase) · Cash: ${formatMoney(state.metrics.cash, 'en')}`,
                        )
                    : t(
                        '请在下方三选一锁定本局专属运营天赋路线（每局 24 个月仅够点通一条完整路线）',
                        'Choose 1 of the 3 strategic Ops Talent tracks below to lock in for this run (24 months is just enough to master one full track).',
                      )}
              </p>
            </div>
          </div>

          {inlinePhase ? (
            <button
              type="button"
              disabled={!canProceedFromPhase}
              onClick={() => {
                audioEngine.playSfx('click');
                onConfirmPhase?.();
              }}
              className="victorian-primary-btn px-5 py-2 text-xs sm:text-sm disabled:opacity-50"
            >
              {proceedButtonLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
              aria-label={t('关闭运营天赋', 'Close Ops Talents')}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Inline Phase Status Banner */}
        {inlinePhase && selectedBranch && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] px-5 py-2.5 text-xs font-black ${
              activeNode
                ? 'bg-[#EDF7F2] text-[#1D4E3E]'
                : unlockedInSelected >= 10
                  ? 'bg-[#FFF8E6] text-[#8A5410]'
                  : 'bg-[#FEF3C7] text-[#92400E]'
            }`}
          >
            {activeNode ? (
              <span>
                {t(
                  `⚙️ 正在推进研发：【${activeNode.name}】（剩余 ${activeResearch?.remainingMonths} 个月，月结时自动推进 1 个月）— 确认无误后点击进入人事调配即可！`,
                  `⚙️ Research in progress: [${activeNode.name}] (${activeResearch?.remainingMonths} mo left, auto-advances 1 mo at month-end) — confirm to proceed to HR Staffing!`,
                )}
              </span>
            ) : unlockedInSelected >= 10 ? (
              <span>
                {t(
                  '👑 恭喜！本路线全部 10 项运营天赋已全部研发大成，请直接进入【人事调配】！',
                  '👑 Congratulations! All 10 Ops Talents on this track are mastered — head straight to [HR Staffing]!',
                )}
              </span>
            ) : (
              <span>
                {t(
                  '👆 本月尚未启动任何运营天赋研发！天赋完全由您手动点击下方可解锁节点开启（系统不会自动研发），建议先选定一项再进入人事调配。',
                  '👆 No talent research started this month! Click any available node below to begin (research never auto-starts). We recommend starting one before proceeding to HR Staffing.',
                )}
              </span>
            )}
          </div>
        )}

        {/* If no branch selected yet: Initial 3-Branch Selection Screen */}
        {!selectedBranch ? (
          <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-5">
            <div className="mb-4 rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-3.5 text-center text-xs font-bold text-[#4B3626]">
              {isEn ? (
                <>
                  📌 Pick 1 of the 3 strategic tracks below to{' '}
                  <strong>permanently lock in</strong>: L2–L3 take just 1 mo each,
                  rushing one lane to L5 takes <strong>7 months</strong>, maxing
                  both lanes takes <strong>13 months</strong>, and the L6 Capstone
                  requires both L5s (mastered around <strong>Month 15–16</strong>,
                  leaving 8 months to unleash your ultimate build)!
                </>
              ) : (
                <>
                  📌 开局需从以下三条战略路线中<strong>三选一永久锁定</strong>
                  ：L2–L3 每项仅 1 月，单轨冲至 L5 约需 <strong>7 个月</strong>
                  ，双轨点满约需 <strong>13 个月</strong>，终极奥义需左右双轨全部完成（约第{' '}
                  <strong>15–16 个月</strong> 大成，留足 8 个月体验终极流派）！
                </>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {TECH_BRANCH_ORDER.map((bId) => {
                const meta = getTechBranchLocalized(bId, lang);
                const bNodes = getBranchNodes(bId);
                const l1 = getTechNodeLocalized(
                  bNodes.find((n) => n.tier === 1)!,
                  lang,
                );
                const l6 = getTechNodeLocalized(
                  bNodes.find((n) => n.tier === 6)!,
                  lang,
                );
                return (
                  <div
                    key={bId}
                    className="flex flex-col justify-between rounded-2xl border-2 border-[#322318] bg-white/95 p-4 shadow-[4px_4px_0px_#322318]"
                  >
                    <div>
                      <div className="relative overflow-hidden rounded-xl border-2 border-[#322318] bg-[#1C120B]">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={meta.artwork}
                          alt={meta.name}
                          className="aspect-[16/9] w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1008]/95 via-[#1A1008]/60 to-transparent px-3 pb-2 pt-6 text-[#FAF3E0]">
                          <div className="font-storybook flex items-center gap-1.5 text-base font-black">
                            <span>{meta.icon}</span>
                            <span>{meta.name}</span>
                          </div>
                          <div className="text-[11px] font-bold text-amber-200">
                            {meta.subtitle}
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-xs font-bold leading-relaxed text-[#4B3626]">
                        {meta.tagline}
                      </p>

                      <div className="mt-3 space-y-2 text-[11px]">
                        <div className="rounded-lg border border-[#322318]/25 bg-[#FAF3E0] p-2">
                          <div className="font-black text-[#8B4A1B]">
                            {t(
                              `L1 启蒙（1月 · ${l1.cost}万）：${l1.name}`,
                              `L1 Foundation (1mo · ${formatMoney(l1.cost, 'en')}): ${l1.name}`,
                            )}
                          </div>
                          <div className="mt-0.5 text-[#4B3626]">{l1.effectSummary}</div>
                        </div>
                        <div className="rounded-lg border border-[#322318]/25 bg-[#F5EAD2] p-2">
                          <div className="font-black text-[#322318]">
                            {t(
                              `双轨演进：${meta.leftLaneName} × ${meta.rightLaneName}`,
                              `Dual Tracks: ${meta.leftLaneName} × ${meta.rightLaneName}`,
                            )}
                          </div>
                          <div className="mt-0.5 text-[#5C4532]">
                            {t(
                              '各 4 项进阶运营天赋（每项 2 个月），共 8 项规则改写！',
                              '4 advanced talents per lane (1–2 mo each) — 8 rule-bending upgrades!',
                            )}
                          </div>
                        </div>
                        <div className="rounded-lg border-2 border-[#C59449] bg-[#FFF8E6] p-2">
                          <div className="font-black text-[#8A5410]">
                            {t(
                              `👑 L6 终极奥义（2月 · ${l6.cost}万）：${l6.name}`,
                              `👑 L6 Capstone (2mo · ${formatMoney(l6.cost, 'en')}): ${l6.name}`,
                            )}
                          </div>
                          <div className="mt-0.5 text-[#4B3626]">{l6.effectSummary}</div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectBranch(bId)}
                      className="victorian-primary-btn mt-4 w-full py-2.5 text-xs"
                    >
                      <Crown className="h-4 w-4" />
                      {t(`锁定【${meta.name}】`, `Lock In [${meta.name}]`)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {/* Branch Folder Tabs (Own branch + Preview tabs for other 2 branches) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] bg-[#EADBC0] px-4 pt-2.5">
              <div className="flex flex-wrap gap-1.5">
                {TECH_BRANCH_ORDER.map((bId) => {
                  const meta = getTechBranchLocalized(bId, lang);
                  const active = viewingBranch === bId;
                  const isOwn = selectedBranch === bId;
                  return (
                    <button
                      key={bId}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('tab');
                        setViewingBranch(bId);
                      }}
                      className={`flex items-center gap-1.5 rounded-t-xl border-2 border-b-0 border-[#322318] px-3.5 py-2 text-xs font-extrabold transition ${
                        active
                          ? '-mb-[2px] bg-[#FAF3E0] text-[#322318]'
                          : 'bg-[#DFCCA8] text-[#5C4532] hover:bg-[#EFE2C8]'
                      }`}
                    >
                      <span>{meta.icon}</span>
                      <span>{meta.name}</span>
                      {isOwn ? (
                        <span className="rounded-full bg-[#2E6B5E] px-1.5 py-0.2 text-[10px] text-white">
                          {t('本局主线', 'Active')}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#322318]/15 px-1.5 py-0.2 text-[10px] text-[#6E5641]">
                          {t('仅预览', 'Preview')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pb-2 text-[11px] font-black text-[#5C4532]">
                {t(
                  '每次限修 1 项 · 月结自动推进 1 个月',
                  'Max 1 active research · Auto-advances 1 mo at month-end',
                )}
              </div>
            </div>

            {/* 6-Layer Diamond Blueprint Body */}
            <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-4 sm:p-5">
              <div
                className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#322318] p-3 text-[#FAF3E0] ${branchMeta.accentBg}`}
              >
                <div className="flex items-center gap-3">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={branchMeta.artwork}
                    alt={branchMeta.name}
                    className="h-14 w-24 shrink-0 rounded-lg border border-amber-200/50 object-cover shadow"
                  />
                  <div>
                    <div className="font-storybook text-sm font-black sm:text-base">
                      {branchMeta.icon} {branchMeta.name} · {branchMeta.subtitle}
                    </div>
                    <div className="text-[11px] text-amber-100/90">
                      {branchMeta.tagline}
                    </div>
                  </div>
                </div>
                <div className="rounded-full border border-amber-200/40 bg-black/25 px-3 py-1 text-[11px] font-black text-amber-200">
                  {t(
                    '单轨 7 月 · 双轨 13 月 · 终极 15–16 月',
                    '1 Lane 7mo · 2 Lanes 13mo · Capstone 15–16mo',
                  )}
                </div>
              </div>

              {/* Layer 1: Center Root */}
              {renderNodeCard(l1Node, true)}

              {/* Split Connector */}
              <div className="my-2 flex flex-col items-center">
                <div className="h-4 w-0.5 bg-[#322318]/50" />
                <div className="relative h-4 w-1/2 border-x-2 border-t-2 border-[#322318]/50" />
              </div>

              {/* Dual Lanes: L2 -> L5 */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Left Lane */}
                <div className="space-y-2 rounded-2xl border-2 border-dashed border-[#322318]/35 bg-[#F5EAD2]/65 p-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="font-storybook text-xs font-black text-[#322318]">
                      {t(
                        `◀ 左轨：${branchMeta.leftLaneName}`,
                        `◀ Left Track: ${branchMeta.leftLaneName}`,
                      )}
                    </span>
                    <span className="text-[10px] font-bold text-[#7A614A]">
                      {t(
                        'L2→L5 共 6 个月（含 L1 = 7 月）',
                        'L2→L5: 6 mo (7 mo incl. L1)',
                      )}
                    </span>
                  </div>
                  {leftLaneNodes.map((node, idx) => (
                    <React.Fragment key={node.id}>
                      {renderNodeCard(node)}
                      {idx < leftLaneNodes.length - 1 && (
                        <div className="flex justify-center py-0.5 text-[#5C4532]">
                          <ArrowDown className="h-4 w-4" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Right Lane */}
                <div className="space-y-2 rounded-2xl border-2 border-dashed border-[#322318]/35 bg-[#F5EAD2]/65 p-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="font-storybook text-xs font-black text-[#322318]">
                      {t(
                        `▶ 右轨：${branchMeta.rightLaneName}`,
                        `▶ Right Track: ${branchMeta.rightLaneName}`,
                      )}
                    </span>
                    <span className="text-[10px] font-bold text-[#7A614A]">
                      {t(
                        'L2→L5 共 6 个月（双轨共 13 月）',
                        'L2→L5: 6 mo (13 mo both lanes)',
                      )}
                    </span>
                  </div>
                  {rightLaneNodes.map((node, idx) => (
                    <React.Fragment key={node.id}>
                      {renderNodeCard(node)}
                      {idx < rightLaneNodes.length - 1 && (
                        <div className="flex justify-center py-0.5 text-[#5C4532]">
                          <ArrowDown className="h-4 w-4" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Converge Connector */}
              <div className="my-2 flex flex-col items-center">
                <div className="relative h-4 w-1/2 border-x-2 border-b-2 border-[#8A5410]/70" />
                <div className="rounded-full border border-[#8A5410] bg-[#FFF8E6] px-3 py-0.5 text-[10px] font-black text-[#8A5410]">
                  {t(
                    '需同时点满左轨 L5 与右轨 L5 方可解锁终极奥义',
                    'Requires both Left L5 & Right L5 to unlock the Capstone',
                  )}
                </div>
                <div className="h-3 w-0.5 bg-[#8A5410]/70" />
              </div>

              {/* Layer 6: Capstone */}
              {renderNodeCard(l6Node, true)}
            </div>

            {inlinePhase && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#322318] bg-[#EFE3C8] px-5 py-3.5">
                <span className="text-xs font-bold text-[#5C4532]">
                  {activeNode
                    ? t(
                        `当前研发中：【${activeNode.name}】（剩余 ${activeResearch?.remainingMonths} 个月）`,
                        `Researching: [${activeNode.name}] (${activeResearch?.remainingMonths} mo left)`,
                      )
                    : t(
                        '提示：每次仅可研发 1 项天赋，且必须手动点击开启。',
                        'Tip: Only 1 talent can be researched at a time — click a node to start.',
                      )}
                </span>
                <div className="mobile-sticky-cta">
                  <button
                    type="button"
                    disabled={!canProceedFromPhase}
                    onClick={() => {
                      audioEngine.playSfx('click');
                      onConfirmPhase?.();
                    }}
                    className="victorian-primary-btn px-7 py-2.5 text-sm disabled:opacity-50"
                  >
                    {proceedButtonLabel}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
