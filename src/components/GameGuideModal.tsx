import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Cpu,
  Crown,
  Music,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  BUFF_ITEM_LIST,
  MAX_BUFF_STACK,
  PROJECT_SCALE_META,
  STAFF_ROLE_META,
} from '../data/buffItems';
import { EVENT_CARDS, MID_MONTH_TEMPLATES } from '../data/events';
import { PROJECT_TEMPLATES } from '../data/projects';
import {
  getBranchNodes,
  TECH_BRANCH_ORDER,
  TECH_NODES,
} from '../data/techTree';
import { FDE_TRAINING_COST, HR_REROLL_COST } from '../engine/gameReducer';
import { BGM_MOOD_META } from '../engine/audioEngine';
import { VICTORY_ENDINGS } from '../data/endings';
import { formatMoney, useLanguage } from '../i18n';
import type { EndingType } from '../types/game';
import {
  getBgmMoodLocalized,
  getBuffItemLocalized,
  getCompanyScaleLocalized,
  getStaffRoleLocalized,
  getTechBranchLocalized,
  getTechNodeLocalized,
  getVictoryEndingLocalized,
} from '../i18n/localize';

interface GameGuideModalProps {
  open: boolean;
  onClose: () => void;
}

type GuideTab = 'RULES' | 'PROJECTS' | 'STAFF' | 'ACTIONS' | 'ENDINGS' | 'TECH_TREE';

/**
 * 动态游戏说明手账：
 * 所有关键数值、公司档位、项目数、事件数、道具价格与结局说明均直接读取运行时配置，
 * 后续版本更新调整数值或扩充内容后，此说明书会自动同步！
 */
