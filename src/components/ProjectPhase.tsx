import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Check,
  Eye,
  Lock,
  Package,
  Plus,
  Shield,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BUFF_ITEMS,
  BUFF_ITEM_LIST,
  PROJECT_CATEGORY_META,
  PROJECT_DELIVERY_META,
  PROJECT_SCALE_META,
  STAFF_ROLE_META,
} from '../data/buffItems';
import {
  calculateEffectiveBidWinRate,
  getUnlockedMaxScaleTier,
} from '../data/projects';
import type { GameAction } from '../engine/gameReducer';
import {
  estimateMonthlyProgress,
  getBudgetTierMonthlyCost,
  isOutsourcedProject,
  roundMoney,
} from '../engine/monthlySimulator';
import type { BudgetTier, BuffItemId, GameState } from '../types/game';
import { ComicStamp } from './ComicVisuals';

interface ProjectPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const BUDGET_TIERS: {
  id: BudgetTier;
  label: string;
  desc: string;
  activeClass: string;
}[] = [
  {
    id: 'FRUGAL',
    label: '抠门省钱',
    desc: '省2万/月 · 速度-15% · 30%埋隐患',
    activeClass: 'bg-amber-200 text-zinc-950',
  },
  {
    id: 'STANDARD',
    label: '标准投入',
    desc: '按合同常规推进',
    activeClass: 'bg-zinc-900 text-white',
  },
  {
    id: 'ACCELERATE',
    label: '砸钱加速',
    desc: '额外砸钱 · 本月进度+16%',
    activeClass: 'bg-emerald-400 text-zinc-950',
  },
];

