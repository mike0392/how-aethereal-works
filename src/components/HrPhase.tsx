import {
  ArrowRight,
  Eye,
  GraduationCap,
  RefreshCw,
  Sparkles,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  COMPANY_SCALE_TIERS,
  STAFF_ROLE_META,
  STAFF_TIER_META,
} from '../data/buffItems';
import { calculateSeveranceCost } from '../data/staffPool';
import type { GameAction } from '../engine/gameReducer';
import type { GameState, Staff } from '../types/game';
import { ComicStamp, StaffComicAvatar } from './ComicVisuals';

interface HrPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export function HrPhase({ state, dispatch }: HrPhaseProps) {
  const {
    hrCandidates,
    hrRerolledThisTurn,
    headhuntBoostActive,
    staff,
    maxHeadcount,
    metrics,
    activeProjects,
    turn,
  } = state;

  const totalMonthlyPayroll = staff.reduce((sum, s) => sum + s.monthlySalary, 0);
  const projectNameById = new Map(activeProjects.map((p) => [p.id, p.name]));

  const hasUnrevealed = hrCandidates.some((c) => !c.revealed);

  const revealAll = () => {
    for (const c of hrCandidates) {
      if (!c.revealed) {
        dispatch({ type: 'REVEAL_CANDIDATE', candidateId: c.id });
      }
    }
  };

