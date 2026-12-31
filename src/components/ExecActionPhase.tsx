import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Coffee,
  Dices,
  Flame,
  HandCoins,
  Megaphone,
  Sparkles,
  UserSearch,
  Utensils,
  X,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { getEffectiveExecHpCost, getTechModifiers } from '../data/techTree';
import type { GameAction } from '../engine/gameReducer';
import { estimateMonthlyProgress } from '../engine/monthlySimulator';
import { formatMoney, useLanguage } from '../i18n';
import { localizeProjectDisplay } from '../i18n/localize';
import type { ExecActionId, ExecActionLog, GameState } from '../types/game';
import { BlackjackModal, type BlackjackOutcome } from './BlackjackModal';
import { ComicStamp } from './ComicVisuals';
import { SketchArtwork } from './SketchArtwork';

interface ExecActionPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

interface ActionCardMeta {
  id: ExecActionId;
  title: string;
  costBadge: string;
  effectText: string;
  sketchSrc: string;
  sketchSubtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
}

const ACTION_CARDS: ActionCardMeta[] = [
  {
    id: 'FIREFIGHT',
    title: '亲自下场救火',
    costBadge: '-30 HP',
    effectText: '指定一个非外包在建项目进度 +10%，且本月无视岗位硬门槛卡壳！',
    sketchSrc: 'images/actions/firefight.webp',
    sketchSubtitle: '深夜亲自改代码 · 抢险救火',
    icon: Flame,
    accentBg: 'bg-[#FDF0E3]',
  },
  {
    id: 'HEADHUNT',
    title: '市场寻才挖角',
    costBadge: '-15 HP',
    effectText: '下回合招聘增至 3 张牌，并提升 FDE 金卡出现概率（不保证必出）。',
    sketchSrc: 'images/actions/headhunt.webp',
    sketchSubtitle: '手冲咖啡厅 · 慧眼寻才',
    icon: UserSearch,
    accentBg: 'bg-[#FBF3DC]',
  },
  {
    id: 'BIZ_RECEPTION',
    title: '商务接待',
    costBadge: '0 HP · -5万',
    effectText:
      '不消耗精力！得【供应商折扣券】并降梦游；8% 升级狂欢（共花10万、合规-1~5，下月免梦游且外包-5%）。',
    sketchSrc: 'images/actions/biz_reception.webp',
    sketchSubtitle: '觥筹交错 · 生态商务接待',
    icon: Utensils,
    accentBg: 'bg-[#EEF5F1]',
  },
  {
    id: 'BEG_FUNDS',
    title: '出去化缘',
    costBadge: '-15 HP',
    effectText: '按口碑化缘现金（最高 50 万），口碑 -2 或考核 -3。',
    sketchSrc: 'images/actions/beg_funds.webp',
    sketchSubtitle: '奔走集团与园区 · 化缘救急',
    icon: HandCoins,
    accentBg: 'bg-[#EEF4F7]',
  },
  {
    id: 'PR_PROMOTION',
    title: '投身活动 · 企业宣传',
    costBadge: '-20 HP',
    effectText: '市场口碑 +3~6。',
    sketchSrc: 'images/actions/pr_promotion.webp',
    sketchSubtitle: '科技峰会演讲 · 品牌出圈',
    icon: Megaphone,
    accentBg: 'bg-[#F5EEF8]',
  },
  {
    id: 'REST_RECOVER',
    title: '闭关休息 / 摸鱼回血',
    costBadge: '0 HP',
    effectText: '精力 +50 HP，士气 +1~3；15% 触发团建（-2万、士气 +10）。',
    sketchSrc: 'images/actions/rest_recover.webp',
    sketchSubtitle: '偷得浮生半日闲 · 泡茶回血',
    icon: Coffee,
    accentBg: 'bg-[#EDF5EF]',
  },
  {
    id: 'HQ_MEETING',
    title: '和母公司开会疏通关系',
    costBadge: '-30 HP',
    effectText: '合规 +10、考核 +5；10% 获母公司注资（最高 50 万）。',
    sketchSrc: 'images/actions/hq_meeting.webp',
    sketchSubtitle: '集团总部会议室 · 汇报疏通',
    icon: Building2,
    accentBg: 'bg-[#EDF2F7]',
  },
  {
    id: 'EMBEZZLE_LOTTERY',
    title: '挪用公款进入公海赌博',
    costBadge: '-10 HP · 合规-5 · 需现金>50万',
    effectText: '0.5% 百倍 / 12% 翻倍 / 28% 保本 / 59.5% 亏 50 万。',
    sketchSrc: 'images/actions/embezzle_lottery.webp',
    sketchSubtitle: '公海豪华赌船 · 孤注一掷',
    icon: Dices,
    accentBg: 'bg-[#FDF0EE]',
  },
  {
    id: 'WORKOUT',
    title: '锻炼身体 · 体能升级',
    costBadge: '-30 HP',
    effectText: '精力上限永久 +5，下月行动次数增至 3 次。',
    sketchSrc: 'images/actions/workout.webp',
    sketchSubtitle: '维多利亚公园晨跑 · 力量突破',
    icon: Activity,
    accentBg: 'bg-[#EAF4EA]',
  },
];

