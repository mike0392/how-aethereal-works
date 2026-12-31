import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  FastForward,
  FileSpreadsheet,
  Gift,
  PartyPopper,
  Play,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { buildAnnualBonusOptions } from '../data/events';
import { getBranchNodes, getTechModifiers, TECH_NODE_MAP } from '../data/techTree';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
import { formatMoney, useLanguage, type Language } from '../i18n';
import {
  getCompanyScaleLocalized,
  getProjectCategoryLocalized,
  getProjectDeliveryLocalized,
  getStaffRoleLocalized,
  getTechNodeLocalized,
  localizeAnnualBonusOptions,
  localizeMidMonthEvent,
} from '../i18n/localize';
import type { GameState } from '../types/game';
import { ComicStamp, NpcComicAvatar, StaffComicAvatar } from './ComicVisuals';
import { SketchArtwork } from './SketchArtwork';

interface SettlementPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

type ReportTab = 'BUSINESS' | 'FINANCE' | 'HR' | 'RISK';

const CONFETTI_PIECES = Array.from({ length: 18 }, (_, i) => ({
  left: `${5 + ((i * 19) % 90)}%`,
  delay: `${(i % 6) * 0.35}s`,
  color: ['#D97724', '#F2C96B', '#9B2C2C', '#4F7768', '#FAF3E0'][i % 5],
}));

