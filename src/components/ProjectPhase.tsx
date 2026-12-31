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
  BUFF_ITEM_LIST,
  MAX_BUFF_STACK,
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
  getProjectTraitComplianceShield,
  getStaffEffectivePower,
  isOutsourcedProject,
  isStaffLockingProject,
  isVipVoucherDeadlineValid,
  roundMoney,
} from '../engine/monthlySimulator';
import { formatMoney, useLanguage } from '../i18n';
import {
  getBuffItemLocalized,
  getProjectCategoryLocalized,
  getProjectClientLocalized,
  getProjectDeliveryLocalized,
  getProjectScaleLocalized,
  getStaffRoleLocalized,
  localizeCompetitorName,
  localizeProjectDisplay,
} from '../i18n/localize';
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
  const { lang, t } = useLanguage();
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
  const unlockedScaleMeta = getProjectScaleLocalized(unlockedTier, lang);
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
                {t(
                  `📋 阶段 3A：商机盲抽牌桌（10 选 ${projectFlipQuota}）`,
                  `📋 Phase 3A: Opportunity Blind-Pick Desk (Pick ${projectFlipQuota} of 10)`,
                )}
              </h1>
              <span
                className={`rounded-full border border-[#322318] px-2.5 py-0.5 text-[11px] font-black ${unlockedScaleMeta.badgeClass}`}
              >
                {t(
                  `口碑 ${metrics.reputation} → 最高解锁：${unlockedScaleMeta.label}`,
                  `Rep ${metrics.reputation} → Unlocked: ${unlockedScaleMeta.label}`,
                )}
              </span>
              <span
                className={`rounded-full border border-[#322318] px-2.5 py-0.5 text-[11px] font-black ${
                  flipsRemaining > 0
                    ? 'bg-[#D97724] text-white'
                    : 'bg-[#E3D5BA] text-[#5C4532]'
                }`}
              >
                {t(
                  `已翻牌 ${projectFlipsUsed} / ${projectFlipQuota} 张`,
                  `Flipped ${projectFlipsUsed} / ${projectFlipQuota}`,
                )}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-bold text-[#664F3B]">
              {lang === 'en' ? (
                <>
                  Flip <strong>{projectFlipQuota}/10</strong> tenders this month · Active{' '}
                  {activeProjects.length}/{maxActiveProjects} · Gov deals: Comp ≥50 &amp; staff lock M2 · Enterprise: 35% deferred payout
                </>
              ) : (
                <>
                  本月可翻 <strong>{projectFlipQuota}/10</strong> 张 · 在建{' '}
                  {activeProjects.length}/{maxActiveProjects} · 政府单合规≥50/次月锁人 · 企业单35%延期回款
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full border-2 border-[#322318] bg-[#DCECF0] px-3 py-1.5 text-xs font-black text-[#1E4A59]"
              title={t(
                `每交付 ${techMods.productizationThreshold} 个自研项目，自动获得 1~2 次【自研产品化资产包】（同类库存上限 ${MAX_BUFF_STACK}）`,
                `Every ${techMods.productizationThreshold} delivered In-House projects automatically yield 1–2 [In-House Product Asset Kits] (stack cap ${MAX_BUFF_STACK})`,
              )}
            >
              {t(
                `🧩 产品化进度：${state.inHouseProductCounter}/${techMods.productizationThreshold} 单自研`,
                `🧩 Productization: ${state.inHouseProductCounter}/${techMods.productizationThreshold} In-House`,
              )}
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
              {t(`公司道具箱（库存 ${totalOwnedBuffs}）`, `Company Toolbox (${totalOwnedBuffs} Held)`)}
            </button>
          </div>
        </div>

        {/* Collapsible Company Buff Toolbox */}
        {toolboxOpen && (
          <div className="comic-box-sm mt-3 rounded-xl bg-[#FAF3E0] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-black text-[#322318]">
                {t(
                  `🧰 公司道具箱（同类库存上限 ${MAX_BUFF_STACK} · 每项目每月最多现购 1 款付费道具 · 人员外包禁用道具）`,
                  `🧰 Company Toolbox (Stack cap ${MAX_BUFF_STACK} · Max 1 paid item/project/mo · Disabled on Staff-Aug)`,
                )}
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
                const locItem = getBuffItemLocalized(item.id, lang);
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
                          {locItem.name}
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
                        {locItem.effectSummary}
                      </p>
                      {locItem.warningText && (
                        <p className="mt-0.5 text-[10px] font-bold text-[#9B2C2C]">
                          {locItem.warningText}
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
                              ? t('本月限购 1 张已用完', 'Monthly Limit (1) Reached')
                              : atCap
                                ? t(
                                    `库存已满 (${MAX_BUFF_STACK}/${MAX_BUFF_STACK})`,
                                    `Storage Full (${MAX_BUFF_STACK}/${MAX_BUFF_STACK})`,
                                  )
                                : t(
                                    `购入备货 (-${effPrice}万 · 月限1张)`,
                                    `Buy to Stock (-${formatMoney(effPrice, 'en')} · 1/mo)`,
                                  )}
                          </button>
                        );
                      })() : item.purchasable ? (
                        <div className="rounded-full border border-dashed border-[#322318]/40 bg-[#FAF3E0] px-2 py-1 text-center text-[10px] font-bold text-[#664F3B]">
                          {item.id === 'AI_BOOST' || item.id === 'OVERTIME_ORDER'
                            ? t(
                                '在下方项目卡按规模现购（小单5折/中单7.5折）',
                                'Buy directly on project cards below (Small 50% / Mid 75%)',
                              )
                            : item.id === 'TEMP_TEAM_PERMIT'
                              ? t(
                                  '在下方项目卡现购（售价 = 预计利润 20%）',
                                  'Buy on project cards below (Price = 20% est. profit)',
                                )
                              : t(
                                  '请在下方项目卡直接现购贴片',
                                  'Buy & apply directly on project cards below',
                                )}
                        </div>
                      ) : (
                        <div className="rounded-full border border-dashed border-[#322318]/40 bg-[#FAF3E0] py-1 text-center text-[10px] font-bold text-[#664F3B]">
                          {item.id === 'PRODUCTIZATION_KIT'
                            ? t(
                                `每完成 ${techMods.productizationThreshold} 单自研自动沉淀 1-2 次`,
                                `Auto-yields 1–2 packs per ${techMods.productizationThreshold} In-House deliveries`,
                              )
                            : t('仅通过【商务接待】获取', 'Obtained via [Corporate Hospitality] only')}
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
            const catMeta = getProjectCategoryLocalized(opp.category, lang);
            const scaleMeta = getProjectScaleLocalized(opp.scaleTier, lang);
            const oppLoc = localizeProjectDisplay(opp, lang);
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
                      ? t('本月翻牌已满', 'Flip Quota Used')
                      : isDemonCard
                        ? t('恶魔卡片 · 黑灰产密报', 'Devil Card · Shadow Tip')
                        : t('密封商业标书', 'Sealed Tender')}
                  </div>
                  {!disabledFlip && (
                    <span
                      className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black text-white ${
                        isDemonCard ? 'bg-[#B91C1C]' : 'bg-[#D97724]'
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      {isDemonCard ? t('揭开黑灰产', 'Unseal Shadow Deal') : t('点击翻开', 'Click to Flip')}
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
                  {oppLoc.name}
                </div>
                <div className="flex items-center justify-between text-[10px] font-black">
                  <span className="text-[#8B4A1B]">
                    {opp.category === 'OUTSOURCING'
                      ? `${formatMoney(opp.monthlyPayout, lang)}${t('/月', '/mo')}`
                      : formatMoney(opp.totalBudget, lang)}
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
                      ? t('✓ 已中标', '✓ Won')
                      : opp.decision === 'BID_LOST'
                        ? t('✗ 落标', '✗ Lost')
                        : opp.decision === 'SKIPPED'
                          ? t('已放弃', 'Passed')
                          : t('待决策', 'Pending')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Revealed Detailed Contract Cards for Bidding */}
        {revealedOpps.length === 0 ? (
          <div className="mt-4 rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0]/80 p-5 text-center text-xs font-bold text-[#664F3B]">
            {lang === 'en' ? (
              <>
                Click any <strong>{projectFlipQuota}</strong> sealed tenders above to inspect details and decide whether to bid!
              </>
            ) : (
              <>
                请点击上方 10 张密封标书中的任意 <strong>{projectFlipQuota} 张</strong> 翻牌查看详情并决定是否投标！
              </>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {revealedOpps.map((opp) => {
              const catMeta = getProjectCategoryLocalized(opp.category, lang);
              const delMeta = getProjectDeliveryLocalized(opp.deliveryMode, lang);
              const scaleMeta = getProjectScaleLocalized(opp.scaleTier, lang);
              const clientMeta = getProjectClientLocalized(opp.clientType, lang);
              const oppLoc = localizeProjectDisplay(opp, lang);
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
                            ? t(
                                `${outNeedsDev ? '外包(含研发)' : '外包(免研发)'} · ${marginPct}%利`,
                                `${outNeedsDev ? 'Outsourced (+R&D)' : 'Outsourced (No R&D)'} · ${marginPct}% Margin`,
                              )
                            : delMeta.shortLabel}
                        </span>
                        {oppLoc.seriesTag && (
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-[#322318] bg-[#322318] px-2 py-0.5 text-[10px] font-black text-amber-300">
                            <Link2 className="h-3 w-3" />
                            {oppLoc.seriesTag}
                          </span>
                        )}
                        {opp.isLargeOrder && (
                          <span className="rounded-full border border-[#9B2C2C] bg-[#FDF2EE] px-1.5 py-0.5 text-[10px] font-black text-[#9B2C2C]">
                            {t('⚠️ 逾期罚款', '⚠️ Late Penalty')}
                          </span>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-black leading-snug text-[#322318]">
                            {oppLoc.name}
                          </h3>
                          <div className="text-[11px] font-bold text-[#664F3B]">
                            {t('甲方：', 'Client: ')}
                            {oppLoc.clientName}
                          </div>
                        </div>
                        {opp.decision === 'ACCEPTED' && (
                          <ComicStamp text={t('已中标', 'WON')} tone="green" size="sm" animate />
                        )}
                        {opp.decision === 'BID_LOST' && (
                          <ComicStamp text={t('竞争落标', 'OUTBID')} tone="red" size="sm" animate />
                        )}
                        {opp.decision === 'SKIPPED' && (
                          <ComicStamp text={t('已放弃', 'PASSED')} tone="red" size="sm" animate />
                        )}
                      </div>

                      {/* Compact card: omit verbose lore description */}

                      {/* Financials */}
                      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded-lg border border-[#322318]/50 bg-white/95 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">
                            {opp.category === 'OUTSOURCING'
                              ? t('月结合同', 'Monthly Retainer')
                              : t('合同总额', 'Contract Value')}
                          </div>
                          <div className="text-xs font-black text-[#322318]">
                            {opp.category === 'OUTSOURCING'
                              ? `${formatMoney(opp.monthlyPayout, lang)}${t('/月', '/mo')}`
                              : formatMoney(opp.totalBudget, lang)}
                          </div>
                          {isOutsourcedMgmt && (
                            <div className="text-[9px] font-black text-[#B45309]">
                              {t(
                                `净利 ${estNetProfit}万 (${marginPct}%)`,
                                `Net ${formatMoney(estNetProfit, 'en')} (${marginPct}%)`,
                              )}
                            </div>
                          )}
                        </div>
                        <div className="rounded-lg border border-[#322318]/50 bg-white/95 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">
                            {t('前期垫资', 'Upfront Cost')}
                          </div>
                          <div className="text-xs font-black text-[#9B2C2C]">
                            {opp.upfrontCost > 0
                              ? `-${formatMoney(opp.upfrontCost, lang)}`
                              : t('零垫资', 'Zero')}
                          </div>
                          {isOutsourcedMgmt && (
                            <div className="text-[9px] font-bold text-[#7A614A]">
                              {t(`验收扣${costPct}%`, `-${costPct}% at sign-off`)}
                            </div>
                          )}
                        </div>
                        <div className="rounded-lg border border-[#322318]/50 bg-white/95 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">
                            {t('工期 / 合规', 'Term / Comp')}
                          </div>
                          <div className="text-xs font-black text-[#322318]">
                            {t(
                              `${opp.durationMonths}月 / ≥${opp.complianceRequirement}`,
                              `${opp.durationMonths}m / ≥${opp.complianceRequirement}`,
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Roles */}
                      <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] font-black">
                        <span className="text-[#664F3B]">{t('需岗位：', 'Roles: ')}</span>
                        {opp.requiredRoles.map((r, i) => {
                          const isHard = opp.hardGateRoles.includes(r);
                          const roleMeta = getStaffRoleLocalized(r, lang);
                          return (
                            <span
                              key={`${r}-${i}`}
                              className={`rounded-full border border-[#322318] px-1.5 py-0.5 ${roleMeta.badgeClass}`}
                            >
                              {roleMeta.label}
                              {isHard ? t('★硬', '★Req') : ''}
                            </span>
                          );
                        })}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-black">
                        {opp.isGrayMarket ? (
                          <span className="rounded-full border border-[#DC2626] bg-[#2B0A10] px-2 py-0.5 text-[#FEF08A]">
                            {t(
                              '😈 现金直付 · 无延期 · 不增四维',
                              '😈 Cash Direct · No Delay · Zero Metric Gain',
                            )}
                          </span>
                        ) : (
                          <>
                            {opp.kpiReward > 0 ? (
                              <span className="rounded-full bg-[#DCE8F2] px-2 py-0.5 text-[#1F4A66]">
                                {t(`考核 +${opp.kpiReward}`, `KPI +${opp.kpiReward}`)}
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#EFE4CE] px-2 py-0.5 text-[#7A614A]">
                                {t('考核 +0', 'KPI +0')}
                              </span>
                            )}
                            <span className="rounded-full bg-[#F5E4BE] px-2 py-0.5 text-[#7A4B16]">
                              {t(`口碑 +${opp.reputationReward}`, `Rep +${opp.reputationReward}`)}
                            </span>
                            {opp.clientType === 'GOVERNMENT' && (
                              <span className="rounded-full border border-[#3A5A78] bg-[#E8F0F7] px-2 py-0.5 text-[#22425D]">
                                {t(
                                  '🔒 需合规≥50 · 次月锁人 · 10%尾款3月付',
                                  '🔒 Comp ≥50 · Locks Staff M2 · 10% Holdback (3m)',
                                )}
                              </span>
                            )}
                            {opp.clientType === 'ENTERPRISE' && (
                              <span className="rounded-full border border-[#8A5A2B]/60 bg-[#FEF5E2] px-2 py-0.5 text-[#8A440B]">
                                {t('⏳ 35%延期1-3月付款', '⏳ 35% Deferred 1–3m')}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {opp.fixedComboRequired && opp.hardGateRoles.length >= 2 && (
                        <div className="mt-1.5 rounded-lg border border-[#8A5A2B]/60 bg-[#FAF0D7] px-2 py-1 text-[10px] font-black text-[#6B3E12]">
                          {t('⚔️ 固定岗位搭配：', '⚔️ Fixed Role Combo: ')}
                          {opp.hardGateRoles
                            .map((r) => getStaffRoleLocalized(r, lang).label)
                            .join(' + ')}
                        </div>
                      )}

                      {opp.hasCompetitor && (
                        <div className="mt-2 rounded-lg border border-[#322318] bg-[#FDF2EE] px-2 py-1.5 text-[10px] font-bold text-[#7A1E1A]">
                          <div className="flex items-center justify-between font-black">
                            <span>
                              {t('⚔️ 竞标对手：', '⚔️ Rival: ')}
                              {localizeCompetitorName(opp.competitorName, lang)}
                            </span>
                            <span className="rounded-full bg-[#322318] px-2 py-0.5 text-amber-300">
                              {t(`中标率 ${bidInfo.finalRate}%`, `Win Odds ${bidInfo.finalRate}%`)}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[9px] text-[#664F3B]">
                            {t(
                              `基础 ${bidInfo.base}% + 合规 ${bidInfo.complianceBonus}% + 团队 ${bidInfo.staffBonus}% + 现金 ${bidInfo.cashBonus}%${
                                bidInfo.finBonus > 0 ? ` + 财务招采 ${bidInfo.finBonus}%` : ''
                              }（保底 30%）`,
                              `Base ${bidInfo.base}% + Comp ${bidInfo.complianceBonus}% + Team ${bidInfo.staffBonus}% + Cash ${bidInfo.cashBonus}%${
                                bidInfo.finBonus > 0 ? ` + Finance ${bidInfo.finBonus}%` : ''
                              } (Floor 30%)`,
                            )}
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
                        ? t('已中标承接', 'Contract Won')
                        : opp.decision === 'BID_LOST'
                          ? t('竞标落选', 'Bid Lost')
                          : activeProjects.length >= maxActiveProjects
                            ? t('在建已满', 'Slots Full')
                            : blockedByGovCompliance
                              ? t('合规不足(需≥50)', 'Low Comp (Need ≥50)')
                              : opp.upfrontCost > 0 && metrics.cash < opp.upfrontCost
                                ? t('垫资不足', 'Insufficient Cash')
                                : opp.hasCompetitor
                                  ? t(
                                      `投标 (${bidInfo.finalRate}%${
                                        opp.upfrontCost > 0
                                          ? ` · -${opp.upfrontCost}万`
                                          : ''
                                      })`,
                                      `Bid (${bidInfo.finalRate}%${
                                        opp.upfrontCost > 0
                                          ? ` · -${formatMoney(opp.upfrontCost, 'en')}`
                                          : ''
                                      })`,
                                    )
                                  : opp.upfrontCost > 0
                                    ? t(
                                        `承接 (-${opp.upfrontCost}万)`,
                                        `Accept (-${formatMoney(opp.upfrontCost, 'en')})`,
                                      )
                                    : t('零垫资承接', 'Accept (Zero Upfront)')}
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
                      {t('放弃', 'Pass')}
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
              {t(
                `🎛️ 阶段 3B：在建项目资源调配台（${activeProjects.length}/${maxActiveProjects}）`,
                `🎛️ Phase 3B: Active Project Allocation Desk (${activeProjects.length}/${maxActiveProjects})`,
              )}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#664F3B]">
            <span>
              {t('空闲可调配人力：', 'Idle Staff Pool:')}
              <span className="ml-1 rounded-full border border-[#322318] bg-[#D7EBE2] px-2.5 py-0.5 font-black text-[#1D4E3E] tabular-nums">
                {t(`${availableStaff.length} 人空闲`, `${availableStaff.length} Idle`)}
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
                aria-label={t('闲置员工排序', 'Sort idle staff')}
                className="bg-transparent text-[11px] font-black text-[#322318] outline-none"
              >
                <option value="FIT_FIRST">{t('对口优先+战力', 'Best Fit + Power')}</option>
                <option value="POWER_DESC">{t('战力高→低', 'Power High→Low')}</option>
                <option value="SALARY_ASC">{t('月薪低→高', 'Salary Low→High')}</option>
              </select>
            </div>
          </div>
        </div>

        {activeProjects.length === 0 ? (
          <div className="mt-4 rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0] p-8 text-center">
            <p className="text-sm font-black text-[#664F3B]">
              {t(
                '当前桌上没有任何在建项目！请先在上方翻开密封标书并承接项目。',
                'No active projects on your desk yet! Flip sealed tenders above to take on new contracts.',
              )}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {activeProjects.map((proj) => {
              const catMeta = getProjectCategoryLocalized(proj.category, lang);
              const delMeta = getProjectDeliveryLocalized(proj.deliveryMode, lang);
              const scaleMeta = getProjectScaleLocalized(proj.scaleTier, lang);
              const clientMeta = getProjectClientLocalized(
                proj.clientType ?? (proj.isInternal ? 'INTERNAL' : 'ENTERPRISE'),
                lang,
              );
              const projLoc = localizeProjectDisplay(proj, lang);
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
                      ? t('抠门省钱 (已触顶 0万/月)', 'Frugal Cut (Capped HK$0/mo)')
                      : t(
                          `抠门省钱 (+${effectiveFrugalSaveThisMonth}万/月)`,
                          `Frugal Cut (+${formatMoney(effectiveFrugalSaveThisMonth, 'en')}/mo)`,
                        ),
                  desc: t(
                    `省项目利润 ${frugalSavePct}%（累计上限30%：已省 ${frugalAlreadySaved}/${frugalMaxCap}万）· 进度 -${techMods.frugalProgressPenalty}% · 15% 隐患`,
                    `Save ${frugalSavePct}% profit (30% cap: ${formatMoney(frugalAlreadySaved, 'en')}/${formatMoney(frugalMaxCap, 'en')}) · Progress -${techMods.frugalProgressPenalty}% · 15% risk`,
                  ),
                  activeClass: 'bg-[#F2D59B] text-[#322318]',
                },
                {
                  id: 'STANDARD',
                  label: t('标准投入', 'Standard Pace'),
                  desc: t('按合同常规节奏推进', 'Deliver at normal contracted pace'),
                  activeClass: 'bg-[#322318] text-[#FAF3E0]',
                },
                {
                  id: 'ACCELERATE',
                  label: t(
                    `砸钱加速 (-${tenPctProfit}万/月)`,
                    `Cash Rush (-${formatMoney(tenPctProfit, 'en')}/mo)`,
                  ),
                  desc: t(
                    `花项目利润 10% · 本月进度 +${techMods.accelerateProgressBonus}%`,
                    `Spend 10% profit · Progress +${techMods.accelerateProgressBonus}% this month`,
                  ),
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
                          ? t(`外包管理 · ${marginPct}%利`, `Outsourced · ${marginPct}% Margin`)
                          : delMeta.shortLabel}
                      </span>
                      <span
                        className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[10px] font-black ${scaleMeta.badgeClass}`}
                      >
                        {scaleMeta.label}
                      </span>
                      <span className="text-sm font-black">{projLoc.name}</span>
                      {projLoc.seriesTag && (
                        <span className="rounded-full bg-[#322318]/85 px-2 py-0.5 text-[10px] font-black text-amber-200">
                          🔗 {projLoc.seriesTag}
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
                          ? t(
                              `月结 ${proj.monthlyPayout}万`,
                              `${formatMoney(proj.monthlyPayout, 'en')}/mo`,
                            )
                          : isOutsourcedMgmt
                            ? t(
                                `合同 ${proj.totalBudget}万 (净利 ${roundMoney(
                                  proj.totalBudget * proj.profitMarginRate,
                                )}万)`,
                                `Contract ${formatMoney(proj.totalBudget, 'en')} (Net ${formatMoney(
                                  roundMoney(proj.totalBudget * proj.profitMarginRate),
                                  'en',
                                )})`,
                              )
                            : t(
                                `总价 ${proj.totalBudget}万`,
                                `Value ${formatMoney(proj.totalBudget, 'en')}`,
                              )}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          proj.elapsedMonths >= proj.durationMonths - 1
                            ? 'rounded-full bg-[#9B2C2C] px-2 py-0.5 text-white'
                            : ''
                        }
                      >
                        {t(
                          `已行 ${proj.elapsedMonths}/${proj.durationMonths} 月`,
                          `Mo ${proj.elapsedMonths}/${proj.durationMonths}`,
                        )}
                      </span>
                      <span>·</span>
                      {(() => {
                        const traitShield = getProjectTraitComplianceShield(assignedStaff);
                        const totalShield =
                          proj.complianceShield +
                          techMods.baseComplianceShield +
                          traitShield;
                        return (
                          <span
                            className="flex items-center gap-1"
                            title={
                              totalShield > 0
                                ? t(
                                    `项目护盾 +${proj.complianceShield}${
                                      techMods.baseComplianceShield > 0
                                        ? ` / 天赋 +${techMods.baseComplianceShield}`
                                        : ''
                                    }${
                                      traitShield > 0
                                        ? ` / 在岗员工词条 +${traitShield}`
                                        : ''
                                    }`,
                                    `Item Shield +${proj.complianceShield}${
                                      techMods.baseComplianceShield > 0
                                        ? ` / Talent +${techMods.baseComplianceShield}`
                                        : ''
                                    }${
                                      traitShield > 0
                                        ? ` / Staff Traits +${traitShield}`
                                        : ''
                                    }`,
                                  )
                                : undefined
                            }
                          >
                            <Shield className="h-3.5 w-3.5" />
                            {t('合规', 'Comp')}≥{proj.complianceRequirement}
                            {totalShield > 0 && ` (+${totalShield})`}
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Progress Bar & Crystal-Clear Explanation */}
                  <div className="border-b border-[#322318]/20 bg-white/90 px-4 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums">
                          {t(`当前进度：${proj.progress}%`, `Progress: ${proj.progress}%`)}
                        </span>
                        <span className="rounded-full bg-[#D7EBE2] px-2.5 py-0.5 text-[#1D4E3E] tabular-nums">
                          {t(
                            `预计本月推进 +${est.estimatedGain}% → ${Math.min(100, proj.progress + est.estimatedGain)}%`,
                            `Est. This Month +${est.estimatedGain}% → ${Math.min(100, proj.progress + est.estimatedGain)}%`,
                          )}
                        </span>
                        {/* 预计完工月 / 逾期预警 */}
                        {monthsToFinish === null ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#9B2C2C]/45 bg-[#FDF2EE] px-2.5 py-0.5 text-[11px] font-black text-[#9B2C2C]">
                            <CalendarClock className="h-3 w-3" />
                            {t('进度停滞 · 无法预计完工', 'Stalled · No ETA')}
                          </span>
                        ) : estOverdueMonths > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#9B2C2C] bg-[#9B2C2C] px-2.5 py-0.5 text-[11px] font-black text-white tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            {t(
                              `预计第 ${estFinishTurn} 月完工 · 将逾期 ${estOverdueMonths} 月${
                                proj.isLargeOrder ? '（罚款预警）' : ''
                              }`,
                              `Est. Finish M${estFinishTurn} · Overdue +${estOverdueMonths}m${
                                proj.isLargeOrder ? ' (Penalty!)' : ''
                              }`,
                            )}
                          </span>
                        ) : estFinishTurn! > state.maxTurns ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309] bg-[#FEF3DC] px-2.5 py-0.5 text-[11px] font-black text-[#8A440B] tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            {t(
                              `预计第 ${estFinishTurn} 月完工（跨过24月终局）`,
                              `Est. Finish M${estFinishTurn} (Past M${state.maxTurns} Finale)`,
                            )}
                          </span>
                        ) : monthsToFinish === 1 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#1F5447] bg-[#1F5447] px-2.5 py-0.5 text-[11px] font-black text-white tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            {t(
                              `预计本月（第 ${estFinishTurn} 月）验收`,
                              `Est. Delivery This Month (M${estFinishTurn})`,
                            )}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#2E6B5E]/40 bg-[#EAF4EE] px-2.5 py-0.5 text-[11px] font-black text-[#1F5447] tabular-nums">
                            <CalendarClock className="h-3 w-3" />
                            {t(
                              `预计第 ${estFinishTurn} 月完工（按期）`,
                              `Est. Finish M${estFinishTurn} (On Track)`,
                            )}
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
                            {lang === 'en' ? (
                              <>
                                1. Staff Assignment (<span className="text-[#C2410C]">*</span> = Needed Role)
                              </>
                            ) : (
                              <>
                                1. 人员指派（<span className="text-[#C2410C]">*</span> 为所需职业）
                              </>
                            )}
                          </span>
                          {locksStaff && (
                            <span className="flex items-center gap-0.5 text-[10px] text-[#22425D]">
                              <Lock className="h-3 w-3" />
                              {proj.elapsedMonths === 0
                                ? t('政府单首月可调（月末锁死）', 'Gov Deal: Editable M1 (Locks Month-End)')
                                : t('政府单已选锁死，可增派', 'Gov Deal: Assigned Locked (Can Add)')}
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
                                ? t('所需职业已全部满足，无需自动填充', 'All required roles are already filled')
                                : autoFillIds.length === 0
                                  ? t(
                                      '当前无对口且可出勤的闲置非 FDE 员工可补位',
                                      'No matching available non-FDE idle staff to assign',
                                    )
                                  : t(
                                      `按当月有效战力从高到低自动补齐 ${autoFillIds.length} 个空缺职业（跳过 FDE 与病假员工）`,
                                      `Auto-fill ${autoFillIds.length} open role(s) by highest effective power (skips FDE & sick-leave staff)`,
                                    )
                            }
                          >
                            <Wand2 className="h-3 w-3 shrink-0" />
                            <span>
                              {missingRoleCount === 0
                                ? t('自动填充 (已满)', 'Auto-Fill (Full)')
                                : t(`自动填充 (+${autoFillIds.length})`, `Auto-Fill (+${autoFillIds.length})`)}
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
                                ? t(
                                    `清空本项目全部 ${removableStaffCount} 名未锁定员工`,
                                    `Unassign all ${removableStaffCount} unlocked staff from this project`,
                                  )
                                : t('当前没有可撤回的未锁定员工', 'No unlocked staff to remove')
                            }
                          >
                            <Eraser className="h-3 w-3 shrink-0" />
                            <span>{t('清空', 'Clear')}</span>
                          </button>
                        </div>
                      </div>

                      {/* 所需职业红/绿状态标签（已满足绿 / 未满足红，标注 FDE / 外聘 来源） */}
                      <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] font-black">
                        <span className="text-[#664F3B]">{t('所需职业：', 'Required: ')}</span>
                        {roleSlots.map((slot) => {
                          const slotRoleMeta = getStaffRoleLocalized(slot.role, lang);
                          return (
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
                                    ? t(
                                        `${slotRoleMeta.label}已由 FDE 员工补齐`,
                                        `${slotRoleMeta.label} covered by FDE`,
                                      )
                                    : slot.source === 'PERMIT'
                                      ? t(
                                          `${slotRoleMeta.label}已由【购买必要项目人才】外聘补齐`,
                                          `${slotRoleMeta.label} covered by [Hire Specialist Contractor]`,
                                        )
                                      : t(
                                          `${slotRoleMeta.label}已由对口员工满足`,
                                          `${slotRoleMeta.label} filled by matching staff`,
                                        )
                                  : t(
                                      `${slotRoleMeta.label}尚空缺${
                                        slot.isHardGate ? '（硬门槛，未满足将阻断推进！）' : ''
                                      }`,
                                      `${slotRoleMeta.label} unfilled${
                                        slot.isHardGate ? ' (Hard Gate — blocks progress!)' : ''
                                      }`,
                                    )
                              }
                            >
                              {slot.satisfied ? (
                                <Check className="h-3 w-3 shrink-0" />
                              ) : (
                                <X className="h-3 w-3 shrink-0" />
                              )}
                              <span>
                                {slotRoleMeta.label}
                                {slot.isHardGate ? t('★硬', '★Req') : ''}
                              </span>
                              {slot.source === 'FDE' && (
                                <span className="rounded-full bg-[#F2C96B] px-1.5 py-0 text-[9px] font-black text-[#322318]">
                                  FDE
                                </span>
                              )}
                              {slot.source === 'PERMIT' && (
                                <span className="rounded-full bg-[#322318] px-1.5 py-0 text-[9px] font-black text-amber-200">
                                  {t('外聘', 'Temp')}
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </div>

                      {/* Assigned Chips */}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {assignedStaff.length === 0 ? (
                          <span className="text-[11px] font-bold text-[#9B2C2C]">
                            {t(
                              '尚未指派任何员工（无道具时本月将停滞！）',
                              'No staff assigned (project will stall this month without items!)',
                            )}
                          </span>
                        ) : (
                          assignedStaff.map((m) => {
                            const memberRoleMeta = getStaffRoleLocalized(m.role, lang);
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
                                      : memberRoleMeta.badgeClass
                                }`}
                              >
                                {m.name}
                                {isRequiredRole && (
                                  <span
                                    className="font-black text-[#C2410C]"
                                    title={t(
                                      '该员工所属职业为本项目所需职业',
                                      'Matches a required role for this project',
                                    )}
                                  >
                                    *
                                  </span>
                                )}{' '}
                                ({memberRoleMeta.label}
                                {t('·效', '·Eff ')}
                                {m.efficiency}
                                {isSick ? t(' 病假', ' Sick') : ''}
                                {m.activeDebuff?.type === 'SLACKING'
                                  ? t(' 摸鱼', ' Slack')
                                  : ''}
                                {m.status === 'TRAINING_FDE'
                                  ? t(' 培养50%', ' Train 50%')
                                  : ''}
                                )
                                {isMemberLocked ? (
                                  <span
                                    title={t(
                                      '政府单次月起已选人员锁死，不可撤换减少',
                                      'Gov deal locks assigned staff from Month 2 onward',
                                    )}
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
                                    title={t('撤下该员工', 'Unassign staff')}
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
                                    ? t(`全部 (${count})`, `All (${count})`)
                                    : `${getStaffRoleLocalized(roleKey, lang).label} (${count})`}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {filteredAvailable.map((m) => {
                              const memberRoleMeta = getStaffRoleLocalized(m.role, lang);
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
                                      ? t(
                                          'FDE 培养期间不可进入会锁人的政府单',
                                          'Cannot assign FDE-in-training staff to staff-locking Gov deals',
                                        )
                                      : isSick
                                        ? t(
                                            '该员工本月请病假，指派后本月无法出力',
                                            'On sick leave this month — contributes 0 progress',
                                          )
                                        : t(
                                            `${isRequiredRole ? '★ 本项目所需职业 · ' : ''}效率 ${m.efficiency}${
                                              m.tier === 'TRAINEE' ? ' · 管培生' : ''
                                            }`,
                                            `${isRequiredRole ? '★ Required Role · ' : ''}Eff ${m.efficiency}${
                                              m.tier === 'TRAINEE' ? ' · Trainee' : ''
                                            }`,
                                          )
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
                                  ·{memberRoleMeta.label}({t('效', 'Eff ')}
                                  {m.efficiency}
                                  {m.tier === 'TRAINEE' ? t('·管', '·Trn') : ''}
                                  {isSick ? t('·病假', '·Sick') : ''})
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
                        {t('2. 资金投入档位', '2. Budget Pace')}
                      </div>
                      {outsourced ? (
                        <div className="mt-2 rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0] p-2.5 text-[11px] font-bold text-[#5C4532]">
                          {t(
                            '🔒 外包项目固定协议结算（无加速/省钱选项）',
                            '🔒 Fixed-rate outsourcing contract (no frugal/rush options)',
                          )}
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
                              {tierMonthlyCost > 0
                                ? t(
                                    `月结时扣减 ${tierMonthlyCost}万`,
                                    `Month-end cost: -${formatMoney(tierMonthlyCost, 'en')}`,
                                  )
                                : t(
                                    `月结时节省 ${Math.abs(tierMonthlyCost)}万`,
                                    `Month-end savings: +${formatMoney(Math.abs(tierMonthlyCost), 'en')}`,
                                  )}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* 3. Buff Items (Full Inline Cost/Inventory/Effects + Reversible Before Phase Lock!) */}
                    <div className="rounded-xl border-2 border-[#322318] bg-white/95 p-3 lg:col-span-4">
                      <div className="flex items-center justify-between text-xs font-black text-[#322318]">
                        <span>{t('3. 增益道具贴片（锁定前可撤回）', '3. Project Buffs (Reversible Until Lock)')}</span>
                        {!isOutsourcing && (
                          <span className="text-[10px] font-bold text-[#7A614A]">
                            {t(
                              `现购：${proj.purchasedBuffThisTurn ? '1/1已满' : '0/1可购'}`,
                              `Buy: ${proj.purchasedBuffThisTurn ? '1/1 Used' : '0/1 Avail'}`,
                            )}
                          </span>
                        )}
                      </div>

                      {isOutsourcing ? (
                        <div className="mt-2 rounded-xl border-2 border-dashed border-[#9B2C2C]/60 bg-[#FDF2EE] p-2.5 text-[11px] font-black text-[#8C1D18]">
                          <Lock className="mr-1 inline h-3.5 w-3.5" />
                          {t('人力外包禁止使用道具', 'Items disabled on Staff-Aug deals')}
                        </div>
                      ) : (
                        <>
                          {proj.activeBuffs.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {proj.activeBuffs.map((bId) => {
                                const locBuff = getBuffItemLocalized(bId, lang);
                                const wasBought = proj.purchasedBuffIdThisTurn === bId;
                                const refundPrice = getEffectiveBuffPrice(
                                  locBuff.price,
                                  state.unlockedTechIds,
                                  bId,
                                  proj.scaleTier,
                                  estProfit,
                                );
                                const willRefundCashOnUndo =
                                  wasBought ||
                                  (bId === 'VIP_GIFT_VOUCHER' &&
                                    (buffInventory[bId] ?? 0) >= MAX_BUFF_STACK &&
                                    state.vipGiftVoucherBoughtThisTurn);
                                const canUndoBuff =
                                  bId !== 'VIP_GIFT_VOUCHER' ||
                                  !proj.earlyPaidAmount ||
                                  roundMoney(
                                    metrics.cash +
                                      (willRefundCashOnUndo ? refundPrice : 0) -
                                      proj.earlyPaidAmount,
                                  ) >= 0;
                                return (
                                  <span
                                    key={bId}
                                    className="inline-flex items-center gap-1 rounded-full border border-[#322318] bg-[#F2C96B] px-2.5 py-0.5 text-[10px] font-black text-[#322318]"
                                  >
                                    <Sparkles className="h-3 w-3" />
                                    {locBuff.name}
                                    <button
                                      type="button"
                                      disabled={!canUndoBuff}
                                      onClick={() => {
                                        audioEngine.playSfx('click');
                                        dispatch({
                                          type: 'REMOVE_BUFF_FROM_PROJECT',
                                          projectId: proj.id,
                                          buffId: bId,
                                        });
                                      }}
                                      className={`ml-0.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] ${
                                        canUndoBuff
                                          ? 'bg-[#322318]/15 text-[#9B2C2C] hover:bg-[#9B2C2C] hover:text-white'
                                          : 'cursor-not-allowed bg-[#322318]/10 text-[#8B7D6B]'
                                      }`}
                                      title={
                                        !canUndoBuff
                                          ? t(
                                              '提前收款已被用于其他支出，当前账面现金不足以退还，无法撤回',
                                              'Early payout was spent elsewhere — insufficient cash to reverse',
                                            )
                                          : willRefundCashOnUndo
                                            ? t(
                                                `撤回并原价退款 +${refundPrice}万`,
                                                `Remove & refund +${formatMoney(refundPrice, 'en')}`,
                                              )
                                            : t(
                                                '撤回并退回公司道具箱库存 +1',
                                                'Remove & return +1 to Company Toolbox',
                                              )
                                      }
                                    >
                                      <X className="h-2.5 w-2.5" />
                                      {t('撤回', 'Undo')}
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          {proj.earlyPaidAmount && proj.earlyPaidAmount > 0 && (
                            <div className="mt-2 rounded-lg border border-[#B45309] bg-[#FEF3C7] px-2.5 py-1 text-[10px] font-black text-[#78350F]">
                              {t(
                                `🎟️ 已凭【大客户的礼品券】提前收款 +${proj.earlyPaidAmount}万（注意：若原工期 ${proj.durationMonths} 月到期仍未完工，将全额扣回！）`,
                                `🎟️ Early Payment Collected via [Key Account Gift Voucher]: +${formatMoney(proj.earlyPaidAmount, 'en')} (Warning: 100% clawed back if unfinished past M${proj.durationMonths} deadline!)`,
                              )}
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
                              const locItem = getBuffItemLocalized(item.id, lang);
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
                              const vendorAlreadyApplied =
                                item.id === 'VENDOR_COUPON' &&
                                !active &&
                                Boolean(proj.vendorCouponApplied);
                              const vipClawedBack =
                                item.id === 'VIP_GIFT_VOUCHER' &&
                                !active &&
                                Boolean(proj.earlyPayClawbackTriggered);
                              const vipDeadlineInvalid =
                                item.id === 'VIP_GIFT_VOUCHER' &&
                                !active &&
                                !isVipVoucherDeadlineValid(
                                  proj,
                                  state.turn,
                                  state.maxTurns,
                                );
                              const vipBlocked =
                                alreadyEarlyPaid ||
                                vipClawedBack ||
                                vipDeadlineInvalid;
                              const vipLimitReached =
                                item.id === 'VIP_GIFT_VOUCHER' &&
                                state.vipGiftVoucherBoughtThisTurn;
                              const willRefundOnUndo =
                                wasBought ||
                                (item.id === 'VIP_GIFT_VOUCHER' &&
                                  owned >= MAX_BUFF_STACK &&
                                  state.vipGiftVoucherBoughtThisTurn);
                              const canUndoThis =
                                !active ||
                                item.id !== 'VIP_GIFT_VOUCHER' ||
                                !proj.earlyPaidAmount ||
                                roundMoney(
                                  metrics.cash +
                                    (willRefundOnUndo ? effPrice : 0) -
                                    proj.earlyPaidAmount,
                                ) >= 0;
                              const canUseFromBag =
                                owned > 0 &&
                                !vipBlocked &&
                                !vendorAlreadyApplied;
                              const canBuyNow =
                                !canUseFromBag &&
                                !vipBlocked &&
                                !vendorAlreadyApplied &&
                                !vipLimitReached &&
                                item.purchasable &&
                                !proj.purchasedBuffThisTurn &&
                                metrics.cash >= effPrice;

                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  disabled={
                                    active
                                      ? !canUndoThis
                                      : !canUseFromBag && !canBuyNow
                                  }
                                  onClick={() => {
                                    if (active) {
                                      if (!canUndoThis) return;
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
                                      {locItem.name}
                                    </span>
                                    {active ? (
                                      <span
                                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] text-white ${
                                          canUndoThis
                                            ? 'bg-[#9B2C2C]'
                                            : 'bg-[#8B7D6B]'
                                        }`}
                                      >
                                        {canUndoThis
                                          ? t('点此撤回', 'Undo')
                                          : t('余额不足退还', 'Locked')}
                                      </span>
                                    ) : (
                                      <Plus className="h-3 w-3 shrink-0" />
                                    )}
                                  </div>

                                  {/* 完整内联展示：代价、库存与正负增减益 */}
                                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[9px] font-black">
                                    <span className="rounded bg-[#322318]/10 px-1.5 py-0.5 text-[#322318]">
                                      {t(`库存 ${owned}/${MAX_BUFF_STACK}`, `Stock ${owned}/${MAX_BUFF_STACK}`)}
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
                                        ? !canUndoThis
                                          ? t('提前款已花出（不可撤回）', 'Early cash spent (locked)')
                                          : willRefundOnUndo
                                            ? t(
                                                `已现购 -${effPrice}万（撤回退款）`,
                                                `Bought -${formatMoney(effPrice, 'en')} (Refundable)`,
                                              )
                                            : t('已用库存（撤回退箱）', 'From Stock (Returnable)')
                                        : vendorAlreadyApplied
                                          ? t('本项目已享折扣', 'Already Discounted')
                                          : alreadyEarlyPaid
                                            ? t('本项目已提前收款', 'Already Pre-Paid')
                                            : vipClawedBack
                                              ? t('已违约不可再用', 'Clawed Back')
                                              : vipDeadlineInvalid
                                                ? proj.elapsedMonths >= proj.durationMonths
                                                  ? t('项目已逾期不可用', 'Already Overdue')
                                                  : t('原工期跨24月终局', 'Deadline > M24')
                                                : canUseFromBag
                                                  ? t('免费用库存', 'Use Stock (Free)')
                                                  : !item.purchasable
                                                    ? t('非卖品', 'Not For Sale')
                                                    : vipLimitReached
                                                      ? t('本月限购 1 张已用完', 'Monthly Limit (1) Used')
                                                      : proj.purchasedBuffThisTurn
                                                        ? t(
                                                            `需 ${effPrice}万(本月已购1款)`,
                                                            `${formatMoney(effPrice, 'en')} (1/mo limit)`,
                                                          )
                                                        : t(
                                                            `现买 -${effPrice}万`,
                                                            `Buy -${formatMoney(effPrice, 'en')}`,
                                                          )}
                                    </span>
                                  </div>

                                  <div className="mt-1 text-[9.5px] font-bold leading-snug text-[#1F5447]">
                                    ✦ {locItem.effectSummary}
                                  </div>
                                  {locItem.warningText && (
                                    <div className="mt-0.5 text-[9.5px] font-bold leading-snug text-[#9B2C2C]">
                                      {locItem.warningText}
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
          {t('锁定资源配置，进入【阶段 4：突发事件】', 'Lock Allocations → Phase 4: Events')}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