  const canTrainFde = (member: Staff) =>
    member.hasFdePotential &&
    ['DEV', 'SI_ENG', 'BD'].includes(member.role) &&
    member.status !== 'LOCKED_OUTSOURCING' &&
    member.status !== 'TRAINING_FDE';

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Zone A: Talent Card Flip Deck (2 Cards default, 3 with Headhunt) */}
      <div className="comic-box rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-zinc-900 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-octo-serif text-lg font-black tracking-wide sm:text-xl">
                🃏 阶段 2：人才招聘抽卡区（本月 {hrCandidates.length} 张牌）
              </h1>
              {headhuntBoostActive && (
                <span className="rounded border-2 border-zinc-900 fde-gold-card px-2 py-0.5 text-xs font-black text-zinc-950">
                  ★ 市场寻才加成：增至 3 张牌 + 高概率精英/SEC/FDE！
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs font-bold text-zinc-600">
              每月默认翻 2 张牌，签约费全面下调（≤ 1.5 倍月薪），辞退统一赔 1 个月工资并小幅扣士气（-3~5）。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasUnrevealed && (
              <button
                type="button"
                onClick={revealAll}
                className="comic-btn flex items-center gap-1.5 rounded bg-zinc-100 px-3 py-1.5 text-xs font-black text-zinc-900 hover:bg-zinc-200"
              >
                <Eye className="h-3.5 w-3.5" />
                一键全翻
              </button>
            )}
            <button
              type="button"
              disabled={hrRerolledThisTurn || metrics.cash < 5}
              onClick={() => dispatch({ type: 'REROLL_HR' })}
              className="comic-btn flex items-center gap-1.5 rounded bg-amber-200 px-3 py-1.5 text-xs font-black text-zinc-950 hover:bg-amber-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {hrRerolledThisTurn ? '本月已重抽' : '猎头重抽一次 (-5万)'}
            </button>
          </div>
        </div>

        {/* Flip Cards Grid */}
        <div
          className={`mx-auto mt-4 grid gap-4 sm:grid-cols-2 ${
            hrCandidates.length >= 3 ? 'lg:grid-cols-3' : 'max-w-3xl lg:grid-cols-2'
          }`}
        >
          {hrCandidates.map((cand) => {
            const roleMeta = STAFF_ROLE_META[cand.role];
            const tierMeta = STAFF_TIER_META[cand.tier];
            const isFde = cand.role === 'FDE';
            const canAfford = metrics.cash >= cand.signingFee;
            const hasSeat = staff.length < maxHeadcount;

            return (
              <div key={cand.id} className="flip-perspective h-[325px]">
                <div className={`flip-inner ${cand.revealed ? 'is-flipped' : ''}`}>
                  {/* Card Back */}
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'REVEAL_CANDIDATE', candidateId: cand.id })
                    }
                    className="flip-face card-back-pattern comic-box flex w-full cursor-pointer flex-col items-center justify-center rounded-xl p-5 text-center transition-transform hover:-translate-y-1"
                  >
                    <div className="rounded-lg border-2 border-amber-300/80 bg-[#0d1626]/90 px-4 py-3">
                      <div className="font-octo-latin text-[10px] font-black tracking-[0.2em] text-amber-300">
                        AETHEREAL TALENT DECK
                      </div>
                      <div className="font-octo-serif mt-1 text-lg font-black text-amber-50">
                        《何以美好》简历盲盒
                      </div>
                      <div className="mt-1 text-[11px] text-amber-100/70">
                        签约费 ≤ 1.5 倍月薪 · 淘金王牌或避坑水货
                      </div>
                      <div className="mt-2.5 inline-flex items-center gap-1 rounded bg-amber-300 px-2.5 py-1 text-xs font-black text-zinc-950">
                        <Eye className="h-3.5 w-3.5" />
                        点击翻开牌面
                      </div>
                    </div>
                  </button>

                  {/* Card Front */}
                  <div
                    className={`flip-face flip-face-back comic-box flex flex-col justify-between rounded-xl p-3.5 ${
                      isFde ? 'fde-gold-card' : 'bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <StaffComicAvatar role={cand.role} size={46} />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-black text-zinc-950">
                                {cand.name}
                              </span>
                              <span
                                className={`rounded border border-zinc-900 px-1.5 py-0.5 text-[10px] font-black ${tierMeta.badgeClass}`}
                              >
                                {tierMeta.label}
                              </span>
                              {isFde && (
                                <span className="rounded border border-zinc-900 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                                  SSR
                                </span>
                              )}
                            </div>
                            <span
                              className={`mt-1 inline-block rounded border border-zinc-900 px-1.5 py-0.5 text-[10px] font-black ${roleMeta.badgeClass}`}
                            >
                              {roleMeta.label}
                            </span>
                          </div>
                        </div>

                        {cand.hired && (
                          <ComicStamp text="已签约" tone="green" size="sm" animate />
                        )}
                      </div>

                      {/* Stats Grid */}
                      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded border border-zinc-900 bg-white/90 py-1">
                          <div className="text-[10px] font-bold text-zinc-500">月薪</div>
                          <div className="text-xs font-black text-zinc-950">
                            {cand.monthlySalary}万
                          </div>
                        </div>
                        <div className="rounded border border-zinc-900 bg-white/90 py-1">
                          <div className="text-[10px] font-bold text-zinc-500">签约费</div>
                          <div className="text-xs font-black text-rose-700">
                            {cand.signingFee}万
                          </div>
                        </div>
                        <div className="rounded border border-zinc-900 bg-white/90 py-1">
                          <div className="text-[10px] font-bold text-zinc-500">交付效率</div>
                          <div
                            className={`text-xs font-black ${
                              cand.efficiency >= 130
                                ? 'text-amber-700'
                                : cand.efficiency < 80
                                  ? 'text-rose-600'
                                  : 'text-blue-800'
                            }`}
                          >
                            {cand.efficiency}
                          </div>
                        </div>
                      </div>

                      {/* Trait */}
                      {cand.traits.map((t) => (
                        <div
                          key={t.name}
                          className="mt-2.5 rounded border border-zinc-900 bg-white/90 p-2"
                        >
                          <div className="text-[11px] font-black text-zinc-900">
                            🏷️ 词条：{t.name}
                          </div>
                          <div className="mt-0.5 text-[10px] font-medium text-zinc-600">
                            {t.description}
                          </div>
                        </div>
                      ))}

                      {cand.fdeSkill && (
                        <div className="mt-2 rounded border border-amber-900 bg-amber-100/95 px-2 py-1.5 text-[10px]">
                          <div className="flex items-center justify-between font-black text-amber-950">
                            <span>✦ 专属被动：{cand.fdeSkill.name}</span>
                            <span className="rounded bg-zinc-900 px-1 py-0.5 text-[9px] text-amber-300">
                              {cand.fdeSkill.badge}
                            </span>
                          </div>
                          <div className="mt-0.5 font-medium text-amber-950/90">
                            {cand.fdeSkill.description}
                          </div>
                        </div>
                      )}

                      {cand.hasFdePotential && (
                        <div className="mt-2 flex items-center gap-1 rounded border border-zinc-900 bg-amber-200 px-2 py-1 text-[11px] font-black text-amber-950">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          具备【FDE 潜力】：入职后可花 15万 3回合培养成金卡！
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={cand.hired || !canAfford || !hasSeat}
                      onClick={() =>
                        dispatch({ type: 'HIRE_CANDIDATE', candidateId: cand.id })
                      }
                      className={`comic-btn mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-black ${
                        cand.hired
                          ? 'bg-emerald-200 text-emerald-950'
                          : isFde
                            ? 'bg-zinc-900 text-amber-300'
                            : 'bg-emerald-400 text-zinc-950 hover:bg-emerald-500'
                      }`}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {cand.hired
                        ? '已入职花名册'
                        : !hasSeat
                          ? '工位已满'
                          : !canAfford
                            ? `现金不足（需 ${cand.signingFee}万）`
                            : `签约录用（付 ${cand.signingFee}万）`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Zone B: Active Staff Roster Management + 3-Tier Company Scale */}
      <div className="comic-box rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2d2319] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Users className="h-5 w-5 text-zinc-900" />
            <h2 className="font-octo-serif text-base font-black tracking-wide">
              在职花名册管理（{staff.length} / {maxHeadcount} 工位）
            </h2>
            <span className="rounded border border-amber-800 bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-950">
              🏢 {COMPANY_SCALE_TIERS[state.companyScaleTier].label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded border border-zinc-900 bg-rose-50 px-2.5 py-1 text-rose-900">
              本月预计发薪：{totalMonthlyPayroll.toFixed(1)} 万
            </span>
            <span className="text-zinc-600">
              解雇赔偿：1 个月工资 · 士气 -3~5
            </span>
          </div>
        </div>

        {/* 3-Tier Scale Progression Strip (12 -> 18 -> 25 max) */}
        <div className="mt-3 grid gap-2 rounded-lg border border-amber-800/35 bg-[#efe4cc]/70 p-2.5 text-[11px] sm:grid-cols-3">
          {([1, 2, 3] as const).map((tierNum) => {
            const info = COMPANY_SCALE_TIERS[tierNum];
            const reached = state.companyScaleTier >= tierNum;
            return (
              <div
                key={tierNum}
                className={`rounded border px-2.5 py-1.5 ${
                  reached
                    ? 'border-amber-800 bg-amber-100/90 text-zinc-950'
                    : 'border-zinc-400/60 bg-white/60 text-zinc-500'
                }`}
              >
                <div className="flex items-center justify-between font-black">
                  <span>{info.label}</span>
                  <span>{info.maxHeadcount} 人上限</span>
                </div>
                <div className="mt-0.5 text-[10px] font-medium">
                  {reached ? '✓ 已达成' : info.requirementText}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-1.5 text-[11px] font-bold text-zinc-600">
          💡 挂机被动：空闲 <strong>PMO</strong> 自动清隐患 +1考核 · 空闲 <strong>SEC</strong> +2合规 · 空闲 <strong>FIN(财务采购)</strong> +2合规，且在职即降低外包分包成本并提升大单竞标现金流加成！
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((m) => {
            const meta = STAFF_ROLE_META[m.role];
            const tierMeta = STAFF_TIER_META[m.tier];
            const isFde = m.role === 'FDE';
            const severance = calculateSeveranceCost(m, turn);
            const projName = m.assignedProjectId
              ? projectNameById.get(m.assignedProjectId)
              : null;

            return (
              <div
                key={m.id}
                className={`comic-box-sm flex flex-col justify-between rounded-lg p-3 ${
                  isFde ? 'fde-gold-card' : meta.cardBg
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StaffComicAvatar role={m.role} size={42} />
                      <div>
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-sm font-black text-zinc-950">
                            {m.name}
                          </span>
                          <span
                            className={`rounded border border-zinc-900 px-1 py-0.5 text-[10px] font-black ${meta.badgeClass}`}
                          >
                            {meta.shortLabel}
                          </span>
                          <span
                            className={`rounded border border-zinc-900 px-1 py-0.5 text-[9px] font-black ${tierMeta.badgeClass}`}
                          >
                            {tierMeta.label}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold text-zinc-700">
                          {m.monthlySalary}万/月 · 效率{' '}
                          <span
                            className={
                              m.efficiency >= 130
                                ? 'text-amber-800'
                                : m.efficiency < 80
                                  ? 'text-rose-700'
                                  : ''
                            }
                          >
                            {m.efficiency}
                          </span>
                          {m.status === 'TRAINING_FDE' ? ' (培养50%)' : ''}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded border border-zinc-900 px-1.5 py-0.5 text-[10px] font-black ${
                        m.status === 'IDLE'
                          ? 'bg-emerald-200 text-emerald-950'
                          : m.status === 'LOCKED_OUTSOURCING'
                            ? 'bg-amber-300 text-zinc-950'
                            : m.status === 'TRAINING_FDE'
                              ? 'bg-yellow-300 text-zinc-950'
                              : 'bg-blue-200 text-blue-950'
                      }`}
                    >
                      {m.status === 'IDLE'
                        ? '空闲待命'
                        : m.status === 'LOCKED_OUTSOURCING'
                          ? '驻场锁死'
                          : m.status === 'TRAINING_FDE'
                            ? `FDE培养 剩${m.fdeTrainingRemaining}月`
                            : '项目中'}
                    </span>
                  </div>

                  {projName && (
                    <div className="mt-2 truncate rounded bg-white/80 px-2 py-1 text-[11px] font-bold text-zinc-700">
                      📌 当前所在：《{projName}》
                    </div>
                  )}

                  {m.traits[0] && (
                    <div className="mt-1.5 text-[11px] font-medium text-zinc-700">
                      <strong>{m.traits[0].name}：</strong>
                      {m.traits[0].description}
                    </div>
                  )}

                  {m.fdeSkill && (
                    <div className="mt-2 rounded border border-amber-900/70 bg-white/85 px-2 py-1 text-[10px]">
                      <span className="font-black text-amber-900">
                        ✦ 专属被动【{m.fdeSkill.name}】：
                      </span>
                      <span className="font-medium text-zinc-700">
                        {m.fdeSkill.description}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-900/20 pt-2.5">
                  {canTrainFde(m) && (
                    <button
                      type="button"
                      disabled={metrics.cash < 15}
                      onClick={() =>
                        dispatch({ type: 'START_FDE_TRAINING', staffId: m.id })
                      }
                      className="comic-btn flex flex-1 items-center justify-center gap-1 rounded bg-amber-300 px-2 py-1.5 text-[11px] font-black text-zinc-950 hover:bg-amber-400"
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      培养 FDE (-15万)
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={m.status !== 'IDLE'}
                    onClick={() => dispatch({ type: 'FIRE_STAFF', staffId: m.id })}
                    className="comic-btn flex items-center justify-center gap-1 rounded bg-white px-2.5 py-1.5 text-[11px] font-black text-rose-700 hover:bg-rose-50"
                    title={
                      m.status !== 'IDLE'
                        ? '仅可辞退空闲员工（请先在项目阶段撤下；驻场锁死员工不可辞退）'
                        : `解雇补偿：1 个月工资 ${severance}万，全体士气随机 -3~5`
                    }
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                    辞退 (赔{severance}万, 士气-3~5)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => dispatch({ type: 'FINISH_HR_PHASE' })}
          className="comic-btn flex items-center gap-2 rounded-lg bg-amber-300 px-6 py-3 text-base font-black text-zinc-950 hover:bg-amber-400"
        >
          确认人事阵容，进入【阶段 3：项目运筹】
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