function formatMomDelta(curr: number, prev?: number, lang: Language = 'zh') {
  if (prev === undefined) return null;
  const diff = Math.round((curr - prev) * 10) / 10;
  const pct =
    prev !== 0 ? Math.round(((curr - prev) / Math.abs(prev)) * 100) : null;
  const positive = diff >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-black ${
        positive
          ? 'bg-[#E7F4EE] text-[#1F5447]'
          : 'bg-[#FDF2EE] text-[#9B2C2C]'
      }`}
    >
      {positive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {lang === 'en' ? (
        <>
          MoM {formatMoney(diff, 'en', { signed: true })}
          {pct !== null ? ` (${pct >= 0 ? '+' : ''}${pct}%)` : ''}
        </>
      ) : (
        <>
          环比 {diff >= 0 ? '+' : ''}
          {diff}万
          {pct !== null ? ` (${pct >= 0 ? '+' : ''}${pct}%)` : ''}
        </>
      )}
    </span>
  );
}

export function SettlementPhase({ state, dispatch }: SettlementPhaseProps) {
  const { lang, isEn, t } = useLanguage();
  const report = state.pendingReport;

  // ========== 第 1 回合开局简报（彻底修复标题与背景色块重叠！） ==========
  if (!report) {
    const kpiTarget = getTechModifiers(state.unlockedTechIds).annualKpiTarget;
    return (
      <section className="mx-auto max-w-4xl">
        <div className="storybook-panel overflow-hidden">
          {/* 顶部独立深棕标题栏，避免任何文字与色块重叠 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] bg-[#322318] px-6 py-4 text-[#FAF3E0]">
            <div>
              <span className="inline-block rounded-full bg-[#D97724] px-3 py-0.5 text-[11px] font-black text-white">
                {t(
                  'FY1 · 第 1 个月 · 任职就位简报',
                  'FY1 · Month 1 · Executive Onboarding Brief',
                )}
              </span>
              <h1 className="font-storybook mt-2 text-2xl font-black tracking-wide text-[#FAF3E0] sm:text-3xl">
                {t(
                  `欢迎接手「${state.companyName}」IT 子公司！`,
                  `Welcome to the Helm of "${state.companyName}" IT Subsidiary!`,
                )}
              </h1>
            </div>
            <ComicStamp
              text={t('正式履新', 'REPORTING IN')}
              tone="amber"
              size="lg"
              animate
            />
          </div>

          <div className="space-y-4 bg-[#FAF3E0] p-5">
            {/* 初始五位元老亮相 */}
            <div className="rounded-2xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-storybook text-sm font-black text-[#322318]">
                  {t(
                    '🌟 初始五位元老（第 10 月解锁 FDE 潜质）',
                    '🌟 Founding 5 Veterans (FDE Potential Unlocks Month 10)',
                  )}
                </span>
                <span className="rounded-full bg-[#322318] px-2.5 py-0.5 text-[10px] font-black text-amber-200">
                  {t('1 档 · 10 人 / 5 项目', 'Tier 1 · 10 Staff / 5 Projects')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {state.staff.map((m) => {
                  const roleMeta = getStaffRoleLocalized(m.role, lang);
                  return (
                    <div
                      key={m.id}
                      className="flex flex-col items-center rounded-xl border border-[#322318]/45 bg-[#FAF3E0] p-2 text-center"
                    >
                      <StaffComicAvatar
                        role={m.role}
                        avatarIndex={m.avatarIndex}
                        size={46}
                      />
                      <div className="mt-1 text-xs font-black text-[#322318]">
                        {m.name}
                      </div>
                      <span
                        className={`mt-0.5 rounded-full border border-[#322318] px-2 py-0.5 text-[10px] font-black ${roleMeta.badgeClass}`}
                      >
                        {roleMeta.label}
                      </span>
                      <div className="mt-1 text-[10px] font-bold text-[#664F3B]">
                        {t(
                          `效${m.efficiency} · ${m.monthlySalary}万`,
                          `Eff ${m.efficiency} · ${formatMoney(m.monthlySalary, 'en')}`,
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 核心红线速览 */}
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border-2 border-[#322318] bg-white/90 p-3">
                <div className="text-xs font-black text-[#9B2C2C]">
                  {t('⚠️ 出局红线', '⚠️ Elimination Red Lines')}
                </div>
                <ul className="mt-1 space-y-0.5 text-[11px] font-bold text-[#4B3626]">
                  <li>
                    {t(
                      '• 现金连 3 月 < 0 → 破产',
                      '• Cash < 0 for 3 straight months → Bankrupt',
                    )}
                  </li>
                  <li>
                    {t(
                      '• 合规连 2 月 < 20 → 熔断',
                      '• Compliance < 20 for 2 straight months → Meltdown',
                    )}
                  </li>
                  <li>
                    {t(
                      `• 第 12/24 月考核 < ${kpiTarget} → 免职`,
                      `• Month 12/24 KPI < ${kpiTarget} → Dismissed`,
                    )}
                  </li>
                </ul>
              </div>
              <div className="rounded-xl border-2 border-[#322318] bg-white/90 p-3">
                <div className="text-xs font-black text-[#2E6B5E]">
                  {t('📋 商机与规模', '📋 Deals & Scaling')}
                </div>
                <ul className="mt-1 space-y-0.5 text-[11px] font-bold text-[#4B3626]">
                  <li>
                    {t(
                      '• 每月 10 标书翻 3/4/5 张',
                      '• Flip 3/4/5 of 10 tenders monthly',
                    )}
                  </li>
                  <li>
                    {t(
                      '• 政府单合规≥50 · 次月锁人',
                      '• Gov deals: Compliance ≥50 · Staff locked next month',
                    )}
                  </li>
                  <li>
                    {t(
                      '• 企业单 35% 延期 1–3 月回款',
                      '• Corp deals: 35% chance of 1–3 mo payment delay',
                    )}
                  </li>
                </ul>
              </div>
              <div className="rounded-xl border-2 border-[#322318] bg-white/90 p-3">
                <div className="text-xs font-black text-[#8A440B]">
                  {t('💡 关键机制', '💡 Key Mechanics')}
                </div>
                <ul className="mt-1 space-y-0.5 text-[11px] font-bold text-[#4B3626]">
                  <li>
                    {t(
                      '• 士气 ≥ 90 免疫挖角离职',
                      '• Morale ≥ 90 grants poaching & quit immunity',
                    )}
                  </li>
                  <li>
                    {t(
                      '• 管培生满 3 单可确认转正',
                      '• Trainees can be promoted after 3 delivered projects',
                    )}
                  </li>
                  <li>
                    {t(
                      '• 24 月终局按双维评级结算',
                      '• Month 24 finale scored on dual-axis ratings',
                    )}
                  </li>
                </ul>
              </div>
            </div>

            <div className="mobile-sticky-cta pt-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  dispatch({ type: 'CONFIRM_SETTLEMENT' });
                }}
                className="victorian-primary-btn px-7 py-3 text-sm sm:text-base"
              >
                {state.gameMode === 'TALENT'
                  ? t(
                      '翻开手账，进入第 1 月【运营天赋确认】',
                      'Open Ledger — Month 1 [Ops Talents]',
                    )
                  : t(
                      '翻开手账，进入第 1 月【人事调配】',
                      'Open Ledger — Month 1 [HR & Staffing]',
                    )}
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ========== 第 2 回合起：30 天逐日滚动 + 四大模块月度经营报告 ==========
  const [day, setDay] = useState(1);
  const [speed, setSpeed] = useState<1 | 3>(1);
  const [activeTab, setActiveTab] = useState<ReportTab>('BUSINESS');
  const [scaleModalDismissed, setScaleModalDismissed] = useState(false);

  const pendingMidEvents = report.midMonthEvents.filter(
    (e) => e.choice === 'PENDING',
  );
  const activeMidPopup = pendingMidEvents.find((e) => e.day <= day);
  const locMidPopup = activeMidPopup
    ? localizeMidMonthEvent(activeMidPopup, lang)
    : null;
  const isAnimating = day < 30;

  useEffect(() => {
    setDay(1);
    setSpeed(1);
    setActiveTab('BUSINESS');
    setScaleModalDismissed(false);
  }, [report.settledTurn]);

  useEffect(() => {
    if (day >= 30 || activeMidPopup) return;
    const ms = speed === 3 ? 32 : 95;
    const timer = window.setTimeout(() => {
      setDay((d) => Math.min(30, d + 1));
    }, ms);
    return () => window.clearTimeout(timer);
  }, [day, speed, activeMidPopup]);

  const visibleLogs = useMemo(
    () => report.dailyLogs.filter((l) => l.day <= day),
    [report.dailyLogs, day],
  );

  const runningCash = useMemo(() => {
    const delta = visibleLogs.reduce((sum, l) => sum + (l.cashDelta ?? 0), 0);
    return Math.round((report.cashStart + delta) * 10) / 10;
  }, [visibleLogs, report.cashStart]);

  const hasFinalEnding = Boolean(state.ending);
  const isFailureEnding =
    state.ending === 'BANKRUPT' ||
    state.ending === 'KPI_DISMISSED' ||
    state.ending === 'AUDIT_MELTDOWN';
  const pendingFdeCount = report.fdeRaiseRequests.filter(
    (r) => r.status === 'PENDING',
  ).length;
  const pendingTraineePromoCount = (
    report.traineePromotionRequests ?? []
  ).filter((r) => r.status === 'PENDING').length;
  const pendingBonus =
    report.annualBonusDecision?.chosenOptionId === 'PENDING';
  const hrNeedsAttention =
    !hasFinalEnding &&
    (pendingFdeCount > 0 || pendingTraineePromoCount > 0 || pendingBonus);
  const canConfirmSettlement =
    !isAnimating && pendingMidEvents.length === 0 && !hrNeedsAttention;

  const fs = report.financialStatement;

  const handleSkipAnimation = () => {
    audioEngine.playSfx('click');
    if (pendingMidEvents.length > 0) {
      setDay(pendingMidEvents[0].day);
    } else {
      setDay(30);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      <div className="storybook-panel overflow-hidden">
        {/* Top Dark Espresso Report Header + Rolling Calendar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-12 w-16 flex-col items-center justify-center rounded-xl border-2 border-[#C59449] bg-[#FAF3E0] text-[#322318] shadow-md">
              <span className="text-[9px] font-black tracking-widest text-[#9B2C2C]">
                DAY
              </span>
              <span className="text-xl font-black leading-none tabular-nums">
                {String(day).padStart(2, '0')}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-amber-300" />
                <h1 className="font-storybook text-lg font-black tracking-wide">
                  {t(
                    `第 ${report.settledTurn} 月经营月报复盘`,
                    `Month ${report.settledTurn} Monthly Operations Review`,
                  )}
                </h1>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs font-bold text-amber-100/85">
                <span>
                  {t(
                    `期初现金 ${report.cashStart}万`,
                    `Opening Cash ${formatMoney(report.cashStart, 'en')}`,
                  )}
                </span>
                <span>→</span>
                <span className="font-black text-amber-300">
                  {t(
                    `当前现金 ${isAnimating ? runningCash : report.cashEnd}万`,
                    `Current Cash ${formatMoney(isAnimating ? runningCash : report.cashEnd, 'en')}`,
                  )}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    report.netCashFlow >= 0
                      ? 'bg-emerald-900/90 text-emerald-200'
                      : 'bg-rose-900/90 text-rose-200'
                  }`}
                >
                  {t(
                    `本月净现金流 ${report.netCashFlow >= 0 ? '+' : ''}${report.netCashFlow}万`,
                    `Net Cash Flow ${formatMoney(report.netCashFlow, 'en', { signed: true })}`,
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAnimating ? (
              <>
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 3 : 1))}
                  className="comic-btn flex items-center gap-1 rounded-full bg-[#FAF3E0] px-3 py-1.5 text-xs font-black text-[#322318]"
                >
                  <Play className="h-3.5 w-3.5" />
                  {t(`${speed}x 速度`, `${speed}x Speed`)}
                </button>
                <button
                  type="button"
                  onClick={handleSkipAnimation}
                  className="comic-btn flex items-center gap-1 rounded-full bg-[#D97724] px-3.5 py-1.5 text-xs font-black text-white"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  {t('跳过动画', 'Skip')}
                </button>
              </>
            ) : (
              <ComicStamp
                text={
                  report.netCashFlow >= 0
                    ? t('月结盈利', 'NET SURPLUS')
                    : t('月结赤字', 'NET DEFICIT')
                }
                tone={report.netCashFlow >= 0 ? 'green' : 'red'}
                size="md"
                animate
              />
            )}
          </div>
        </div>

        {/* 4 Physical Folder Module Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b-2 border-[#322318] bg-[#EADBC0] px-4 pt-2.5">
          {(
            [
              {
                id: 'BUSINESS',
                label: t('业务推进模块', 'Operations'),
                icon: Briefcase,
                badge: t(
                  `${report.projectSummaries.length}单`,
                  `${report.projectSummaries.length} deals`,
                ),
                alert: false,
              },
              {
                id: 'FINANCE',
                label: t('财务模块', 'Finance'),
                icon: FileSpreadsheet,
                badge: isEn
                  ? formatMoney(fs.netProfit, 'en', { signed: true })
                  : `${fs.netProfit >= 0 ? '+' : ''}${fs.netProfit}万`,
                alert: false,
              },
              {
                id: 'HR',
                label: t('人力模块', 'HR'),
                icon: Users,
                badge: hrNeedsAttention
                  ? t('待拍板!', 'Action!')
                  : t(
                      `${report.hrEvents.length}条动态`,
                      `${report.hrEvents.length} events`,
                    ),
                alert: hrNeedsAttention,
              },
              {
                id: 'RISK',
                label: t('风险模块', 'Risk & Audit'),
                icon: ShieldAlert,
                badge: report.auditLiquidation
                  ? t('含审计清算', 'Audit Due')
                  : t(
                      `${report.midMonthEvents.length}件`,
                      `${report.midMonthEvents.length} items`,
                    ),
                alert: Boolean(
                  report.auditLiquidation?.items.some((i) => i.exploded),
                ),
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tab');
                  setActiveTab(tab.id);
                }}
                className={`flex items-center gap-1.5 rounded-t-xl border-2 border-b-0 border-[#322318] px-3.5 py-2 text-xs font-black transition ${
                  active
                    ? '-mb-[2px] bg-[#FAF3E0] text-[#322318]'
                    : 'bg-[#DFCCA8] text-[#5C4532] hover:bg-[#EFE2C8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    tab.alert
                      ? 'bg-[#9B2C2C] text-white'
                      : active
                        ? 'bg-[#322318] text-amber-200'
                        : 'bg-[#FAF3E0] text-[#5C4532]'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Module Body */}
        <div className="bg-[#FAF3E0] p-5">
          {/* 1) BUSINESS MODULE */}
          {activeTab === 'BUSINESS' && (
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Left: Daily Ticker Stream */}
              <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 lg:col-span-7">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#322318]/20 pb-2 text-xs font-black text-[#322318]">
                  <span>
                    {t(
                      `📆 30 天运营流水实录（Day 1 ~ Day ${day}）`,
                      `📆 30-Day Operations Log (Day 1 – Day ${day})`,
                    )}
                  </span>
                  <span className="text-[#7A614A]">
                    {t(
                      `共 ${visibleLogs.length} / ${report.dailyLogs.length} 条`,
                      `${visibleLogs.length} / ${report.dailyLogs.length} entries`,
                    )}
                  </span>
                </div>
                <div className="max-h-[370px] space-y-2 overflow-y-auto pr-1">
                  {visibleLogs.map((log, i) => (
                    <div
                      key={`${log.day}-${i}`}
                      className={`animate-pop-in flex items-start justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                        log.tone === 'income'
                          ? 'border-[#2E6B5E]/40 bg-[#EDF6F2]'
                          : log.tone === 'expense'
                            ? 'border-[#9B2C2C]/35 bg-[#FDF2EE]'
                            : log.tone === 'warning'
                              ? 'border-[#B45309]/50 bg-[#FEF5E2]'
                              : log.tone === 'milestone'
                                ? 'border-[#C59449] bg-[#FAF0D7]'
                                : 'border-[#322318]/20 bg-[#FAF3E0]'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="mt-0.5 shrink-0 rounded-full bg-[#322318] px-2 py-0.5 text-[10px] font-black text-amber-200">
                          D{log.day}
                        </span>
                        <div>
                          <div className="font-black text-[#322318]">
                            {log.title}
                          </div>
                          <div className="mt-0.5 text-[11px] font-medium text-[#5C4532]">
                            {log.detail}
                          </div>
                        </div>
                      </div>
                      {log.cashDelta !== undefined && (
                        <span
                          className={`shrink-0 font-black tabular-nums ${
                            log.cashDelta >= 0
                              ? 'text-[#1F5447]'
                              : 'text-[#9B2C2C]'
                          }`}
                        >
                          {isEn
                            ? formatMoney(log.cashDelta, 'en', { signed: true })
                            : `${log.cashDelta >= 0 ? '+' : ''}${log.cashDelta}万`}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Project Progress Cards */}
              <div className="space-y-2.5 lg:col-span-5">
                <div className="text-xs font-black text-[#322318]">
                  {t(
                    '📊 本月项目推进与验收清单',
                    '📊 Monthly Project Progress & Sign-Offs',
                  )}
                </div>
                {report.projectSummaries.length === 0 ? (
                  <div className="rounded-xl border-2 border-dashed border-[#C59449] bg-[#F5EAD2] p-6 text-center text-xs font-bold text-[#664F3B]">
                    {t('本月无在建推进项目', 'No active projects this month')}
                  </div>
                ) : (
                  report.projectSummaries.map((p) => (
                    <div
                      key={p.projectId}
                      className="rounded-xl border-2 border-[#322318] bg-white/95 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded-full border border-[#322318] bg-[#F5EAD2] px-2 py-0.5 text-[10px] font-black">
                              {getProjectCategoryLocalized(p.category, lang).shortLabel}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${getProjectDeliveryLocalized(p.deliveryMode, lang).badgeClass}`}
                            >
                              {getProjectDeliveryLocalized(p.deliveryMode, lang).shortLabel}
                            </span>
                          </div>
                          <div className="mt-1 text-xs font-black text-[#322318]">
                            {p.projectName}
                          </div>
                        </div>
                        {p.statusStamp && (
                          <ComicStamp
                            text={p.statusStamp}
                            tone={
                              p.overdue || p.overdueFine > 0
                                ? 'red'
                                : p.completed
                                  ? 'green'
                                  : 'amber'
                            }
                            size="sm"
                          />
                        )}
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#322318] bg-[#EFE2C6]">
                        <div
                          className="h-full bg-[#4F7768] transition-all"
                          style={{
                            width: `${isAnimating ? p.progressBefore : p.progressAfter}%`,
                          }}
                        />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between text-[11px] font-bold text-[#5C4532]">
                        <span>
                          {t(
                            `进度：${p.progressBefore}% → ${p.progressAfter}%`,
                            `Progress: ${p.progressBefore}% → ${p.progressAfter}%`,
                          )}
                        </span>
                        {p.payoutCash > 0 && (
                          <span className="text-[#1F5447]">
                            {isEn
                              ? `Collected ${formatMoney(p.payoutCash, 'en', { signed: true })}${
                                  p.subcontractCost > 0
                                    ? ` (Subcontract -${formatMoney(p.subcontractCost, 'en')})`
                                    : ''
                                }`
                              : `回款 +${p.payoutCash}万${
                                  p.subcontractCost > 0
                                    ? ` (分包 -${p.subcontractCost}万)`
                                    : ''
                                }`}
                          </span>
                        )}
                        {p.overdueFine > 0 && (
                          <span className="text-[#9B2C2C]">
                            {t(
                              `罚款 -${p.overdueFine}万`,
                              `Fine -${formatMoney(p.overdueFine, 'en')}`,
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}

                {report.completedTech && (() => {
                  const techDef = TECH_NODE_MAP[report.completedTech.techId];
                  const locTech = techDef
                    ? getTechNodeLocalized(techDef, lang)
                    : null;
                  const techName = locTech?.name ?? report.completedTech.name;
                  const techSummary =
                    locTech?.effectSummary ?? report.completedTech.effectSummary;
                  return (
                    <div className="rounded-xl border-2 border-[#2E6B5E] bg-[#EDF7F2] p-3 text-xs text-[#1F5447] shadow-[2px_2px_0px_#1F5447]">
                      <div className="font-storybook font-black">
                        {t(
                          `✨ 运营天赋领悟完成：【${techName}】正式生效！`,
                          `✨ Ops Talent Mastered: [${techName}] Is Now Active!`,
                        )}
                      </div>
                      <p className="mt-1 text-[11px] font-bold">{techSummary}</p>
                    </div>
                  );
                })()}

                {!report.completedTech && report.techProgressNote && (
                  <div className="rounded-xl border border-[#8A5410]/50 bg-[#FFF8E6] px-3 py-2 text-[11px] font-bold text-[#7A4B16]">
                    ⚙️ {report.techProgressNote}
                  </div>
                )}

                {report.fdePassiveTriggers && report.fdePassiveTriggers.length > 0 && (
                  <div className="fde-gold-card rounded-xl border-2 border-[#322318] p-3 text-xs font-black text-[#322318]">
                    <div>
                      {t('✦ FDE 专属被动触发：', '✦ FDE Passive Triggers:')}
                    </div>
                    <ul className="mt-1 space-y-0.5 text-[11px] font-bold">
                      {report.fdePassiveTriggers.map((trig, idx) => (
                        <li key={idx}>• {trig}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2) FINANCE MODULE (With MoM Comparison!) */}
          {activeTab === 'FINANCE' && (
            <div className="space-y-4">
              {/* Top 3 KPI Summary Cards with MoM */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="text-xs font-bold text-[#7A614A]">
                    {t('本月营业总收入', 'Monthly Gross Revenue')}
                  </div>
                  <div className="mt-1 text-2xl font-black text-[#1F5447] tabular-nums">
                    {isEn
                      ? formatMoney(fs.totalRevenue, 'en', { signed: true })
                      : `+${fs.totalRevenue} 万`}
                  </div>
                  <div className="mt-1.5">
                    {formatMomDelta(fs.totalRevenue, fs.prevMonthRevenue, lang) ?? (
                      <span className="text-[11px] font-bold text-[#7A614A]">
                        {t('首月结算无上月环比', 'First month — no MoM baseline')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="text-xs font-bold text-[#7A614A]">
                    {t(
                      `本月净利润（毛利率 ${fs.grossMarginPct}%）`,
                      `Net Profit (Gross Margin ${fs.grossMarginPct}%)`,
                    )}
                  </div>
                  <div
                    className={`mt-1 text-2xl font-black tabular-nums ${
                      fs.netProfit >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {isEn
                      ? formatMoney(fs.netProfit, 'en', { signed: true })
                      : `${fs.netProfit >= 0 ? '+' : ''}${fs.netProfit} 万`}
                  </div>
                  <div className="mt-1.5">
                    {formatMomDelta(fs.netProfit, fs.prevMonthNetProfit, lang) ?? (
                      <span className="text-[11px] font-bold text-[#7A614A]">
                        {t('首月结算无上月环比', 'First month — no MoM baseline')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="text-xs font-bold text-[#7A614A]">
                    {t('期末账面现金', 'Closing Cash Balance')}
                  </div>
                  <div
                    className={`mt-1 text-2xl font-black tabular-nums ${
                      fs.closingCash >= 0 ? 'text-[#322318]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {isEn
                      ? formatMoney(fs.closingCash, 'en')
                      : `${fs.closingCash} 万`}
                  </div>
                  <div className="mt-1.5">
                    {formatMomDelta(fs.closingCash, fs.prevMonthCash, lang)}
                  </div>
                </div>
              </div>

              {/* Detailed Ledger Table */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 text-xs">
                  <div className="mb-2 border-b-2 border-[#322318] pb-1.5 font-storybook text-sm font-black text-[#1F5447]">
                    {t('📈 收入与毛利明细', '📈 Revenue & Gross Margin')}
                  </div>
                  <div className="space-y-1.5 font-bold">
                    <LedgerRow label={t('自研项目验收收入', 'In-House Project Revenue')} value={fs.inHouseProjectRevenue} positive lang={lang} />
                    <LedgerRow label={t('外包管理合同收入', 'Outsourced Mgmt Revenue')} value={fs.outsourcedMgmtRevenue} positive lang={lang} />
                    <LedgerRow label={t('自派驻场月结收入', 'Staff-Aug Monthly Revenue')} value={fs.staffOutsourcingRevenue} positive lang={lang} />
                    <LedgerRow label={t('返利 / 奖励 / 其他收入', 'Rebates / Bonuses / Other')} value={fs.otherRevenue} positive lang={lang} />
                    <div className="my-1.5 border-t border-dashed border-[#322318]/30" />
                    <LedgerRow label={t('减：外包分包直接成本', 'Less: Subcontracting Cost')} value={-fs.subcontractCost} lang={lang} />
                    <LedgerRow label={t('减：加速专项直接投入', 'Less: Rush Acceleration Spend')} value={-fs.projectDirectCost} lang={lang} />
                    <div className="my-1.5 border-t-2 border-[#322318]" />
                    <LedgerRow label={t('本月营业毛利', 'Monthly Gross Profit')} value={fs.grossProfit} bold lang={lang} />
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 text-xs">
                  <div className="mb-2 border-b-2 border-[#322318] pb-1.5 font-storybook text-sm font-black text-[#9B2C2C]">
                    {t('📉 期间费用与资金结余', '📉 Operating Expenses & Cash Position')}
                  </div>
                  <div className="space-y-1.5 font-bold">
                    <LedgerRow label={t('全员月薪与奖金支出', 'Payroll & Bonuses')} value={-fs.payrollExpense} lang={lang} />
                    <LedgerRow label={t('写字楼房租与云资源', 'Office Rent & Cloud Infra')} value={-fs.overheadExpense} lang={lang} />
                    <LedgerRow label={t('员工福利与团建开销', 'Staff Welfare & Team Building')} value={-fs.moraleWelfareExpense} lang={lang} />
                    <LedgerRow label={t('逾期违约与审计罚款', 'Overdue Penalties & Audit Fines')} value={-fs.fineAndAuditExpense} lang={lang} />
                    <div className="my-1.5 border-t border-dashed border-[#322318]/30" />
                    <LedgerRow label={t('期初现金余额', 'Opening Cash Balance')} value={fs.openingCash} neutral lang={lang} />
                    <LedgerRow label={t('期末现金余额', 'Closing Cash Balance')} value={fs.closingCash} bold lang={lang} />
                  </div>
                </div>
              </div>

              {/* Enterprise Deferred Receivables Watchlist */}
              {(state.pendingReceivables.length > 0 ||
                (report.deferredPaymentsCollected &&
                  report.deferredPaymentsCollected.length > 0)) && (() => {
                const pendingTotal = state.pendingReceivables.reduce(
                  (s, r) => s + r.amount,
                  0,
                );
                return (
                  <div className="rounded-2xl border-2 border-[#8A5A2B] bg-[#FAF0D7] p-4 text-xs">
                    <div className="mb-2 flex items-center justify-between font-storybook text-sm font-black text-[#322318]">
                      <span>
                        {t(
                          '⏳ 企业单延期应收账款台账',
                          '⏳ Deferred Receivables Ledger',
                        )}
                      </span>
                      <span className="rounded-full bg-[#322318] px-2.5 py-0.5 text-[10px] text-amber-200">
                        {t(
                          `待收合计 ${pendingTotal} 万`,
                          `Outstanding ${formatMoney(pendingTotal, 'en')}`,
                        )}
                      </span>
                    </div>
                    {report.deferredPaymentsCollected &&
                      report.deferredPaymentsCollected.length > 0 && (
                        <div className="mb-2 space-y-1">
                          {report.deferredPaymentsCollected.map((c) => (
                            <div
                              key={c.id}
                              className="rounded-lg bg-[#E7F4EE] px-3 py-1.5 font-black text-[#1F5447]"
                            >
                              {t(
                                `✓ 本月已追回延期款：《${c.projectName}》+${c.amount}万（原第 ${c.originalTurn} 月延期 ${c.delayMonths} 月）`,
                                `✓ Deferred Payment Collected: "${c.projectName}" ${formatMoney(c.amount, 'en', { signed: true })} (delayed ${c.delayMonths} mo from Month ${c.originalTurn})`,
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    {state.pendingReceivables.length === 0 ? (
                      <div className="font-bold text-[#664F3B]">
                        {t(
                          '当前所有企业延期账款均已收回！',
                          'All deferred corporate receivables have been collected!',
                        )}
                      </div>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {state.pendingReceivables.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex items-center justify-between rounded-xl border border-[#322318]/35 bg-[#FAF3E0] px-3 py-2 font-bold"
                          >
                            <div>
                              <div className="font-black text-[#322318]">
                                {isEn ? `"${rec.projectName}"` : `《${rec.projectName}》`}
                              </div>
                              <div className="text-[10px] text-[#664F3B]">
                                {t(
                                  `预计第 ${rec.dueTurn} 月到账（延期 ${rec.delayMonths} 月）`,
                                  `Due Month ${rec.dueTurn} (${rec.delayMonths}-mo delay)`,
                                )}
                              </div>
                            </div>
                            <span className="text-sm font-black text-[#8B4A1B]">
                              {isEn
                                ? formatMoney(rec.amount, 'en', { signed: true })
                                : `+${rec.amount}万`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* 3) HR MODULE (Interactive FDE Raises + Year-End Bonus + Staff Events!) */}
          {activeTab === 'HR' && (
            <div className="space-y-4">
              {/* Interactive Year-End Bonus Decision (Dec 31, Turn 12) */}
              {report.annualBonusDecision && (
                <div className="rounded-2xl border-2 border-[#8A5A2B] bg-[#FAF0D7] p-4 shadow-[3px_3px_0px_#322318]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Gift className="h-5 w-5 text-[#9B2C2C]" />
                      <h3 className="font-storybook text-base font-black text-[#322318]">
                        {t(
                          `🎊 第 ${report.annualBonusDecision.fiscalYear} 财年岁末年终奖拍板大会`,
                          `🎊 FY${report.annualBonusDecision.fiscalYear} Year-End Bonus Decision`,
                        )}
                      </h3>
                    </div>
                    {report.annualBonusDecision.chosenOptionId !== 'PENDING' && (
                      <ComicStamp
                        text={t('已拍板', 'DECIDED')}
                        tone="green"
                        size="sm"
                        animate
                      />
                    )}
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#5C4532]">
                    {t(
                      `12 月封账在即，当前月薪盘子约 ${report.annualBonusDecision.totalPayroll} 万，请选择今年年终奖发放档位：`,
                      `December books are closing. Current monthly payroll is ~${formatMoney(report.annualBonusDecision.totalPayroll, 'en')}. Choose this year's bonus tier:`,
                    )}
                  </p>

                  {report.annualBonusDecision.chosenOptionId === 'PENDING' ? (
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                      {localizeAnnualBonusOptions(
                        buildAnnualBonusOptions(
                          report.annualBonusDecision.totalPayroll,
                        ),
                        lang,
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx(
                              opt.id === 'NONE' ? 'alert' : 'coin',
                            );
                            dispatch({
                              type: 'RESOLVE_ANNUAL_BONUS',
                              optionId: opt.id,
                            });
                          }}
                          className="comic-btn flex flex-col justify-between rounded-xl bg-[#FAF3E0] p-3 text-left hover:bg-white"
                        >
                          <div>
                            <div className="text-xs font-black text-[#322318]">
                              {opt.label}
                            </div>
                            <p className="mt-1 text-[11px] font-medium text-[#664F3B]">
                              {opt.flavorText}
                            </p>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1 text-[10px] font-black">
                            <span className="rounded-full bg-[#FDF2EE] px-2 py-0.5 text-[#9B2C2C]">
                              {t(
                                `现金 -${opt.cashCost}万`,
                                `Cash -${formatMoney(opt.cashCost, 'en')}`,
                              )}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 ${
                                opt.moraleDelta >= 0
                                  ? 'bg-[#E7F4EE] text-[#1F5447]'
                                  : 'bg-[#FDF2EE] text-[#9B2C2C]'
                              }`}
                            >
                              {t(
                                `士气 ${opt.moraleDelta >= 0 ? '+' : ''}${opt.moraleDelta}`,
                                `Morale ${opt.moraleDelta >= 0 ? '+' : ''}${opt.moraleDelta}`,
                              )}
                            </span>
                            {opt.reputationDelta > 0 && (
                              <span className="rounded-full bg-[#F5E4BE] px-2 py-0.5 text-[#7A4B16]">
                                {t(
                                  `口碑 +${opt.reputationDelta}`,
                                  `Rep +${opt.reputationDelta}`,
                                )}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-2.5 rounded-xl bg-white/90 px-3 py-2 text-xs font-black text-[#1F5447]">
                      ✓ {report.annualBonusDecision.outcomeNote}
                    </div>
                  )}
                </div>
              )}

              {/* Interactive Trainee Promotion Confirmations (3 Completed Projects) */}
              {(report.traineePromotionRequests?.length ?? 0) > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-black text-[#1F5447]">
                    {t(
                      '🎓 管培生转正审批（已圆满参与 3 个验收项目，请手动决定是否转正）',
                      '🎓 Trainee Promotion Review (3 delivered projects completed — confirm full-time status)',
                    )}
                  </div>
                  {(report.traineePromotionRequests ?? []).map((req) => (
                    <div
                      key={req.id}
                      className="rounded-2xl border-2 border-[#322318] bg-[#EDF7F2] p-4 shadow-[3px_3px_0px_#322318]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <StaffComicAvatar
                            role={req.role}
                            avatarIndex={req.avatarIndex}
                            size={52}
                          />
                          <div>
                            <div className="text-sm font-black text-[#322318]">
                              {t(
                                `${req.staffName}（管培生 · ${getStaffRoleLocalized(req.role, lang).label}）申请转正`,
                                `${req.staffName} (Trainee · ${getStaffRoleLocalized(req.role, lang).label}) — Promotion Review`,
                              )}
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-[#3D5A4C]">
                              {t(
                                `已参与 ${req.completedProjects} 个验收项目 · 转正后能力 `,
                                `${req.completedProjects} delivered projects · Eff `,
                              )}
                              <strong className="text-[#1F5447]">
                                {req.currentEfficiency} → {req.proposedEfficiency}
                                {t('（+35）', ' (+35)')}
                              </strong>
                              {t('，月薪 ', ', Salary ')}
                              <strong className="text-[#8B4A1B]">
                                {isEn
                                  ? `${formatMoney(req.currentSalary, 'en')} → ${formatMoney(req.proposedSalary, 'en')}/mo (+15%)`
                                  : `${req.currentSalary}万 → ${req.proposedSalary}万/月（+15%）`}
                              </strong>
                            </div>
                          </div>
                        </div>

                        {req.status === 'PENDING' ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playSfx('stamp');
                                dispatch({
                                  type: 'RESOLVE_TRAINEE_PROMOTION',
                                  requestId: req.id,
                                  promote: true,
                                });
                              }}
                              className="comic-btn rounded-full bg-[#2E6B5E] px-4 py-1.5 text-xs font-black text-white hover:bg-[#235449]"
                            >
                              {t(
                                '批准转正（能力+35 · 士气+1）',
                                'Approve Promotion (Eff +35 · Morale +1)',
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playSfx('click');
                                dispatch({
                                  type: 'RESOLVE_TRAINEE_PROMOTION',
                                  requestId: req.id,
                                  promote: false,
                                });
                              }}
                              className="comic-btn rounded-full bg-[#FAF3E0] px-4 py-1.5 text-xs font-black text-[#5C4532] hover:bg-[#EFE2C6]"
                            >
                              {t(
                                '暂不转正（维持管培生现状）',
                                'Keep as Trainee',
                              )}
                            </button>
                          </div>
                        ) : (
                          <ComicStamp
                            text={
                              req.status === 'PROMOTED'
                                ? t('批准转正', 'PROMOTED')
                                : t('维持现状', 'KEPT')
                            }
                            tone={req.status === 'PROMOTED' ? 'green' : 'amber'}
                            size="sm"
                            animate
                          />
                        )}
                      </div>
                      {req.outcomeNote && (
                        <div className="mt-2.5 rounded-xl border border-[#322318]/25 bg-white/85 px-3 py-1.5 text-xs font-bold text-[#322318]">
                          {req.outcomeNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Interactive FDE 6-Month Raise Requests */}
              {report.fdeRaiseRequests.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-black text-[#8A440B]">
                    {t(
                      '💼 FDE 金卡调薪申请（入职/培养满 6 个月触发，请逐一拍板）',
                      '💼 FDE Gold-Card Raise Requests (6-Month Tenure Review)',
                    )}
                  </div>
                  {report.fdeRaiseRequests.map((req) => (
                    <div
                      key={req.id}
                      className="fde-gold-card rounded-2xl border-2 border-[#322318] p-4 shadow-[3px_3px_0px_#322318]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <StaffComicAvatar
                            role="FDE"
                            avatarIndex={req.avatarIndex}
                            size={52}
                          />
                          <div>
                            <div className="text-sm font-black text-[#322318]">
                              {t(
                                `${req.staffName}（FDE）提出加薪 +${req.raisePct}%`,
                                `${req.staffName} (FDE) Requests a +${req.raisePct}% Raise`,
                              )}
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-[#5C3A16]">
                              {t(
                                `当前月薪 ${req.currentSalary}万 → 期望调至 `,
                                `Current ${formatMoney(req.currentSalary, 'en')}/mo → Asking `,
                              )}
                              <strong className="text-[#9B2C2C]">
                                {isEn
                                  ? `${formatMoney(req.proposedSalary, 'en')}/mo`
                                  : `${req.proposedSalary}万/月`}
                              </strong>
                              {req.refusalCountBefore > 0 && (
                                <span className="ml-2 rounded-full bg-[#9B2C2C] px-2 py-0.5 text-[10px] text-white">
                                  {t(
                                    '⚠️ 此前已拒 1 次，再拒必离职（士气≥90除外）',
                                    '⚠️ Refused once before — next refusal guarantees quit (unless Morale ≥ 90)',
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {req.status === 'PENDING' ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playSfx('coin');
                                dispatch({
                                  type: 'RESOLVE_FDE_RAISE',
                                  requestId: req.id,
                                  accept: true,
                                });
                              }}
                              className="comic-btn rounded-full bg-[#4F7768] px-4 py-1.5 text-xs font-black text-white hover:bg-[#3F6456]"
                            >
                              {t(
                                '同意加薪（6个月稳定 · 士气+2）',
                                'Approve Raise (6-mo lock · Morale +2)',
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playSfx('alert');
                                dispatch({
                                  type: 'RESOLVE_FDE_RAISE',
                                  requestId: req.id,
                                  accept: false,
                                });
                              }}
                              className="comic-btn rounded-full bg-[#FAF3E0] px-4 py-1.5 text-xs font-black text-[#9B2C2C] hover:bg-[#FDF2EE]"
                            >
                              {state.metrics.morale >= 90
                                ? t(
                                    '婉拒（当前士气≥90 免疫离职）',
                                    'Decline (Morale ≥ 90 quit shield)',
                                  )
                                : req.refusalCountBefore >= 1
                                  ? t(
                                      '再次拒绝（必定离职）',
                                      'Decline Again (Guaranteed Quit)',
                                    )
                                  : t(
                                      '婉拒（35% 概率离职）',
                                      'Decline (35% Quit Risk)',
                                    )}
                            </button>
                          </div>
                        ) : (
                          <ComicStamp
                            text={
                              req.status === 'ACCEPTED'
                                ? t('已涨薪留才', 'RETAINED')
                                : req.status === 'REFUSED_STAYED'
                                  ? t('暂且留任', 'STAYED')
                                  : t('失望离职', 'RESIGNED')
                            }
                            tone={
                              req.status === 'ACCEPTED'
                                ? 'green'
                                : req.status === 'REFUSED_STAYED'
                                  ? 'amber'
                                  : 'red'
                            }
                            size="sm"
                            animate
                          />
                        )}
                      </div>
                      {req.outcomeNote && (
                        <div className="mt-2 rounded-xl bg-white/85 px-3 py-1.5 text-xs font-bold text-[#322318]">
                          {req.outcomeNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Staff HR Events Feed */}
              <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#322318]/20 pb-2 text-xs font-black text-[#322318]">
                  <span>
                    {t(
                      '👥 本月人事变动与职场事件记录',
                      '👥 Monthly HR & Workplace Events',
                    )}
                  </span>
                  <span className="text-[#7A614A]">
                    {t(
                      `在职 ${state.staff.length}/${state.maxHeadcount} 人`,
                      `Headcount ${state.staff.length}/${state.maxHeadcount}`,
                    )}
                  </span>
                </div>
                {report.hrEvents.length === 0 ? (
                  <p className="py-6 text-center text-xs font-bold text-[#7A614A]">
                    {t(
                      '本月团队平稳有序，无异常请假、摸鱼、挖角或离职事件！',
                      'Quiet month on the people front — no sick leave, slacking, poaching, or resignations!',
                    )}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {report.hrEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className={`rounded-xl border-2 px-3.5 py-2.5 text-xs ${
                          evt.tone === 'celebration'
                            ? 'fde-gold-card border-[#322318]'
                            : evt.tone === 'positive'
                              ? 'border-[#2E6B5E] bg-[#EDF6F2]'
                              : evt.tone === 'danger'
                                ? 'border-[#9B2C2C] bg-[#FDF2EE]'
                                : 'border-[#B45309] bg-[#FEF5E2]'
                        }`}
                      >
                        <div className="font-black text-[#322318]">{evt.title}</div>
                        <div className="mt-0.5 text-[11px] font-medium text-[#4B3626]">
                          {evt.detail}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4) RISK & COMPLIANCE MODULE */}
          {activeTab === 'RISK' && (
            <div className="space-y-4">
              {report.hospitalizedNotice && (
                <div className="rounded-xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-3.5 text-xs font-black text-[#8C1D18]">
                  🚑 {report.hospitalizedNotice}
                </div>
              )}

              {/* Backoffice Passive Notes */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#322318]/40 bg-white/95 p-3 text-xs">
                  <div className="font-black text-[#322318]">
                    {t('📁 项目管理巡检', '📁 PMO Inspection')}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-[#5C4532]">
                    {report.pmoClearedRiskTitle
                      ? t(
                          `核销隐患：「${report.pmoClearedRiskTitle}」`,
                          `Cleared risk: "${report.pmoClearedRiskTitle}"`,
                        )
                      : t(
                          '季度/年度零隐患通过审计抽查可获合规值 +5 奖励',
                          'Zero-finding quarterly/annual audits award Compliance +5',
                        )}
                  </div>
                </div>
                <div className="rounded-xl border border-[#322318]/40 bg-white/95 p-3 text-xs">
                  <div className="font-black text-[#322318]">
                    {t('🛡️ 网络安全巡检', '🛡️ InfoSec Patrol')}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-[#5C4532]">
                    {report.secMitigatedRiskTitle
                      ? t(
                          `封堵闭环：「${report.secMitigatedRiskTitle}」`,
                          `Mitigated: "${report.secMitigatedRiskTitle}"`,
                        )
                      : t(
                          '保持常态内网基线监控',
                          'Routine intranet baseline monitoring active',
                        )}
                  </div>
                </div>
                <div className="rounded-xl border border-[#322318]/40 bg-white/95 p-3 text-xs">
                  <div className="font-black text-[#322318]">
                    {t('🧾 财务招采合规', '🧾 Finance & Procurement')}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-[#5C4532]">
                    {report.finComplianceNote ??
                      t(
                        '财务招采已随项目执行降本与资信支撑',
                        'Finance & procurement supporting cost control and tender vetting',
                      )}
                  </div>
                </div>
              </div>

              {/* Mid-month Decisions Summary */}
              {report.midMonthEvents.length > 0 && (
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="mb-2 text-xs font-black text-[#322318]">
                    {t('📰 本月推进期突发抉择记录', '📰 Mid-Month Ad-Hoc Decisions')}
                  </div>
                  <div className="space-y-2">
                    {report.midMonthEvents.map((rawM) => {
                      const m = localizeMidMonthEvent(rawM, lang);
                      return (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#322318]/30 bg-[#FAF3E0] px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-black text-[#322318]">
                              Day {m.day} · {m.title}
                            </span>
                            <div className="text-[11px] text-[#5C4532]">
                              {t(
                                `现金 ${m.cashDelta >= 0 ? '+' : ''}${m.cashDelta}万`,
                                `Cash ${formatMoney(m.cashDelta, 'en', { signed: true })}`,
                              )}
                              {m.moraleDelta
                                ? t(
                                    ` · 士气 +${m.moraleDelta}`,
                                    ` · Morale +${m.moraleDelta}`,
                                  )
                                : ''}
                              {m.complianceDelta
                                ? t(
                                    ` · 合规 ${m.complianceDelta}`,
                                    ` · Compliance ${m.complianceDelta}`,
                                  )
                                : ''}
                            </div>
                          </div>
                          <ComicStamp
                            text={
                              m.choice === 'ACCEPTED'
                                ? t('已接受', 'ACCEPTED')
                                : m.choice === 'REJECTED'
                                  ? t('已婉拒', 'DECLINED')
                                  : t('待决', 'PENDING')
                            }
                            tone={
                              m.choice === 'ACCEPTED'
                                ? 'green'
                                : m.choice === 'REJECTED'
                                  ? 'amber'
                                  : 'red'
                            }
                            size="sm"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quarterly / Annual Audit Liquidation */}
              {report.auditLiquidation ? (
                <div className="rounded-2xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9B2C2C]/30 pb-2">
                    <h3 className="font-storybook text-base font-black text-[#8C1D18]">
                      {t(
                        `🔍 ${report.auditLiquidation.quarterLabel}清算单`,
                        `🔍 ${report.auditLiquidation.quarterLabel} — Audit Sheet`,
                      )}
                    </h3>
                    <span className="text-xs font-black text-[#8C1D18]">
                      {t(
                        `抽查 ${report.auditLiquidation.items.length} 条隐患 · 剩余未闭环 ${state.auditRisks.length} 条`,
                        `${report.auditLiquidation.items.length} risks sampled · ${state.auditRisks.length} still open`,
                      )}
                    </span>
                  </div>

                  {report.auditLiquidation.quarterKpiPenaltyNote && (
                    <div className="mt-2 rounded-lg bg-[#9B2C2C] px-3 py-1.5 text-xs font-black text-white">
                      ⚠️ {report.auditLiquidation.quarterKpiPenaltyNote}
                    </div>
                  )}

                  {report.auditLiquidation.items.length === 0 ? (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#EDF6F2] p-3 text-xs font-black text-[#1F5447]">
                      <CheckCircle2 className="h-4 w-4" />
                      {t(
                        '本周期零历史隐患抽检，喜获集团通报表扬（合规 +1）！',
                        'Zero audit findings sampled this cycle — HQ commendation awarded!',
                      )}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {report.auditLiquidation.items.map((item) => (
                        <div
                          key={item.riskId}
                          className={`rounded-xl border-2 p-3 text-xs ${
                            item.exploded
                              ? 'border-[#9B2C2C] bg-white'
                              : 'border-[#2E6B5E] bg-[#EDF6F2]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-black text-[#322318]">
                              [{item.severity}] {item.title}
                            </span>
                            <ComicStamp
                              text={
                                item.exploded
                                  ? t('审计爆雷', 'DETONATED')
                                  : t('惊险核销', 'CLEARED')
                              }
                              tone={item.exploded ? 'red' : 'green'}
                              size="sm"
                            />
                          </div>
                          <div className="mt-1 text-[11px] font-bold text-[#5C4532]">
                            {t(
                              `来源：${item.source} — ${item.resolutionText}`,
                              `Source: ${item.source} — ${item.resolutionText}`,
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-[#C59449] bg-[#F5EAD2] p-5 text-center text-xs font-bold text-[#664F3B]">
                  {t(
                    '本月非季度/年度审计月 · 当前后台台账仍有 ',
                    'Non-audit month · Background ledger currently holds ',
                  )}
                  <strong className="text-[#9B2C2C]">
                    {t(`${state.auditRisks.length} 条`, `${state.auditRisks.length}`)}
                  </strong>
                  {t(
                    ' 未闭环隐患待季度抽查。',
                    ' unresolved audit risks awaiting quarterly review.',
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer Action Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#322318]/25 pt-4">
            <div className="text-xs font-bold text-[#664F3B]">
              {hrNeedsAttention ? (
                <span className="flex items-center gap-1.5 font-black text-[#9B2C2C]">
                  <AlertTriangle className="h-4 w-4" />
                  {t(
                    '请先切换至【人力模块】完成待拍板的管培生转正、FDE 加薪或年终奖决策！',
                    'Please switch to the [HR] tab to resolve pending trainee promotions, FDE raises, or year-end bonus!',
                  )}
                </span>
              ) : isAnimating ? (
                <span>
                  {t(
                    '⏳ 正在播放本月 30 天运营流水…',
                    '⏳ Playing 30-day monthly operations ticker…',
                  )}
                </span>
              ) : hasFinalEnding ? (
                <span className="font-black text-[#8B4A1B]">
                  {isFailureEnding
                    ? t(
                        '⚠️ 本月结算已触发经营终结红线，点击右侧按钮查看出局清算报告。',
                        '⚠️ An elimination red line was triggered this month. Click right to view the final liquidation report.',
                      )
                    : t(
                        '🎊 恭喜走完 24 个月完整征程！点击右侧按钮揭晓终局大结算画卷！',
                        '🎊 Congratulations on completing all 24 months! Click right to unveil your final evaluation!',
                      )}
                </span>
              ) : (
                <span>
                  {t(
                    '✅ 月度四维报告已生成，确认后进入下月阶段。',
                    '✅ Monthly 4-pillar report ready. Confirm to proceed to next month.',
                  )}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {hrNeedsAttention && activeTab !== 'HR' && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('tab');
                    setActiveTab('HR');
                  }}
                  className="comic-btn hidden rounded-full bg-[#9B2C2C] px-4 py-2 text-xs font-black text-white sm:inline-flex"
                >
                  {t('前往人力模块拍板', 'Go to HR Decisions')}
                </button>
              )}
              <div className="mobile-sticky-cta">
                {hrNeedsAttention && activeTab !== 'HR' ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('tab');
                      setActiveTab('HR');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="victorian-primary-btn px-7 py-2.5 text-sm sm:hidden"
                  >
                    {t(
                      '前往【人力模块】完成待拍板事项',
                      'Go to [HR] to Resolve Pending Decisions',
                    )}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={!canConfirmSettlement}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    dispatch({ type: 'CONFIRM_SETTLEMENT' });
                  }}
                  className={`victorian-primary-btn px-7 py-2.5 text-sm sm:text-base ${
                    hrNeedsAttention && activeTab !== 'HR' ? 'hidden sm:inline-flex' : ''
                  }`}
                >
                  {hasFinalEnding
                    ? isFailureEnding
                      ? t('查看出局终章清算报告', 'View Final Liquidation Report')
                      : t(
                          '完成 24 月收官，揭晓终局大结算',
                          'Complete 24-Month Run & View Finale',
                        )
                    : state.gameMode === 'TALENT' &&
                        !(
                          state.selectedTechBranch &&
                          getBranchNodes(state.selectedTechBranch).every((n) =>
                            state.unlockedTechIds.includes(n.id),
                          )
                        )
                      ? t(
                          '确认月结，进入【阶段 2：运营天赋确认】',
                          'Confirm Report → [Phase 2: Ops Talents]',
                        )
                      : t(
                          '确认月结，进入【阶段 2：人事调配】',
                          'Confirm Report → [Phase 2: HR & Staffing]',
                        )}
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mid-Month Interactive Popup (Pauses 30-day ticker) */}
      {locMidPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/75 p-4 backdrop-blur-xs">
          <div className="storybook-panel animate-pop-in w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3 text-[#FAF3E0]">
              <span className="font-storybook text-base font-black">
                {t(
                  `⚡ Day ${locMidPopup.day} · 月中临时抉择`,
                  `⚡ Day ${locMidPopup.day} · Mid-Month Decision`,
                )}
              </span>
              <ComicStamp
                text={
                  locMidPopup.kind === 'EXTRA_EXPENSE_MORALE'
                    ? t('福利提士气', 'MORALE BOOST')
                    : t('灰色创收', 'GRAY INCOME')
                }
                tone={
                  locMidPopup.kind === 'EXTRA_EXPENSE_MORALE'
                    ? 'green'
                    : 'red'
                }
                size="sm"
              />
            </div>
            <div className="space-y-4 bg-[#FAF3E0] p-5">
              <div className="flex items-center gap-3">
                <NpcComicAvatar type={locMidPopup.npcAvatar} size={60} />
                <div>
                  <div className="text-sm font-black text-[#322318]">
                    {locMidPopup.title}
                  </div>
                  <div className="text-xs font-bold text-[#7A614A]">
                    {locMidPopup.npcName} · {locMidPopup.npcRole}
                  </div>
                </div>
              </div>
              <p className="rounded-xl border-2 border-[#322318] bg-white/95 p-3.5 text-sm font-bold leading-relaxed text-[#322318]">
                {locMidPopup.description}
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-black">
                <span
                  className={`rounded-full px-3 py-1 ${
                    locMidPopup.cashDelta >= 0
                      ? 'bg-[#E7F4EE] text-[#1F5447]'
                      : 'bg-[#FDF2EE] text-[#9B2C2C]'
                  }`}
                >
                  {t(
                    `现金 ${locMidPopup.cashDelta >= 0 ? '+' : ''}${locMidPopup.cashDelta}万`,
                    `Cash ${formatMoney(locMidPopup.cashDelta, 'en', { signed: true })}`,
                  )}
                </span>
                {locMidPopup.moraleDelta && (
                  <span className="rounded-full bg-[#E7F4EE] px-3 py-1 text-[#1F5447]">
                    {t(
                      `士气 +${locMidPopup.moraleDelta}`,
                      `Morale +${locMidPopup.moraleDelta}`,
                    )}
                  </span>
                )}
                {locMidPopup.complianceDelta && (
                  <span className="rounded-full bg-[#FDF2EE] px-3 py-1 text-[#9B2C2C]">
                    {t(
                      `合规 ${locMidPopup.complianceDelta}`,
                      `Compliance ${locMidPopup.complianceDelta}`,
                    )}
                  </span>
                )}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('stamp');
                    dispatch({
                      type: 'RESOLVE_MID_MONTH_EVENT',
                      eventId: locMidPopup.id,
                      accept: true,
                    });
                  }}
                  className="victorian-primary-btn py-2.5 text-xs"
                >
                  {locMidPopup.acceptLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    dispatch({
                      type: 'RESOLVE_MID_MONTH_EVENT',
                      eventId: locMidPopup.id,
                      accept: false,
                    });
                  }}
                  className="comic-btn rounded-full bg-white py-2.5 text-xs font-black text-[#322318]"
                >
                  {locMidPopup.rejectLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company Scale Upgrade Celebration Modal (Office Expansion + Flower Baskets!) */}
      {!isAnimating &&
        report.companyScaleUpgradedTo &&
        !scaleModalDismissed && (() => {
          const upgraded = report.companyScaleUpgradedTo;
          const scaleLabel = getCompanyScaleLocalized(upgraded.tier, lang).label;
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/75 p-4 backdrop-blur-xs">
              <div className="storybook-panel animate-pop-in w-full max-w-xl overflow-hidden">
                <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-amber-300" />
                    <h2 className="font-storybook text-lg font-black">
                      {t(
                        `🎊 乔迁大喜！公司晋升【${scaleLabel}】`,
                        `🎊 Office Expansion! Promoted to [${scaleLabel}]`,
                      )}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScaleModalDismissed(true)}
                    className="brass-icon-btn flex h-7 w-7 items-center justify-center text-[#322318]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-3.5 bg-[#FAF3E0] p-5">
                  <SketchArtwork
                    src={upgraded.sketchImage}
                    sceneKey={`expansion_t${upgraded.tier}`}
                    title={scaleLabel}
                    subtitle={t(
                      '办公室扩容 · 商界伙伴送来庆贺花篮',
                      'Office Expansion · Congratulatory Flower Baskets from Partners',
                    )}
                    className="aspect-[16/10] w-full"
                  />
                  <p className="text-sm font-bold leading-relaxed text-[#322318]">
                    {t(
                      '新租下整层海景写字楼！前台摆满了甲方领导与生态伙伴送来的祝贺花篮，全公司欢欣鼓舞！',
                      'You just leased a full harbour-view office floor! The lobby is overflowing with congratulatory flower baskets from clients and partners — the whole company is buzzing!',
                    )}
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-black">
                    <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-2.5">
                      <div className="text-[10px] text-[#7A614A]">
                        {t('工位上限升级', 'Max Headcount')}
                      </div>
                      <div className="mt-0.5 text-base text-[#1F5447]">
                        {t(
                          `${upgraded.newMaxHeadcount} 人`,
                          `${upgraded.newMaxHeadcount} staff`,
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-2.5">
                      <div className="text-[10px] text-[#7A614A]">
                        {t('可并行项目 +2', 'Max Projects (+2)')}
                      </div>
                      <div className="mt-0.5 text-base text-[#8B4A1B]">
                        {t(
                          `${upgraded.newMaxActiveProjects} 个`,
                          `${upgraded.newMaxActiveProjects} deals`,
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-2.5">
                      <div className="text-[10px] text-[#7A614A]">
                        {t('每月商机翻牌', 'Monthly Tender Flips')}
                      </div>
                      <div className="mt-0.5 text-base text-[#3A637B]">
                        {t(
                          `${state.projectFlipQuota} 张 / 10`,
                          `${state.projectFlipQuota} / 10 cards`,
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('celebrate');
                        setScaleModalDismissed(true);
                      }}
                      className="victorian-primary-btn px-7 py-2.5 text-sm"
                    >
                      <Sparkles className="h-4 w-4" />
                      {t('收下花篮，再创辉煌！', 'Accept the Flowers & Keep Growing!')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* 0.1% Mark Six Lottery Jackpot Confetti Modal */}
      {!isAnimating &&
        report.lotteryWinnerPopup &&
        !report.lotteryWinnerPopup.dismissed && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/80 p-4 backdrop-blur-xs">
            <div className="storybook-panel animate-pop-in relative w-full max-w-lg overflow-hidden">
              {/* Falling Confetti Animation */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {CONFETTI_PIECES.map((c, idx) => (
                  <span
                    key={idx}
                    className="confetti-piece h-3 w-2 rounded-xs"
                    style={{
                      left: c.left,
                      animationDelay: c.delay,
                      backgroundColor: c.color,
                    }}
                  />
                ))}
              </div>
              <div className="relative z-10 flex items-center justify-between border-b-2 border-[#322318] bg-[#9B2C2C] px-5 py-3.5 text-[#FAF3E0]">
                <div className="flex items-center gap-2">
                  <PartyPopper className="h-5 w-5 text-amber-300" />
                  <h2 className="font-storybook text-lg font-black">
                    {t(
                      '🎰 0.1% 惊天奇迹！员工中六合彩头奖裸辞！',
                      '🎰 0.1% Miracle! Staff Wins Mark Six Jackpot & Quits!',
                    )}
                  </h2>
                </div>
              </div>
              <div className="relative z-10 space-y-3.5 bg-[#FAF3E0] p-5">
                <SketchArtwork
                  src="images/actions/lottery_win.webp"
                  sceneKey="lottery_win"
                  title={t('六合彩头奖', 'Mark Six Jackpot')}
                  subtitle={t(
                    '头奖得主挥金告别办公室',
                    'Jackpot Winner Bids Farewell in Style',
                  )}
                  className="aspect-[16/10] w-full"
                />
                <p className="text-sm font-bold leading-relaxed text-[#322318]">
                  {isEn ? (
                    <>
                      Your staffer{' '}
                      <strong className="text-[#9B2C2C]">
                        {report.lotteryWinnerPopup.staffName} (
                        {getStaffRoleLocalized(report.lotteryWinnerPopup.role, 'en').label})
                      </strong>{' '}
                      hit the{' '}
                      <strong className="text-[#B45309]">
                        {report.lotteryWinnerPopup.prizeText}
                      </strong>{' '}
                      last night! After treating the entire office to top-shelf milk tea this morning, they resigned with a radiant smile — not even Morale ≥ 90 can stop financial freedom! (Good vibes all around: Morale +4)
                    </>
                  ) : (
                    <>
                      你的员工{' '}
                      <strong className="text-[#9B2C2C]">
                        {report.lotteryWinnerPopup.staffName}（
                        {getStaffRoleLocalized(report.lotteryWinnerPopup.role, 'zh').label}）
                      </strong>{' '}
                      昨夜喜中{' '}
                      <strong className="text-[#B45309]">
                        {report.lotteryWinnerPopup.prizeText}
                      </strong>
                      ！今早请全公司喝完顶级手摇奶茶后微笑递交辞呈，连士气 ≥90 都拦不住这份财富自由！（全员沾喜气，士气 +4）
                    </>
                  )}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('celebrate');
                      dispatch({ type: 'DISMISS_LOTTERY_POPUP' });
                    }}
                    className="victorian-primary-btn px-7 py-2.5 text-sm"
                  >
                    {t(
                      '含泪祝福，欢送亿万富翁',
                      'Wipe a Tear & Send Off the Millionaire',
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
    </section>
  );
}

function LedgerRow({
  label,
  value,
  positive,
  neutral,
  bold,
  lang,
}: {
  label: string;
  value: number;
  positive?: boolean;
  neutral?: boolean;
  bold?: boolean;
  lang: Language;
}) {
  return (
    <div
      className={`flex items-center justify-between ${
        bold ? 'text-sm font-black text-[#322318]' : 'text-[#4B3626]'
      }`}
    >
      <span>{label}</span>
      <span
        className={`tabular-nums ${
          neutral
            ? 'text-[#322318]'
            : value > 0 && (positive || bold)
              ? 'text-[#1F5447]'
              : value < 0
                ? 'text-[#9B2C2C]'
                : 'text-[#7A614A]'
        }`}
      >
        {lang === 'en'
          ? formatMoney(value, 'en', { signed: !neutral })
          : `${value > 0 && !neutral ? '+' : ''}${value} 万`}
      </span>
    </div>
  );
}
