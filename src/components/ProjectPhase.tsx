import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowRight,
  Briefcase,
  CalendarClock,
  Check,
  Eraser,
  Eye,
  Link2,
  Lock,
  Package,
  Plus,
  Shield,
  Sparkles,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import {
  BUFF_ITEMS,
  BUFF_ITEM_LIST,
  MAX_BUFF_STACK,
  PROJECT_CATEGORY_META,
  PROJECT_CLIENT_META,
  PROJECT_DELIVERY_META,
  PROJECT_SCALE_META,
  STAFF_ROLE_META,
} from '../data/buffItems';
import {
  calculateEffectiveBidWinRate,
  getUnlockedMaxScaleTier,
} from '../data/projects';
import { getEffectiveBuffPrice, getTechModifiers } from '../data/techTree';
import { audioEngine } from '../engine/audioEngine';
import type { GameAction } from '../engine/gameReducer';
import {
  computeAutoFillStaffIds,
  estimateMonthlyProgress,
  evaluateProjectRoleSlots,
  getBudgetTierMonthlyCost,
  getProjectEstimatedProfit,
  getStaffEffectivePower,
  isOutsourcedProject,
  isStaffLockingProject,
  roundMoney,
} from '../engine/monthlySimulator';
import type {
  BudgetTier,
  BuffItemId,
  GameState,
  StaffRole,
} from '../types/game';
import { ComicStamp } from './ComicVisuals';

interface ProjectPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const ROLE_FILTER_ORDER: ('ALL' | StaffRole)[] = [
  'ALL',
  'PMO',
  'BD',
  'FIN',
  'DEV',
  'SI_ENG',
  'SEC',
  'FDE',
];

