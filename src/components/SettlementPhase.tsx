import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FastForward,
  FileSpreadsheet,
  Play,
  Receipt,
  ShieldAlert,
  SkipForward,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  PROJECT_CATEGORY_META,
  PROJECT_DELIVERY_META,
  PROJECT_SCALE_META,
  STAFF_ROLE_META,
} from '../data/buffItems';
import type { GameAction } from '../engine/gameReducer';
import type { GameState, MidMonthPopupEvent } from '../types/game';
import { ComicStamp, NpcComicAvatar, StaffComicAvatar } from './ComicVisuals';

interface SettlementPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  onConfirm: () => void;
  onOpenEnding: () => void;
}

export function SettlementPhase({
  state,
  dispatch,
  onConfirm,
  onOpenEnding,
}: SettlementPhaseProps) {
  const report = state.pendingReport;

  // 第一回合：开局就职简报
  if (state.turn === 1 || !report) {
    return (
      <section className="mx-auto max-w-5xl space-y-5">
        <div className="comic-box relative overflow-hidden rounded-xl p-6">
          <div className="halftone-bg absolute inset-x-0 top-0 h-20 border-b-2 border-zinc-900 bg-amber-300/80" />
          <div className="relative flex flex-wrap items-start justify-between gap-4 pt-2">
            <div>
              <span className="inline-block rounded border-2 border-zinc-900 bg-zinc-900 px-2.5 py-0.5 text-xs font-black text-amber-300">
                第 1 回合 · 上任就职简报（硬核经营版）
              </span>
              <h1 className="font-octo-serif mt-2 text-2xl font-black tracking-wide text-zinc-950 sm:text-3xl">
                欢迎接手《何以美好》IT 子公司！
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm font-medium text-zinc-700">
                未来 <strong>24 个月（2 个财年）</strong>，你将从<strong>初期小单</strong>与
                <strong>外包管理项目（免 DEV 20% 利 / 含 DEV 30%–50% 利）</strong>起步，攒取口碑解锁中/大/超大单并迎战竞标对手，
                每完成 3 单自研更能沉淀<strong>产品化资产包</strong>！
              </p>
            </div>
            <ComicStamp text="走马上任" tone="red" size="lg" animate />
          </div>

          {/* 3 Survival Redlines */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="comic-box-sm rounded-lg bg-rose-50 p-3.5">
              <div className="text-xs font-black text-rose-800">红线 1 · 现金流与外包新规</div>
              <p className="mt-1 text-xs font-medium text-zinc-700">
                初始 <strong>200万</strong>，连续 <strong>3 个回合 &lt; 0</strong> 破产。外包项目首月可自由调人、次月锁死只增不减且无加速/抠门选项；大单逾期即罚 <strong>12%–15%</strong>！
              </p>
            </div>
            <div className="comic-box-sm rounded-lg bg-blue-50 p-3.5">
              <div className="text-xs font-black text-blue-900">红线 2 · 两年考核与竞标成长</div>
              <p className="mt-1 text-xs font-medium text-zinc-700">
                第 <strong>12 / 24 月末</strong> 考核 ≥ 60 方可过关（每年 12 月底还将面临年终奖发放抉择）。口碑达 <strong>25 / 50 / 65</strong> 解锁中/大/超大单，口碑 ≥ 60 后大单引入竞标！
              </p>
            </div>
            <div className="comic-box-sm rounded-lg bg-violet-50 p-3.5">
              <div className="text-xs font-black text-violet-900">红线 3 · 审计熔断与月中诱惑</div>
              <p className="mt-1 text-xs font-medium text-zinc-700">
                合规值随时 <strong>&lt; 20</strong> 出局。每月推进期间还可能弹出临时费用（涨士气）或灰色增收（掉合规）抉择！
              </p>
            </div>
          </div>

          {/* Starter Roster & Starter Project */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="comic-box-sm rounded-lg bg-[#FAF6EE] p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-sm font-black">初始班底（4 名在职员工）</h2>
                <span className="text-xs font-bold text-zinc-500">
                  月薪合计 {state.staff.reduce((s, m) => s + m.monthlySalary, 0).toFixed(1)} 万
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {state.staff.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2 rounded border-2 border-zinc-900 bg-white p-2"
                  >
                    <StaffComicAvatar role={m.role} size={38} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="truncate text-xs font-black">{m.name}</span>
                        <span
                          className={`rounded px-1 text-[10px] font-black ${STAFF_ROLE_META[m.role].badgeClass}`}
                        >
                          {m.role}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-zinc-500">
                        {m.monthlySalary}万/月 · 效率 {m.efficiency}
                      </div>
                      {m.hasFdePotential && (
                        <span className="inline-block rounded bg-amber-200 px-1 text-[9px] font-black text-amber-950">
                          ★ FDE 潜力股
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="comic-box-sm rounded-lg bg-[#FAF6EE] p-4">
              <h2 className="mb-2.5 text-sm font-black">在手遗留项目与经营贴士</h2>
              {state.activeProjects.map((p) => (
                <div
                  key={p.id}
                  className="rounded border-2 border-zinc-900 bg-white p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-cyan-800">{p.name}</span>
                    <div className="flex items-center gap-1">
                      <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-black text-white">
                        自研项目
                      </span>
                      <ComicStamp text="内部考核单" tone="red" size="sm" />
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-600">{p.description}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5">
                      合同额 {p.totalBudget}万
                    </span>
                    <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-900">
                      验收考核 +{p.kpiReward}
                    </span>
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-900">
                      当前进度 {p.progress}%
                    </span>
                  </div>
                </div>
              ))}
              <p className="mt-2.5 text-[11px] font-bold text-zinc-600">
                💡 提示：已实装 7 大职业（含新增 <strong>FIN 财务采购</strong>：降外包成本、提竞标现金流、增合规）；员工工位随公司规模 12→18→25 人三档扩编；每名 <strong>FDE</strong> 觉醒专属平衡被动技；部分大单/超大单需固定职业搭配！
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onConfirm}
              className="comic-btn flex items-center gap-2 rounded-lg bg-amber-300 px-6 py-3 text-base font-black text-zinc-950 hover:bg-amber-400"
            >
              签字接任，进入【阶段 2：人事调配】
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <MonthlyRollingDashboard
      key={report.settledTurn}
      state={state}
      dispatch={dispatch}
      onConfirm={onConfirm}
      onOpenEnding={onOpenEnding}
    />
  );
}

function MonthlyRollingDashboard({
  state,
  dispatch,
  onConfirm,
  onOpenEnding,
}: SettlementPhaseProps) {
  const report = state.pendingReport!;
  const [currentDay, setCurrentDay] = useState(1);
  const [speed, setSpeed] = useState<1 | 3>(1);
  const [finished, setFinished] = useState(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  // 当前已到触发日且尚未抉择的月中随机弹窗事件
  const activeMidEvent: MidMonthPopupEvent | undefined = useMemo(
    () =>
      report.midMonthEvents.find(
        (evt) => evt.choice === 'PENDING' && evt.day <= currentDay,
      ),
    [report.midMonthEvents, currentDay],
  );

  const hasAnyPendingMidEvent = useMemo(
    () => report.midMonthEvents.some((evt) => evt.choice === 'PENDING'),
    [report.midMonthEvents],
  );

  // 定时器：遇到未处理的月中随机事件时自动暂停等待老板抉择
  useEffect(() => {
    if (finished || activeMidEvent) return;
    const intervalMs = speed === 1 ? 105 : 38;
    const timer = window.setInterval(() => {
      setCurrentDay((prev) => {
        if (prev >= 30) {
          setFinished(true);
          return 30;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [speed, finished, activeMidEvent]);

  const visibleLogs = useMemo(
    () => report.dailyLogs.filter((log) => log.day <= currentDay),
    [report.dailyLogs, currentDay],
  );

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [visibleLogs.length]);

  const rollingCash = useMemo(() => {
    if (finished && !hasAnyPendingMidEvent) return report.cashEnd;
    const deltaSoFar = visibleLogs.reduce((sum, l) => sum + (l.cashDelta ?? 0), 0);
    return Math.round((report.cashStart + deltaSoFar) * 10) / 10;
  }, [finished, hasAnyPendingMidEvent, report.cashEnd, report.cashStart, visibleLogs]);

  const projectProgressMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const ps of report.projectSummaries) {
      if (finished) {
        map.set(ps.projectId, ps.progressAfter);
      } else {
        const ratio = Math.min(1, currentDay / 28);
        const interpolated = Math.round(
          ps.progressBefore + (ps.progressAfter - ps.progressBefore) * ratio,
        );
        map.set(ps.projectId, interpolated);
      }
    }
    return map;
  }, [report.projectSummaries, currentDay, finished]);

  // 跳过动画：如果后面还有未决定的月中弹窗，优先跳到该弹窗日期让玩家决策，再跳至 Day 30
  const handleSkip = () => {
    const nextPending = report.midMonthEvents
      .filter((e) => e.choice === 'PENDING')
      .sort((a, b) => a.day - b.day)[0];
    if (nextPending) {
      setCurrentDay(nextPending.day);
      return;
    }
    setCurrentDay(30);
    setFinished(true);
  };

  const fs = report.financialStatement;

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      {/* Header Control Bar */}
      <div className="comic-box rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-zinc-900 pb-3">
          <div className="flex items-center gap-3">
            <div className="comic-box-sm flex h-16 w-16 flex-col items-center justify-center overflow-hidden rounded-lg bg-white">
              <div className="w-full bg-red-600 py-0.5 text-center text-[10px] font-black text-white">
                第 {report.settledTurn} 月
              </div>
              <div className="flex flex-1 items-center justify-center text-2xl font-black tabular-nums text-zinc-900">
                D{currentDay}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-black sm:text-xl">
                  月度运营滚动仪表盘（第 {report.settledTurn} 月月结）
                </h1>
                {activeMidEvent && (
                  <span className="rounded border-2 border-zinc-900 bg-amber-300 px-2 py-0.5 text-xs font-black text-zinc-950">
                    ⏸️ 临时事项待批示
                  </span>
                )}
                {finished && !hasAnyPendingMidEvent && (
                  <ComicStamp
                    text={fs.netProfit >= 0 ? '本月盈利' : '本月亏损'}
                    tone={fs.netProfit >= 0 ? 'green' : 'red'}
                    size="sm"
                    animate
                  />
                )}
              </div>
              <p className="mt-0.5 text-xs font-bold text-zinc-500">
                Day 1 房租云费 → 项目联调与月中临时请示 → Day 15 发薪 → 验收结算与月度财务报表
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={finished || Boolean(activeMidEvent)}
              onClick={() => setSpeed(1)}
              className={`comic-btn flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-black ${
                speed === 1 && !finished ? 'bg-amber-300' : 'bg-white'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              1x
            </button>
            <button
              type="button"
              disabled={finished || Boolean(activeMidEvent)}
              onClick={() => setSpeed(3)}
              className={`comic-btn flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-black ${
                speed === 3 && !finished ? 'bg-amber-300' : 'bg-white'
              }`}
            >
              <FastForward className="h-3.5 w-3.5" />
              3x
            </button>
            <button
              type="button"
              disabled={finished || Boolean(activeMidEvent)}
              onClick={handleSkip}
              className="comic-btn flex items-center gap-1 rounded bg-zinc-900 px-3 py-1.5 text-xs font-black text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              {hasAnyPendingMidEvent ? '快进至下一事件' : '跳过动画'}
            </button>
          </div>
        </div>

        {/* Rolling Cash + Progress + Daily Feed */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="comic-box-sm rounded-lg bg-[#FAF6EE] p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-600">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-4 w-4 text-zinc-800" />
                  实时账面现金（Day {currentDay}/30）
                </span>
                <span className="text-[11px]">月初：{report.cashStart}万</span>
              </div>
              <div
                className={`mt-1 text-3xl font-black tabular-nums ${
                  rollingCash < 0 ? 'text-red-600' : 'text-zinc-950'
                }`}
              >
                {rollingCash} <span className="text-base">万元</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-zinc-900 bg-white">
                <div
                  className="h-full bg-amber-400 transition-all duration-100"
                  style={{ width: `${(currentDay / 30) * 100}%` }}
                />
              </div>
            </div>

            {/* Project progress bars */}
            <div className="comic-box-sm rounded-lg bg-white p-3.5">
              <h2 className="mb-2 text-xs font-black text-zinc-800">
                本月在建项目进度追踪（{report.projectSummaries.length} 项）
              </h2>
              {report.projectSummaries.length === 0 ? (
                <p className="text-xs font-medium text-zinc-500">
                  本月无在建项目推进，请尽快在项目阶段接单创收！
                </p>
              ) : (
                <div className="space-y-2.5">
                  {report.projectSummaries.map((ps) => {
                    const meta = PROJECT_CATEGORY_META[ps.category];
                    const delMeta = PROJECT_DELIVERY_META[ps.deliveryMode];
                    const scaleMeta = PROJECT_SCALE_META[ps.scaleTier];
                    const liveProg = projectProgressMap.get(ps.projectId) ?? ps.progressBefore;
                    return (
                      <div key={ps.projectId} className="rounded border border-zinc-300 p-2">
                        <div className="flex items-center justify-between gap-2 text-xs font-black">
                          <div className="flex min-w-0 items-center gap-1">
                            <span
                              className={`shrink-0 rounded px-1 py-0.5 text-[9px] font-black ${scaleMeta.badgeClass}`}
                            >
                              {scaleMeta.label}
                            </span>
                            <span className="truncate">{ps.projectName}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {finished && ps.statusStamp && (
                              <ComicStamp
                                text={ps.statusStamp}
                                tone={
                                  ps.statusStamp.includes('验收') ||
                                  ps.statusStamp.includes('结项') ||
                                  ps.statusStamp.includes('结算')
                                    ? 'green'
                                    : 'red'
                                }
                                size="sm"
                              />
                            )}
                            <span className="tabular-nums">{liveProg}%</span>
                          </div>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                          <span>{delMeta.shortLabel}</span>
                          {finished && ps.subcontractCost > 0 && (
                            <span className="text-amber-800">
                              验收扣分包成本 -{ps.subcontractCost}万
                            </span>
                          )}
                          {finished && ps.overdueFine > 0 && (
                            <span className="text-red-700">
                              大单逾期罚款 -{ps.overdueFine}万
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full border border-zinc-900 bg-zinc-100">
                          <div
                            className={`h-full transition-all duration-100 ${meta.headerBg.split(' ')[0]}`}
                            style={{ width: `${liveProg}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Daily Bubble Feed */}
          <div className="lg:col-span-7">
            <div className="comic-box-sm flex h-[340px] flex-col rounded-lg bg-[#F4EFE6] p-3">
              <div className="mb-2 flex items-center justify-between border-b border-zinc-300 pb-1.5 text-xs font-black text-zinc-700">
                <span className="flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4 w-4" />
                  每日经营流水播报
                </span>
                <span className="text-[11px] text-zinc-500">
                  已触发 {visibleLogs.length} 条记录
                  {report.midMonthEvents.length > 0 &&
                    ` · 本月临时请示 ${report.midMonthEvents.filter((e) => e.choice !== 'PENDING').length}/${report.midMonthEvents.length}`}
                </span>
              </div>

              <div ref={feedRef} className="flex-1 space-y-2 overflow-y-auto pr-1">
                {visibleLogs.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs font-bold text-zinc-400">
                    正在翻开本月经营账本…
                  </div>
                ) : (
                  visibleLogs.map((log, idx) => (
                    <div
                      key={`${log.day}-${idx}-${log.title}`}
                      className={`animate-pop-in flex items-start justify-between gap-3 rounded-lg border-2 border-zinc-900 p-2.5 shadow-[2px_2px_0px_#18181b] ${
                        log.tone === 'income'
                          ? 'bg-emerald-50'
                          : log.tone === 'expense'
                            ? 'bg-rose-50'
                            : log.tone === 'warning'
                              ? 'bg-amber-50'
                              : log.tone === 'milestone'
                                ? 'bg-violet-50'
                                : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 shrink-0 rounded border border-zinc-900 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                          Day {log.day}
                        </span>
                        <div>
                          <div className="text-xs font-black text-zinc-900">
                            {log.title}
                          </div>
                          <div className="mt-0.5 text-[11px] font-medium text-zinc-600">
                            {log.detail}
                          </div>
                        </div>
                      </div>
                      {log.cashDelta !== undefined && (
                        <span
                          className={`shrink-0 rounded border border-zinc-900 px-2 py-0.5 text-xs font-black tabular-nums ${
                            log.cashDelta >= 0
                              ? 'bg-emerald-200 text-emerald-950'
                              : 'bg-rose-200 text-rose-950'
                          }`}
                        >
                          {log.cashDelta >= 0 ? '+' : ''}
                          {log.cashDelta}万
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mid-Month Interactive Popup Modal (Pauses Day 1..30 rolling!) */}
      {activeMidEvent && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/65 p-4 backdrop-blur-[2px]">
          <div className="comic-box animate-pop-in w-full max-w-xl rounded-xl bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-zinc-900 pb-3">
              <div>
                <span className="rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-black text-amber-300">
                  第 {report.settledTurn} 月 · Day {activeMidEvent.day} 临时请示
                </span>
                <h2 className="mt-1.5 text-lg font-black text-zinc-950">
                  {activeMidEvent.title}
                </h2>
              </div>
              <ComicStamp
                text={
                  activeMidEvent.kind === 'EXTRA_EXPENSE_MORALE'
                    ? '额外福利支出'
                    : '灰色创收机会'
                }
                tone={
                  activeMidEvent.kind === 'EXTRA_EXPENSE_MORALE' ? 'blue' : 'amber'
                }
                size="sm"
                animate
              />
            </div>

            <div className="mt-4 flex items-start gap-4">
              <div className="flex flex-col items-center text-center">
                <NpcComicAvatar type={activeMidEvent.npcAvatar} size={74} />
                <span className="mt-1 text-[11px] font-black text-zinc-900">
                  {activeMidEvent.npcName}
                </span>
                <span className="text-[10px] font-bold text-zinc-500">
                  {activeMidEvent.npcRole}
                </span>
              </div>
              <div className="speech-bubble comic-box-sm flex-1 rounded-xl bg-[#FAF6EE] p-3.5">
                <p className="text-sm font-bold leading-relaxed text-zinc-900">
                  {activeMidEvent.description}
                </p>
              </div>
            </div>

            {/* Effects Preview */}
            <div className="mt-4 flex flex-wrap gap-2 rounded-lg border-2 border-dashed border-zinc-400 bg-zinc-50 p-3">
              <span className="text-xs font-black text-zinc-600">若选择接受：</span>
              <span
                className={`rounded border border-zinc-900 px-2 py-0.5 text-xs font-black ${
                  activeMidEvent.cashDelta >= 0
                    ? 'bg-emerald-200 text-emerald-950'
                    : 'bg-rose-200 text-rose-950'
                }`}
              >
                现金 {activeMidEvent.cashDelta >= 0 ? '+' : ''}
                {activeMidEvent.cashDelta}万
              </span>
              {activeMidEvent.moraleDelta && (
                <span className="rounded border border-zinc-900 bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950">
                  团队士气 +{activeMidEvent.moraleDelta}
                </span>
              )}
              {activeMidEvent.complianceDelta && (
                <span className="rounded border border-zinc-900 bg-red-100 px-2 py-0.5 text-xs font-black text-red-900">
                  审计合规 {activeMidEvent.complianceDelta}
                </span>
              )}
              {activeMidEvent.auditRiskChance && (
                <span className="rounded border border-amber-700 bg-amber-200 px-2 py-0.5 text-xs font-black text-amber-950">
                  ⚠️ 可能埋下审计暗雷
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'RESOLVE_MID_MONTH_EVENT',
                    eventId: activeMidEvent.id,
                    accept: true,
                  })
                }
                className={`comic-btn rounded-lg py-2.5 text-xs font-black ${
                  activeMidEvent.kind === 'EXTRA_EXPENSE_MORALE'
                    ? 'bg-emerald-400 text-zinc-950 hover:bg-emerald-500'
                    : 'bg-amber-300 text-zinc-950 hover:bg-amber-400'
                }`}
              >
                ✓ 接受：{activeMidEvent.acceptLabel}
              </button>
              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: 'RESOLVE_MID_MONTH_EVENT',
                    eventId: activeMidEvent.id,
                    accept: false,
                  })
                }
                className="comic-btn rounded-lg bg-zinc-100 py-2.5 text-xs font-black text-zinc-900 hover:bg-zinc-200"
              >
                ✕ 拒绝：{activeMidEvent.rejectLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Day 30 Final Financial Statement & Audit Liquidation */}
      {finished && !hasAnyPendingMidEvent && (
        <div className="animate-pop-in space-y-4">
          {/* Monthly Financial Statement Ledger */}
          <div className="comic-box rounded-xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-zinc-900" />
                <h2 className="text-base font-black text-zinc-950">
                  📑 第 {report.settledTurn} 月度经营财务报表（损益表 & 现金流简表）
                </h2>
              </div>
              <ComicStamp text="财务部核准" tone="blue" size="sm" animate />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-12">
              {/* Left: Profit & Loss Statement Table */}
              <div className="comic-box-sm overflow-hidden rounded-lg bg-[#FAF6EE] lg:col-span-7">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-zinc-900 bg-zinc-900 text-left text-amber-300">
                      <th className="px-3 py-2 font-black">财务科目（单位：万元）</th>
                      <th className="px-3 py-2 text-right font-black">本月金额</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-300 font-bold">
                    <tr className="bg-emerald-50/70">
                      <td className="px-3 py-1.5 font-black text-emerald-950">
                        一、营业总收入
                      </td>
                      <td className="px-3 py-1.5 text-right font-black tabular-nums text-emerald-900">
                        +{fs.totalRevenue}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">· 自研项目验收收入</td>
                      <td className="px-3 py-1 text-right tabular-nums text-zinc-800">
                        {fs.inHouseProjectRevenue}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">
                        · 外包管理项目合同收入
                      </td>
                      <td className="px-3 py-1 text-right tabular-nums text-zinc-800">
                        {fs.outsourcedMgmtRevenue}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">· 人员外包自派月结收入</td>
                      <td className="px-3 py-1 text-right tabular-nums text-zinc-800">
                        {fs.staffOutsourcingRevenue}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">
                        · 补贴 / 返利 / 月中其他收入
                      </td>
                      <td className="px-3 py-1 text-right tabular-nums text-zinc-800">
                        {fs.otherRevenue}
                      </td>
                    </tr>

                    <tr className="bg-amber-50/70">
                      <td className="px-3 py-1.5 font-black text-amber-950">
                        二、减：营业直接成本
                      </td>
                      <td className="px-3 py-1.5 text-right font-black tabular-nums text-rose-800">
                        -{fs.totalDirectCost}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">
                        · 外包管理分包结算成本 (50%–80%)
                      </td>
                      <td className="px-3 py-1 text-right tabular-nums text-rose-700">
                        -{fs.subcontractCost}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">· 项目砸钱加速等专项成本</td>
                      <td className="px-3 py-1 text-right tabular-nums text-rose-700">
                        -{fs.projectDirectCost}
                      </td>
                    </tr>

                    <tr className="border-y-2 border-zinc-900 bg-white">
                      <td className="px-3 py-1.5 font-black text-zinc-950">
                        经营毛利（毛利率 {fs.grossMarginPct}%）
                      </td>
                      <td
                        className={`px-3 py-1.5 text-right font-black tabular-nums ${
                          fs.grossProfit >= 0 ? 'text-emerald-800' : 'text-red-700'
                        }`}
                      >
                        {fs.grossProfit >= 0 ? '+' : ''}
                        {fs.grossProfit}
                      </td>
                    </tr>

                    <tr className="bg-rose-50/70">
                      <td className="px-3 py-1.5 font-black text-rose-950">
                        三、减：期间费用与营业外支出
                      </td>
                      <td className="px-3 py-1.5 text-right font-black tabular-nums text-rose-800">
                        -{fs.totalOperatingExpense}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">· 员工薪酬与五险一金</td>
                      <td className="px-3 py-1 text-right tabular-nums text-rose-700">
                        -{fs.payrollExpense}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">· 房租、云服务器与工位</td>
                      <td className="px-3 py-1 text-right tabular-nums text-rose-700">
                        -{fs.overheadExpense}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">· 团建福利额外支出</td>
                      <td className="px-3 py-1 text-right tabular-nums text-rose-700">
                        -{fs.moraleWelfareExpense}
                      </td>
                    </tr>
                    <tr>
                      <td className="pl-7 pr-3 py-1 text-zinc-600">
                        · 大单逾期罚款 / 违约 / 审计罚金
                      </td>
                      <td className="px-3 py-1 text-right tabular-nums text-rose-700">
                        -{fs.fineAndAuditExpense}
                      </td>
                    </tr>

                    <tr className="border-t-2 border-zinc-900 bg-amber-200/80 text-sm">
                      <td className="px-3 py-2 font-black text-zinc-950">
                        四、本月净利润（Net Profit）
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-black tabular-nums ${
                          fs.netProfit >= 0 ? 'text-emerald-900' : 'text-red-700'
                        }`}
                      >
                        {fs.netProfit >= 0 ? '+' : ''}
                        {fs.netProfit} 万
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Right: Cash Flow Cards & Recent Trend */}
              <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="comic-box-sm rounded-lg bg-emerald-50 p-3">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                      <TrendingUp className="h-3.5 w-3.5" />
                      本月现金流入
                    </div>
                    <div className="mt-1 text-lg font-black tabular-nums text-emerald-900">
                      +{report.totalIncome}万
                    </div>
                  </div>
                  <div className="comic-box-sm rounded-lg bg-rose-50 p-3">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-rose-800">
                      <TrendingDown className="h-3.5 w-3.5" />
                      本月现金流出
                    </div>
                    <div className="mt-1 text-lg font-black tabular-nums text-rose-900">
                      -{report.totalExpense}万
                    </div>
                  </div>
                  <div className="comic-box-sm rounded-lg bg-zinc-50 p-3">
                    <div className="text-[11px] font-bold text-zinc-600">期初账面现金</div>
                    <div className="mt-1 text-lg font-black tabular-nums text-zinc-900">
                      {fs.openingCash}万
                    </div>
                  </div>
                  <div
                    className={`comic-box-sm rounded-lg p-3 ${
                      fs.closingCash < 0 ? 'bg-red-100' : 'bg-amber-50'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-zinc-700">期末账面现金</div>
                    <div
                      className={`mt-1 text-lg font-black tabular-nums ${
                        fs.closingCash < 0 ? 'text-red-700' : 'text-zinc-950'
                      }`}
                    >
                      {fs.closingCash}万
                    </div>
                  </div>
                </div>

                {/* Mini Monthly Net Profit Bars */}
                {state.history.length > 1 && (
                  <div className="comic-box-sm rounded-lg bg-[#FAF6EE] p-3">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-black text-zinc-700">
                      <span>近 {Math.min(12, state.history.length - 1)} 月现金余额趋势</span>
                      <span className="text-zinc-500">
                        净现金流 {report.netCashFlow >= 0 ? '+' : ''}
                        {report.netCashFlow}万
                      </span>
                    </div>
                    <div className="flex h-20 items-end gap-1.5">
                      {state.history.slice(-12).map((pt) => {
                        const maxCash = Math.max(
                          100,
                          ...state.history.slice(-12).map((x) => Math.abs(x.cash)),
                        );
                        const h = Math.max(10, Math.round((Math.abs(pt.cash) / maxCash) * 100));
                        return (
                          <div
                            key={pt.turn}
                            className="flex h-full flex-1 flex-col items-center justify-end"
                            title={`M${pt.turn}: 现金 ${pt.cash}万 | 净利 ${pt.netProfit >= 0 ? '+' : ''}${pt.netProfit}万`}
                          >
                            <div
                              className={`w-full rounded-t border border-zinc-900 ${
                                pt.cash < 0 ? 'bg-red-500' : 'bg-emerald-400'
                              }`}
                              style={{ height: `${h}%` }}
                            />
                            <span className="mt-0.5 text-[9px] font-bold text-zinc-500">
                              {pt.turn === 0 ? '初' : `M${pt.turn}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Special Monthly Highlights */}
                {(report.graduatedFdeNames.length > 0 ||
                  report.companyScaleUpgradedTo ||
                  (report.fdePassiveTriggers && report.fdePassiveTriggers.length > 0) ||
                  (report.productizationAwardedCount ?? 0) > 0 ||
                  report.attritionStaffNames.length > 0 ||
                  report.hospitalizedNotice) && (
                  <div className="space-y-2">
                    {report.companyScaleUpgradedTo && (
                      <div className="flex items-center gap-2 rounded-lg border-2 border-amber-900 bg-amber-100 px-3 py-2 text-xs font-black text-amber-950">
                        <Sparkles className="h-4 w-4 shrink-0 text-amber-700" />
                        🏢 公司规模晋升为【{report.companyScaleUpgradedTo.label}】，员工工位上限扩编至{' '}
                        {report.companyScaleUpgradedTo.newMaxHeadcount} 人！
                      </div>
                    )}
                    {report.fdePassiveTriggers && report.fdePassiveTriggers.length > 0 && (
                      <div className="rounded-lg border-2 border-amber-800 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950">
                        <div className="font-black">✦ FDE 专属被动本月生效：</div>
                        <div className="mt-0.5 text-[11px]">
                          {report.fdePassiveTriggers.join(' ｜ ')}
                        </div>
                      </div>
                    )}
                    {(report.productizationAwardedCount ?? 0) > 0 && (
                      <div className="flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-cyan-100 px-3 py-2 text-xs font-black text-cyan-950">
                        <Sparkles className="h-4 w-4 shrink-0" />
                        🧩 自研沉淀奖励：获得【自研产品化资产包】×{report.productizationAwardedCount}（可在自研项目直接加速 +22%）！
                      </div>
                    )}
                    {report.graduatedFdeNames.length > 0 && (
                      <div className="flex items-center gap-2 rounded-lg border-2 border-zinc-900 fde-gold-card px-3 py-2 text-xs font-black text-zinc-950">
                        <Sparkles className="h-4 w-4 shrink-0" />
                        🎉 FDE 培养毕业：{report.graduatedFdeNames.join('、')} 晋升金卡！
                      </div>
                    )}
                    {report.hospitalizedNotice && (
                      <div className="flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-rose-100 px-3 py-2 text-xs font-black text-rose-900">
                        <AlertOctagon className="h-4 w-4 shrink-0" />
                        🚑 {report.hospitalizedNotice}
                      </div>
                    )}
                    {report.attritionStaffNames.length > 0 && (
                      <div className="flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-red-100 px-3 py-2 text-xs font-black text-red-900">
                        <AlertOctagon className="h-4 w-4 shrink-0" />
                        💔 低士气离职潮：{report.attritionStaffNames.join('、')} 离职！
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quarterly / Annual Audit Liquidation Panel */}
          {report.auditLiquidation && (
            <div className="comic-box rounded-xl bg-violet-50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-zinc-900 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-violet-800" />
                  <h2 className="text-base font-black text-violet-950">
                    【{report.auditLiquidation.quarterLabel}清算单】
                  </h2>
                </div>
                <ComicStamp
                  text={
                    report.auditLiquidation.items.some((i) => i.exploded)
                      ? '审计整改'
                      : '抽查全绿'
                  }
                  tone={
                    report.auditLiquidation.items.some((i) => i.exploded) ? 'red' : 'green'
                  }
                  size="md"
                  animate
                />
              </div>

              {report.auditLiquidation.quarterKpiPenaltyNote && (
                <div className="mt-3 rounded-lg border-2 border-zinc-900 bg-amber-100 px-3 py-2 text-xs font-black text-amber-950">
                  ⚠️ 季度考核督查：{report.auditLiquidation.quarterKpiPenaltyNote}
                </div>
              )}

              {report.auditLiquidation.items.length === 0 ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-emerald-50 p-3 text-xs font-black text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  后台未闭环台账隐患为 0！审计组抽查通过，合规值 +1！
                </div>
              ) : (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {report.auditLiquidation.items.map((item) => (
                    <div
                      key={item.riskId}
                      className={`comic-box-sm rounded-lg p-3 ${
                        item.exploded ? 'bg-red-50' : 'bg-emerald-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-black text-zinc-900">
                          {item.title}
                        </span>
                        <ComicStamp
                          text={item.exploded ? '翻牌爆雷' : '惊险核销'}
                          tone={item.exploded ? 'red' : 'green'}
                          size="sm"
                        />
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-zinc-600">
                        来源：{item.source} · 严重级：{item.severity}
                      </div>
                      <div
                        className={`mt-1.5 text-xs font-black ${
                          item.exploded ? 'text-red-700' : 'text-emerald-800'
                        }`}
                      >
                        {item.resolutionText}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {report.auditLiquidation.type === 'ANNUAL' && (
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-zinc-900 p-3 ${
                    report.auditLiquidation.annualKpiPassed
                      ? 'bg-emerald-100 text-emerald-950'
                      : 'bg-red-100 text-red-950'
                  }`}
                >
                  <div className="text-xs font-black">
                    年度内部考核清算：当前考核分 {state.metrics.kpi} / 100（及格线{' '}
                    {report.auditLiquidation.annualKpiTarget}）
                    {report.auditLiquidation.annualBonusCash
                      ? ` · 集团颁发年度激励金 +${report.auditLiquidation.annualBonusCash}万！`
                      : ''}
                  </div>
                  <ComicStamp
                    text={
                      report.auditLiquidation.annualKpiPassed ? '考核达标' : '考核免职'
                    }
                    tone={report.auditLiquidation.annualKpiPassed ? 'green' : 'red'}
                    size="md"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end">
            {state.ending ? (
              <button
                type="button"
                onClick={onOpenEnding}
                className="comic-btn flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-base font-black text-white hover:bg-red-700"
              >
                查收最终结局号外报纸
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onConfirm}
                className="comic-btn flex items-center gap-2 rounded-lg bg-amber-300 px-6 py-3 text-base font-black text-zinc-950 hover:bg-amber-400"
              >
                确认月结财务报表，进入【阶段 2：人事调配】
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