export function ExecActionPhase({ state, dispatch }: ExecActionPhaseProps) {
  const { lang, t } = useLanguage();
  const {
    metrics,
    activeProjects,
    execActionsUsed,
    execActionsLimitThisTurn,
    execActionLogs,
    bossHospitalizedThisTurn,
    turn,
  } = state;

  const techMods = getTechModifiers(state.unlockedTechIds);
  const hpCostOf = (base: number) =>
    getEffectiveExecHpCost(base, state.unlockedTechIds);
  const rescuableProjects = activeProjects.filter(
    (p) => p.category !== 'OUTSOURCING' && p.progress < 100,
  );
  const staffMap = new Map(state.staff.map((s) => [s.id, s]));
  const projectEstimates = new Map(
    rescuableProjects.map((p) => {
      const assigned = p.assignedStaffIds
        .map((id) => staffMap.get(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s));
      return [
        p.id,
        estimateMonthlyProgress(
          p,
          assigned,
          metrics.morale,
          state.unlockedTechIds,
        ),
      ];
    }),
  );
  const rescuedProjectEstimates = new Map(
    rescuableProjects.map((p) => {
      const assigned = p.assignedStaffIds
        .map((id) => staffMap.get(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s));
      return [
        p.id,
        estimateMonthlyProgress(
          { ...p, bossRescuedThisTurn: true },
          assigned,
          metrics.morale,
          state.unlockedTechIds,
        ),
      ];
    }),
  );
  const [selectedActionId, setSelectedActionId] = useState<ExecActionId | null>(
    null,
  );
  const [hoveredActionId, setHoveredActionId] = useState<ExecActionId | null>(
    null,
  );
  const [targetProjectId, setTargetProjectId] = useState<string>(
    rescuableProjects[0]?.id ?? '',
  );
  const [dismissedModalCount, setDismissedModalCount] = useState(0);
  const [lotteryStake, setLotteryStake] = useState<50 | 100 | 200>(50);
  const [blackjackOpen, setBlackjackOpen] = useState(false);

  const actionsLeft = Math.max(
    0,
    execActionsLimitThisTurn - execActionsUsed.length,
  );
  const canDoMore = !bossHospitalizedThisTurn && actionsLeft > 0;

  // 当前左侧展示的素描插画：优先悬停项 -> 选中项 -> 默认办公桌配图
  const previewActionId = hoveredActionId ?? selectedActionId;
  const previewCard = previewActionId
    ? ACTION_CARDS.find((c) => c.id === previewActionId) ?? null
    : null;

  const getActionDisplay = (card: ActionCardMeta) => {
    const isUnlimited =
      card.id === 'EMBEZZLE_LOTTERY' && techMods.unlimitedLotteryMode;
    const isBlackjack =
      card.id === 'EMBEZZLE_LOTTERY' && techMods.blackjackCasinoMode;

    if (lang === 'en') {
      const enTitles: Record<ExecActionId, string> = {
        FIREFIGHT: 'Hands-On Firefight',
        HEADHUNT: 'Market Headhunt & Poach',
        BIZ_RECEPTION: 'Corporate Hospitality',
        BEG_FUNDS: 'Lobby HQ for Subsidy',
        PR_PROMOTION: 'Keynote & Brand PR',
        REST_RECOVER: 'Executive Retreat / Recharge',
        HQ_MEETING: 'HQ Alignment & Lobbying',
        EMBEZZLE_LOTTERY: isBlackjack
          ? 'Harbour High-Roller · Blackjack Showdown'
          : 'Embezzle Funds · High-Seas Casino',
        WORKOUT: 'Morning Workout · Stamina Upgrade',
      };
      const enSketchSubtitles: Record<ExecActionId, string> = {
        FIREFIGHT: 'Midnight Hotfix · Hands-On Rescue',
        HEADHUNT: 'Artisan Café · Talent Poaching',
        BIZ_RECEPTION: 'Fine Dining · Ecosystem Networking',
        BEG_FUNDS: 'HQ & Science Park · Tin-Cup Tour',
        PR_PROMOTION: 'Tech Summit Keynote · Media Buzz',
        REST_RECOVER: 'Yum Cha & Catnap · Stamina Recovery',
        HQ_MEETING: 'Group HQ Boardroom · Political Alignment',
        EMBEZZLE_LOTTERY: 'Offshore Casino Cruise · All-In Gamble',
        WORKOUT: 'Victoria Park Run · Peak Conditioning',
      };

      const title = enTitles[card.id];
      const sketchSubtitle = enSketchSubtitles[card.id];
      const costBadge =
        card.id === 'FIREFIGHT'
          ? `-${hpCostOf(30)} HP${techMods.firefightMaxPerTurn > 1 ? ` · ${techMods.firefightMaxPerTurn}×/mo` : ''}`
          : card.id === 'HEADHUNT'
            ? `-${hpCostOf(15)} HP`
            : card.id === 'BIZ_RECEPTION'
              ? `0 HP · -${formatMoney(5, 'en')}`
              : card.id === 'BEG_FUNDS'
                ? `-${hpCostOf(15)} HP`
                : card.id === 'PR_PROMOTION'
                  ? `-${hpCostOf(20)} HP`
                  : card.id === 'HQ_MEETING'
                    ? `-${hpCostOf(30)} HP`
                    : card.id === 'EMBEZZLE_LOTTERY'
                      ? isUnlimited
                        ? `High-Seas Kingpin · 0 HP · Free AP · Comp -5 · ${state.lotteryUsesThisTurn}/10`
                        : isBlackjack
                          ? `-${hpCostOf(10)} HP · Comp -5 · Blackjack · Cash > ${formatMoney(50, 'en')}`
                          : `-${hpCostOf(10)} HP · Comp -5 · Cash > ${formatMoney(50, 'en')}`
                      : card.id === 'WORKOUT'
                        ? `-${hpCostOf(30)} HP`
                        : '0 HP';

      const effectText =
        card.id === 'FIREFIGHT'
          ? `Boost one non-outsourcing active project by +${techMods.firefightProgressBonus}% progress and bypass hard role gates this month!`
          : card.id === 'HEADHUNT'
            ? 'Expands next month’s HR deck to 3 cards and increases SSR FDE appearance odds (not guaranteed).'
            : card.id === 'REST_RECOVER'
              ? `Recover +${techMods.restRecoverHp} HP and Team Morale +1–3; 15% chance to turn into a team feast (-${formatMoney(2, 'en')}, Morale +10)!`
              : card.id === 'BIZ_RECEPTION'
                ? `Costs 0 HP! Gain [Vendor Goodwill Rebate] & reduce partner sleepwalking; 8% chance of an after-party escalation (${formatMoney(10, 'en')} total, ${
                    techMods.vendorUpgradeNoPenalty
                      ? 'Harbour High-Roller waives Comp hit'
                      : 'Comp -1–5'
                  }, zero sleepwalking & -${Math.round(techMods.vendorUpgradeOutsourceDiscount * 100)}% outsource cost next month).`
                : card.id === 'BEG_FUNDS'
                  ? `Solicit emergency cash based on Reputation (up to ${formatMoney(techMods.beggingCap, 'en')}); costs Rep -2 or KPI -3.`
                  : card.id === 'PR_PROMOTION'
                    ? `Market Reputation +${3 + techMods.prExtraReputation}–${6 + techMods.prExtraReputation}.`
                    : card.id === 'HQ_MEETING'
                      ? `Compliance +10, KPI +${5 + techMods.parentMeetingExtraKpi}; ${Math.round(techMods.parentInjectChance * 100)}% chance of HQ capital injection (up to ${formatMoney(techMods.parentInjectCap, 'en')}).`
                      : card.id === 'WORKOUT'
                        ? `Max HP permanently +${techMods.workoutMaxHpBonus}${
                            techMods.workoutMoraleBonus > 0
                              ? `, Morale +${techMods.workoutMoraleBonus}`
                              : ''
                          }; increases next month’s action points to ${3 + techMods.extraExecActionsPerTurn}.`
                        : card.id === 'EMBEZZLE_LOTTERY' && isUnlimited
                          ? `[Dark Path · High-Seas Kingpin] Choose ${formatMoney(50, 'en')}/${formatMoney(100, 'en')}/${formatMoney(200, 'en')} per spin—ignores HP & AP (up to 10× or until insolvent)! Current stake: ${formatMoney(lotteryStake, 'en')}.`
                          : card.id === 'EMBEZZLE_LOTTERY' && isBlackjack
                            ? `[Harbour High-Roller] Play a hand of Blackjack: Win +${formatMoney(100, 'en')}, Natural 21 +${formatMoney(500, 'en')}, Push HK$0, Lose -${formatMoney(50, 'en')}!`
                            : `0.5% 100× Jackpot / 12% Double / 28% Break Even / 59.5% Lose ${formatMoney(50, 'en')}.`;

      return { title, costBadge, effectText, sketchSubtitle };
    }

    const title = isBlackjack ? '维港赌神 · 21 点豪赌对决' : card.title;
    const sketchSubtitle = card.sketchSubtitle;
    const costBadge =
      card.id === 'FIREFIGHT'
        ? `-${hpCostOf(30)} HP${techMods.firefightMaxPerTurn > 1 ? ` · 可用${techMods.firefightMaxPerTurn}次` : ''}`
        : card.id === 'HEADHUNT'
          ? `-${hpCostOf(15)} HP`
          : card.id === 'BIZ_RECEPTION'
            ? '0 HP · -5万'
            : card.id === 'BEG_FUNDS'
              ? `-${hpCostOf(15)} HP`
              : card.id === 'PR_PROMOTION'
                ? `-${hpCostOf(20)} HP`
                : card.id === 'HQ_MEETING'
                  ? `-${hpCostOf(30)} HP`
                  : card.id === 'EMBEZZLE_LOTTERY'
                    ? isUnlimited
                      ? `公海赌王 · 0 HP · 免行动点 · 合规-5 · ${state.lotteryUsesThisTurn}/10次`
                      : isBlackjack
                        ? `-${hpCostOf(10)} HP · 合规-5 · 21点小游戏 · 需现金>50万`
                        : `-${hpCostOf(10)} HP · 合规-5 · 需现金>50万`
                    : card.id === 'WORKOUT'
                      ? `-${hpCostOf(30)} HP`
                      : card.costBadge;

    const effectText =
      card.id === 'FIREFIGHT'
        ? `指定一个非外包在建项目进度 +${techMods.firefightProgressBonus}%，且本月无视岗位硬门槛卡壳！`
        : card.id === 'REST_RECOVER'
          ? `恢复 +${techMods.restRecoverHp} HP，团队士气 +1~3；15% 概率转变成请员工吃团建大餐（花 2 万、士气 +10）！`
          : card.id === 'BIZ_RECEPTION'
            ? `不消耗精力！得【供应商折扣券】并降梦游；8% 升级狂欢（共花10万、${techMods.vendorUpgradeNoPenalty ? '维港赌神免扣合规' : '合规-1~5'}，下月免梦游且外包-${Math.round(techMods.vendorUpgradeOutsourceDiscount * 100)}%）。`
            : card.id === 'PR_PROMOTION'
              ? `市场口碑 +${3 + techMods.prExtraReputation}~${6 + techMods.prExtraReputation}。`
              : card.id === 'HQ_MEETING'
                ? `合规 +10、考核 +${5 + techMods.parentMeetingExtraKpi}；${Math.round(techMods.parentInjectChance * 100)}% 获母公司注资（最高 ${techMods.parentInjectCap} 万）。`
                : card.id === 'WORKOUT'
                  ? `精力上限永久 +${techMods.workoutMaxHpBonus}${techMods.workoutMoraleBonus > 0 ? `、士气 +${techMods.workoutMoraleBonus}` : ''}，下月行动次数增至 ${3 + techMods.extraExecActionsPerTurn} 次。`
                  : card.id === 'EMBEZZLE_LOTTERY' && isUnlimited
                    ? `【黑暗之路 · 公海赌王】可选单次押注 50/100/200 万，无视体力与行动点连抽（上限 10 次或直至负资产为止）！当前押注：${lotteryStake} 万。`
                    : card.id === 'EMBEZZLE_LOTTERY' && isBlackjack
                      ? '【维港赌神】开启一局 21 点对决：普通赢 +100万，以 21 点赢 +500万，平局无事发生，输赔 50万！'
                      : card.effectText;

    return { title, costBadge, effectText, sketchSubtitle };
  };

  const previewDisplay = previewCard ? getActionDisplay(previewCard) : null;

  // 特殊弹窗（如 KTV / 跑马地赛马升级 / 六合彩百倍头奖）
  const specialLogs = execActionLogs.filter((l) => Boolean(l.specialModal));
  const activeSpecialLog: ExecActionLog | undefined =
    specialLogs.length > dismissedModalCount
      ? specialLogs[specialLogs.length - 1]
      : undefined;

  const begEstMin = Math.min(
    techMods.beggingCap,
    Math.round(
      Math.min(35, Math.round(8 + metrics.reputation * 0.28)) *
        techMods.beggingMultiplier,
    ),
  );
  const begEstMax = Math.min(
    techMods.beggingCap,
    Math.round(
      Math.min(50, Math.round(16 + metrics.reputation * 0.42)) *
        techMods.beggingMultiplier,
    ),
  );

  const executeAction = (actionId: ExecActionId) => {
    if (actionId === 'EMBEZZLE_LOTTERY' && techMods.blackjackCasinoMode) {
      audioEngine.playSfx('flip');
      setBlackjackOpen(true);
      return;
    }
    if (actionId === 'EMBEZZLE_LOTTERY') {
      audioEngine.playSfx('alert');
    } else if (actionId === 'BIZ_RECEPTION' || actionId === 'BEG_FUNDS') {
      audioEngine.playSfx('coin');
    } else {
      audioEngine.playSfx('stamp');
    }
    const resolvedFirefightTarget =
      rescuableProjects.find((p) => p.id === targetProjectId)?.id ??
      rescuableProjects[0]?.id;
    dispatch({
      type: 'RUN_EXEC_ACTION',
      actionId,
      targetProjectId:
        actionId === 'FIREFIGHT' ? resolvedFirefightTarget : undefined,
      lotteryStake:
        actionId === 'EMBEZZLE_LOTTERY' && techMods.lotteryMultiStakeMode
          ? lotteryStake
          : undefined,
    });
  };

  const handleBlackjackResolve = (
    outcome: BlackjackOutcome,
    playerScore: number,
    dealerScore: number,
  ) => {
    setBlackjackOpen(false);
    if (outcome === 'BLACKJACK_WIN' || outcome === 'WIN') {
      audioEngine.playSfx('coin');
    } else if (outcome === 'LOSE') {
      audioEngine.playSfx('alert');
    } else {
      audioEngine.playSfx('stamp');
    }
    dispatch({
      type: 'RESOLVE_BLACKJACK_GAME',
      outcome,
      playerScore,
      dealerScore,
    });
  };

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header Panel */}
      <div className="storybook-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] pb-3">
          <div>
            <h1 className="font-storybook text-lg font-black tracking-wide text-[#322318] sm:text-xl">
              {t(
                `🧭 阶段 5：领导行动台（本月可用 ${actionsLeft} / ${execActionsLimitThisTurn} 次）`,
                `🧭 Phase 5: Executive Action Desk (${actionsLeft} / ${execActionsLimitThisTurn} AP Left)`,
              )}
            </h1>
            <p className="mt-0.5 text-xs font-bold text-[#664F3B]">
              {lang === 'en' ? (
                <>
                  Stamina <span className="font-black text-[#2E6B5E]">{metrics.bossHp}/{metrics.maxBossHp} HP</span> · Dropping &lt;0 triggers emergency ER admission ({formatMoney(1, 'en')}–{formatMoney(3, 'en')} bill, 45 HP next month &amp; -1 AP)
                </>
              ) : (
                <>
                  精力 <span className="font-black text-[#2E6B5E]">{metrics.bossHp}/{metrics.maxBossHp} HP</span> · &lt;0 立刻送医（医药费 1~3万，下月出院 45 HP 且行动 -1 次）
                </>
              )}
            </p>
          </div>

          <div className="mobile-sticky-cta">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('flip');
                dispatch({ type: 'END_MONTH' });
              }}
              className="victorian-primary-btn px-6 py-2.5 text-sm sm:text-base"
            >
              {t(
                `结束第 ${turn} 月，生成月度结算`,
                `End Month ${turn} → Monthly Report`,
              )}
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {bossHospitalizedThisTurn && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-4 text-sm font-black text-[#8C1D18]">
            <AlertTriangle className="h-6 w-6 shrink-0" />
            <div>
              {t(
                '🚑 领导精力透支跌破 0 已紧急送医救治（已支付 1~3 万医药费，不扣考核），本回合即使仍有剩余行动点也无法继续执行！请直接点击结束本月，下月初出院恢复至 45 HP。',
                `🚑 Burnout Alert! Your stamina dropped below 0 and you were rushed to the ER (${formatMoney(1, 'en')}–${formatMoney(3, 'en')} medical bill, zero KPI penalty). Remaining AP are locked this month—click End Month to discharge at 45 HP next month.`,
              )}
            </div>
          </div>
        )}

        {/* Split Two-Column Layout: Left Sketch Showcase / Right 9 Actions */}
        <div className="mt-4 grid gap-5 lg:grid-cols-12">
          {/* LEFT: Sketch Preview + Execution Log */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="comic-box-sm rounded-2xl bg-[#F5EAD2] p-3.5">
              <SketchArtwork
                src={previewCard ? previewCard.sketchSrc : 'images/actions/default.webp'}
                sceneKey={previewCard ? previewCard.id : 'exec_default'}
                title={
                  previewDisplay
                    ? previewDisplay.title
                    : t('总经理办公桌', 'GM Executive Desk')
                }
                subtitle={
                  previewDisplay
                    ? previewDisplay.sketchSubtitle
                    : t('静候领导决策', 'Awaiting Executive Orders')
                }
                className="aspect-[4/3] w-full"
              />

              <div className="mt-3 rounded-xl border border-[#322318]/30 bg-[#FAF3E0] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-storybook text-sm font-black text-[#322318]">
                    {previewDisplay
                      ? previewDisplay.title
                      : t('待命 · 总经理决策室', 'Standby · GM Decision Suite')}
                  </span>
                  {previewDisplay && (
                    <span className="rounded-full bg-[#322318] px-2.5 py-0.5 text-[10px] font-black text-amber-200">
                      {previewDisplay.costBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#5C4532]">
                  {previewDisplay
                    ? previewDisplay.effectText
                    : t(
                        '将白手套指针移至右侧任意领导行动卡片上，即可在此预览对应的手绘情景素描与详细后果说明。',
                        'Hover or click any executive action card on the right to preview its hand-drawn illustration and detailed outcomes here.',
                      )}
                </p>
                {previewCard?.id === 'BEG_FUNDS' && (
                  <div className="mt-1.5 rounded-lg bg-[#E7F4EE] px-2.5 py-1 text-[11px] font-black text-[#1F5447]">
                    {t(
                      `当前口碑 ${metrics.reputation} → 本次预计化缘：${begEstMin} ~ ${begEstMax} 万`,
                      `Current Rep ${metrics.reputation} → Est. Subsidy: ${formatMoney(begEstMin, 'en')} – ${formatMoney(begEstMax, 'en')}`,
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Executed Action Logs This Turn */}
            <div className="comic-box-sm rounded-2xl bg-[#FAF3E0] p-3.5">
              <div className="mb-2 flex items-center justify-between border-b border-[#322318]/20 pb-1.5 text-xs font-black text-[#322318]">
                <span>{t('📜 本月领导行动记录', '📜 Monthly Executive Log')}</span>
                <span className="text-[11px] text-[#7A614A]">
                  {t(
                    `已执行 ${execActionLogs.length} / ${execActionsLimitThisTurn}`,
                    `Executed ${execActionLogs.length} / ${execActionsLimitThisTurn}`,
                  )}
                </span>
              </div>
              {execActionLogs.length === 0 ? (
                <p className="py-3 text-center text-xs font-bold text-[#7A614A]">
                  {t('本月尚未执行任何领导行动', 'No executive actions taken this month yet')}
                </p>
              ) : (
                <div className="space-y-2">
                  {execActionLogs.map((log, idx) => (
                    <div
                      key={`${log.actionId}-${idx}`}
                      className="animate-pop-in rounded-xl border border-[#322318]/40 bg-white/90 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-[#322318]">
                          {log.title}
                        </span>
                        <ComicStamp
                          text={log.stampText}
                          tone={log.stampTone}
                          size="sm"
                          animate
                        />
                      </div>
                      <p className="mt-1 text-[11px] font-medium leading-relaxed text-[#5C4532]">
                        {log.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: 9 Leadership Action Cards */}
          <div className="space-y-2.5 lg:col-span-7">
            {ACTION_CARDS.map((card) => {
              const Icon = card.icon;
              const isUnlimitedLottery =
                card.id === 'EMBEZZLE_LOTTERY' && techMods.unlimitedLotteryMode;
              const isFirefightMulti =
                card.id === 'FIREFIGHT' &&
                state.firefightUsesThisTurn < techMods.firefightMaxPerTurn;
              const alreadyUsed = isUnlimitedLottery
                ? state.lotteryUsesThisTurn >= 10
                : execActionsUsed.includes(card.id) && !isFirefightMulti;
              const needsCash = isUnlimitedLottery
                ? metrics.cash < 0
                : (card.id === 'BIZ_RECEPTION' && metrics.cash < 5) ||
                  (card.id === 'EMBEZZLE_LOTTERY' && metrics.cash <= 50);
              const noTargetProject =
                card.id === 'FIREFIGHT' && rescuableProjects.length === 0;
              const hpExhausted =
                !isUnlimitedLottery &&
                metrics.bossHp <= 0 &&
                card.id !== 'REST_RECOVER' &&
                card.id !== 'BIZ_RECEPTION' &&
                !techMods.immuneBossHospitalize;
              const disabled = isUnlimitedLottery
                ? bossHospitalizedThisTurn || alreadyUsed || needsCash
                : !canDoMore ||
                  alreadyUsed ||
                  needsCash ||
                  noTargetProject ||
                  hpExhausted;

              const isBlackjackAction =
                card.id === 'EMBEZZLE_LOTTERY' && techMods.blackjackCasinoMode;
              const {
                title: dynamicTitle,
                costBadge: dynamicCostBadge,
                effectText: dynamicEffectText,
              } = getActionDisplay(card);

              return (
                <div
                  key={card.id}
                  onMouseEnter={() => setHoveredActionId(card.id)}
                  onMouseLeave={() => setHoveredActionId(null)}
                  onClick={() => setSelectedActionId(card.id)}
                  className={`comic-box-sm rounded-2xl p-3 transition ${
                    selectedActionId === card.id
                      ? 'ring-2 ring-[#D97724]'
                      : ''
                  } ${alreadyUsed ? 'bg-[#EFE4CE]/70 opacity-70' : card.accentBg}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="brass-icon-btn flex h-9 w-9 shrink-0 items-center justify-center text-[#322318]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-black text-[#322318]">
                            {dynamicTitle}
                          </span>
                          <span className="rounded-full border border-[#322318]/40 bg-[#FAF3E0] px-2 py-0.5 text-[10px] font-black text-[#8B4A1B]">
                            {dynamicCostBadge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-medium text-[#5C4532]">
                          {dynamicEffectText}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedActionId(card.id);
                        executeAction(card.id);
                      }}
                      className={`comic-btn shrink-0 rounded-full px-4 py-1.5 text-xs font-black ${
                        alreadyUsed
                          ? 'bg-[#D7EBE2] text-[#1D4E3E]'
                          : card.id === 'EMBEZZLE_LOTTERY'
                            ? 'bg-[#9B2C2C] text-white hover:bg-[#B83232]'
                            : 'bg-[#D97724] text-white hover:bg-[#C26519]'
                      }`}
                    >
                      {alreadyUsed
                        ? isUnlimitedLottery
                          ? t('本回合已满10次', 'Max 10× Reached')
                          : t('本月已执行', 'Done This Month')
                        : noTargetProject
                          ? t('无在建自研/集成单', 'No Eligible Project')
                          : needsCash
                            ? isUnlimitedLottery
                              ? t('已负资产停手', 'Insolvent — Stopped')
                              : card.id === 'EMBEZZLE_LOTTERY'
                                ? t('需账面>50万', `Need Cash > ${formatMoney(50, 'en')}`)
                                : t('现金不足', 'Insufficient Cash')
                            : isUnlimitedLottery
                              ? t(
                                  `押${lotteryStake}万连抽 (${state.lotteryUsesThisTurn}/10)`,
                                  `Bet ${formatMoney(lotteryStake, 'en')} (${state.lotteryUsesThisTurn}/10)`,
                                )
                              : isBlackjackAction
                                ? t('进入 21 点牌桌', 'Play Blackjack')
                                : t('立即执行', 'Execute')}
                    </button>
                  </div>

                  {/* Dark Merchant L6 Multi-Stake Selector */}
                  {card.id === 'EMBEZZLE_LOTTERY' &&
                    techMods.lotteryMultiStakeMode &&
                    !alreadyUsed && (
                      <div
                        className="mt-2 flex flex-wrap items-center gap-2 border-t border-dashed border-[#322318]/20 pt-2 pl-11"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-[11px] font-black text-[#8B2635]">
                          {t('🎰 挪用单注档位：', '🎰 Stake Tier:')}
                        </span>
                        {([50, 100, 200] as const).map((stakeVal) => (
                          <button
                            key={stakeVal}
                            type="button"
                            onClick={() => setLotteryStake(stakeVal)}
                            className={`rounded-full border-2 px-3 py-0.5 text-[11px] font-black transition cursor-pointer ${
                              lotteryStake === stakeVal
                                ? 'border-[#322318] bg-[#8B2635] text-[#FAF3E0] shadow-[2px_2px_0px_#322318]'
                                : 'border-[#322318]/40 bg-[#FAF3E0] text-[#5C4532] hover:bg-[#F3E6CC]'
                            }`}
                          >
                            {t(
                              `${stakeVal} 万（头奖 ${stakeVal * 100}万）`,
                              `${formatMoney(stakeVal, 'en')} (Jackpot ${formatMoney(stakeVal * 100, 'en')})`,
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                  {/* Target Project Selector + Live Progress Reference for Firefight */}
                  {card.id === 'FIREFIGHT' &&
                    rescuableProjects.length > 0 &&
                    !alreadyUsed && (() => {
                      const activeTargetId =
                        targetProjectId || rescuableProjects[0].id;
                      const activeProj =
                        rescuableProjects.find((p) => p.id === activeTargetId) ??
                        rescuableProjects[0];
                      const activeEst = projectEstimates.get(activeProj.id);
                      const rescuedEst = rescuedProjectEstimates.get(activeProj.id);
                      const afterStaffPct = Math.min(
                        100,
                        activeProj.progress + (activeEst?.estimatedGain ?? 0),
                      );
                      const immediateFirefightPct = Math.min(
                        100,
                        activeProj.progress + techMods.firefightProgressBonus,
                      );
                      const afterRescuePct = Math.min(
                        100,
                        immediateFirefightPct + (rescuedEst?.estimatedGain ?? 0),
                      );
                      return (
                        <div
                          className="mt-2 space-y-2 border-t border-dashed border-[#322318]/20 pt-2 pl-11"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-black text-[#664F3B]">
                              {t('救火目标项目：', 'Firefight Target:')}
                            </span>
                            <select
                              value={activeProj.id}
                              onChange={(e) => setTargetProjectId(e.target.value)}
                              className="max-w-full rounded-full border-2 border-[#322318] bg-[#FAF3E0] px-3 py-0.5 text-xs font-black text-[#322318]"
                            >
                              {rescuableProjects.map((p) => {
                                const est = projectEstimates.get(p.id);
                                const projected = Math.min(
                                  100,
                                  p.progress + (est?.estimatedGain ?? 0),
                                );
                                const pName = localizeProjectDisplay(p, lang).name;
                                return (
                                  <option key={p.id} value={p.id}>
                                    {t(
                                      `《${pName}》（当前 ${p.progress}% → 派人预计 ${projected}%）`,
                                      `${pName} (Now ${p.progress}% → Est. ${projected}%)`,
                                    )}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#322318]/30 bg-[#FAF3E0] px-3 py-1.5 text-[11px] font-black">
                            <span className="text-[#5C4532]">
                              {t('当前进度：', 'Current: ')}
                              <strong className="text-[#322318]">
                                {activeProj.progress}%
                              </strong>
                            </span>
                            <span className="text-[#C59449]">→</span>
                            <span className="text-[#1F5447]">
                              {t('本月派人跟进后预计：', 'With Staff: ')}
                              <strong>
                                {afterStaffPct}% (+{activeEst?.estimatedGain ?? 0}%)
                              </strong>
                            </span>
                            <span className="text-[#C59449]">→</span>
                            <span className="rounded-full bg-[#D97724]/15 px-2 py-0.5 text-[#9A420E]">
                              {t(`救火后预计：${afterRescuePct}%`, `After Firefight: ${afterRescuePct}%`)}
                            </span>
                            {activeEst?.hardGateBlocked && (
                              <span className="rounded-full bg-[#9B2C2C] px-2 py-0.5 text-[10px] text-white">
                                {t(
                                  '当前缺硬门槛，救火可破封锁！',
                                  'Hard gate blocked — Firefight breaks through!',
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Special Modal for KTV / Horse Racing Escalation or 100x Lottery Jackpot */}
      {activeSpecialLog?.specialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/75 p-4 backdrop-blur-xs">
          <div className="storybook-panel animate-pop-in relative w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3 text-[#FAF3E0]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <h2 className="font-storybook text-base font-black">
                  {activeSpecialLog.specialModal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDismissedModalCount(specialLogs.length)}
                className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 bg-[#FAF3E0] p-5">
              <SketchArtwork
                src={activeSpecialLog.specialModal.image}
                sceneKey={activeSpecialLog.specialModal.image}
                title={activeSpecialLog.specialModal.title}
                subtitle={t('突发插曲 · 现场纪实', 'Breaking Episode · Field Dispatch')}
                className="aspect-[16/10] w-full"
              />
              <p className="text-sm font-bold leading-relaxed text-[#322318]">
                {activeSpecialLog.specialModal.description}
              </p>
              <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] px-3.5 py-2 text-xs font-black text-[#8B4A1B]">
                {t('📊 数值变动：', '📊 Impact: ')}
                {activeSpecialLog.specialModal.effectsLine}
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setDismissedModalCount(specialLogs.length)}
                  className="victorian-primary-btn px-6 py-2 text-sm"
                >
                  {t('知晓并继续', 'Acknowledge & Continue')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {blackjackOpen && (
        <BlackjackModal onResolve={handleBlackjackResolve} />
      )}
    </section>
  );
}