export function ProjectPhase({ state, dispatch }: ProjectPhaseProps) {
  const [toolboxOpen, setToolboxOpen] = useState(false);
  // 每个在建项目独立维护“按工种筛选页签”（默认 ALL）
  const [roleTabs, setRoleTabs] = useState<Record<string, 'ALL' | StaffRole>>({});
  const [idleSort, setIdleSort] = useState<'FIT_FIRST' | 'POWER_DESC' | 'SALARY_ASC'>('FIT_FIRST');

  const {
    projectOpportunities,
    projectFlipQuota,
    projectFlipsUsed,
    activeProjects,
    maxActiveProjects,
    staff,
    buffInventory,
    metrics,
  } = state;

  const flipsRemaining = Math.max(0, projectFlipQuota - projectFlipsUsed);
  const revealedOpps = projectOpportunities.filter((o) => o.revealed);
  const availableStaff = staff.filter(
    (s) => s.assignedProjectId === null && s.status !== 'LOCKED_OUTSOURCING',
  );
  const staffMap = new Map(staff.map((s) => [s.id, s]));
  const totalOwnedBuffs = Object.values(buffInventory).reduce((a, b) => a + b, 0);
  const unlockedTier = getUnlockedMaxScaleTier(metrics.reputation);
  const techMods = getTechModifiers(state.unlockedTechIds);

  const getProjectRoleTab = (projectId: string) => roleTabs[projectId] ?? 'ALL';

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Zone A: 10-Card Tabletop Blind-Pick Deck */}
      <div className="storybook-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-storybook text-lg font-black tracking-wide text-[#322318] sm:text-xl">
                📋 阶段 3A：商机盲抽牌桌（10 选 {projectFlipQuota}）
              </h1>
              <span
                className={`rounded-full border border-[#322318] px-2.5 py-0.5 text-[11px] font-black ${PROJECT_SCALE_META[unlockedTier].badgeClass}`}
              >
                口碑 {metrics.reputation} → 最高解锁：{PROJECT_SCALE_META[unlockedTier].label}
              </span>
              <span
                className={`rounded-full border border-[#322318] px-2.5 py-0.5 text-[11px] font-black ${
                  flipsRemaining > 0
                    ? 'bg-[#D97724] text-white'
                    : 'bg-[#E3D5BA] text-[#5C4532]'
                }`}
              >
                已翻牌 {projectFlipsUsed} / {projectFlipQuota} 张
              </span>
            </div>
            <p className="mt-1 text-[11px] font-bold text-[#664F3B]">
              本月可翻 <strong>{projectFlipQuota}/10</strong> 张 · 在建 {activeProjects.length}/{maxActiveProjects} · 政府单合规≥50/次月锁人 · 企业单35%延期回款
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full border-2 border-[#322318] bg-[#DCECF0] px-3 py-1.5 text-xs font-black text-[#1E4A59]"
              title="每交付 3 个自研项目，自动获得 1~2 次【自研产品化资产包】（同类库存上限 3）"
            >
              🧩 产品化进度：{state.inHouseProductCounter}/3 单自研
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tab');
                setToolboxOpen((v) => !v);
              }}
              className={`comic-btn flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-black ${
                toolboxOpen
                  ? 'bg-[#322318] text-amber-300'
                  : 'bg-[#E8C882] text-[#322318] hover:bg-[#DFB76A]'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              公司道具箱（库存 {totalOwnedBuffs}）
            </button>
          </div>
        </div>

        {/* Collapsible Company Buff Toolbox */}
        {toolboxOpen && (
          <div className="comic-box-sm mt-3 rounded-xl bg-[#FAF3E0] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-black text-[#322318]">
                🧰 公司道具箱（同类库存上限 {MAX_BUFF_STACK} · 每项目每月最多现购 1 款付费道具 · 人员外包禁用道具）
              </span>
              <button
                type="button"
                onClick={() => setToolboxOpen(false)}
                className="rounded-full p-1 text-[#664F3B] hover:text-[#322318]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {BUFF_ITEM_LIST.filter(
                (item) =>
                  item.id !== 'VIP_GIFT_VOUCHER' ||
                  techMods.canBuyVipGiftVoucher ||
                  (buffInventory[item.id] ?? 0) > 0,
              ).map((item) => {
                const count = buffInventory[item.id] ?? 0;
                const atCap = count >= MAX_BUFF_STACK;
                const isVipVoucher = item.id === 'VIP_GIFT_VOUCHER';
                const vipLockedThisTurn =
                  isVipVoucher && state.vipGiftVoucherBoughtThisTurn;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border-2 p-2.5 ${
                      isVipVoucher
                        ? 'border-[#8B4A1B] bg-[#FFF8E6]'
                        : 'border-[#322318] bg-white/95'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-[#322318]">
                          {isVipVoucher ? '🎟️ ' : ''}
                          {item.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                            atCap
                              ? 'bg-[#9B2C2C] text-white'
                              : 'bg-[#322318] text-amber-300'
                          }`}
                        >
                          {count}/{MAX_BUFF_STACK}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] font-bold text-[#2E6B5E]">
                        {item.effectSummary}
                      </p>
                      {item.warningText && (
                        <p className="mt-0.5 text-[10px] font-bold text-[#9B2C2C]">
                          {item.warningText}
                        </p>
                      )}
                    </div>
                    <div className="mt-2">
                      {isVipVoucher ? (() => {
                        const effPrice = getEffectiveBuffPrice(
                          item.price,
                          state.unlockedTechIds,
                          item.id,
                        );
                        return (
                          <button
                            type="button"
                            disabled={
                              atCap ||
                              vipLockedThisTurn ||
                              metrics.cash < effPrice
                            }
                            onClick={() => {
                              audioEngine.playSfx('coin');
                              dispatch({
                                type: 'BUY_BUFF_TO_INVENTORY',
                                buffId: item.id,
                              });
                            }}
                            className="comic-btn w-full rounded-full bg-[#F2C96B] py-1 text-[11px] font-black text-[#322318] hover:bg-[#E5B852]"
                          >
                            {vipLockedThisTurn
                              ? '本月限购 1 张已用完'
                              : atCap
                                ? `库存已满 (${MAX_BUFF_STACK}/${MAX_BUFF_STACK})`
                                : `购入备货 (-${effPrice}万 · 月限1张)`}
                          </button>
                        );
                      })() : item.purchasable ? (
                        <div className="rounded-full border border-dashed border-[#322318]/40 bg-[#FAF3E0] px-2 py-1 text-center text-[10px] font-bold text-[#664F3B]">
                          {item.id === 'AI_BOOST' || item.id === 'OVERTIME_ORDER'
                            ? '在下方项目卡按规模现购（小单5折/中单7.5折）'
                            : item.id === 'TEMP_TEAM_PERMIT'
                              ? '在下方项目卡现购（售价 = 预计利润 20%）'
                              : '请在下方项目卡直接现购贴片'}
                        </div>
                      ) : (
                        <div className="rounded-full border border-dashed border-[#322318]/40 bg-[#FAF3E0] py-1 text-center text-[10px] font-bold text-[#664F3B]">
                          {item.id === 'PRODUCTIZATION_KIT'
                            ? `每完成 ${techMods.productizationThreshold} 单自研自动沉淀 1-2 次`
                            : '仅通过【商务接待】获取'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 10 Face-Down / Revealed Compact Selector Board */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {projectOpportunities.map((opp, idx) => {
            const catMeta = PROJECT_CATEGORY_META[opp.category];
            const scaleMeta = PROJECT_SCALE_META[opp.scaleTier];
            const disabledFlip = !opp.revealed && flipsRemaining <= 0;

            if (!opp.revealed) {
              const isDemonCard = Boolean(opp.isGrayMarket);
              return (
                <button
                  key={opp.id}
                  type="button"
                  disabled={disabledFlip}
                  onClick={() => {
                    audioEngine.playSfx(isDemonCard ? 'alert' : 'flip');
                    dispatch({ type: 'REVEAL_PROJECT', opportunityId: opp.id });
                  }}
                  className={`relative flex h-28 w-full flex-col items-center justify-center rounded-xl border-2 p-2.5 text-center transition ${
                    isDemonCard
                      ? 'border-[#DC2626] bg-gradient-to-br from-[#2B0A10] via-[#4A0E1B] to-[#1A0509] shadow-[inset_0_0_0_2px_rgba(239,68,68,0.65),2px_2px_0px_#322318]'
                      : 'card-back-project-pattern border-[#322318] shadow-[2px_2px_0px_#322318]'
                  } ${
                    disabledFlip
                      ? 'opacity-45 grayscale'
                      : 'hover:brightness-110 hover:border-[#D97724]'
                  }`}
                >
                  <span
                    className={`font-octo-latin text-[10px] font-black tracking-widest ${
                      isDemonCard ? 'text-[#FCA5A5]' : 'text-amber-300/90'
                    }`}
                  >
                    {isDemonCard
                      ? '😈 DEVIL CONTRACT'
                      : `CONTRACT #${String(idx + 1).padStart(2, '0')}`}
                  </span>
                  <div
                    className={`font-storybook mt-1 text-xs font-black ${
                      isDemonCard ? 'text-[#FEF08A]' : 'text-[#FAF3E0]'
                    }`}
                  >
                    {disabledFlip
                      ? '本月翻牌已满'
                      : isDemonCard
                        ? '恶魔卡片 · 黑灰产密报'
                        : '密封商业标书'}
                  </div>
                  {!disabledFlip && (
                    <span
                      className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black text-white ${
                        isDemonCard ? 'bg-[#B91C1C]' : 'bg-[#D97724]'
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      {isDemonCard ? '揭开黑灰产' : '点击翻开'}
                    </span>
                  )}
                </button>
              );
            }

            return (
              <div
                key={opp.id}
                className={`relative flex h-28 w-full flex-col justify-between rounded-xl border-2 border-[#322318] p-2.5 shadow-[2px_2px_0px_#322318] ${catMeta.lightBg}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="rounded-full border border-[#322318] bg-white/90 px-1.5 py-0.5 text-[9px] font-black text-[#322318]">
                    {catMeta.shortLabel}
                  </span>
                  <span
                    className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[9px] font-black ${scaleMeta.badgeClass}`}
                  >
                    {scaleMeta.label}
                  </span>
                </div>
                <div className="line-clamp-2 text-[11px] font-black leading-tight text-[#322318]">
                  {opp.name}
                </div>
                <div className="flex items-center justify-between text-[10px] font-black">
                  <span className="text-[#8B4A1B]">
                    {opp.category === 'OUTSOURCING'
                      ? `${opp.monthlyPayout}万/月`
                      : `${opp.totalBudget}万`}
                  </span>
                  <span
                    className={
                      opp.decision === 'ACCEPTED'
                        ? 'text-[#2E6B5E]'
                        : opp.decision === 'BID_LOST' || opp.decision === 'SKIPPED'
                          ? 'text-[#9B2C2C]'
                          : 'text-[#D97724]'
                    }
                  >
                    {opp.decision === 'ACCEPTED'
                      ? '✓ 已中标'
                      : opp.decision === 'BID_LOST'
                        ? '✗ 落标'
                        : opp.decision === 'SKIPPED'
                          ? '已放弃'
                          : '待决策'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Revealed Detailed Contract Cards for Bidding */}
        {revealedOpps.length === 0 ? (
          <div className="mt-4 rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0]/80 p-5 text-center text-xs font-bold text-[#664F3B]">
            请点击上方 10 张密封标书中的任意 <strong>{projectFlipQuota} 张</strong> 翻牌查看详情并决定是否投标！
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {revealedOpps.map((opp) => {
              const catMeta = PROJECT_CATEGORY_META[opp.category];
              const delMeta = PROJECT_DELIVERY_META[opp.deliveryMode];
              const scaleMeta = PROJECT_SCALE_META[opp.scaleTier];
              const clientMeta = PROJECT_CLIENT_META[opp.clientType];
              const isOutsourcedMgmt = opp.deliveryMode === 'OUTSOURCED_MGMT';
              const marginPct = Math.round(opp.profitMarginRate * 100);
              const costPct = 100 - marginPct;
              const outNeedsDev =
                isOutsourcedMgmt && opp.requiredRoles.includes('DEV');
              const estNetProfit = isOutsourcedMgmt
                ? roundMoney(opp.totalBudget * opp.profitMarginRate)
                : opp.totalBudget;
              const bidInfo = calculateEffectiveBidWinRate(
                opp,
                metrics,
                staff,
                state.unlockedTechIds,
              );
              const blockedByGovCompliance =
                opp.clientType === 'GOVERNMENT' &&
                metrics.compliance < 50 &&
                !techMods.bypassGovComplianceGate;

              const canAccept =
                opp.decision === 'PENDING' &&
                activeProjects.length < maxActiveProjects &&
                (opp.upfrontCost <= 0 || metrics.cash >= opp.upfrontCost) &&
                !blockedByGovCompliance;

              return (
                <div
                  key={opp.id}
                  className={`comic-box-sm card-foil-tilt animate-pop-in flex flex-col justify-between overflow-hidden rounded-2xl ${catMeta.lightBg} ${
                    opp.scaleTier === 'MEGA' ? 'mega-aura-card' : ''
                  }`}
                >
                  <div>
                    <div
                      className={`flex items-center justify-between border-b-2 border-[#322318] px-3 py-1.5 ${catMeta.headerBg}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black">
                          {catMeta.shortLabel}
                        </span>
                        <span
                          className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[10px] font-black ${scaleMeta.badgeClass}`}
                        >
                          {scaleMeta.label}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${clientMeta.badgeClass}`}
                      >
                        {clientMeta.label}
                      </span>
                    </div>

                    <div className="p-3">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${delMeta.badgeClass}`}
                        >
                          {isOutsourcedMgmt
                            ? `${outNeedsDev ? '外包(含研发)' : '外包(免研发)'} · ${marginPct}%利`
                            : delMeta.shortLabel}
                        </span>
                        {opp.seriesTag && (
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-[#322318] bg-[#322318] px-2 py-0.5 text-[10px] font-black text-amber-300">
                            <Link2 className="h-3 w-3" />
                            {opp.seriesTag}
                          </span>
                        )}
                        {opp.isLargeOrder && (
                          <span className="rounded-full border border-[#9B2C2C] bg-[#FDF2EE] px-1.5 py-0.5 text-[10px] font-black text-[#9B2C2C]">
                            ⚠️ 逾期罚款
                          </span>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-black leading-snug text-[#322318]">
                            {opp.name}
                          </h3>
                          <div className="text-[11px] font-bold text-[#664F3B]">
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

                      {/* Compact card: omit verbose lore description */}

                      {/* Financials */}
                      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded-lg border border-[#322318]/50 bg-white/95 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">
                            {opp.category === 'OUTSOURCING' ? '月结合同' : '合同总额'}
                          </div>
                          <div className="text-xs font-black text-[#322318]">
                            {opp.category === 'OUTSOURCING'
                              ? `${opp.monthlyPayout}万/月`
                              : `${opp.totalBudget}万`}
                          </div>
                          {isOutsourcedMgmt && (
                            <div className="text-[9px] font-black text-[#B45309]">
                              净利 {estNetProfit}万 ({marginPct}%)
                            </div>
                          )}
                        </div>
                        <div className="rounded-lg border border-[#322318]/50 bg-white/95 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">
                            前期垫资
                          </div>
                          <div className="text-xs font-black text-[#9B2C2C]">
                            {opp.upfrontCost > 0 ? `-${opp.upfrontCost}万` : '零垫资'}
                          </div>
                          {isOutsourcedMgmt && (
                            <div className="text-[9px] font-bold text-[#7A614A]">
                              验收扣{costPct}%
                            </div>
                          )}
                        </div>
                        <div className="rounded-lg border border-[#322318]/50 bg-white/95 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">
                            工期 / 合规
                          </div>
                          <div className="text-xs font-black text-[#322318]">
                            {opp.durationMonths}月 / ≥{opp.complianceRequirement}
                          </div>
                        </div>
                      </div>

                      {/* Roles (Chinese labels) */}
                      <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] font-black">
                        <span className="text-[#664F3B]">需岗位：</span>
                        {opp.requiredRoles.map((r, i) => {
                          const isHard = opp.hardGateRoles.includes(r);
                          return (
                            <span
                              key={`${r}-${i}`}
                              className={`rounded-full border border-[#322318] px-1.5 py-0.5 ${STAFF_ROLE_META[r].badgeClass}`}
                            >
                              {STAFF_ROLE_META[r].label}
                              {isHard ? '★硬' : ''}
                            </span>
                          );
                        })}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-black">
                        {opp.isGrayMarket ? (
                          <span className="rounded-full border border-[#DC2626] bg-[#2B0A10] px-2 py-0.5 text-[#FEF08A]">
                            😈 现金直付 · 无延期 · 不增四维
                          </span>
                        ) : (
                          <>
                            {opp.kpiReward > 0 ? (
                              <span className="rounded-full bg-[#DCE8F2] px-2 py-0.5 text-[#1F4A66]">
                                考核 +{opp.kpiReward}
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#EFE4CE] px-2 py-0.5 text-[#7A614A]">
                                考核 +0
                              </span>
                            )}
                            <span className="rounded-full bg-[#F5E4BE] px-2 py-0.5 text-[#7A4B16]">
                              口碑 +{opp.reputationReward}
                            </span>
                            {opp.clientType === 'GOVERNMENT' && (
                              <span className="rounded-full border border-[#3A5A78] bg-[#E8F0F7] px-2 py-0.5 text-[#22425D]">
                                🔒 需合规≥50 · 次月锁人 · 10%尾款3月付
                              </span>
                            )}
                            {opp.clientType === 'ENTERPRISE' && (
                              <span className="rounded-full border border-[#8A5A2B]/60 bg-[#FEF5E2] px-2 py-0.5 text-[#8A440B]">
                                ⏳ 35%延期1-3月付款
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {opp.fixedComboRequired && opp.hardGateRoles.length >= 2 && (
                        <div className="mt-1.5 rounded-lg border border-[#8A5A2B]/60 bg-[#FAF0D7] px-2 py-1 text-[10px] font-black text-[#6B3E12]">
                          ⚔️ 固定岗位搭配：
                          {opp.hardGateRoles
                            .map((r) => STAFF_ROLE_META[r].label)
                            .join(' + ')}
                        </div>
                      )}

                      {opp.hasCompetitor && (
                        <div className="mt-2 rounded-lg border border-[#322318] bg-[#FDF2EE] px-2 py-1.5 text-[10px] font-bold text-[#7A1E1A]">
                          <div className="flex items-center justify-between font-black">
                            <span>⚔️ 竞标对手：{opp.competitorName}</span>
                            <span className="rounded-full bg-[#322318] px-2 py-0.5 text-amber-300">
                              中标率 {bidInfo.finalRate}%
                            </span>
                          </div>
                          <div className="mt-0.5 text-[9px] text-[#664F3B]">
                            基础 {bidInfo.base}% + 合规 {bidInfo.complianceBonus}% + 团队{' '}
                            {bidInfo.staffBonus}% + 现金 {bidInfo.cashBonus}%
                            {bidInfo.finBonus > 0
                              ? ` + 财务招采 ${bidInfo.finBonus}%`
                              : ''}
                            （保底 30%）
                          </div>
                        </div>
                      )}

                      {opp.lastBidRollNote && (
                        <div className="mt-1.5 rounded-lg bg-white/90 px-2 py-1 text-[10px] font-black text-[#322318]">
                          {opp.lastBidRollNote}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-[#322318]/20 bg-white/85 p-2.5">
                    <button
                      type="button"
                      disabled={!canAccept}
                      onClick={() => {
                        audioEngine.playSfx('stamp');
                        dispatch({
                          type: 'ACCEPT_PROJECT',
                          opportunityId: opp.id,
                        });
                      }}
                      className="comic-btn flex flex-1 items-center justify-center gap-1 rounded-full bg-[#4F7768] py-1.5 text-xs font-black text-white hover:bg-[#3F6456]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {opp.decision === 'ACCEPTED'
                        ? '已中标承接'
                        : opp.decision === 'BID_LOST'
                          ? '竞标落选'
                          : activeProjects.length >= maxActiveProjects
                            ? '在建已满'
                            : blockedByGovCompliance
                              ? '合规不足(需≥50)'
                              : opp.upfrontCost > 0 && metrics.cash < opp.upfrontCost
                                ? '垫资不足'
                              : opp.hasCompetitor
                                ? `投标 (${bidInfo.finalRate}%${
                                    opp.upfrontCost > 0
                                      ? ` · -${opp.upfrontCost}万`
                                      : ''
                                  })`
                                : opp.upfrontCost > 0
                                  ? `承接 (-${opp.upfrontCost}万)`
                                  : '零垫资承接'}
                    </button>
                    <button
                      type="button"
                      disabled={opp.decision !== 'PENDING'}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        dispatch({
                          type: 'SKIP_PROJECT',
                          opportunityId: opp.id,
                        });
                      }}
                      className="comic-btn rounded-full bg-[#FAF3E0] px-3 py-1.5 text-xs font-black text-[#5C4532] hover:bg-[#EFE2C6]"
                    >
                      放弃
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Zone B: Active Projects 3-in-1 Allocation Desk */}
      <div className="storybook-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] pb-3">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-[#322318]" />
            <h2 className="font-storybook text-base font-black tracking-wide text-[#322318]">
              🎛️ 阶段 3B：在建项目资源调配台（{activeProjects.length}/{maxActiveProjects}）
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#664F3B]">
            <span>
              空闲可调配人力：
              <span className="ml-1 rounded-full border border-[#322318] bg-[#D7EBE2] px-2.5 py-0.5 font-black text-[#1D4E3E] tabular-nums">
                {availableStaff.length} 人空闲
              </span>
            </span>
            <div className="flex items-center gap-1 rounded-full border border-[#322318]/35 bg-[#FAF3E0] px-2.5 py-0.5 text-[11px] font-black text-[#322318]">
              <ArrowDownUp className="h-3 w-3 text-[#8A5A2B]" />
              <select
                value={idleSort}
                onChange={(e) => {
                  audioEngine.playSfx('tab');
                  setIdleSort(
                    e.target.value as 'FIT_FIRST' | 'POWER_DESC' | 'SALARY_ASC',
                  );
                }}
                aria-label="闲置员工排序"
                className="bg-transparent text-[11px] font-black text-[#322318] outline-none"
              >
                <option value="FIT_FIRST">对口优先+战力</option>
                <option value="POWER_DESC">战力高→低</option>
                <option value="SALARY_ASC">月薪低→高</option>
              </select>
            </div>
          </div>
        </div>

        {activeProjects.length === 0 ? (
          <div className="mt-4 rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0] p-8 text-center">
            <p className="text-sm font-black text-[#664F3B]">
              当前桌上没有任何在建项目！请先在上方翻开密封标书并承接项目。
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {activeProjects.map((proj) => {
              const catMeta = PROJECT_CATEGORY_META[proj.category];
              const delMeta = PROJECT_DELIVERY_META[proj.deliveryMode];
              const scaleMeta = PROJECT_SCALE_META[proj.scaleTier];
              const clientMeta = PROJECT_CLIENT_META[proj.clientType ?? (proj.isInternal ? 'INTERNAL' : 'ENTERPRISE')];
              const isOutsourcedMgmt = proj.deliveryMode === 'OUTSOURCED_MGMT';
              const outsourced = isOutsourcedProject(proj);
              const locksStaff = isStaffLockingProject(proj);
              const isOutsourcing = proj.category === 'OUTSOURCING';
              const marginPct = Math.round(proj.profitMarginRate * 100);
              const assignedStaff = proj.assignedStaffIds
                .map((id) => staffMap.get(id))
                .filter((s): s is NonNullable<typeof s> => Boolean(s));
              const est = estimateMonthlyProgress(
                proj,
                assignedStaff,
                metrics.morale,
                state.unlockedTechIds,
              );
              const tierMonthlyCost = getBudgetTierMonthlyCost(
                proj,
                state.unlockedTechIds,
              );
              const estProfit = getProjectEstimatedProfit(proj);
              const tenPctProfit = Math.max(2, Math.round(estProfit * 0.1));
              const frugalSaveAmt = Math.max(
                1,
                Math.round(estProfit * techMods.frugalProfitSaveRate),
              );
              const frugalSavePct = Math.round(
                techMods.frugalProfitSaveRate * 100,
              );
              const frugalMaxCap = roundMoney(estProfit * 0.3);
              const frugalAlreadySaved = roundMoney(proj.frugalSavedTotal ?? 0);
              const frugalRemainingCap = Math.max(
                0,
                roundMoney(frugalMaxCap - frugalAlreadySaved),
              );
              const effectiveFrugalSaveThisMonth = Math.min(
                frugalSaveAmt,
                frugalRemainingCap,
              );

              const activeTab = getProjectRoleTab(proj.id);
              const filteredAvailable = (
                activeTab === 'ALL'
                  ? availableStaff
                  : availableStaff.filter((s) => s.role === activeTab)
              )
                .slice()
                .sort((a, b) => {
                  if (idleSort === 'SALARY_ASC') {
                    return a.monthlySalary - b.monthlySalary;
                  }
                  if (idleSort === 'FIT_FIRST') {
                    const aFit = proj.requiredRoles.includes(a.role) ? 0 : 1;
                    const bFit = proj.requiredRoles.includes(b.role) ? 0 : 1;
                    if (aFit !== bFit) return aFit - bFit;
                  }
                  const diff =
                    getStaffEffectivePower(b, metrics.morale) -
                    getStaffEffectivePower(a, metrics.morale);
                  return diff !== 0 ? diff : b.efficiency - a.efficiency;
                });

              // 预计完工月与逾期预警计算
              const monthsToFinish =
                est.estimatedGain <= 0
                  ? null
                  : isOutsourcing
                    ? Math.max(1, proj.durationMonths - proj.elapsedMonths)
                    : Math.ceil(
                        Math.max(1, 100 - proj.progress) / est.estimatedGain,
                      );
              const estFinishTurn =
                monthsToFinish !== null ? state.turn + monthsToFinish - 1 : null;
              const estOverdueMonths =
                monthsToFinish !== null
                  ? proj.elapsedMonths + monthsToFinish - proj.durationMonths
                  : 0;

              const roleSlots = evaluateProjectRoleSlots(proj, assignedStaff);
              const missingRoleCount = roleSlots.filter((s) => !s.satisfied).length;
              const autoFillIds = computeAutoFillStaffIds(
                proj,
                staff,
                metrics.morale,
              );
              const removableStaffCount = assignedStaff.filter(
                (m) =>
                  !proj.lockedStaffIds.includes(m.id) &&
                  m.status !== 'LOCKED_OUTSOURCING',
              ).length;

              const budgetOptions: {
                id: BudgetTier;
                label: string;
                desc: string;
                activeClass: string;
              }[] = [
                {
                  id: 'FRUGAL',
                  label:
                    frugalRemainingCap <= 0
                      ? `抠门省钱 (已触顶 0万/月)`
                      : `抠门省钱 (+${effectiveFrugalSaveThisMonth}万/月)`,
                  desc: `省项目利润 ${frugalSavePct}%（累计上限30%：已省 ${frugalAlreadySaved}/${frugalMaxCap}万）· 进度 -${techMods.frugalProgressPenalty}% · 15% 隐患`,
                  activeClass: 'bg-[#F2D59B] text-[#322318]',
                },
                {
                  id: 'STANDARD',
                  label: '标准投入',
                  desc: '按合同常规节奏推进',
                  activeClass: 'bg-[#322318] text-[#FAF3E0]',
                },
                {
                  id: 'ACCELERATE',
                  label: `砸钱加速 (-${tenPctProfit}万/月)`,
                  desc: `花项目利润 10% · 本月进度 +${techMods.accelerateProgressBonus}%`,
                  activeClass: 'bg-[#4F7768] text-white',
                },
              ];

              return (
                <div
                  key={proj.id}
                  className={`comic-box-sm overflow-hidden rounded-2xl bg-[#FAF3E0] ${
                    proj.scaleTier === 'MEGA' ? 'mega-aura-card' : ''
                  }`}
                >
                  {/* Header */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] px-4 py-2 ${catMeta.headerBg}`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[#322318] bg-[#FAF3E0] px-2 py-0.5 text-[11px] font-black text-[#322318]">
                        {catMeta.shortLabel}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${delMeta.badgeClass}`}
                      >
                        {isOutsourcedMgmt
                          ? `外包管理 · ${marginPct}%利`
                          : delMeta.shortLabel}
                      </span>
                      <span
                        className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[10px] font-black ${scaleMeta.badgeClass}`}
                      >
                        {scaleMeta.label}
                      </span>
                      <span className="text-sm font-black">{proj.name}</span>
                      {proj.seriesTag && (
                        <span className="rounded-full bg-[#322318]/85 px-2 py-0.5 text-[10px] font-black text-amber-200">
                          🔗 {proj.seriesTag}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${clientMeta.badgeClass}`}
                      >
                        {clientMeta.shortLabel}
                      </span>
                      {proj.isInternal && (
                        <span className="rounded-full border border-[#322318] bg-[#9B2C2C] px-2 py-0.5 text-[10px] font-black text-white">
                          +{proj.kpiReward} KPI
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                      <span>
                        {isOutsourcing
                          ? `月结 ${proj.monthlyPayout}万`
                          : isOutsourcedMgmt
                            ? `合同 ${proj.totalBudget}万 (净利 ${roundMoney(
                                proj.totalBudget * proj.profitMarginRate,
                              )}万)`
                            : `总价 ${proj.totalBudget}万`}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          proj.elapsedMonths >= proj.durationMonths - 1
                            ? 'rounded-full bg-[#9B2C2C] px-2 py-0.5 text-white'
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

                  {/* Progress Bar & Crystal-Clear Explanation */}
                  <div className="border-b border-[#322318]/20 bg-white/90 px-4 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums">当前进度：{proj.progress}%</span>
                        <span className="rounded-full bg-[#D7EBE2] px-2.5 py-0.5 text-[#1D4E3E] tabular-nums">
                          预计本月推进 +{est.estimatedGain}% →{' '}
                          {Math.min(100, proj.progress + est.estimatedGain)}%
                        </span>
                        {/* 预计完工月 / 逾期预警 */}
                        {monthsToFinish === null ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#9B2C2C]/45 bg-[#FDF2EE] px-2.5 py-0.5 text-[11px] font-black text-[#9B2C2C]">
                            <CalendarClock className="h-3 w-3" />
                            进度停滞 · 无法预计完工
                          </span>
                        ) : estOverdueMonths > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#9B2C2C] bg-[#9B2C2C] px-2.5 py-0.5 text-[11px] font-black text-white tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            预计第 {estFinishTurn} 月完工 · 将逾期 {estOverdueMonths} 月
                            {proj.isLargeOrder ? '（罚款预警）' : ''}
                          </span>
                        ) : estFinishTurn! > state.maxTurns ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309] bg-[#FEF3DC] px-2.5 py-0.5 text-[11px] font-black text-[#8A440B] tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            预计第 {estFinishTurn} 月完工（跨过24月终局）
                          </span>
                        ) : monthsToFinish === 1 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#1F5447] bg-[#1F5447] px-2.5 py-0.5 text-[11px] font-black text-white tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            预计本月（第 {estFinishTurn} 月）验收
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#2E6B5E]/40 bg-[#EAF4EE] px-2.5 py-0.5 text-[11px] font-black text-[#1F5447] tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            预计第 {estFinishTurn} 月完工（按期）
                          </span>
                        )}
                        {proj.isLargeOrder && (
                          <span className="rounded-full bg-[#FDF2EE] px-2 py-0.5 text-[11px] font-black text-[#9B2C2C]">
                            {scaleMeta.overdueFineNote}
                          </span>
                        )}
                      </div>
                      {est.progressHint && (
                        <span className="flex items-center gap-1 rounded-full border border-[#B45309]/60 bg-[#FEF3DC] px-2.5 py-0.5 text-[11px] font-black text-[#8A440B]">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          {est.progressHint}
                        </span>
                      )}
                    </div>
                    <div className="relative mt-1.5 h-3 w-full overflow-hidden rounded-full border-2 border-[#322318] bg-[#EFE2C6]">
                      <div
                        className="absolute inset-y-0 left-0 bg-[#6BAE8C]/80 transition-all"
                        style={{
                          width: `${Math.min(100, proj.progress + est.estimatedGain)}%`,
                        }}
                      />
                      <div
                        className="relative h-full bg-[#D97724] transition-all"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* 3-in-1 Allocation Controls */}
                  <div className="grid gap-3 p-4 lg:grid-cols-12">
                    {/* 1. Staff Assignment with Role Filter Tabs */}
                    <div className="rounded-xl border-2 border-[#322318] bg-white/95 p-3 lg:col-span-5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-black text-[#322318]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>
                            1. 人员指派（<span className="text-[#C2410C]">*</span>{' '}
                            为所需职业）
                          </span>
                          {locksStaff && (
                            <span className="flex items-center gap-0.5 text-[10px] text-[#22425D]">
                              <Lock className="h-3 w-3" />
                              {proj.elapsedMonths === 0
                                ? '政府单首月可调（月末锁死）'
                                : '政府单已选锁死，可增派'}
                            </span>
                          )}
                        </div>

                        {/* 单项目【自动填充】+【清空】按钮 */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={autoFillIds.length === 0}
                            onClick={() => {
                              audioEngine.playSfx('stamp');
                              dispatch({
                                type: 'AUTO_FILL_PROJECT',
                                projectId: proj.id,
                              });
                            }}
                            className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-[10px] font-black transition ${
                              autoFillIds.length > 0
                                ? 'cursor-pointer border-[#322318] bg-[#4F7768] text-white shadow-[1.5px_1.5px_0px_#322318] hover:bg-[#3F6456] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none'
                                : 'cursor-not-allowed border-[#322318]/25 bg-[#E6DDD0] text-[#8B7D6B]'
                            }`}
                            title={
                              missingRoleCount === 0
                                ? '所需职业已全部满足，无需自动填充'
                                : autoFillIds.length === 0
                                  ? '当前无对口且可出勤的闲置非 FDE 员工可补位'
                                  : `按当月有效战力从高到低自动补齐 ${autoFillIds.length} 个空缺职业（跳过 FDE 与病假员工）`
                            }
                          >
                            <Wand2 className="h-3 w-3 shrink-0" />
                            <span>
                              {missingRoleCount === 0
                                ? '自动填充 (已满)'
                                : `自动填充 (+${autoFillIds.length})`}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={removableStaffCount === 0}
                            onClick={() => {
                              audioEngine.playSfx('click');
                              dispatch({
                                type: 'CLEAR_PROJECT_STAFF',
                                projectId: proj.id,
                              });
                            }}
                            className={`inline-flex items-center gap-1 rounded-full border-2 px-2 py-0.5 text-[10px] font-black transition ${
                              removableStaffCount > 0
                                ? 'cursor-pointer border-[#322318] bg-[#FAF3E0] text-[#9B2C2C] shadow-[1.5px_1.5px_0px_#322318] hover:bg-[#FDF2EE] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none'
                                : 'cursor-not-allowed border-[#322318]/25 bg-[#E6DDD0] text-[#8B7D6B]'
                            }`}
                            title={
                              removableStaffCount > 0
                                ? `清空本项目全部 ${removableStaffCount} 名未锁定员工`
                                : '当前没有可撤回的未锁定员工'
                            }
                          >
                            <Eraser className="h-3 w-3 shrink-0" />
                            <span>清空</span>
                          </button>
                        </div>
                      </div>

                      {/* 所需职业红/绿状态标签（已满足绿 / 未满足红，标注 FDE / 外聘 来源） */}
                      <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] font-black">
                        <span className="text-[#664F3B]">所需职业：</span>
                        {roleSlots.map((slot) => (
                          <span
                            key={`${slot.role}-${slot.index}`}
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                              slot.satisfied
                                ? 'border-[#2E6B5E] bg-[#DFF3E8] text-[#154A39]'
                                : 'border-[#9B2C2C] bg-[#FDE8E6] text-[#9B2C2C]'
                            }`}
                            title={
                              slot.satisfied
                                ? slot.source === 'FDE'
                                  ? `${STAFF_ROLE_META[slot.role].label}已由 FDE 员工补齐`
                                  : slot.source === 'PERMIT'
                                    ? `${STAFF_ROLE_META[slot.role].label}已由【购买必要项目人才】外聘补齐`
                                    : `${STAFF_ROLE_META[slot.role].label}已由对口员工满足`
                                : `${STAFF_ROLE_META[slot.role].label}尚空缺${
                                    slot.isHardGate ? '（硬门槛，未满足将阻断推进！）' : ''
                                  }`
                            }
                          >
                            {slot.satisfied ? (
                              <Check className="h-3 w-3 shrink-0" />
                            ) : (
                              <X className="h-3 w-3 shrink-0" />
                            )}
                            <span>
                              {STAFF_ROLE_META[slot.role].label}
                              {slot.isHardGate ? '★硬' : ''}
                            </span>
                            {slot.source === 'FDE' && (
                              <span className="rounded-full bg-[#F2C96B] px-1.5 py-0 text-[9px] font-black text-[#322318]">
                                FDE
                              </span>
                            )}
                            {slot.source === 'PERMIT' && (
                              <span className="rounded-full bg-[#322318] px-1.5 py-0 text-[9px] font-black text-amber-200">
                                外聘
                              </span>
                            )}
                          </span>
                        ))}
                      </div>

                      {/* Assigned Chips */}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {assignedStaff.length === 0 ? (
                          <span className="text-[11px] font-bold text-[#9B2C2C]">
                            尚未指派任何员工（无道具时本月将停滞！）
                          </span>
                        ) : (
                          assignedStaff.map((m) => {
                            const isMemberLocked =
                              proj.lockedStaffIds.includes(m.id) ||
                              m.status === 'LOCKED_OUTSOURCING';
                            const isSick = m.activeDebuff?.type === 'SICK_LEAVE';
                            const isRequiredRole = proj.requiredRoles.includes(m.role);
                            return (
                              <span
                                key={m.id}
                                className={`inline-flex items-center gap-1 rounded-full border-2 border-[#322318] px-2.5 py-0.5 text-[11px] font-black ${
                                  isSick
                                    ? 'bg-[#FDF2EE] text-[#9B2C2C] line-through'
                                    : m.role === 'FDE'
                                      ? 'fde-gold-card text-[#322318]'
                                      : STAFF_ROLE_META[m.role].badgeClass
                                }`}
                              >
                                {m.name}
                                {isRequiredRole && (
                                  <span
                                    className="font-black text-[#C2410C]"
                                    title="该员工所属职业为本项目所需职业"
                                  >
                                    *
                                  </span>
                                )}{' '}
                                ({STAFF_ROLE_META[m.role].label}·效{m.efficiency}
                                {isSick ? ' 病假' : ''}
                                {m.activeDebuff?.type === 'SLACKING' ? ' 摸鱼' : ''}
                                {m.status === 'TRAINING_FDE' ? ' 培养50%' : ''})
                                {isMemberLocked ? (
                                  <span
                                    title="政府单次月起已选人员锁死，不可撤换减少"
                                    className="inline-flex items-center"
                                  >
                                    <Lock className="h-3 w-3" />
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      audioEngine.playSfx('click');
                                      dispatch({
                                        type: 'UNASSIGN_STAFF_FROM_PROJECT',
                                        projectId: proj.id,
                                        staffId: m.id,
                                      });
                                    }}
                                    className="ml-0.5 rounded-full bg-black/15 p-0.5 hover:bg-black/30"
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

                      {/* Role Filter Tabs + Idle Staff Picker */}
                      {availableStaff.length > 0 && (
                        <div className="mt-2.5 border-t border-dashed border-[#322318]/25 pt-2">
                          <div className="mb-1.5 flex flex-wrap gap-1">
                            {ROLE_FILTER_ORDER.map((roleKey) => {
                              const count =
                                roleKey === 'ALL'
                                  ? availableStaff.length
                                  : availableStaff.filter(
                                      (s) => s.role === roleKey,
                                    ).length;
                              if (roleKey !== 'ALL' && count === 0) return null;
                              const isSelected = activeTab === roleKey;
                              return (
                                <button
                                  key={roleKey}
                                  type="button"
                                  onClick={() => {
                                    audioEngine.playSfx('tab');
                                    setRoleTabs((prev) => ({
                                      ...prev,
                                      [proj.id]: roleKey,
                                    }));
                                  }}
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-black transition ${
                                    isSelected
                                      ? 'border-[#322318] bg-[#322318] text-amber-200'
                                      : 'border-[#322318]/35 bg-[#FAF3E0] text-[#5C4532] hover:bg-[#EFE2C6]'
                                  }`}
                                >
                                  {roleKey === 'ALL'
                                    ? `全部 (${count})`
                                    : `${STAFF_ROLE_META[roleKey].label} (${count})`}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {filteredAvailable.map((m) => {
                              const blockedTrainingLock =
                                locksStaff && m.status === 'TRAINING_FDE';
                              const isSick = m.activeDebuff?.type === 'SICK_LEAVE';
                              const isRequiredRole = proj.requiredRoles.includes(m.role);
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  disabled={blockedTrainingLock}
                                  onClick={() => {
                                    audioEngine.playSfx('click');
                                    dispatch({
                                      type: 'ASSIGN_STAFF_TO_PROJECT',
                                      projectId: proj.id,
                                      staffId: m.id,
                                    });
                                  }}
                                  className={`comic-btn inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black text-[#322318] hover:bg-[#F2D59B] ${
                                    isRequiredRole
                                      ? 'bg-[#FEF3DC] ring-1 ring-[#C2410C]/45'
                                      : 'bg-[#FAF3E0]'
                                  }`}
                                  title={
                                    blockedTrainingLock
                                      ? 'FDE 培养期间不可进入会锁人的政府单'
                                      : isSick
                                        ? '该员工本月请病假，指派后本月无法出力'
                                        : `${isRequiredRole ? '★ 本项目所需职业 · ' : ''}效率 ${m.efficiency}${
                                            m.tier === 'TRAINEE' ? ' · 管培生' : ''
                                          }`
                                  }
                                >
                                  <UserPlus className="h-3 w-3" />
                                  <span>
                                    {m.name}
                                    {isRequiredRole && (
                                      <span className="ml-0.5 font-black text-[#C2410C]">
                                        *
                                      </span>
                                    )}
                                  </span>
                                  ·{STAFF_ROLE_META[m.role].label}(效
                                  {m.efficiency}
                                  {m.tier === 'TRAINEE' ? '·管' : ''}
                                  {isSick ? '·病假' : ''})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 2. Budget Tier (FRUGAL 5% profit/-20% progress; ACCELERATE 10% profit/+10% progress) */}
                    <div className="rounded-xl border-2 border-[#322318] bg-white/95 p-3 lg:col-span-3">
                      <div className="text-xs font-black text-[#322318]">
                        2. 资金投入档位
                      </div>
                      {outsourced ? (
                        <div className="mt-2 rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0] p-2.5 text-[11px] font-bold text-[#5C4532]">
                          🔒 外包项目固定协议结算（无加速/省钱选项）
                        </div>
                      ) : (
                        <>
                          <div className="mt-2 space-y-1.5">
                            {budgetOptions.map((tier) => {
                              const isSelected = proj.budgetTier === tier.id;
                              return (
                                <button
                                  key={tier.id}
                                  type="button"
                                  onClick={() => {
                                    audioEngine.playSfx('click');
                                    dispatch({
                                      type: 'SET_PROJECT_BUDGET_TIER',
                                      projectId: proj.id,
                                      tier: tier.id,
                                    });
                                  }}
                                  className={`comic-btn w-full rounded-xl px-2.5 py-1.5 text-left text-xs font-black ${
                                    isSelected
                                      ? tier.activeClass
                                      : 'bg-[#FAF3E0] text-[#5C4532]'
                                  }`}
                                >
                                  <div>{tier.label}</div>
                                  <div className="text-[10px] font-medium opacity-85">
                                    {tier.desc}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          {tierMonthlyCost !== 0 && (
                            <div className="mt-1.5 text-[10px] font-bold text-[#664F3B]">
                              月结时
                              {tierMonthlyCost > 0
                                ? `扣减 ${tierMonthlyCost}万`
                                : `节省 ${Math.abs(tierMonthlyCost)}万`}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* 3. Buff Items (Full Inline Cost/Inventory/Effects + Reversible Before Phase Lock!) */}
                    <div className="rounded-xl border-2 border-[#322318] bg-white/95 p-3 lg:col-span-4">
                      <div className="flex items-center justify-between text-xs font-black text-[#322318]">
                        <span>3. 增益道具贴片（锁定前可撤回）</span>
                        {!isOutsourcing && (
                          <span className="text-[10px] font-bold text-[#7A614A]">
                            现购：{proj.purchasedBuffThisTurn ? '1/1已满' : '0/1可购'}
                          </span>
                        )}
                      </div>

                      {isOutsourcing ? (
                        <div className="mt-2 rounded-xl border-2 border-dashed border-[#9B2C2C]/60 bg-[#FDF2EE] p-2.5 text-[11px] font-black text-[#8C1D18]">
                          <Lock className="mr-1 inline h-3.5 w-3.5" />
                          人力外包禁止使用道具
                        </div>
                      ) : (
                        <>
                          {proj.activeBuffs.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {proj.activeBuffs.map((bId) => {
                                const wasBought = proj.purchasedBuffIdThisTurn === bId;
                                return (
                                  <span
                                    key={bId}
                                    className="inline-flex items-center gap-1 rounded-full border border-[#322318] bg-[#F2C96B] px-2.5 py-0.5 text-[10px] font-black text-[#322318]"
                                  >
                                    <Sparkles className="h-3 w-3" />
                                    {BUFF_ITEMS[bId].name}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        audioEngine.playSfx('click');
                                        dispatch({
                                          type: 'REMOVE_BUFF_FROM_PROJECT',
                                          projectId: proj.id,
                                          buffId: bId,
                                        });
                                      }}
                                      className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-[#322318]/15 px-1.5 py-0.5 text-[9px] text-[#9B2C2C] hover:bg-[#9B2C2C] hover:text-white"
                                      title={
                                        wasBought
                                          ? `撤回并原价退款 +${getEffectiveBuffPrice(BUFF_ITEMS[bId].price, state.unlockedTechIds, bId, proj.scaleTier, estProfit)}万`
                                          : '撤回并退回公司道具箱库存 +1'
                                      }
                                    >
                                      <X className="h-2.5 w-2.5" />
                                      撤回
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          {proj.earlyPaidAmount && proj.earlyPaidAmount > 0 && (
                            <div className="mt-2 rounded-lg border border-[#B45309] bg-[#FEF3C7] px-2.5 py-1 text-[10px] font-black text-[#78350F]">
                              🎟️ 已凭【大客户的礼品券】提前收款 +{proj.earlyPaidAmount}万（注意：若原工期 {proj.durationMonths} 月到期仍未完工，将全额扣回！）
                            </div>
                          )}

                          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {BUFF_ITEM_LIST.map((item) => {
                              if (
                                item.id === 'PRODUCTIZATION_KIT' &&
                                proj.deliveryMode !== 'IN_HOUSE'
                              ) {
                                return null;
                              }
                              if (item.id === 'VIP_GIFT_VOUCHER') {
                                const hasVipAccess =
                                  techMods.canBuyVipGiftVoucher ||
                                  (buffInventory[item.id] ?? 0) > 0 ||
                                  proj.activeBuffs.includes(item.id);
                                if (
                                  !hasVipAccess ||
                                  proj.clientType !== 'ENTERPRISE'
                                ) {
                                  return null;
                                }
                              }
                              const active = proj.activeBuffs.includes(item.id);
                              const wasBought =
                                proj.purchasedBuffIdThisTurn === item.id;
                              const owned = buffInventory[item.id] ?? 0;
                              const effPrice = getEffectiveBuffPrice(
                                item.price,
                                state.unlockedTechIds,
                                item.id,
                                proj.scaleTier,
                                estProfit,
                              );
                              const alreadyEarlyPaid =
                                item.id === 'VIP_GIFT_VOUCHER' &&
                                !active &&
                                Boolean(
                                  proj.earlyPaidAmount &&
                                    proj.earlyPaidAmount > 0,
                                );
                              const vipLimitReached =
                                item.id === 'VIP_GIFT_VOUCHER' &&
                                state.vipGiftVoucherBoughtThisTurn;
                              const canUseFromBag =
                                owned > 0 && !alreadyEarlyPaid;
                              const canBuyNow =
                                !canUseFromBag &&
                                !alreadyEarlyPaid &&
                                !vipLimitReached &&
                                item.purchasable &&
                                !proj.purchasedBuffThisTurn &&
                                metrics.cash >= effPrice;

                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  disabled={!active && !canUseFromBag && !canBuyNow}
                                  onClick={() => {
                                    if (active) {
                                      audioEngine.playSfx('click');
                                      dispatch({
                                        type: 'REMOVE_BUFF_FROM_PROJECT',
                                        projectId: proj.id,
                                        buffId: item.id as BuffItemId,
                                      });
                                    } else {
                                      audioEngine.playSfx(
                                        canUseFromBag ? 'stamp' : 'coin',
                                      );
                                      dispatch({
                                        type: 'APPLY_BUFF_TO_PROJECT',
                                        projectId: proj.id,
                                        buffId: item.id as BuffItemId,
                                        buyIfMissing: true,
                                      });
                                    }
                                  }}
                                  className={`comic-btn flex flex-col items-start rounded-xl px-2.5 py-2 text-left text-[10px] ${
                                    active
                                      ? 'bg-[#D7EBE2] text-[#1D4E3E]'
                                      : canUseFromBag
                                        ? 'bg-[#F3E2BA] text-[#322318] hover:bg-[#E8C882]'
                                        : 'bg-[#FAF3E0] text-[#4B3626] hover:bg-[#EFE2C6]'
                                  }`}
                                >
                                  <div className="flex w-full items-center justify-between gap-1 font-black">
                                    <span className="truncate text-[11px]">
                                      {item.name}
                                    </span>
                                    {active ? (
                                      <span className="shrink-0 rounded-full bg-[#9B2C2C] px-1.5 py-0.5 text-[9px] text-white">
                                        点此撤回
                                      </span>
                                    ) : (
                                      <Plus className="h-3 w-3 shrink-0" />
                                    )}
                                  </div>

                                  {/* 完整内联展示：代价、库存与正负增减益 */}
                                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[9px] font-black">
                                    <span className="rounded bg-[#322318]/10 px-1.5 py-0.5 text-[#322318]">
                                      库存 {owned}/{MAX_BUFF_STACK}
                                    </span>
                                    <span
                                      className={`rounded px-1.5 py-0.5 ${
                                        active
                                          ? 'bg-[#1D4E3E]/15 text-[#1D4E3E]'
                                          : canUseFromBag
                                            ? 'bg-[#2E6B5E]/15 text-[#1F5447]'
                                            : 'bg-[#9B2C2C]/12 text-[#9B2C2C]'
                                      }`}
                                    >
                                      {active
                                        ? wasBought
                                          ? `已现购 -${effPrice}万（撤回退款）`
                                          : '已用库存（撤回退箱）'
                                        : canUseFromBag
                                          ? '免费用库存'
                                          : !item.purchasable
                                            ? '非卖品'
                                            : proj.purchasedBuffThisTurn
                                              ? `需 ${effPrice}万(本月已购1款)`
                                              : `现买 -${effPrice}万`}
                                    </span>
                                  </div>

                                  <div className="mt-1 text-[9.5px] font-bold leading-snug text-[#1F5447]">
                                    ✦ {item.effectSummary}
                                  </div>
                                  {item.warningText && (
                                    <div className="mt-0.5 text-[9.5px] font-bold leading-snug text-[#9B2C2C]">
                                      {item.warningText}
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mobile-sticky-cta">
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            dispatch({ type: 'FINISH_PROJECTS_PHASE' });
          }}
          className="victorian-primary-btn px-7 py-3 text-sm sm:text-base"
        >
          锁定资源配置，进入【阶段 4：突发事件】
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