export function ProjectPhase({ state, dispatch }: ProjectPhaseProps) {
  const [toolboxOpen, setToolboxOpen] = useState(false);
  const {
    projectOpportunities,
    activeProjects,
    maxActiveProjects,
    staff,
    buffInventory,
    metrics,
    turn,
  } = state;

  const hasUnrevealed = projectOpportunities.some((o) => !o.revealed);
  const availableStaff = staff.filter(
    (s) => s.assignedProjectId === null && s.status !== 'LOCKED_OUTSOURCING',
  );
  const staffMap = new Map(staff.map((s) => [s.id, s]));
  const totalOwnedBuffs = Object.values(buffInventory).reduce((a, b) => a + b, 0);
  const unlockedTier = getUnlockedMaxScaleTier(metrics.reputation);

  const revealAll = () => {
    for (const o of projectOpportunities) {
      if (!o.revealed) {
        dispatch({ type: 'REVEAL_PROJECT', opportunityId: o.id });
      }
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Zone A: Contract Opportunity Flip Deck */}
      <div className="comic-box rounded-xl bg-[#FAF4E6] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#241d17] pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-octo-serif text-lg font-black tracking-wide sm:text-xl">
                📋 阶段 3A：商机合同抽卡区
              </h1>
              <span
                className={`rounded border border-zinc-900 px-2 py-0.5 text-[11px] font-black ${PROJECT_SCALE_META[unlockedTier].badgeClass}`}
              >
                当前口碑 {metrics.reputation} → 已解锁最高：{PROJECT_SCALE_META[unlockedTier].label}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold text-zinc-600">
              口碑阶梯：小单(0+) → 中单(25+) → 大单(50+，逾期重罚) → 超级大单(65+) · 口碑 ≥ 60 后大单/超大单出现竞标对手 ·{' '}
              {turn <= 12
                ? '第1年外包管理单较常见（免DEV 20%利 / 含DEV 30%-50%利）'
                : '第2年以高毛利自研项目为主'}
              （在建上限 {activeProjects.length}/{maxActiveProjects}）
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded border-2 border-zinc-900 bg-cyan-100 px-2.5 py-1.5 text-xs font-black text-cyan-950"
              title="每交付 3 个自研项目，自动获得 1~2 次【自研产品化资产包】消耗品"
            >
              🧩 产品化进度：{state.inHouseProductCounter}/3 单自研
            </span>
            {hasUnrevealed && (
              <button
                type="button"
                onClick={revealAll}
                className="comic-btn flex items-center gap-1.5 rounded bg-zinc-100 px-3 py-1.5 text-xs font-black text-zinc-900 hover:bg-zinc-200"
              >
                <Eye className="h-3.5 w-3.5" />
                翻开全部商机
              </button>
            )}
            <button
              type="button"
              onClick={() => setToolboxOpen((v) => !v)}
              className={`comic-btn flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-black ${
                toolboxOpen
                  ? 'bg-zinc-900 text-amber-300'
                  : 'bg-amber-200 text-zinc-950 hover:bg-amber-300'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              公司道具箱（库存 {totalOwnedBuffs}）
            </button>
          </div>
        </div>

        {/* Collapsible Company Buff Toolbox */}
        {toolboxOpen && (
          <div className="comic-box-sm mt-3 rounded-lg bg-[#FAF6EE] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-black text-zinc-900">
                🧰 公司道具箱（可提前囤货，也可直接在下方项目卡上现买现贴；道具效果已平衡调低）
              </span>
              <button
                type="button"
                onClick={() => setToolboxOpen(false)}
                className="rounded p-0.5 text-zinc-500 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {BUFF_ITEM_LIST.map((item) => {
                const count = buffInventory[item.id];
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-lg border-2 border-zinc-900 bg-white p-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-zinc-950">
                          {item.name}
                        </span>
                        <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                          ×{count}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] font-bold text-emerald-800">
                        {item.effectSummary}
                      </p>
                      {item.warningText && (
                        <p className="mt-0.5 text-[10px] font-bold text-rose-700">
                          {item.warningText}
                        </p>
                      )}
                    </div>
                    <div className="mt-2">
                      {item.purchasable ? (
                        <button
                          type="button"
                          disabled={metrics.cash < item.price}
                          onClick={() =>
                            dispatch({ type: 'BUY_BUFF_TO_INVENTORY', buffId: item.id })
                          }
                          className="comic-btn w-full rounded bg-amber-300 py-1 text-[11px] font-black text-zinc-950 hover:bg-amber-400"
                        >
                          购入囤货 (-{item.price}万)
                        </button>
                      ) : (
                        <div className="rounded border border-dashed border-zinc-400 bg-zinc-50 py-1 text-center text-[10px] font-bold text-zinc-500">
                          {item.id === 'PRODUCTIZATION_KIT'
                            ? '每完成 3 单自研自动沉淀 1-2 次'
                            : '仅老板请供应商吃饭获取'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3 Opportunity Flip Cards */}
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {projectOpportunities.map((opp) => {
            const catMeta = PROJECT_CATEGORY_META[opp.category];
            const delMeta = PROJECT_DELIVERY_META[opp.deliveryMode];
            const scaleMeta = PROJECT_SCALE_META[opp.scaleTier];
            const isOutsourcedMgmt = opp.deliveryMode === 'OUTSOURCED_MGMT';
            const marginPct = Math.round(opp.profitMarginRate * 100);
            const costPct = 100 - marginPct;
            const outNeedsDev = isOutsourcedMgmt && opp.requiredRoles.includes('DEV');
            const estNetProfit = isOutsourcedMgmt
              ? roundMoney(opp.totalBudget * opp.profitMarginRate)
              : opp.totalBudget;
            const bidInfo = calculateEffectiveBidWinRate(opp, metrics, staff);

            const canAccept =
              opp.decision === 'PENDING' &&
              activeProjects.length < maxActiveProjects &&
              metrics.cash >= opp.upfrontCost;

            return (
              <div key={opp.id} className="flip-perspective h-[475px]">
                <div className={`flip-inner ${opp.revealed ? 'is-flipped' : ''}`}>
                  {/* Contract Card Back */}
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'REVEAL_PROJECT', opportunityId: opp.id })
                    }
                    className="flip-face card-back-project-pattern comic-box flex w-full cursor-pointer flex-col items-center justify-center rounded-xl p-5 text-center transition-transform hover:-translate-y-1"
                  >
                    <div className="rounded-lg border-2 border-amber-300/80 bg-[#0d1626]/90 px-4 py-4">
                      <div className="font-octo-latin text-[10px] font-black tracking-[0.2em] text-amber-300">
                        BIDDING & CONTRACT DECK
                      </div>
                      <div className="font-octo-serif mt-1 text-lg font-black text-amber-50">
                        商业标书盲盒
                      </div>
                      <p className="mt-1 text-[11px] text-amber-100/75">
                        外包管理 (20%–50%利) / 自研项目 (全额毛利)
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1 rounded bg-amber-300 px-3 py-1 text-xs font-black text-zinc-950">
                        <Eye className="h-3.5 w-3.5" />
                        拆封标书
                      </div>
                    </div>
                  </button>

                  {/* Contract Card Front */}
                  <div
                    className={`flip-face flip-face-back comic-box flex flex-col justify-between overflow-hidden rounded-xl ${catMeta.lightBg}`}
                  >
                    <div>
                      <div
                        className={`flex items-center justify-between border-b-2 border-zinc-900 px-3 py-1.5 ${catMeta.headerBg}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black">{catMeta.shortLabel}</span>
                          <span
                            className={`rounded border border-zinc-900 px-1.5 py-0.5 text-[10px] font-black ${scaleMeta.badgeClass}`}
                          >
                            {scaleMeta.label}
                          </span>
                        </div>
                        {opp.isInternal ? (
                          <span className="rounded border border-zinc-900 bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                            内部考核单
                          </span>
                        ) : (
                          <span className="rounded border border-zinc-900 bg-white/90 px-1.5 py-0.5 text-[10px] font-black text-zinc-900">
                            外部市场单
                          </span>
                        )}
                      </div>

                      <div className="p-3">
                        {/* Delivery Mode Banner */}
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                          <span
                            className={`rounded border px-2 py-0.5 text-[10px] font-black ${delMeta.badgeClass}`}
                          >
                            {isOutsourcedMgmt
                              ? `${outNeedsDev ? '外包管理(含DEV)' : '外包管理(免DEV)'} · ${marginPct}%利`
                              : delMeta.shortLabel}
                          </span>
                          {opp.isLargeOrder && (
                            <span className="rounded border border-red-800 bg-red-100 px-1.5 py-0.5 text-[10px] font-black text-red-800">
                              ⚠️ 大单逾期罚款
                            </span>
                          )}
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-black leading-snug text-zinc-950">
                              {opp.name}
                            </h3>
                            <div className="text-[11px] font-bold text-zinc-600">
                              甲方：{opp.clientName}
                            </div>
                          </div>
                          {opp.decision === 'ACCEPTED' && (
                            <ComicStamp text="已中标" tone="green" size="sm" animate />
                          )}
                          {opp.decision === 'BID_LOST' && (
                            <ComicStamp text="竞争落标" tone="red" size="sm" animate />
                          )}
                          {opp.decision === 'SKIPPED' && (
                            <ComicStamp text="已放弃" tone="red" size="sm" animate />
                          )}
                        </div>

                        <p className="mt-1 line-clamp-2 text-[11px] font-medium text-zinc-700">
                          {opp.description}
                        </p>

                        {/* Financials */}
                        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                          <div className="rounded border border-zinc-900 bg-white py-1">
                            <div className="text-[10px] font-bold text-zinc-500">
                              {opp.category === 'OUTSOURCING' ? '月结合同' : '合同总额'}
                            </div>
                            <div className="text-xs font-black text-zinc-900">
                              {opp.category === 'OUTSOURCING'
                                ? `${opp.monthlyPayout}万/月`
                                : `${opp.totalBudget}万`}
                            </div>
                            {isOutsourcedMgmt && (
                              <div className="text-[9px] font-black text-amber-700">
                                净利 {estNetProfit}万 ({marginPct}%)
                              </div>
                            )}
                          </div>
                          <div className="rounded border border-zinc-900 bg-white py-1">
                            <div className="text-[10px] font-bold text-zinc-500">
                              前期垫资
                            </div>
                            <div className="text-xs font-black text-rose-700">
                              {opp.upfrontCost > 0 ? `-${opp.upfrontCost}万` : '零垫资'}
                            </div>
                            {isOutsourcedMgmt && (
                              <div className="text-[9px] font-bold text-zinc-500">
                                验收扣{costPct}%
                              </div>
                            )}
                          </div>
                          <div className="rounded border border-zinc-900 bg-white py-1">
                            <div className="text-[10px] font-bold text-zinc-500">
                              工期 / 合规
                            </div>
                            <div className="text-xs font-black text-zinc-900">
                              {opp.durationMonths}月 / ≥{opp.complianceRequirement}
                            </div>
                          </div>
                        </div>

                        {/* Roles */}
                        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] font-black">
                          <span className="text-zinc-600">
                            {isOutsourcedMgmt
                              ? outNeedsDev
                                ? '含DEV高利，需：'
                                : '免DEV，需：'
                              : '需岗位：'}
                          </span>
                          {opp.requiredRoles.map((r, i) => {
                            const isHard = opp.hardGateRoles.includes(r);
                            return (
                              <span
                                key={`${r}-${i}`}
                                className={`rounded border border-zinc-900 px-1.5 py-0.5 ${STAFF_ROLE_META[r].badgeClass}`}
                              >
                                {r}
                                {isHard ? '★硬门槛' : ''}
                              </span>
                            );
                          })}
                        </div>

                        <div className="mt-1.5 flex items-center gap-2 text-[10px] font-black text-zinc-700">
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-900">
                            考核 +{opp.kpiReward}
                          </span>
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">
                            口碑 +{opp.reputationReward}
                          </span>
                        </div>

                        {/* Fixed Combo Requirement Banner on Large/Mega Orders */}
                        {opp.fixedComboRequired && opp.hardGateRoles.length >= 2 && (
                          <div className="mt-1.5 rounded border border-amber-900/60 bg-amber-100/90 px-2 py-1 text-[10px] font-black text-amber-950">
                            ⚔️ 固定职业搭配要求：{opp.hardGateRoles.join(' + ')}
                          </div>
                        )}

                        {/* Competitor Bidding Info */}
                        {opp.hasCompetitor && (
                          <div className="mt-2 rounded border border-zinc-900 bg-rose-50 px-2 py-1.5 text-[10px] font-bold text-rose-950">
                            <div className="flex items-center justify-between font-black">
                              <span>⚔️ 竞标对手：{opp.competitorName}</span>
                              <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-amber-300">
                                中标率 {bidInfo.finalRate}%
                              </span>
                            </div>
                            <div className="mt-0.5 text-[9px] text-zinc-600">
                              基础 {bidInfo.base}% + 合规 {bidInfo.complianceBonus}% + 团队{' '}
                              {bidInfo.staffBonus}% + 现金 {bidInfo.cashBonus}%
                              {bidInfo.finBonus > 0 ? ` + 财务采购(FIN) ${bidInfo.finBonus}%` : ''}
                              （保底50%）
                            </div>
                          </div>
                        )}
                        {opp.lastBidRollNote && (
                          <div className="mt-1.5 rounded bg-white/90 px-2 py-1 text-[10px] font-black text-zinc-800">
                            {opp.lastBidRollNote}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 border-t border-zinc-900/20 bg-white/80 p-2.5">
                      <button
                        type="button"
                        disabled={!canAccept}
                        onClick={() =>
                          dispatch({ type: 'ACCEPT_PROJECT', opportunityId: opp.id })
                        }
                        className="comic-btn flex flex-1 items-center justify-center gap-1 rounded bg-emerald-400 py-1.5 text-xs font-black text-zinc-950 hover:bg-emerald-500"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {opp.decision === 'ACCEPTED'
                          ? '已中标承接'
                          : opp.decision === 'BID_LOST'
                            ? '竞标落选'
                            : activeProjects.length >= maxActiveProjects
                              ? '在建已满'
                              : metrics.cash < opp.upfrontCost
                                ? '垫资不足'
                                : opp.hasCompetitor
                                  ? `投标 (${bidInfo.finalRate}%${opp.upfrontCost > 0 ? ` · -${opp.upfrontCost}万` : ''})`
                                  : opp.upfrontCost > 0
                                    ? `承接 (-${opp.upfrontCost}万)`
                                    : '零垫资承接'}
                      </button>
                      <button
                        type="button"
                        disabled={opp.decision !== 'PENDING'}
                        onClick={() =>
                          dispatch({ type: 'SKIP_PROJECT', opportunityId: opp.id })
                        }
                        className="comic-btn rounded bg-white px-3 py-1.5 text-xs font-black text-zinc-700 hover:bg-zinc-100"
                      >
                        放弃
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Zone B: Active Projects Resource Allocation Desk */}
      <div className="comic-box rounded-xl bg-[#FAF4E6] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#241d17] pb-3">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-zinc-900" />
            <h2 className="font-octo-serif text-base font-black tracking-wide">
              🎛️ 阶段 3B：在建项目三合一资源调配台（人员 / 资金 / 道具）
            </h2>
          </div>
          <div className="text-xs font-bold text-zinc-600">
            可调配人员：
            <span className="ml-1 rounded border border-zinc-900 bg-emerald-100 px-2 py-0.5 font-black text-emerald-950">
              {availableStaff.length} 人空闲
            </span>
          </div>
        </div>

        {activeProjects.length === 0 ? (
          <div className="mt-4 rounded-lg border-2 border-dashed border-zinc-400 bg-[#FAF6EE] p-8 text-center">
            <p className="text-sm font-black text-zinc-600">
              当前桌上没有任何在建项目！建议先在上方翻开标书并承接项目。
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {activeProjects.map((proj) => {
              const catMeta = PROJECT_CATEGORY_META[proj.category];
              const delMeta = PROJECT_DELIVERY_META[proj.deliveryMode];
              const scaleMeta = PROJECT_SCALE_META[proj.scaleTier];
              const isOutsourcedMgmt = proj.deliveryMode === 'OUTSOURCED_MGMT';
              const outsourced = isOutsourcedProject(proj);
              const marginPct = Math.round(proj.profitMarginRate * 100);
              const outNeedsDev = isOutsourcedMgmt && proj.requiredRoles.includes('DEV');
              const assignedStaff = proj.assignedStaffIds
                .map((id) => staffMap.get(id))
                .filter((s): s is NonNullable<typeof s> => Boolean(s));
              const est = estimateMonthlyProgress(proj, assignedStaff, metrics.morale);
              const tierMonthlyCost = getBudgetTierMonthlyCost(proj);
              const isOutsourcing = proj.category === 'OUTSOURCING';

              return (
                <div
                  key={proj.id}
                  className="comic-box-sm overflow-hidden rounded-xl bg-[#FAF6EE]"
                >
                  {/* Project Header */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 border-b-2 border-zinc-900 px-4 py-2 ${catMeta.headerBg}`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded border border-zinc-900 bg-white/95 px-2 py-0.5 text-[11px] font-black text-zinc-900">
                        {catMeta.shortLabel}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-black ${delMeta.badgeClass}`}
                      >
                        {isOutsourcedMgmt
                          ? `${outNeedsDev ? '外包(含DEV)' : '外包(免DEV)'} · ${marginPct}%利`
                          : delMeta.shortLabel}
                      </span>
                      <span
                        className={`rounded border border-zinc-900 px-1.5 py-0.5 text-[10px] font-black ${scaleMeta.badgeClass}`}
                      >
                        {scaleMeta.label}
                      </span>
                      <span className="text-sm font-black">{proj.name}</span>
                      {proj.fixedComboRequired && proj.hardGateRoles.length >= 2 && (
                        <span className="rounded border border-amber-200 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                          ⚔️ 固定搭配：{proj.hardGateRoles.join('+')}
                        </span>
                      )}
                      {proj.isInternal && (
                        <span className="rounded border border-zinc-900 bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                          内部单 +{proj.kpiReward} KPI
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                      <span>
                        {isOutsourcing
                          ? `月结 ${proj.monthlyPayout}万`
                          : isOutsourcedMgmt
                            ? `合同 ${proj.totalBudget}万 (净利 ${roundMoney(proj.totalBudget * proj.profitMarginRate)}万)`
                            : `总价 ${proj.totalBudget}万`}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          proj.elapsedMonths >= proj.durationMonths - 1
                            ? 'rounded bg-red-600 px-1.5 py-0.5 text-white'
                            : ''
                        }
                      >
                        已行 {proj.elapsedMonths}/{proj.durationMonths} 月
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Shield className="h-3.5 w-3.5" />
                        合规≥{proj.complianceRequirement}
                        {proj.complianceShield > 0 && ` (+${proj.complianceShield})`}
                      </span>
                    </div>
                  </div>

                  {/* Progress & Preview Bar */}
                  <div className="border-b border-zinc-300 bg-white px-4 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>当前进度：{proj.progress}%</span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-900">
                          预计本月推进 +{est.estimatedGain}% →{' '}
                          {Math.min(100, proj.progress + est.estimatedGain)}%
                        </span>
                        {proj.isLargeOrder && (
                          <span className="rounded bg-rose-100 px-2 py-0.5 text-[11px] font-black text-rose-800">
                            {scaleMeta.overdueFineNote}
                          </span>
                        )}
                      </div>
                      {est.hardGateBlocked && (
                        <span className="flex items-center gap-1 rounded bg-red-100 px-2 py-0.5 text-[11px] font-black text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          缺少硬门槛岗位：{est.missingHardRoles.join('/')}（可派 FDE 或贴《组建团队的许可》）
                        </span>
                      )}
                    </div>
                    <div className="relative mt-1.5 h-3 w-full overflow-hidden rounded-full border-2 border-zinc-900 bg-zinc-100">
                      <div
                        className="absolute inset-y-0 left-0 bg-emerald-300/80 transition-all"
                        style={{
                          width: `${Math.min(100, proj.progress + est.estimatedGain)}%`,
                        }}
                      />
                      <div
                        className={`relative h-full transition-all ${catMeta.headerBg.split(' ')[0]}`}
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* 3-in-1 Allocation Controls */}
                  <div className="grid gap-3 p-4 lg:grid-cols-12">
                    {/* 1. Staff Assignment */}
                    <div className="rounded-lg border-2 border-zinc-900 bg-white p-3 lg:col-span-5">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-black text-zinc-800">
                        <span>
                          1. 人员指派（
                          {isOutsourcedMgmt
                            ? outNeedsDev
                              ? '含DEV · 需 '
                              : '免DEV · 需 '
                            : '需 '}
                          {proj.requiredRoles.join(' + ')}）
                        </span>
                        {outsourced && (
                          <span className="flex items-center gap-0.5 text-[10px] text-amber-800">
                            <Lock className="h-3 w-3" />
                            {proj.elapsedMonths === 0
                              ? '首月可增减替换（月末锁死）'
                              : '已选人员锁死，仍可增派'}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {assignedStaff.length === 0 ? (
                          <span className="text-[11px] font-bold text-rose-600">
                            尚未指派任何员工（无道具时本月将停滞！）
                          </span>
                        ) : (
                          assignedStaff.map((m) => {
                            const isMemberLocked =
                              proj.lockedStaffIds.includes(m.id) ||
                              m.status === 'LOCKED_OUTSOURCING';
                            return (
                              <span
                                key={m.id}
                                className={`inline-flex items-center gap-1 rounded border-2 border-zinc-900 px-2 py-1 text-[11px] font-black ${
                                  m.role === 'FDE'
                                    ? 'fde-gold-card text-zinc-950'
                                    : STAFF_ROLE_META[m.role].badgeClass
                                }`}
                              >
                                {m.name} ({m.role}·效{m.efficiency}
                                {m.role === 'FDE' && m.fdeSkill ? ` · ${m.fdeSkill.name}` : ''}
                                {m.status === 'TRAINING_FDE' ? ' 培养50%' : ''})
                                {isMemberLocked ? (
                                  <span
                                    title="次月起已选外包人员锁死，不可撤换减少"
                                    className="inline-flex items-center"
                                  >
                                    <Lock className="h-3 w-3 text-zinc-800" />
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      dispatch({
                                        type: 'UNASSIGN_STAFF_FROM_PROJECT',
                                        projectId: proj.id,
                                        staffId: m.id,
                                      })
                                    }
                                    className="ml-0.5 rounded-full bg-zinc-900/15 p-0.5 hover:bg-zinc-900/30"
                                    title="撤下该员工"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </span>
                            );
                          })
                        )}
                      </div>

                      {availableStaff.length > 0 && (
                        <div className="mt-2.5 border-t border-dashed border-zinc-300 pt-2">
                          <div className="mb-1 text-[10px] font-bold text-zinc-500">
                            {outsourced && proj.elapsedMonths > 0
                              ? '可继续增派空闲人员（不可撤换已锁死人员）：'
                              : '点击空闲人员加入本项目：'}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {availableStaff.map((m) => {
                              const blockedTrainingOut =
                                isOutsourcing && m.status === 'TRAINING_FDE';
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  disabled={blockedTrainingOut}
                                  onClick={() =>
                                    dispatch({
                                      type: 'ASSIGN_STAFF_TO_PROJECT',
                                      projectId: proj.id,
                                      staffId: m.id,
                                    })
                                  }
                                  className="comic-btn inline-flex items-center gap-1 rounded bg-[#FAF6EE] px-2 py-1 text-[11px] font-black text-zinc-900 hover:bg-amber-200"
                                  title={
                                    blockedTrainingOut
                                      ? 'FDE 培养期间不可外派驻场'
                                      : outsourced
                                        ? '外包项目首月可自由调整，月末结算后将锁定人员'
                                        : `效率 ${m.efficiency}`
                                  }
                                >
                                  <UserPlus className="h-3 w-3" />
                                  {m.name}·{m.role}(效{m.efficiency})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 2. Budget Tier (Disabled / Fixed Standard for Outsourced Projects) */}
                    <div className="rounded-lg border-2 border-zinc-900 bg-white p-3 lg:col-span-3">
                      <div className="text-xs font-black text-zinc-800">
                        2. 资金投入档位
                      </div>
                      {outsourced ? (
                        <div className="mt-2.5 rounded-lg border-2 border-dashed border-amber-700/50 bg-[#FAF4E6] p-3 text-xs">
                          <div className="font-black text-zinc-900">
                            🔒 固定标准合同结算
                          </div>
                          <p className="mt-1 text-[11px] font-medium leading-relaxed text-zinc-600">
                            外包项目按协议价固定履约，<strong>无「砸钱加速」或「抠门省钱」选项</strong>（仍可通过增派人手或贴片增益道具提速）。
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="mt-2 space-y-1.5">
                            {BUDGET_TIERS.map((tier) => {
                              const isSelected = proj.budgetTier === tier.id;
                              const accelCost =
                                proj.scaleTier === 'MEGA'
                                  ? 14
                                  : proj.scaleTier === 'LARGE'
                                    ? 10
                                    : 6;
                              return (
                                <button
                                  key={tier.id}
                                  type="button"
                                  onClick={() =>
                                    dispatch({
                                      type: 'SET_PROJECT_BUDGET_TIER',
                                      projectId: proj.id,
                                      tier: tier.id,
                                    })
                                  }
                                  className={`comic-btn w-full rounded px-2.5 py-1.5 text-left text-xs font-black ${
                                    isSelected ? tier.activeClass : 'bg-zinc-50 text-zinc-700'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span>{tier.label}</span>
                                    {tier.id === 'ACCELERATE' && (
                                      <span className="text-[10px]">-{accelCost}万/月</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] font-medium opacity-85">
                                    {tier.desc}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          {tierMonthlyCost !== 0 && (
                            <div className="mt-1.5 text-[10px] font-bold text-zinc-500">
                              月结时
                              {tierMonthlyCost > 0
                                ? `扣减 ${tierMonthlyCost}万`
                                : `节省 ${Math.abs(tierMonthlyCost)}万`}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* 3. Buff Items Sticker Zone */}
                    <div className="rounded-lg border-2 border-zinc-900 bg-white p-3 lg:col-span-4">
                      <div className="flex items-center justify-between text-xs font-black text-zinc-800">
                        <span className="flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                          3. 增益道具贴片
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          点击即贴（自动用库存或现买）
                        </span>
                      </div>

                      {proj.activeBuffs.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {proj.activeBuffs.map((bId) => (
                            <span
                              key={bId}
                              className="inline-flex items-center gap-1 rounded border-2 border-zinc-900 bg-amber-200 px-2 py-0.5 text-[11px] font-black text-zinc-950"
                            >
                              ✓ {BUFF_ITEMS[bId].name}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-2 space-y-1.5">
                        {BUFF_ITEM_LIST.map((item) => {
                          const alreadyApplied = proj.activeBuffs.includes(item.id);
                          const owned = buffInventory[item.id];
                          const restrictedToInHouse =
                            item.id === 'PRODUCTIZATION_KIT' &&
                            (proj.deliveryMode !== 'IN_HOUSE' || proj.category === 'OUTSOURCING');
                          const canUse =
                            !alreadyApplied &&
                            !restrictedToInHouse &&
                            (owned > 0 ||
                              (item.purchasable && metrics.cash >= item.price));

                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={!canUse}
                              onClick={() =>
                                dispatch({
                                  type: 'APPLY_BUFF_TO_PROJECT',
                                  projectId: proj.id,
                                  buffId: item.id as BuffItemId,
                                  buyIfMissing: true,
                                })
                              }
                              className="comic-btn flex w-full items-center justify-between gap-2 rounded bg-[#FAF6EE] px-2.5 py-1.5 text-left text-[11px] font-black text-zinc-900 hover:bg-amber-200"
                            >
                              <div className="min-w-0">
                                <div className="truncate">{item.name}</div>
                                <div className="truncate text-[9px] font-bold text-zinc-500">
                                  {item.effectSummary}
                                </div>
                              </div>
                              <span className="shrink-0 text-[10px]">
                                {alreadyApplied ? (
                                  <span className="rounded bg-emerald-200 px-1.5 py-0.5 text-emerald-950">
                                    已生效
                                  </span>
                                ) : restrictedToInHouse ? (
                                  <span className="text-zinc-400">仅限自研</span>
                                ) : owned > 0 ? (
                                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800">
                                    库存×{owned}
                                  </span>
                                ) : item.purchasable ? (
                                  <span className="inline-flex items-center rounded bg-rose-100 px-1.5 py-0.5 text-rose-800">
                                    <Plus className="h-2.5 w-2.5" />
                                    {item.price}万
                                  </span>
                                ) : item.id === 'PRODUCTIZATION_KIT' ? (
                                  <span className="text-zinc-400">3单自研掉落</span>
                                ) : (
                                  <span className="text-zinc-400">酒桌获取</span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => dispatch({ type: 'FINISH_PROJECTS_PHASE' })}
          className="comic-btn flex items-center gap-2 rounded-lg bg-amber-300 px-6 py-3 text-base font-black text-zinc-950 hover:bg-amber-400"
        >
          确认项目排期，进入【阶段 4：突发风控】
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