export const GameGuideModal: React.FC<GameGuideModalProps> = ({ open, onClose }) => {
  const { lang, isEn, t } = useLanguage();
  const [tab, setTab] = useState<GuideTab>('RULES');

  if (!open) return null;

  const hkEventCount = EVENT_CARDS.filter((e) => e.category === 'HK_SPECIAL').length;
  const seriesProjectCount = PROJECT_TEMPLATES.filter((p) => p.seriesTag).length;
  const regularEndings = Object.values(VICTORY_ENDINGS).filter((e) => !e.isHidden);
  const hiddenEndingCount = Object.values(VICTORY_ENDINGS).filter((e) => e.isHidden).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#231710]/70 p-3 backdrop-blur-xs sm:p-5">
      <div className="storybook-panel relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden">
        {/* 顶部深棕标题条 */}
        <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
          <div className="flex items-center gap-2.5">
            <span className="brass-icon-btn flex h-8 w-8 items-center justify-center">
              <BookOpen className="h-4 w-4 text-[#322318]" />
            </span>
            <div>
              <h2 className="font-storybook text-lg font-black tracking-wide">
                {t('《何以美好》经营手账 · 游戏说明', 'How Aethereal Works · Operations Handbook')}
              </h2>
              <p className="text-[11px] text-[#E6CFA3]">
                {isEn
                  ? `Synced live with current rules · ${PROJECT_TEMPLATES.length} Projects · ${EVENT_CARDS.length} Events · ${MID_MONTH_TEMPLATES.length} Mid-Month Vignettes · ${TECH_NODES.length} Talents · ${regularEndings.length}+${hiddenEndingCount} Endings`
                  : `实时同步当前版本规则 · ${PROJECT_TEMPLATES.length} 个项目 · ${EVENT_CARDS.length} 个突发事件 · ${MID_MONTH_TEMPLATES.length} 个月中插曲 · ${TECH_NODES.length} 项科技 · ${regularEndings.length}+${hiddenEndingCount} 种结局`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
            aria-label={t('关闭说明', 'Close Handbook')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 实体文件夹分页签 */}
        <div className="flex flex-wrap gap-1.5 border-b-2 border-[#322318] bg-[#EADBC0] px-4 pt-2.5">
          {(
            [
              { id: 'RULES', label: t('核心规则与胜负', 'Core Rules & Win/Loss'), icon: ShieldAlert },
              { id: 'PROJECTS', label: t('公司规模与项目', 'Scale & Projects'), icon: Briefcase },
              { id: 'STAFF', label: t('员工·管培生·FDE', 'Staff · Trainees · FDE'), icon: Users },
              { id: 'ACTIONS', label: t('道具与领导行动', 'Items & Exec Actions'), icon: Sparkles },
              { id: 'ENDINGS', label: t('评级·结局·BGM', 'Grades · Endings · BGM'), icon: Crown },
              { id: 'TECH_TREE', label: t('运营天赋', 'Ops Talents'), icon: Cpu },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 rounded-t-xl border-2 border-b-0 border-[#322318] px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? '-mb-[2px] bg-[#FAF3E0] text-[#322318]'
                    : 'bg-[#DFCCA8] text-[#5C4532] hover:bg-[#EFE2C8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 正文滚动区 */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAF3E0] p-5 text-sm text-[#322318]">
          {tab === 'RULES' && (
            <>
              <section className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
                <h3 className="font-storybook mb-2 text-base font-black text-[#322318]">
                  {t('🎯 游戏目标与单回合五阶段流转', '🎯 Objective & 5-Phase Monthly Cycle')}
                </h3>
                {isEn ? (
                  <p className="leading-relaxed text-[#4B3626]">
                    You have <strong>24 months (2 fiscal years)</strong> at the helm of a Hong Kong IT subsidiary (default name <strong>Aethereal</strong>, customisable at start) to balance Cash Flow, Group KPI, Audit Compliance, Team Morale, and Market Reputation. Every month progresses through 5 strict phases:
                  </p>
                ) : (
                  <p className="leading-relaxed text-[#4B3626]">
                    你将在 <strong>24 个月（2 个财年）</strong> 中执掌一家 IT 子公司（默认名 <strong>Aethereal</strong>，开局可自定义），平衡现金流、集团内部考核、审计合规、团队士气与市场口碑。每个月严格按以下 5 步推进：
                  </p>
                )}
                <ol className="mt-2.5 grid gap-2 sm:grid-cols-5">
                  {(isEn
                    ? [
                        ['1. Settlement', '30-day ticker + 4 monthly reports'],
                        ['2. HR & Hiring', 'Flip candidates / fire / train FDEs'],
                        ['3. Pipeline', '10-card blind draw + staffing & items'],
                        ['4. Events', '3-choice crisis (re-pickable before lock)'],
                        ['5. Exec Actions', 'Spend Boss HP & advance month'],
                      ]
                    : [
                        ['1. 月度结算', '30天流水动画 + 四大月报模块'],
                        ['2. 招聘人事', '翻牌招人 / 辞退 / FDE 培养'],
                        ['3. 商机与交付', '10 牌盲抽 + 员工/资金/道具调配'],
                        ['4. 突发事件', '三选一决策（确认前可自由改选）'],
                        ['5. 领导行动', '消耗精力执行管理动作并结转下月'],
                      ]
                  ).map(([title, desc]) => (
                    <li
                      key={title}
                      className="rounded-lg border border-[#322318]/40 bg-[#FAF3E0] p-2.5 text-xs"
                    >
                      <div className="font-black text-[#8B4A1B]">{title}</div>
                      <div className="mt-1 text-[11px] text-[#5C4532]">{desc}</div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="rounded-xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-4">
                <h3 className="font-storybook mb-2 text-base font-black text-[#8C1D18]">
                  {t('⚠️ 三大出局红线（触发任一立即结束）', '⚠️ Three Instant-Elimination Red Lines')}
                </h3>
                {isEn ? (
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#54211D]">
                    <li>• <strong>Cash Flow Bankruptcy</strong>: Cash on hand stays <strong>below HK$0 for 3 consecutive months</strong>.</li>
                    <li>• <strong>Audit Meltdown</strong>: Audit Compliance stays <strong>below 20 / 100 for 2 consecutive months</strong>, triggering an immediate operational freeze.</li>
                    <li>• <strong>Annual KPI Dismissal</strong>: At fiscal year-end (Month 12 / 24), Group KPI <strong>&lt; 60</strong> (lowered to <strong>40</strong> with Shadow Merchant&apos;s [Off-Book Capital Pool Arbitrage]) means immediate sacking (failing Month 24 still counts as elimination). After clearing FY1, Group KPI resets to <strong>60</strong> at the start of FY2.</li>
                    <li>• <strong>Overwork Hospitalization</strong>: Dropping Boss HP <strong>below 0</strong> sends you straight to A&amp;E for <strong>HK$10K–HK$30K</strong> in medical bills (no KPI penalty), forfeits remaining AP this turn, and discharges you at strictly <strong>45 HP</strong> (no passive regen) with <strong>-1 Executive AP next month</strong>!</li>
                  </ul>
                ) : (
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#54211D]">
                    <li>• <strong>资金链断裂破产</strong>：账面现金 <strong>连续 3 个回合 &lt; 0 万</strong>。</li>
                    <li>• <strong>审计熔断出局</strong>：审计合规值 <strong>连续 2 个回合不满 20 / 100</strong>，触发停业调查。</li>
                    <li>• <strong>年度考核免职</strong>：每年 12 月末（第 12 / 24 月）内部考核分 <strong>&lt; 60 分</strong>（解锁暗黑商人【体外资金池套利】后降至 <strong>40 分</strong>）即刻免职出局（第 24 月不达标亦不算通关）；第 1 财年过关后，第 2 财年开始时内部考核分重置为初始值 <strong>60 分</strong>。</li>
                    <li>• <strong>过劳送医警告</strong>：领导精力 <strong>&lt; 0</strong> 时立刻送医救治，支付 <strong>1–3 万元医药费</strong>（不扣考核分）并作废当回合剩余行动点；下月出院严格恢复至 <strong>45 HP</strong>（不叠加自然回血），且因休养<strong>可用领导行动次数 -1</strong>！</li>
                  </ul>
                )}
              </section>

              <section className="rounded-xl border-2 border-[#322318]/60 bg-[#FAF3E0] p-4">
                <h3 className="font-storybook mb-2 text-base font-black">
                  {t('🏙️ 突发事件与香港特色机制', '🏙️ Random Events & Hong Kong Flavour')}
                </h3>
                {isEn ? (
                  <p className="text-xs leading-relaxed text-[#4B3626]">
                    Features <strong>{EVENT_CARDS.length} handcrafted random events</strong> (<strong>zero repeats within a 24-month run</strong>, including <strong>{hkEventCount} Hong Kong corporate &amp; civic specials</strong> plus upside windfalls) and <strong>{MID_MONTH_TEMPLATES.length} rolling 30-day mid-month vignettes</strong>. Event cash swings scale automatically with company tier (Tier 1: 1.0x / Tier 2: 1.4x / Tier 3: 1.8x). Passing quarterly or annual spot audits with zero buried risks awards <strong>+5 Compliance</strong>!
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-[#4B3626]">
                    当前内置 <strong>{EVENT_CARDS.length} 个突发事件</strong>（<strong>单局 24 回合绝不重复</strong>，含 <strong>{hkEventCount} 个香港商政与民生特色事件</strong>与正向红利事件），以及 <strong>{MID_MONTH_TEMPLATES.length} 个月结 30 天滚动随机插曲</strong>。事件涉及的金钱增减会随公司规模自动放大（1 档 1.0x / 2 档 1.4x / 3 档 1.8x）；季度/年度零隐患通过抽查可获 <strong>合规值 +5</strong> 奖励！
                  </p>
                )}
              </section>
            </>
          )}

          {tab === 'PROJECTS' && (
            <>
              <section className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
                <h3 className="font-storybook mb-2 text-base font-black">
                  {t('🏢 三档公司规模扩容（升级触发花篮庆典）', '🏢 3-Tier Company Expansion (Flower-Stand Celebration on Upgrade)')}
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {([1, 2, 3] as const).map((tier) => {
                    const cfg = getCompanyScaleLocalized(tier, lang);
                    return (
                      <div
                        key={tier}
                        className="rounded-lg border-2 border-[#322318] bg-[#FAF3E0] p-3 text-xs"
                      >
                        <div className="font-black text-[#8B4A1B]">{cfg.label}</div>
                        <div className="mt-1 space-y-0.5 text-[#4B3626]">
                          <div>• {t('员工上限：', 'Headcount Cap: ')}<strong>{cfg.maxHeadcount}{t(' 人', ' staff')}</strong></div>
                          <div>• {t('并行项目上限：', 'Max Active Projects: ')}<strong>{cfg.maxActiveProjects}{t(' 个', '')}</strong></div>
                          <div>• {t('商机盲翻配额：', 'Blind-Flip Quota: ')}<strong>{isEn ? `${cfg.projectFlipQuota} of 10 cards` : `10 选 ${cfg.projectFlipQuota} 张`}</strong></div>
                          <div>• {t('事件金额倍率：', 'Event Cash Multiplier: ')}<strong>{cfg.eventMoneyMultiplier}x</strong></div>
                        </div>
                        <div className="mt-1.5 text-[11px] text-[#7A614A]">{cfg.requirementText}</div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-xl border-2 border-[#322318]/70 bg-[#FAF3E0] p-4 space-y-2 text-xs leading-relaxed">
                <h3 className="font-storybook text-base font-black">
                  {isEn
                    ? `📋 Blind Draw, Bidding & Delivery Rules (${PROJECT_TEMPLATES.length} Templates, ${seriesProjectCount} Multi-Phase Series)`
                    : `📋 商机盲抽、竞标与交付规则（共 ${PROJECT_TEMPLATES.length} 个模板，含 ${seriesProjectCount} 个系列连贯单）`}
                </h3>
                {isEn ? (
                  <>
                    <p>
                      • <strong>10-Card Blind Draw</strong>: 10 face-down contracts are dealt each month. Depending on company tier, flip 3 / 4 / 5 cards and decide whether to bid. Even high-reputation firms can still draw nimble small deals.
                    </p>
                    <p>
                      • <strong>Reputation Unlocks</strong>: Small deals open by default; Medium requires Reputation ≥ {PROJECT_SCALE_META.MEDIUM.unlockReputation}; Large ≥ {PROJECT_SCALE_META.LARGE.unlockReputation}; Mega ≥ {PROJECT_SCALE_META.MEGA.unlockReputation}. Phase II / III series deals only appear after the prior phase is accepted!
                    </p>
                    <p>
                      • <strong>Internal vs. Gov / Enterprise Deals</strong>: [Internal KPI] deals grant hefty Group KPI on acceptance (+10–15, <strong>capped at +15 per project</strong>), while external [Government] and [Enterprise] deals also add <strong>+2–3 KPI</strong> (Grey-Market Devil cards grant zero four-stat bonuses). <strong>Accepting any project below its compliance threshold deducts 5 Compliance</strong> (and triggers a KPI hit unless shielded by [Party Secretary&apos;s Counsel]). <strong>Gov deals</strong> pay +28% more, always require bidding (30% floor), demand Compliance ≥ 50, lock staff next month, and pay <strong>90% on delivery (10% retention paid 3 months later)</strong>; <strong>Enterprise deals</strong> are looser but carry a <strong>35% chance of 1–3 month payment delay</strong>.
                    </p>
                    <p>
                      • <strong>Progress &amp; Funding</strong>: <strong>In-House R&amp;D</strong> has steeper core-role power bars (120/slot vs. 100/slot for Outsourced) and tighter margins. Role-matched staff are marked with an <strong>*</strong> asterisk during assignment; cross-role fill-ins work at <strong>40%</strong> efficiency, and over-staffing adds <strong>20%</strong> marginal boost (pure manpower speed-up caps at 1.7x). In-House &quot;Burn Cash&quot; spends 10% profit (+10% progress); &quot;Cut Corners&quot; saves 12% profit (-10% progress, +15% risk). AI Boost &amp; Overtime scale by project tier (Small 50% / Medium 75% / Large 100%); <strong>Staff-Augmentation deals forbid all items</strong>; assigned items can be recalled before advancing phases.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      • <strong>10 牌盲选</strong>：每月发牌 10 张扣置合同，按公司规模可翻开 3/4/5 张并决定是否投标。即便高口碑大公司仍有机会刷到灵活小单。
                    </p>
                    <p>
                      • <strong>口碑解锁门槛</strong>：小单默认开放；中单需口碑 ≥ {PROJECT_SCALE_META.MEDIUM.unlockReputation}；大单需 ≥ {PROJECT_SCALE_META.LARGE.unlockReputation}；超级大单需 ≥ {PROJECT_SCALE_META.MEGA.unlockReputation}。部分系列二期/三期项目须先验收上一期后才会刷新！
                    </p>
                    <p>
                      • <strong>内部单 vs 外部政府单 / 企业单</strong>：【内部考核单】验收大幅增加内部考核分（+10–15，<strong>单项目考核增量上限 15</strong>），外部【政府单】与【企业单】验收也可增加 <strong>+2–3 考核分</strong>（黑灰产恶魔卡不增任何四维）。<strong>所有项目合规未达标验收均会扣减合规值 5</strong>（并触发考核扣减，使用【书记的规劝】可完全豁免考核扣减）。<strong>政府单</strong>合同额更高（+28%），全规模必竞标（保底 30%）、要求合规 ≥ 50、次月锁死人手，且<strong>完工先回款九成（余下一成 3 个月后支付）</strong>；<strong>企业单</strong>限制宽松但有 <strong>35% 概率延期 1–3 月回款</strong>。
                    </p>
                    <p>
                      • <strong>进度与资金规则</strong>：<strong>自研项目</strong>核心岗位战力门槛更高（120/槽，外包管理 100/槽），利润率亦回归精打细算；项目配人时所属职业为所需职业的人员旁会标注 <strong>*</strong> 星号；跨岗顶班效率按 <strong>40%</strong> 算，满编后超编支援按 <strong>20%</strong> 边际增长（纯人力并发提速上限 1.7x）。自研「砸钱加速」花利润 10%（进度 +10%）；「抠门省钱」省利润 12%（进度 -10%，15% 隐患）。AI 提效与加班命令按项目规模浮动定价（小单 5 折 / 中单 7.5 折 / 大单原价）；<strong>人力外包类严禁使用道具</strong>；项目道具在锁定进下阶段前均可撤回。
                    </p>
                  </>
                )}
              </section>
            </>
          )}

          {tab === 'STAFF' && (
            <>
              <section className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
                <h3 className="font-storybook mb-2 text-base font-black">
                  {t('👥 七大专业岗位与初始元老', '👥 7 Specialist Roles & Founding Core')}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(Object.keys(STAFF_ROLE_META) as (keyof typeof STAFF_ROLE_META)[]).map(
                    (role) => {
                      const m = getStaffRoleLocalized(role, lang);
                      return (
                        <div
                          key={role}
                          className="flex items-start gap-2 rounded-lg border border-[#322318]/40 bg-[#FAF3E0] p-2.5 text-xs"
                        >
                          <span
                            className={`shrink-0 rounded-full border border-[#322318] px-2 py-0.5 text-[11px] font-black ${m.badgeClass}`}
                          >
                            {m.label}
                          </span>
                          <span className="text-[#4B3626]">{m.coreDuty}</span>
                        </div>
                      );
                    },
                  )}
                </div>
                {isEn ? (
                  <p className="mt-2.5 text-xs text-[#5C4532]">
                    • You start with 5 founding veterans: <strong>Peter (Project Mgmt), CoCo (Client Relations), Leona (Finance &amp; Procurement), Rona (Solutions &amp; R&amp;D), and William (ELV Engineering)</strong>, Efficiency 110–130 (monthly pay = Efficiency × HK$300), all unlocking FDE potential after 9 months. <strong>Founding veterans never resign unless Morale hits 0, though output halves below 20 Morale; firing a founder tanks team Morale by 18–22 points. Idle staff no longer grant passive stat changes or auto-clear risks.</strong>
                  </p>
                ) : (
                  <p className="mt-2.5 text-xs text-[#5C4532]">
                    • 开局自带五名元老：<strong>Peter（项目管理）、CoCo（客户关系）、Leona（财务招采）、Rona（方案研发）、William（弱电工程）</strong>，能力 110–130（月薪 = 效率 × 0.03 万），均在入职 9 个月后解锁 FDE 潜质。<strong>初始五位元老在士气归零前绝不离职，但士气跌破 20 后输出效率减半；辞退创始元老将严重打击军心（士气暴跌 18–22 点）；空闲人员不再产生任何维度加减或自动清隐患。</strong>
                  </p>
                )}
              </section>

              <section className="rounded-xl border-2 border-[#322318]/70 bg-[#FAF3E0] p-4 space-y-1.5 text-xs leading-relaxed">
                <h3 className="font-storybook text-base font-black">
                  {t('🎓 管培生、FDE 调薪与职场动态', '🎓 Trainees, FDE Raises & Office Dynamics')}
                </h3>
                {isEn ? (
                  <>
                    <p>• <strong>Stat Caps &amp; Management Trainees</strong>: Non-FDE staff cap at <strong>130</strong> Efficiency; FDEs cap at <strong>150</strong>. <strong>Trainees</strong> cost pennies yet satisfy hard role gates—after completing <strong>3 accepted projects</strong>, you can confirm conversion in the monthly HR report (approving grants <strong>+35</strong> Efficiency and <strong>+15%</strong> pay, or keep them as trainees).</p>
                    <p>• <strong>Executive Headhunting &amp; FDE Training</strong>: Headhunting costs <strong>{formatMoney(HR_REROLL_COST, lang)}</strong> (deals 3 elite candidates, 100% filtering out Trainees and slackers, guaranteeing Regular/Core/Ace tiers with boosted FDE odds). FDE Training costs <strong>{formatMoney(FDE_TRAINING_COST, lang)}</strong> (3 months to graduate, +2 Morale). After <strong>6 months</strong>, FDEs request at least a +20% raise: approving locks in 6 months of loyalty (+2 Morale); rejecting carries a 30–40% quit risk (two straight rejections guarantee resignation).</p>
                    <p>• <strong>Office Drama &amp; Year-End Bonus</strong>: After 3 months tenure, staff may start gossiping (<strong>-2</strong> Morale/mo each), coasting, taking sick leave, or hitting the 0.1% Mark Six jackpot to quit on the spot. Paying zero bonus in Month 12 drops Morale by <strong>-25</strong>. <strong>At ≥ 90 Morale, the team is 100% immune to poaching and voluntary quits (except winning the lottery)!</strong></p>
                  </>
                ) : (
                  <>
                    <p>• <strong>能力上限与管培生</strong>：非 FDE 员工初始能力上限 <strong>130</strong>，FDE 能力上限 <strong>150</strong>。<strong>管培生</strong>月薪极低但可顶硬门槛，参加完 <strong>3 个验收项目</strong> 后可在月报人力模块手动确认是否转正（批准则能力 <strong>+35</strong>、月薪 <strong>+15%</strong>，也可选择不转正维持现状）。</p>
                    <p>• <strong>高阶猎头专场与 FDE 培养</strong>：高阶猎头专场 <strong>{HR_REROLL_COST} 万</strong>（直发 3 张精锐牌，100% 过滤管培生与摸鱼新人，必出正式/骨干/王牌并提升 FDE 率）；FDE 培养 <strong>{FDE_TRAINING_COST} 万</strong>（3 回合毕业，士气 +2）。FDE 满 <strong>6 个月</strong> 会在月报提出至少 +20% 加薪：同意后 6 个月稳定且士气 <strong>+2</strong>；拒绝有 30–40% 离职（连续两次拒绝必离职）。</p>
                    <p>• <strong>员工动态与年终奖</strong>：入职满 3 个月有小概率触发传闲话（每人每月士气 <strong>-2</strong>）、怠工摸鱼、病假及 0.1% 中六合彩裸辞；12 月末若不发年终奖将导致士气 <strong>-25</strong>。<strong>全员士气 ≥ 90 时免疫一切挖角与离职（仅中六合彩除外）！</strong></p>
                  </>
                )}
              </section>
            </>
          )}

          {tab === 'ACTIONS' && (
            <>
              <section className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
                <h3 className="font-storybook mb-2 text-base font-black">
                  {isEn
                    ? `🧰 Company Item Vault (Max ${MAX_BUFF_STACK} per type, 1 buy/project/mo)`
                    : `🧰 公司道具箱（同类库存上限 ${MAX_BUFF_STACK}，每项目每月限购 1 款）`}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {BUFF_ITEM_LIST.map((rawItem) => {
                    const item = getBuffItemLocalized(rawItem.id, lang);
                    return (
                      <div
                        key={item.id}
                        className="rounded-lg border border-[#322318]/40 bg-[#FAF3E0] p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-black">
                          <span>{item.name}</span>
                          <span className="text-[#B45309]">
                            {!item.purchasable
                              ? t('非卖品', 'Not for Sale')
                              : item.id === 'TEMP_TEAM_PERMIT'
                                ? t('预计利润20%', '20% Est. Profit')
                                : formatMoney(item.price, lang)}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-[#4B3626]">{item.effectSummary}</div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-xl border-2 border-[#322318]/70 bg-[#FAF3E0] p-4 space-y-1.5 text-xs leading-relaxed">
                <h3 className="font-storybook text-base font-black">
                  {t('🧭 领导行动台（常规每回合 2 次，锻炼身体后下月 3 次）', '🧭 Executive Action Desk (2 AP/mo; 3 AP next month after Workout)')}
                </h3>
                {isEn ? (
                  <>
                    <p>• <strong>Personal Firefight</strong>: -30 HP, +10% progress on a chosen project and bypasses hard role gates this month.</p>
                    <p>• <strong>Talent Scouting</strong>: -15 HP, expands next month&apos;s recruiting pool to 3 cards with boosted FDE odds (not guaranteed).</p>
                    <p>• <strong>Client Hospitality</strong>: -{formatMoney(5, 'en')} (<strong>0 HP</strong>), earns a Discount Voucher and lowers vendor slacking; small chance to escalate into a Happy Valley / KTV blowout ({formatMoney(10, 'en')} total, only -1 to -5 Compliance, 0 Reputation loss, 100% vendor-slack immunity and -5% outsourcing cost next month).</p>
                    <p>• <strong>Beg for Funds</strong>: -15 HP, raises up to {formatMoney(50, 'en')} in emergency cash scaling with Reputation.</p>
                    <p>• <strong>Corporate PR</strong>: -20 HP, boosts Market Reputation by +3 to +6.</p>
                    <p>• <strong>Rest &amp; Recharge</strong>: Recovers <strong>+50 HP</strong> and <strong>+1–3 Morale</strong> (15% chance to turn into a full-team dinner costing {formatMoney(2, 'en')} for +10 Morale).</p>
                    <p>• <strong>HQ Alignment Meeting</strong>: -30 HP, +10 Compliance, +5 Group KPI, 10% chance of an HQ cash injection (up to {formatMoney(50, 'en')}).</p>
                    <p>• <strong>High-Seas Casino Cruise</strong>: Requires Cash &gt; {formatMoney(50, 'en')}, -10 HP, -5 Compliance (base odds: 0.5% 100x / 12% 2x / 28% break-even / 59.5% bust; Super Leader L5B upgrades to Blackjack; Shadow Merchant L6 unlocks {formatMoney(50, 'en')}/{formatMoney(100, 'en')}/{formatMoney(200, 'en')} 10-pull).</p>
                    <p>• <strong>Hit the Gym</strong>: -30 HP, permanently raises Max HP by +5 and grants 3 Executive AP next month!</p>
                  </>
                ) : (
                  <>
                    <p>• <strong>亲自下场救火</strong>：-30 HP，指定项目进度 +10% 并无视本月硬门槛。</p>
                    <p>• <strong>市场寻才挖角</strong>：-15 HP，下月招聘增至 3 张并提高 FDE 出现率（不保证必出）。</p>
                    <p>• <strong>商务接待</strong>：-5万（<strong>不消耗 HP</strong>），得折扣券并降梦游；小概率升级为 KTV/跑马地狂欢（共花 10万、仅降 1–5 合规、不扣口碑，下月 100% 免疫伙伴梦游且外包成本 -5%）。</p>
                    <p>• <strong>出去化缘</strong>：-15 HP，随口碑增长最多可化缘 50 万现金。</p>
                    <p>• <strong>企业宣传</strong>：-20 HP，提升 3–6 点市场口碑。</p>
                    <p>• <strong>休息回血</strong>：回 <strong>+50 HP</strong> 并额外恢复 <strong>1–3 团队士气</strong>（15% 概率变全员聚餐团建，花 2 万、士气 +10）。</p>
                    <p>• <strong>母公司开会疏通</strong>：-30 HP，合规 +10、考核 +5，10% 概率获得母公司注资（最高 50 万）。</p>
                    <p>• <strong>挪用公款进入公海赌博</strong>：需现金 &gt;50万，-10 HP、合规 -5（常规 0.5% 百倍 / 12% 翻倍 / 28% 保本 / 59.5% 血本无归；超人领袖 L5B 升级 21 点对决，暗黑商人 L6 解锁 50/100/200 万十连抽）。</p>
                    <p>• <strong>锻炼身体</strong>：-30 HP，永久提升精力上限 +5 且下月领导行动增至 3 次！</p>
                  </>
                )}
              </section>
            </>
          )}

          {tab === 'ENDINGS' && (
            <>
              <section className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-4">
                <h3 className="font-storybook mb-2 text-base font-black">
                  {t('🏆 24 个月双维度评级与 9 种手绘结局', '🏆 24-Month Dual-Axis Grades & 9 Illustrated Endings')}
                </h3>
                {isEn ? (
                  <p className="mb-2.5 text-xs text-[#4B3626]">
                    Survive all 24 months to receive full 24-month trend charts, financial &amp; HR statements, and dual grades: <strong>Management Grade (non-financial: S requires min ≥85 across KPI/Compliance/Morale/Reputation and avg ≥90; Tiers: S/A High, B Mid, C/D Low)</strong> and <strong>Financial Grade (Cash + Pending Receivables: S &gt; HK$22M / A &gt; HK$16M / B &gt; HK$11M / C &gt; HK$6.5M / D ≤ HK$6.5M; Tiers: S High, A/B Mid, C/D Low)</strong>. Their 3×3 matrix unlocks 9 main illustrated endings (plus secret hidden endings):
                  </p>
                ) : (
                  <p className="mb-2.5 text-xs text-[#4B3626]">
                    成功存活满 24 个月后，系统将绘制 24 个月全指标变化折线图并呈上整体财务报表与人事报表，按高标准给出 <strong>运营管理评价（非财务维度：S 级需考核/合规/士气/口碑四项最低 ≥85 且均分 ≥90；档位：S/A 高、B 中、C/D 低）</strong> 与 <strong>盈利财务评价（考核期末现金 + 待收应收账款总流动资产：S&gt;2200万 / A&gt;1600万 / B&gt;1100万 / C&gt;650万 / D≤650万；档位：S 高、A/B 中、C/D 低）</strong> 及专属幽默评语，两者组合解锁 9 种常规手绘结局（另有特殊条件触发的神秘隐藏结局等你探索）：
                  </p>
                )}
                <div className="grid gap-2 sm:grid-cols-3">
                  {regularEndings.map((rawEnd) => {
                    const end = getVictoryEndingLocalized(
                      rawEnd.type as Exclude<
                        EndingType,
                        'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'
                      >,
                      lang,
                    );
                    return (
                      <div
                        key={end.type}
                        className="rounded-lg border border-[#322318]/40 bg-[#FAF3E0] p-2.5 text-xs"
                      >
                        <div className="font-black text-[#322318]">{end.title}</div>
                        <div className="mt-0.5 text-[11px] text-[#7A614A]">{end.subtitle}</div>
                      </div>
                    );
                  })}
                </div>
                {isEn ? (
                  <div className="mt-2.5 rounded-lg border-2 border-dashed border-[#8B2635]/60 bg-[#FDF2EE] px-3 py-2 text-xs text-[#6B2028]">
                    <strong>🕵️ {hiddenEndingCount} Secret Hidden Endings &amp; 30 Achievements</strong>: Meeting special hidden conditions at Month 24 (Sweatshop Empire / Shadow Conglomerate / Revolving Door) unlocks and displays the hidden ending <strong>alongside</strong> your regular ending! Plus <strong>30 career achievements</strong> (including the Platinum &quot;How Aethereal Works&quot; medal) tracked permanently in [Collections → Achievements].
                  </div>
                ) : (
                  <div className="mt-2.5 rounded-lg border-2 border-dashed border-[#8B2635]/60 bg-[#FDF2EE] px-3 py-2 text-xs text-[#6B2028]">
                    <strong>🕵️ 神秘隐藏结局 ×{hiddenEndingCount} & 荣誉成就 ×30</strong>：24 个月通关时若同时满足特殊隐藏条件（血汗工厂 / 黑暗企业 / 人来人往），将与常规评价结局<strong>同时展示并双双收录</strong>；此外全流程内置 <strong>30 项职场勋章成就</strong>（含白金全成就「何以美好」），达成即时弹窗庆贺并永久收录至首页【内容收藏 → 成就收藏】！
                  </div>
                )}
              </section>

              <section className="rounded-xl border-2 border-[#322318]/70 bg-[#FAF3E0] p-4">
                <h3 className="font-storybook mb-2 flex items-center gap-1.5 text-base font-black">
                  <Music className="h-4 w-4 text-[#B45309]" /> {t('6 首情景自适应 BGM 与音效', '6 Adaptive BGM Tracks & Sound Effects')}
                </h3>
                <div className="grid gap-2 sm:grid-cols-3 text-xs">
                  {(Object.keys(BGM_MOOD_META) as (keyof typeof BGM_MOOD_META)[]).map(
                    (mood) => {
                      const m = getBgmMoodLocalized(mood, lang);
                      return (
                        <div
                          key={mood}
                          className="rounded-lg border border-[#322318]/30 bg-[#F5EAD2] px-3 py-2"
                        >
                          <div className="font-black" style={{ color: m.color }}>
                            ♪ {m.label}
                          </div>
                          <div className="text-[11px] text-[#5C4532]">
                            {t('触发情景：', 'Trigger: ')}{m.subtitle}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </section>
            </>
          )}

          {tab === 'TECH_TREE' && (
            <div className="space-y-4">
              <section className="rounded-xl border-2 border-[#322318] bg-[#F5EAD2] p-4 text-xs leading-relaxed text-[#4B3626]">
                <h3 className="font-storybook mb-1.5 text-base font-black text-[#322318]">
                  {isEn
                    ? `✨ Enterprise Ops Talents (Talent Mode Only · 3 Branches × 10 Nodes = ${TECH_NODES.length} Talents)`
                    : `✨ 企业运营天赋（正常模式无此系统 · 天赋模式 3 大路线 × 10 节点 = ${TECH_NODES.length} 项）`}
                </h3>
                {isEn ? (
                  <>
                    <p>
                      • <strong>Dual Modes &amp; Monthly Confirmation</strong>: Choose <strong>Normal Mode</strong> (no talents) or <strong>Talent Mode</strong> (lock into Shadow Merchant, Ops Master, or Super Leader). In Talent Mode, each month opens an <strong>[Ops Talent Review]</strong> step before HR where you manually confirm ongoing research or start a new node (never auto-researched; 1 active node at a time, +1 month per settlement).
                    </p>
                    <p className="mt-1">
                      • <strong>24-Month Power Curve</strong>: L1 Intro (1 mo) → L2–L3 Dual Lanes (1 mo each) → L4–L5 Advanced Dual Lanes (2 mo each). Rushing one lane takes <strong>7 months</strong>, maxing both lanes takes <strong>13 months</strong>, and <strong>L6 Ultimate</strong> unlocks once both lanes are complete (~<strong>Month 15–16</strong>), leaving 8 full months to flex your capstone build!
                    </p>
                    <p className="mt-1 text-[#8B2635]">
                      • <strong>Talent Mode Modifiers</strong>: Negative stat hits from random events are <strong>+35%</strong> harsher, Outsourced profit is <strong>+10%</strong>, and In-House contract value is <strong>-12%</strong> (but grants <strong>+1 extra Reputation</strong> on acceptance)—demanding sharper buildcraft!
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      • <strong>双模式与每月天赋确认</strong>：开局可选择<strong>正常模式</strong>（无运营天赋）或<strong>天赋模式</strong>（从「暗黑商人 / 运营大师 / 超人领袖」三选一锁定）。天赋模式下，<strong>每月人事招聘前都会进入独立的【运营天赋确认】阶段</strong>，由您手动确认当前研发中的天赋或点击开启新天赋（系统绝不会自动研发，每次限研 1 项，月结推进 1 个月）。
                    </p>
                    <p className="mt-1">
                      • <strong>黄金 24 月成长节奏</strong>：L1 启蒙（1月）→ L2–L3 前中阶双轨（每项仅 1 月）→ L4–L5 高阶双轨（每项 2 月）。单轨冲到终极前一层仅需 <strong>7 个月</strong>，双轨点满仅 <strong>13 个月</strong>；<strong>L6 终极奥义</strong>需左右双轨同时点满方可修炼，约在 <strong>第 15–16 个月</strong> 大成，留足 8 个月爽玩终极流派！
                    </p>
                    <p className="mt-1 text-[#8B2635]">
                      • <strong>天赋模式专属环境修正</strong>：突发事件的维度负向扣减力度加重（+35%），外包类项目利润 <strong>+10%</strong>，自研类项目合同金额 <strong>-12%</strong>（但验收额外 <strong>+1 口碑</strong>），更考验流派构筑与运营取舍！
                    </p>
                  </>
                )}
              </section>

              {TECH_BRANCH_ORDER.map((bId) => {
                const meta = getTechBranchLocalized(bId, lang);
                const bNodes = getBranchNodes(bId);
                return (
                  <section
                    key={bId}
                    className="rounded-xl border-2 border-[#322318] bg-white/95 p-4"
                  >
                    <div
                      className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#322318] p-2.5 text-[#FAF3E0] ${meta.accentBg}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={meta.artwork}
                          alt={meta.name}
                          className="h-10 w-18 rounded border border-amber-200/45 object-cover"
                        />
                        <div className="font-storybook text-sm font-black">
                          {meta.icon} {meta.name} · {meta.subtitle}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-amber-200">
                        {isEn
                          ? `Left: ${meta.leftLaneName} | Right: ${meta.rightLaneName}`
                          : `左轨：${meta.leftLaneName} ｜ 右轨：${meta.rightLaneName}`}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {bNodes.map((rawNode) => {
                        const n = getTechNodeLocalized(rawNode, lang);
                        const laneTag =
                          n.lane === 'LEFT'
                            ? t('左', ' Left')
                            : n.lane === 'RIGHT'
                              ? t('右', ' Right')
                              : n.tier === 6
                                ? t('终极', ' Ultimate')
                                : t('启蒙', ' Intro');
                        return (
                          <div
                            key={n.id}
                            className={`rounded-lg border p-2.5 text-xs ${
                              n.tier === 1 || n.tier === 6
                                ? 'border-[#8A5410] bg-[#FFF8E6] sm:col-span-2'
                                : 'border-[#322318]/30 bg-[#FAF3E0]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 font-black text-[#322318]">
                              <span>
                                L{n.tier}
                                {laneTag} · {n.name}
                              </span>
                              <span className="text-[11px] text-[#8B4A1B]">
                                {n.durationMonths}{t('月', ' mo')} / {formatMoney(n.cost, lang)}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] font-medium text-[#4B3626]">
                              {n.effectSummary}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex justify-end border-t-2 border-[#322318] bg-[#EADBC0] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="victorian-primary-btn px-7 py-2 text-sm"
          >
            {t('合上手账，返回桌面', 'Close Handbook')}
          </button>
        </div>
      </div>
    </div>
  );
};
