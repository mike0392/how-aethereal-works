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
import {
  PROJECT_CATEGORY_META,
  PROJECT_DELIVERY_META,
  STAFF_ROLE_META,
} from '../data/buffItems';
import { buildAnnualBonusOptions } from '../data/events';
import { getBranchNodes, getTechModifiers } from '../data/techTree';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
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

function formatMomDelta(curr: number, prev?: number, unit = '万') {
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
      环比 {diff >= 0 ? '+' : ''}
      {diff}
      {unit}
      {pct !== null ? ` (${pct >= 0 ? '+' : ''}${pct}%)` : ''}
    </span>
  );
}

export function SettlementPhase({ state, dispatch }: SettlementPhaseProps) {
  const report = state.pendingReport;

  // ========== 第 1 回合开局简报（彻底修复标题与背景色块重叠！） ==========
  if (!report) {
    return (
      <section className="mx-auto max-w-4xl">
        <div className="storybook-panel overflow-hidden">
          {/* 顶部独立深棕标题栏，避免任何文字与色块重叠 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] bg-[#322318] px-6 py-4 text-[#FAF3E0]">
            <div>
              <span className="inline-block rounded-full bg-[#D97724] px-3 py-0.5 text-[11px] font-black text-white">
                FY1 · 第 1 个月 · 任职就位简报
              </span>
              <h1 className="font-storybook mt-2 text-2xl font-black tracking-wide text-[#FAF3E0] sm:text-3xl">
                欢迎接手「{state.companyName}」IT 子公司！
              </h1>
            </div>
            <ComicStamp text="正式履新" tone="amber" size="lg" animate />
          </div>

          <div className="space-y-4 bg-[#FAF3E0] p-5">
            {/* 初始五位元老亮相 */}
            <div className="rounded-2xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-storybook text-sm font-black text-[#322318]">
                  🌟 初始五位元老（第 10 月解锁 FDE 潜质）
                </span>
                <span className="rounded-full bg-[#322318] px-2.5 py-0.5 text-[10px] font-black text-amber-200">
                  1 档 · 10 人 / 5 项目
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {state.staff.map((m) => (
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
                      className={`mt-0.5 rounded-full border border-[#322318] px-2 py-0.5 text-[10px] font-black ${STAFF_ROLE_META[m.role].badgeClass}`}
                    >
                      {STAFF_ROLE_META[m.role].label}
                    </span>
                    <div className="mt-1 text-[10px] font-bold text-[#664F3B]">
                      效{m.efficiency} · {m.monthlySalary}万
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 核心红线速览 */}
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border-2 border-[#322318] bg-white/90 p-3">
                <div className="text-xs font-black text-[#9B2C2C]">⚠️ 出局红线</div>
                <ul className="mt-1 space-y-0.5 text-[11px] font-bold text-[#4B3626]">
                  <li>• 现金连 3 月 &lt; 0 → 破产</li>
                  <li>• 合规连 2 月 &lt; 20 → 熔断</li>
                  <li>• 第 12/24 月考核 &lt; {getTechModifiers(state.unlockedTechIds).annualKpiTarget} → 免职</li>
                </ul>
              </div>
              <div className="rounded-xl border-2 border-[#322318] bg-white/90 p-3">
                <div className="text-xs font-black text-[#2E6B5E]">📋 商机与规模</div>
                <ul className="mt-1 space-y-0.5 text-[11px] font-bold text-[#4B3626]">
                  <li>• 每月 10 标书翻 3/4/5 张</li>
                  <li>• 政府单合规≥50 · 次月锁人</li>
                  <li>• 企业单 35% 延期 1–3 月回款</li>
                </ul>
              </div>
              <div className="rounded-xl border-2 border-[#322318] bg-white/90 p-3">
                <div className="text-xs font-black text-[#8A440B]">💡 关键机制</div>
                <ul className="mt-1 space-y-0.5 text-[11px] font-bold text-[#4B3626]">
                  <li>• 士气 ≥ 90 免疫挖角离职</li>
                  <li>• 管培生满 3 单可确认转正</li>
                  <li>• 24 月终局按双维评级结算</li>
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
                  ? '翻开手账，进入第 1 月【运营天赋确认】'
                  : '翻开手账，进入第 1 月【人事调配】'}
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
                  第 {report.settledTurn} 月经营月报复盘
                </h1>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs font-bold text-amber-100/85">
                <span>期初现金 {report.cashStart}万</span>
                <span>→</span>
                <span className="font-black text-amber-300">
                  当前现金 {isAnimating ? runningCash : report.cashEnd}万
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    report.netCashFlow >= 0
                      ? 'bg-emerald-900/90 text-emerald-200'
                      : 'bg-rose-900/90 text-rose-200'
                  }`}
                >
                  本月净现金流 {report.netCashFlow >= 0 ? '+' : ''}
                  {report.netCashFlow}万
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
                  {speed}x 速度
                </button>
                <button
                  type="button"
                  onClick={handleSkipAnimation}
                  className="comic-btn flex items-center gap-1 rounded-full bg-[#D97724] px-3.5 py-1.5 text-xs font-black text-white"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  跳过动画
                </button>
              </>
            ) : (
              <ComicStamp
                text={report.netCashFlow >= 0 ? '月结盈利' : '月结赤字'}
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
                label: '业务推进模块',
                icon: Briefcase,
                badge: `${report.projectSummaries.length}单`,
                alert: false,
              },
              {
                id: 'FINANCE',
                label: '财务模块',
                icon: FileSpreadsheet,
                badge: `${fs.netProfit >= 0 ? '+' : ''}${fs.netProfit}万`,
                alert: false,
              },
              {
                id: 'HR',
                label: '人力模块',
                icon: Users,
                badge: hrNeedsAttention
                  ? '待拍板!'
                  : `${report.hrEvents.length}条动态`,
                alert: hrNeedsAttention,
              },
              {
                id: 'RISK',
                label: '风险模块',
                icon: ShieldAlert,
                badge: report.auditLiquidation
                  ? '含审计清算'
                  : `${report.midMonthEvents.length}件`,
                alert: Boolean(
                  report.auditLiquidation?.items.some((i) => i.exploded),
                ),
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tab');
                  setActiveTab(t.id);
                }}
                className={`flex items-center gap-1.5 rounded-t-xl border-2 border-b-0 border-[#322318] px-3.5 py-2 text-xs font-black transition ${
                  active
                    ? '-mb-[2px] bg-[#FAF3E0] text-[#322318]'
                    : 'bg-[#DFCCA8] text-[#5C4532] hover:bg-[#EFE2C8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    t.alert
                      ? 'bg-[#9B2C2C] text-white'
                      : active
                        ? 'bg-[#322318] text-amber-200'
                        : 'bg-[#FAF3E0] text-[#5C4532]'
                  }`}
                >
                  {t.badge}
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
                  <span>📆 30 天运营流水实录（Day 1 ~ Day {day}）</span>
                  <span className="text-[#7A614A]">
                    共 {visibleLogs.length} / {report.dailyLogs.length} 条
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
                          {log.cashDelta >= 0 ? '+' : ''}
                          {log.cashDelta}万
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Project Progress Cards */}
              <div className="space-y-2.5 lg:col-span-5">
                <div className="text-xs font-black text-[#322318]">
                  📊 本月项目推进与验收清单
                </div>
                {report.projectSummaries.length === 0 ? (
                  <div className="rounded-xl border-2 border-dashed border-[#C59449] bg-[#F5EAD2] p-6 text-center text-xs font-bold text-[#664F3B]">
                    本月无在建推进项目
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
                              {PROJECT_CATEGORY_META[p.category].shortLabel}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${PROJECT_DELIVERY_META[p.deliveryMode].badgeClass}`}
                            >
                              {PROJECT_DELIVERY_META[p.deliveryMode].shortLabel}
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
                          进度：{p.progressBefore}% → {p.progressAfter}%
                        </span>
                        {p.payoutCash > 0 && (
                          <span className="text-[#1F5447]">
                            回款 +{p.payoutCash}万
                            {p.subcontractCost > 0
                              ? ` (分包 -${p.subcontractCost}万)`
                              : ''}
                          </span>
                        )}
                        {p.overdueFine > 0 && (
                          <span className="text-[#9B2C2C]">
                            罚款 -{p.overdueFine}万
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}

                {report.completedTech && (
                  <div className="rounded-xl border-2 border-[#2E6B5E] bg-[#EDF7F2] p-3 text-xs text-[#1F5447] shadow-[2px_2px_0px_#1F5447]">
                    <div className="font-storybook font-black">
                      ✨ 运营天赋领悟完成：【{report.completedTech.name}】正式生效！
                    </div>
                    <p className="mt-1 text-[11px] font-bold">
                      {report.completedTech.effectSummary}
                    </p>
                  </div>
                )}

                {!report.completedTech && report.techProgressNote && (
                  <div className="rounded-xl border border-[#8A5410]/50 bg-[#FFF8E6] px-3 py-2 text-[11px] font-bold text-[#7A4B16]">
                    ⚙️ {report.techProgressNote}
                  </div>
                )}

                {report.fdePassiveTriggers && report.fdePassiveTriggers.length > 0 && (
                  <div className="fde-gold-card rounded-xl border-2 border-[#322318] p-3 text-xs font-black text-[#322318]">
                    <div>✦ FDE 专属被动触发：</div>
                    <ul className="mt-1 space-y-0.5 text-[11px] font-bold">
                      {report.fdePassiveTriggers.map((t, idx) => (
                        <li key={idx}>• {t}</li>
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
                  <div className="text-xs font-bold text-[#7A614A]">本月营业总收入</div>
                  <div className="mt-1 text-2xl font-black text-[#1F5447] tabular-nums">
                    +{fs.totalRevenue} 万
                  </div>
                  <div className="mt-1.5">
                    {formatMomDelta(fs.totalRevenue, fs.prevMonthRevenue) ?? (
                      <span className="text-[11px] font-bold text-[#7A614A]">
                        首月结算无上月环比
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="text-xs font-bold text-[#7A614A]">本月净利润（毛利率 {fs.grossMarginPct}%）</div>
                  <div
                    className={`mt-1 text-2xl font-black tabular-nums ${
                      fs.netProfit >= 0 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {fs.netProfit >= 0 ? '+' : ''}
                    {fs.netProfit} 万
                  </div>
                  <div className="mt-1.5">
                    {formatMomDelta(fs.netProfit, fs.prevMonthNetProfit) ?? (
                      <span className="text-[11px] font-bold text-[#7A614A]">
                        首月结算无上月环比
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="text-xs font-bold text-[#7A614A]">期末账面现金</div>
                  <div
                    className={`mt-1 text-2xl font-black tabular-nums ${
                      fs.closingCash >= 0 ? 'text-[#322318]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {fs.closingCash} 万
                  </div>
                  <div className="mt-1.5">
                    {formatMomDelta(fs.closingCash, fs.prevMonthCash)}
                  </div>
                </div>
              </div>

              {/* Detailed Ledger Table */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 text-xs">
                  <div className="mb-2 border-b-2 border-[#322318] pb-1.5 font-storybook text-sm font-black text-[#1F5447]">
                    📈 收入与毛利明细
                  </div>
                  <div className="space-y-1.5 font-bold">
                    <LedgerRow label="自研项目验收收入" value={fs.inHouseProjectRevenue} positive />
                    <LedgerRow label="外包管理合同收入" value={fs.outsourcedMgmtRevenue} positive />
                    <LedgerRow label="自派驻场月结收入" value={fs.staffOutsourcingRevenue} positive />
                    <LedgerRow label="返利 / 奖励 / 其他收入" value={fs.otherRevenue} positive />
                    <div className="my-1.5 border-t border-dashed border-[#322318]/30" />
                    <LedgerRow label="减：外包分包直接成本" value={-fs.subcontractCost} />
                    <LedgerRow label="减：加速专项直接投入" value={-fs.projectDirectCost} />
                    <div className="my-1.5 border-t-2 border-[#322318]" />
                    <LedgerRow label="本月营业毛利" value={fs.grossProfit} bold />
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4 text-xs">
                  <div className="mb-2 border-b-2 border-[#322318] pb-1.5 font-storybook text-sm font-black text-[#9B2C2C]">
                    📉 期间费用与资金结余
                  </div>
                  <div className="space-y-1.5 font-bold">
                    <LedgerRow label="全员月薪与奖金支出" value={-fs.payrollExpense} />
                    <LedgerRow label="写字楼房租与云资源" value={-fs.overheadExpense} />
                    <LedgerRow label="员工福利与团建开销" value={-fs.moraleWelfareExpense} />
                    <LedgerRow label="逾期违约与审计罚款" value={-fs.fineAndAuditExpense} />
                    <div className="my-1.5 border-t border-dashed border-[#322318]/30" />
                    <LedgerRow label="期初现金余额" value={fs.openingCash} neutral />
                    <LedgerRow label="期末现金余额" value={fs.closingCash} bold />
                  </div>
                </div>
              </div>

              {/* Enterprise Deferred Receivables Watchlist */}
              {(state.pendingReceivables.length > 0 ||
                (report.deferredPaymentsCollected &&
                  report.deferredPaymentsCollected.length > 0)) && (
                <div className="rounded-2xl border-2 border-[#8A5A2B] bg-[#FAF0D7] p-4 text-xs">
                  <div className="mb-2 flex items-center justify-between font-storybook text-sm font-black text-[#322318]">
                    <span>⏳ 企业单延期应收账款台账</span>
                    <span className="rounded-full bg-[#322318] px-2.5 py-0.5 text-[10px] text-amber-200">
                      待收合计{' '}
                      {state.pendingReceivables.reduce((s, r) => s + r.amount, 0)} 万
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
                            ✓ 本月已追回延期款：《{c.projectName}》+{c.amount}万（原第{' '}
                            {c.originalTurn} 月延期 {c.delayMonths} 月）
                          </div>
                        ))}
                      </div>
                    )}
                  {state.pendingReceivables.length === 0 ? (
                    <div className="font-bold text-[#664F3B]">
                      当前所有企业延期账款均已收回！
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
                              《{rec.projectName}》
                            </div>
                            <div className="text-[10px] text-[#664F3B]">
                              预计第 {rec.dueTurn} 月到账（延期 {rec.delayMonths} 月）
                            </div>
                          </div>
                          <span className="text-sm font-black text-[#8B4A1B]">
                            +{rec.amount}万
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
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
                        🎊 第 {report.annualBonusDecision.fiscalYear} 财年岁末年终奖拍板大会
                      </h3>
                    </div>
                    {report.annualBonusDecision.chosenOptionId !== 'PENDING' && (
                      <ComicStamp text="已拍板" tone="green" size="sm" animate />
                    )}
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#5C4532]">
                    12 月封账在即，当前月薪盘子约 {report.annualBonusDecision.totalPayroll} 万，请选择今年年终奖发放档位：
                  </p>

                  {report.annualBonusDecision.chosenOptionId === 'PENDING' ? (
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                      {buildAnnualBonusOptions(
                        report.annualBonusDecision.totalPayroll,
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
                              现金 -{opt.cashCost}万
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 ${
                                opt.moraleDelta >= 0
                                  ? 'bg-[#E7F4EE] text-[#1F5447]'
                                  : 'bg-[#FDF2EE] text-[#9B2C2C]'
                              }`}
                            >
                              士气 {opt.moraleDelta >= 0 ? '+' : ''}
                              {opt.moraleDelta}
                            </span>
                            {opt.reputationDelta > 0 && (
                              <span className="rounded-full bg-[#F5E4BE] px-2 py-0.5 text-[#7A4B16]">
                                口碑 +{opt.reputationDelta}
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
                    🎓 管培生转正审批（已圆满参与 3 个验收项目，请手动决定是否转正）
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
                              {req.staffName}（管培生 · {STAFF_ROLE_META[req.role].label}）申请转正
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-[#3D5A4C]">
                              已参与 {req.completedProjects} 个验收项目 · 转正后能力{' '}
                              <strong className="text-[#1F5447]">
                                {req.currentEfficiency} → {req.proposedEfficiency}（+35）
                              </strong>
                              ，月薪{' '}
                              <strong className="text-[#8B4A1B]">
                                {req.currentSalary}万 → {req.proposedSalary}万/月（+15%）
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
                              批准转正（能力+35 · 士气+1）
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
                              暂不转正（维持管培生现状）
                            </button>
                          </div>
                        ) : (
                          <ComicStamp
                            text={req.status === 'PROMOTED' ? '批准转正' : '维持现状'}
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
                    💼 FDE 金卡调薪申请（入职/培养满 6 个月触发，请逐一拍板）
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
                              {req.staffName}（FDE）提出加薪 +{req.raisePct}%
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-[#5C3A16]">
                              当前月薪 {req.currentSalary}万 → 期望调至{' '}
                              <strong className="text-[#9B2C2C]">
                                {req.proposedSalary}万/月
                              </strong>
                              {req.refusalCountBefore > 0 && (
                                <span className="ml-2 rounded-full bg-[#9B2C2C] px-2 py-0.5 text-[10px] text-white">
                                  ⚠️ 此前已拒 1 次，再拒必离职（士气≥90除外）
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
                              同意加薪（6个月稳定 · 士气+2）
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
                                ? '婉拒（当前士气≥90 免疫离职）'
                                : req.refusalCountBefore >= 1
                                  ? '再次拒绝（必定离职）'
                                  : '婉拒（35% 概率离职）'}
                            </button>
                          </div>
                        ) : (
                          <ComicStamp
                            text={
                              req.status === 'ACCEPTED'
                                ? '已涨薪留才'
                                : req.status === 'REFUSED_STAYED'
                                  ? '暂且留任'
                                  : '失望离职'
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
                  <span>👥 本月人事变动与职场事件记录</span>
                  <span className="text-[#7A614A]">
                    在职 {state.staff.length}/{state.maxHeadcount} 人
                  </span>
                </div>
                {report.hrEvents.length === 0 ? (
                  <p className="py-6 text-center text-xs font-bold text-[#7A614A]">
                    本月团队平稳有序，无异常请假、摸鱼、挖角或离职事件！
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
                  <div className="font-black text-[#322318]">📁 项目管理巡检</div>
                  <div className="mt-1 text-[11px] font-medium text-[#5C4532]">
                    {report.pmoClearedRiskTitle
                      ? `核销隐患：「${report.pmoClearedRiskTitle}」`
                      : '季度/年度零隐患通过审计抽查可获合规值 +5 奖励'}
                  </div>
                </div>
                <div className="rounded-xl border border-[#322318]/40 bg-white/95 p-3 text-xs">
                  <div className="font-black text-[#322318]">🛡️ 网络安全巡检</div>
                  <div className="mt-1 text-[11px] font-medium text-[#5C4532]">
                    {report.secMitigatedRiskTitle
                      ? `封堵闭环：「${report.secMitigatedRiskTitle}」`
                      : '保持常态内网基线监控'}
                  </div>
                </div>
                <div className="rounded-xl border border-[#322318]/40 bg-white/95 p-3 text-xs">
                  <div className="font-black text-[#322318]">🧾 财务招采合规</div>
                  <div className="mt-1 text-[11px] font-medium text-[#5C4532]">
                    {report.finComplianceNote ?? '财务招采已随项目执行降本与资信支撑'}
                  </div>
                </div>
              </div>

              {/* Mid-month Decisions Summary */}
              {report.midMonthEvents.length > 0 && (
                <div className="rounded-2xl border-2 border-[#322318] bg-white/95 p-4">
                  <div className="mb-2 text-xs font-black text-[#322318]">
                    📰 本月推进期突发抉择记录
                  </div>
                  <div className="space-y-2">
                    {report.midMonthEvents.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#322318]/30 bg-[#FAF3E0] px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-black text-[#322318]">
                            Day {m.day} · {m.title}
                          </span>
                          <div className="text-[11px] text-[#5C4532]">
                            现金 {m.cashDelta >= 0 ? '+' : ''}
                            {m.cashDelta}万
                            {m.moraleDelta ? ` · 士气 +${m.moraleDelta}` : ''}
                            {m.complianceDelta ? ` · 合规 ${m.complianceDelta}` : ''}
                          </div>
                        </div>
                        <ComicStamp
                          text={
                            m.choice === 'ACCEPTED'
                              ? '已接受'
                              : m.choice === 'REJECTED'
                                ? '已婉拒'
                                : '待决'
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
                    ))}
                  </div>
                </div>
              )}

              {/* Quarterly / Annual Audit Liquidation */}
              {report.auditLiquidation ? (
                <div className="rounded-2xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9B2C2C]/30 pb-2">
                    <h3 className="font-storybook text-base font-black text-[#8C1D18]">
                      🔍 {report.auditLiquidation.quarterLabel}清算单
                    </h3>
                    <span className="text-xs font-black text-[#8C1D18]">
                      抽查 {report.auditLiquidation.items.length} 条隐患 · 剩余未闭环{' '}
                      {state.auditRisks.length} 条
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
                      本周期零历史隐患抽检，喜获集团通报表扬（合规 +1）！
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
                              text={item.exploded ? '审计爆雷' : '惊险核销'}
                              tone={item.exploded ? 'red' : 'green'}
                              size="sm"
                            />
                          </div>
                          <div className="mt-1 text-[11px] font-bold text-[#5C4532]">
                            来源：{item.source} — {item.resolutionText}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-[#C59449] bg-[#F5EAD2] p-5 text-center text-xs font-bold text-[#664F3B]">
                  本月非季度/年度审计月 · 当前后台台账仍有{' '}
                  <strong className="text-[#9B2C2C]">
                    {state.auditRisks.length} 条
                  </strong>{' '}
                  未闭环隐患待季度抽查。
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
                  请先切换至【人力模块】完成待拍板的管培生转正、FDE 加薪或年终奖决策！
                </span>
              ) : isAnimating ? (
                <span>⏳ 正在播放本月 30 天运营流水…</span>
              ) : hasFinalEnding ? (
                <span className="font-black text-[#8B4A1B]">
                  {isFailureEnding
                    ? '⚠️ 本月结算已触发经营终结红线，点击右侧按钮查看出局清算报告。'
                    : '🎊 恭喜走完 24 个月完整征程！点击右侧按钮揭晓终局大结算画卷！'}
                </span>
              ) : (
                <span>✅ 月度四维报告已生成，确认后进入下月阶段。</span>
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
                  前往人力模块拍板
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
                    前往【人力模块】完成待拍板事项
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
                      ? '查看出局终章清算报告'
                      : '完成 24 月收官，揭晓终局大结算'
                    : state.gameMode === 'TALENT' &&
                        !(
                          state.selectedTechBranch &&
                          getBranchNodes(state.selectedTechBranch).every((n) =>
                            state.unlockedTechIds.includes(n.id),
                          )
                        )
                      ? '确认月结，进入【阶段 2：运营天赋确认】'
                      : '确认月结，进入【阶段 2：人事调配】'}
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mid-Month Interactive Popup (Pauses 30-day ticker) */}
      {activeMidPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/75 p-4 backdrop-blur-xs">
          <div className="storybook-panel animate-pop-in w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3 text-[#FAF3E0]">
              <span className="font-storybook text-base font-black">
                ⚡ Day {activeMidPopup.day} · 月中临时抉择
              </span>
              <ComicStamp
                text={
                  activeMidPopup.kind === 'EXTRA_EXPENSE_MORALE'
                    ? '福利提士气'
                    : '灰色创收'
                }
                tone={
                  activeMidPopup.kind === 'EXTRA_EXPENSE_MORALE'
                    ? 'green'
                    : 'red'
                }
                size="sm"
              />
            </div>
            <div className="space-y-4 bg-[#FAF3E0] p-5">
              <div className="flex items-center gap-3">
                <NpcComicAvatar type={activeMidPopup.npcAvatar} size={60} />
                <div>
                  <div className="text-sm font-black text-[#322318]">
                    {activeMidPopup.title}
                  </div>
                  <div className="text-xs font-bold text-[#7A614A]">
                    {activeMidPopup.npcName} · {activeMidPopup.npcRole}
                  </div>
                </div>
              </div>
              <p className="rounded-xl border-2 border-[#322318] bg-white/95 p-3.5 text-sm font-bold leading-relaxed text-[#322318]">
                {activeMidPopup.description}
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-black">
                <span
                  className={`rounded-full px-3 py-1 ${
                    activeMidPopup.cashDelta >= 0
                      ? 'bg-[#E7F4EE] text-[#1F5447]'
                      : 'bg-[#FDF2EE] text-[#9B2C2C]'
                  }`}
                >
                  现金 {activeMidPopup.cashDelta >= 0 ? '+' : ''}
                  {activeMidPopup.cashDelta}万
                </span>
                {activeMidPopup.moraleDelta && (
                  <span className="rounded-full bg-[#E7F4EE] px-3 py-1 text-[#1F5447]">
                    士气 +{activeMidPopup.moraleDelta}
                  </span>
                )}
                {activeMidPopup.complianceDelta && (
                  <span className="rounded-full bg-[#FDF2EE] px-3 py-1 text-[#9B2C2C]">
                    合规 {activeMidPopup.complianceDelta}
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
                      eventId: activeMidPopup.id,
                      accept: true,
                    });
                  }}
                  className="victorian-primary-btn py-2.5 text-xs"
                >
                  {activeMidPopup.acceptLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    dispatch({
                      type: 'RESOLVE_MID_MONTH_EVENT',
                      eventId: activeMidPopup.id,
                      accept: false,
                    });
                  }}
                  className="comic-btn rounded-full bg-white py-2.5 text-xs font-black text-[#322318]"
                >
                  {activeMidPopup.rejectLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company Scale Upgrade Celebration Modal (Office Expansion + Flower Baskets!) */}
      {!isAnimating &&
        report.companyScaleUpgradedTo &&
        !scaleModalDismissed && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/75 p-4 backdrop-blur-xs">
            <div className="storybook-panel animate-pop-in w-full max-w-xl overflow-hidden">
              <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-amber-300" />
                  <h2 className="font-storybook text-lg font-black">
                    🎊 乔迁大喜！公司晋升【{report.companyScaleUpgradedTo.label}】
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
                  src={report.companyScaleUpgradedTo.sketchImage}
                  sceneKey={`expansion_t${report.companyScaleUpgradedTo.tier}`}
                  title={report.companyScaleUpgradedTo.label}
                  subtitle="办公室扩容 · 商界伙伴送来庆贺花篮"
                  className="aspect-[16/10] w-full"
                />
                <p className="text-sm font-bold leading-relaxed text-[#322318]">
                  新租下整层海景写字楼！前台摆满了甲方领导与生态伙伴送来的祝贺花篮，全公司欢欣鼓舞！
                </p>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-black">
                  <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-2.5">
                    <div className="text-[10px] text-[#7A614A]">工位上限升级</div>
                    <div className="mt-0.5 text-base text-[#1F5447]">
                      {report.companyScaleUpgradedTo.newMaxHeadcount} 人
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-2.5">
                    <div className="text-[10px] text-[#7A614A]">可并行项目 +2</div>
                    <div className="mt-0.5 text-base text-[#8B4A1B]">
                      {report.companyScaleUpgradedTo.newMaxActiveProjects} 个
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-2.5">
                    <div className="text-[10px] text-[#7A614A]">每月商机翻牌</div>
                    <div className="mt-0.5 text-base text-[#3A637B]">
                      {state.projectFlipQuota} 张 / 10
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
                    收下花篮，再创辉煌！
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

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
                    🎰 0.1% 惊天奇迹！员工中六合彩头奖裸辞！
                  </h2>
                </div>
              </div>
              <div className="relative z-10 space-y-3.5 bg-[#FAF3E0] p-5">
                <SketchArtwork
                  src="/images/actions/lottery_win.webp"
                  sceneKey="lottery_win"
                  title="六合彩头奖"
                  subtitle="头奖得主挥金告别办公室"
                  className="aspect-[16/10] w-full"
                />
                <p className="text-sm font-bold leading-relaxed text-[#322318]">
                  你的员工{' '}
                  <strong className="text-[#9B2C2C]">
                    {report.lotteryWinnerPopup.staffName}（
                    {STAFF_ROLE_META[report.lotteryWinnerPopup.role].label}）
                  </strong>{' '}
                  昨夜喜中{' '}
                  <strong className="text-[#B45309]">
                    {report.lotteryWinnerPopup.prizeText}
                  </strong>
                  ！今早请全公司喝完顶级手摇奶茶后微笑递交辞呈，连士气 ≥90 都拦不住这份财富自由！（全员沾喜气，士气 +4）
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
                    含泪祝福，欢送亿万富翁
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
}: {
  label: string;
  value: number;
  positive?: boolean;
  neutral?: boolean;
  bold?: boolean;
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
        {value > 0 && !neutral ? '+' : ''}
        {value} 万
      </span>
    </div>
  );
}
