import { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
  Eye,
  GraduationCap,
  Lock,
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
import { getTechModifiers } from '../data/techTree';
import { audioEngine } from '../engine/audioEngine';
import {
  HR_REROLL_COST,
  type GameAction,
} from '../engine/gameReducer';
import {
  getStaffEffectivePower,
  isStarterStaff,
} from '../engine/monthlySimulator';
import type { GameState, Staff, StaffRole } from '../types/game';
import { ComicStamp, StaffComicAvatar } from './ComicVisuals';

type RosterSortKey =
  | 'DEFAULT'
  | 'POWER_DESC'
  | 'SALARY_ASC'
  | 'SALARY_DESC'
  | 'IDLE_FIRST';

const ROSTER_ROLE_ORDER: ('ALL' | StaffRole)[] = [
  'ALL',
  'PMO',
  'BD',
  'FIN',
  'DEV',
  'SI_ENG',
  'SEC',
  'FDE',
];

interface HrPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export function HrPhase({ state, dispatch }: HrPhaseProps) {
  const [rosterRoleTab, setRosterRoleTab] = useState<'ALL' | StaffRole>('ALL');
  const [rosterSort, setRosterSort] = useState<RosterSortKey>('DEFAULT');
  const [idleOnly, setIdleOnly] = useState(false);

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

  const filteredSortedStaff = useMemo(() => {
    let list = staff;
    if (rosterRoleTab !== 'ALL') {
      list = list.filter((s) => s.role === rosterRoleTab);
    }
    if (idleOnly) {
      list = list.filter((s) => s.assignedProjectId === null);
    }
    if (rosterSort === 'DEFAULT') return list;
    return [...list].sort((a, b) => {
      if (rosterSort === 'POWER_DESC') {
        const diff =
          getStaffEffectivePower(b, metrics.morale) -
          getStaffEffectivePower(a, metrics.morale);
        return diff !== 0 ? diff : b.efficiency - a.efficiency;
      }
      if (rosterSort === 'SALARY_ASC') {
        return a.monthlySalary - b.monthlySalary;
      }
      if (rosterSort === 'SALARY_DESC') {
        return b.monthlySalary - a.monthlySalary;
      }
      // IDLE_FIRST
      const aIdle = a.assignedProjectId === null ? 0 : 1;
      const bIdle = b.assignedProjectId === null ? 0 : 1;
      if (aIdle !== bIdle) return aIdle - bIdle;
      return (
        getStaffEffectivePower(b, metrics.morale) -
        getStaffEffectivePower(a, metrics.morale)
      );
    });
  }, [staff, rosterRoleTab, rosterSort, idleOnly, metrics.morale]);

  const totalMonthlyPayroll = staff.reduce((sum, s) => sum + s.monthlySalary, 0);
  const projectNameById = new Map(activeProjects.map((p) => [p.id, p.name]));
  const hasUnrevealed = hrCandidates.some((c) => !c.revealed);
  const techMods = getTechModifiers(state.unlockedTechIds);
  const fdeTrainCost = techMods.fdeTrainingCost;
  const fdeTrainMonths = techMods.fdeTrainingMonths;

  const revealAll = () => {
    audioEngine.playSfx('flip');
    for (const c of hrCandidates) {
      if (!c.revealed) {
        dispatch({ type: 'REVEAL_CANDIDATE', candidateId: c.id });
      }
    }
  };

  const isFdeUnlockReady = (member: Staff) =>
    !member.fdePotentialUnlockTurn || turn >= member.fdePotentialUnlockTurn;

  const canTrainFde = (member: Staff) =>
    member.hasFdePotential &&
    member.role !== 'FDE' &&
    member.status !== 'LOCKED_OUTSOURCING' &&
    member.status !== 'TRAINING_FDE';

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Zone A: Talent Card Flip Deck */}
      <div className="storybook-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-storybook text-lg font-black tracking-wide text-[#322318] sm:text-xl">
                🃏 阶段 2：人才招聘抽卡区（本月 {hrCandidates.length} 张牌）
              </h1>
              {headhuntBoostActive && (
                <span className="fde-gold-card rounded-full border-2 border-[#322318] px-2.5 py-0.5 text-xs font-black text-[#322318]">
                  ★ 寻才加成生效：增至 3 张牌 · 提升 FDE 出现概率（不保证必出）
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] font-bold text-[#664F3B]">
              高阶猎头 {HR_REROLL_COST}万（3张精锐，过滤管培/摸鱼）· FDE 培养 {fdeTrainCost}万/{fdeTrainMonths}月
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasUnrevealed && (
              <button
                type="button"
                onClick={revealAll}
                className="comic-btn flex items-center gap-1.5 rounded-full bg-[#FAF3E0] px-3.5 py-1.5 text-xs font-black text-[#322318] hover:bg-[#EFE2C6]"
              >
                <Eye className="h-3.5 w-3.5" />
                一键全翻
              </button>
            )}
            <button
              type="button"
              disabled={hrRerolledThisTurn || metrics.cash < HR_REROLL_COST}
              onClick={() => {
                audioEngine.playSfx('coin');
                dispatch({ type: 'REROLL_HR' });
              }}
              className="comic-btn flex items-center gap-1.5 rounded-full bg-[#E8C882] px-3.5 py-1.5 text-xs font-black text-[#322318] hover:bg-[#DFB76A]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {hrRerolledThisTurn
                ? '猎头专场已开启'
                : `高阶猎头 (-${HR_REROLL_COST}万)`}
            </button>
          </div>
        </div>

        {/* Flip Cards Grid */}
        <div
          className={`mx-auto mt-4 grid gap-4 sm:grid-cols-2 ${
            hrCandidates.length >= 3
              ? 'lg:grid-cols-3'
              : 'max-w-3xl lg:grid-cols-2'
          }`}
        >
          {hrCandidates.map((cand) => {
            const roleMeta = STAFF_ROLE_META[cand.role];
            const tierMeta = STAFF_TIER_META[cand.tier];
            const isFde = cand.role === 'FDE';
            const isTrainee = cand.tier === 'TRAINEE';
            const canAfford = metrics.cash >= cand.signingFee;
            const hasSeat = staff.length < maxHeadcount;

            return (
              <div key={cand.id} className="flip-perspective h-[395px] sm:h-[385px]">
                <div className={`flip-inner ${cand.revealed ? 'is-flipped' : ''}`}>
                  {/* Card Back */}
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('flip');
                      dispatch({ type: 'REVEAL_CANDIDATE', candidateId: cand.id });
                    }}
                    className="flip-face card-back-pattern comic-box flex h-full w-full flex-col items-center justify-center rounded-2xl p-5 text-center transition-[filter] hover:brightness-105"
                  >
                    <div className="rounded-xl border-2 border-[#C59449] bg-[#241810]/90 px-4 py-4">
                      <div className="font-storybook text-base font-black text-[#FAF3E0]">
                        待拆封简历
                      </div>
                      <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#D97724] px-3.5 py-1 text-xs font-black text-white">
                        <Eye className="h-3.5 w-3.5" />
                        点击翻牌
                      </div>
                    </div>
                  </button>

                  {/* Card Front */}
                  <div
                    className={`flip-face flip-face-back comic-box flex h-full w-full flex-col justify-between rounded-2xl p-3.5 ${
                      isFde ? 'fde-gold-card fde-aura-card' : 'bg-[#FAF3E0]'
                    }`}
                  >
                    <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <StaffComicAvatar
                            role={cand.role}
                            avatarIndex={cand.avatarIndex}
                            size={48}
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-black text-[#322318]">
                                {cand.name}
                              </span>
                              <span
                                className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[10px] font-black ${tierMeta.badgeClass}`}
                              >
                                {tierMeta.label}
                              </span>
                              {isFde && (
                                <span className="rounded-full border border-[#322318] bg-[#322318] px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                                  SSR
                                </span>
                              )}
                            </div>
                            <span
                              className={`mt-1 inline-block rounded-full border border-[#322318] px-2 py-0.5 text-[10px] font-black ${roleMeta.badgeClass}`}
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
                      <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded-lg border border-[#322318]/60 bg-white/90 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">月薪</div>
                          <div className="text-xs font-black text-[#322318]">
                            {cand.monthlySalary}万
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#322318]/60 bg-white/90 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">签约费</div>
                          <div className="text-xs font-black text-[#9B2C2C]">
                            {cand.signingFee}万
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#322318]/60 bg-white/90 py-1">
                          <div className="text-[10px] font-bold text-[#7A614A]">交付效率</div>
                          <div
                            className={`text-xs font-black ${
                              cand.efficiency >= 150
                                ? 'text-[#B45309]'
                                : cand.efficiency < 75
                                  ? 'text-[#9B2C2C]'
                                  : 'text-[#2E6B5E]'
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
                          className="mt-2 rounded-lg border border-[#322318]/45 bg-white/85 p-2"
                        >
                          <div className="text-[11px] font-black text-[#322318]">
                            🏷️ 词条：{t.name}
                          </div>
                          <div className="mt-0.5 text-[10px] font-medium text-[#5C4532]">
                            {t.description}
                          </div>
                        </div>
                      ))}

                      {isTrainee && (
                        <div className="mt-1.5 rounded-lg border border-[#4F7768] bg-[#EAF3EE] px-2 py-1 text-[10px] font-bold text-[#254B3E]">
                          🎓 管培生：可顶硬门槛！参与 3 个验收项目后可确认转正（能力 +35、月薪 +15%）
                        </div>
                      )}

                      {cand.fdeSkill && (
                        <div className="mt-1.5 rounded-lg border border-amber-900 bg-amber-100/95 px-2 py-1 text-[10px]">
                          <div className="flex items-center justify-between font-black text-amber-950">
                            <span>✦ 专属被动：{cand.fdeSkill.name}</span>
                            <span className="rounded-full bg-[#322318] px-1.5 py-0.5 text-[9px] text-amber-300">
                              {cand.fdeSkill.badge}
                            </span>
                          </div>
                          <div className="mt-0.5 font-medium text-amber-950/90">
                            {cand.fdeSkill.description}
                          </div>
                        </div>
                      )}

                      {cand.hasFdePotential && (
                        <div className="mt-1.5 flex items-center gap-1 rounded-lg border border-[#322318] bg-amber-200 px-2 py-1 text-[10px] font-black text-amber-950">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          稀缺【FDE 潜力】：入职后可花 {fdeTrainCost}万 培养成 SSR 金卡！
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={cand.hired || !canAfford || !hasSeat}
                      onClick={() => {
                        audioEngine.playSfx('coin');
                        dispatch({ type: 'HIRE_CANDIDATE', candidateId: cand.id });
                      }}
                      className={`comic-btn mt-2 flex w-full shrink-0 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-black ${
                        cand.hired
                          ? 'bg-[#D7EBE2] text-[#225444]'
                          : isFde
                            ? 'bg-[#322318] text-amber-300'
                            : 'bg-[#4F7768] text-white hover:bg-[#3F6456]'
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

      {/* Zone B: Active Staff Roster Management */}
      <div className="storybook-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Users className="h-5 w-5 text-[#322318]" />
            <h2 className="font-storybook text-base font-black tracking-wide text-[#322318]">
              在职花名册（{staff.length} / {maxHeadcount} 工位）
            </h2>
            <span className="rounded-full border border-[#8A5A2B] bg-[#F3E2BA] px-2.5 py-0.5 text-[11px] font-black text-[#5C3A16]">
              🏛️ {COMPANY_SCALE_TIERS[state.companyScaleTier].label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full border border-[#322318] bg-[#FDF2EE] px-3 py-1 text-[#8C1D18]">
              本月预计发薪：{totalMonthlyPayroll.toFixed(1)} 万
            </span>
            <span className="text-[#664F3B]">
              辞退赔1月薪（普通士气-3~5 / 元老-18~22）· 士气≥90防离职
            </span>
          </div>
        </div>

        {/* 3-Tier Scale Strip (10/15/20 staff & 5/7/9 projects & 3/4/5 flips) */}
        <div className="mt-3 grid gap-2 rounded-xl border border-[#C59449]/60 bg-[#EFE2C6]/80 p-2.5 text-[11px] sm:grid-cols-3">
          {([1, 2, 3] as const).map((tierNum) => {
            const info = COMPANY_SCALE_TIERS[tierNum];
            const reached = state.companyScaleTier >= tierNum;
            return (
              <div
                key={tierNum}
                className={`rounded-lg border px-3 py-2 ${
                  reached
                    ? 'border-[#8A5A2B] bg-[#FAF3E0] text-[#322318]'
                    : 'border-[#322318]/25 bg-white/50 text-[#7A614A]'
                }`}
              >
                <div className="flex items-center justify-between font-black">
                  <span>{info.label}</span>
                  <span>
                    {info.maxHeadcount}人 / {info.maxActiveProjects}单 / 翻{info.projectFlipQuota}牌
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] font-medium">
                  {reached ? '✓ 已达成规模' : info.requirementText}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-2 text-[11px] font-bold text-[#664F3B]">
          💡 能力上限：普通员工初始上限 <strong>130</strong> · FDE 上限 <strong>150</strong> · <strong>财务招采</strong>可压降外包成本与提升竞标资信（空闲人员不再触发被动增减值或自动清隐患）
        </div>

        {/* 工种筛选 + 排序工具栏 */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#322318]/20 bg-[#FAF3E0]/90 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {ROSTER_ROLE_ORDER.map((roleKey) => {
              const count =
                roleKey === 'ALL'
                  ? staff.length
                  : staff.filter((s) => s.role === roleKey).length;
              if (roleKey !== 'ALL' && count === 0) return null;
              const active = rosterRoleTab === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('tab');
                    setRosterRoleTab(roleKey);
                  }}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-black transition ${
                    active
                      ? 'border-[#322318] bg-[#322318] text-amber-200'
                      : 'border-[#322318]/30 bg-white/85 text-[#5C4532] hover:bg-[#EFE2C6]'
                  }`}
                >
                  {roleKey === 'ALL'
                    ? `全部 (${count})`
                    : `${STAFF_ROLE_META[roleKey].label} (${count})`}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tab');
                setIdleOnly((v) => !v);
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-black transition ${
                idleOnly
                  ? 'border-[#1F5447] bg-[#1F5447] text-white'
                  : 'border-[#322318]/30 bg-white/85 text-[#5C4532] hover:bg-[#EFE2C6]'
              }`}
            >
              {idleOnly ? '✓ 仅看空闲' : '仅看空闲'}
            </button>

            <div className="flex items-center gap-1 rounded-full border border-[#322318]/30 bg-white/90 px-2 py-0.5 text-[11px] font-black text-[#322318]">
              <ArrowDownUp className="h-3 w-3 text-[#8A5A2B]" />
              <select
                value={rosterSort}
                onChange={(e) => {
                  audioEngine.playSfx('tab');
                  setRosterSort(e.target.value as RosterSortKey);
                }}
                aria-label="员工排序方式"
                className="bg-transparent text-[11px] font-black text-[#322318] outline-none"
              >
                <option value="DEFAULT">默认排序</option>
                <option value="POWER_DESC">战力高→低</option>
                <option value="IDLE_FIRST">空闲优先</option>
                <option value="SALARY_ASC">月薪低→高</option>
                <option value="SALARY_DESC">月薪高→低</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSortedStaff.length === 0 ? (
            <div className="col-span-full rounded-xl border-2 border-dashed border-[#C59449] bg-[#FAF3E0] py-6 text-center text-xs font-bold text-[#664F3B]">
              当前筛选条件下暂无符合的员工，试试切换回【全部】或取消【仅看空闲】。
            </div>
          ) : (
            filteredSortedStaff.map((m) => {
              const meta = STAFF_ROLE_META[m.role];
              const tierMeta = STAFF_TIER_META[m.tier];
              const isFde = m.role === 'FDE';
              const severance = calculateSeveranceCost(
                m,
                turn,
                state.unlockedTechIds,
              );
              const projName = m.assignedProjectId
                ? projectNameById.get(m.assignedProjectId)
                : null;
              const trainReady = isFdeUnlockReady(m);

              return (
                <div
                  key={m.id}
                  className={`comic-box-sm card-foil-tilt flex flex-col justify-between rounded-xl p-3 ${
                    isFde ? 'fde-gold-card fde-aura-card' : meta.cardBg
                  }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StaffComicAvatar
                        role={m.role}
                        avatarIndex={m.avatarIndex}
                        size={44}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-sm font-black text-[#322318]">
                            {m.name}
                          </span>
                          <span
                            className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[10px] font-black ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span
                            className={`rounded-full border border-[#322318] px-1.5 py-0.5 text-[9px] font-black ${tierMeta.badgeClass}`}
                          >
                            {tierMeta.label}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold text-[#5C4532]">
                          {m.monthlySalary}万/月 · 效率{' '}
                          <span
                            className={
                              m.efficiency >= 150
                                ? 'text-[#B45309]'
                                : m.efficiency < 75
                                  ? 'text-[#9B2C2C]'
                                  : 'text-[#322318]'
                            }
                          >
                            {m.efficiency}
                          </span>
                          {m.efficiency >= 150 && !(isStarterStaff(m) && metrics.morale > 0) && (
                            <span
                              className="ml-1 text-[9px] text-[#9B2C2C]"
                              title="能力值 ≥ 150 的大牛可能被外部公司高薪挖角（士气 ≥ 90 免疫）"
                            >
                              (易被挖角)
                            </span>
                          )}
                          {isStarterStaff(m) && metrics.morale < 20 && (
                            <span
                              className="ml-1 text-[9px] font-black text-[#9B2C2C]"
                              title="创始元老在士气归零前绝不离职，但士气 < 20 时输出效率减半"
                            >
                              (低士气×0.5)
                            </span>
                          )}
                          {m.status === 'TRAINING_FDE' ? ' (培养50%)' : ''}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border border-[#322318] px-2 py-0.5 text-[10px] font-black ${
                        m.status === 'IDLE'
                          ? 'bg-[#D7EBE2] text-[#1D4E3E]'
                          : m.status === 'LOCKED_OUTSOURCING'
                            ? 'bg-[#F3D58D] text-[#322318]'
                            : m.status === 'TRAINING_FDE'
                              ? 'bg-[#FCE588] text-[#322318]'
                              : 'bg-[#DCE8F2] text-[#1F4A66]'
                      }`}
                    >
                      {m.status === 'IDLE'
                        ? '空闲待命'
                        : m.status === 'LOCKED_OUTSOURCING'
                          ? '政单锁死'
                          : m.status === 'TRAINING_FDE'
                            ? `FDE培养 剩${m.fdeTrainingRemaining}月`
                            : '项目中'}
                    </span>
                  </div>

                  {/* Debuff Status Alert */}
                  {m.activeDebuff && (
                    <div className="mt-2 rounded-lg border border-[#9B2C2C] bg-[#FDF2EE] px-2 py-1 text-[10px] font-black text-[#8C1D18]">
                      ⚠️ 状态：{m.activeDebuff.label}（剩 {m.activeDebuff.remainingMonths} 月
                      {m.activeDebuff.type === 'SLACKING'
                        ? ' · 效率 -30%'
                        : m.activeDebuff.type === 'SICK_LEAVE'
                          ? ' · 本月无法出勤'
                          : ' · 每月士气 -2'}
                      ）
                    </div>
                  )}

                  {/* Trainee Progress */}
                  {m.tier === 'TRAINEE' && (
                    <div className="mt-1.5 rounded-lg border border-[#4F7768]/60 bg-[#EAF3EE] px-2 py-1 text-[10px] font-bold text-[#225444]">
                      🎓 管培生转正进度：{m.traineeCompletedProjects} / 3 个验收项目（满 3 单能力 +35、月薪 +15%）
                    </div>
                  )}

                  {projName && (
                    <div className="mt-1.5 truncate rounded-lg bg-white/80 px-2 py-1 text-[11px] font-bold text-[#4B3626]">
                      📌 当前所在：《{projName}》
                    </div>
                  )}

                  {m.traits[0] && (
                    <div className="mt-1.5 text-[11px] font-medium text-[#5C4532]">
                      <strong>{m.traits[0].name}：</strong>
                      {m.traits[0].description}
                    </div>
                  )}

                  {m.fdeSkill && (
                    <div className="mt-1.5 rounded-lg border border-amber-900/60 bg-white/85 px-2 py-1 text-[10px]">
                      <span className="font-black text-amber-900">
                        ✦ 专属被动【{m.fdeSkill.name}】：
                      </span>
                      <span className="font-medium text-[#4B3626]">
                        {m.fdeSkill.description}
                      </span>
                    </div>
                  )}

                  {m.role === 'FDE' && m.nextRaiseDemandTurn && (
                    <div className="mt-1 text-[10px] font-bold text-[#7A541F]">
                      💼 下次调薪评估：第 {m.nextRaiseDemandTurn} 月（≥ +20%）
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-[#322318]/20 pt-2.5">
                  {canTrainFde(m) && (
                    <button
                      type="button"
                      disabled={!trainReady || metrics.cash < fdeTrainCost}
                      onClick={() => {
                        audioEngine.playSfx('coin');
                        dispatch({ type: 'START_FDE_TRAINING', staffId: m.id });
                      }}
                      className="comic-btn flex flex-1 items-center justify-center gap-1 rounded-full bg-[#F2C96B] px-2.5 py-1.5 text-[11px] font-black text-[#322318] hover:bg-[#E5B852]"
                      title={
                        !trainReady
                          ? `初始元老需磨合 9 个月（第 ${m.fdePotentialUnlockTurn} 月起可开启 FDE 培养）`
                          : `花费 ${fdeTrainCost}万，${fdeTrainMonths} 回合培养晋升 SSR 金卡 FDE`
                      }
                    >
                      {trainReady ? (
                        <>
                          <GraduationCap className="h-3.5 w-3.5" />
                          培养 FDE (-{fdeTrainCost}万)
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          第 {m.fdePotentialUnlockTurn} 月解锁 FDE 培养
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={m.status !== 'IDLE'}
                    onClick={() => {
                      const isStarterVeteran = Boolean(
                        m.isStarter || m.id.startsWith('starter_'),
                      );
                      if (
                        isStarterVeteran &&
                        !window.confirm(
                          `⚠️ 警告：${m.name} 是公司初始五位创始元老之一！\n辞退创始元老将严重动摇军心，导致全员士气暴跌 18–22 点（并支付 ${severance} 万补偿金）。确定仍要辞退吗？`,
                        )
                      ) {
                        return;
                      }
                      audioEngine.playSfx('stamp');
                      dispatch({ type: 'FIRE_STAFF', staffId: m.id });
                    }}
                    className={`comic-btn flex items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-black ${
                      m.isStarter || m.id.startsWith('starter_')
                        ? 'bg-[#FDF2EE] text-[#8C1D18] hover:bg-[#F9DDD5]'
                        : 'bg-white text-[#9B2C2C] hover:bg-[#FDF2EE]'
                    }`}
                    title={
                      m.status !== 'IDLE'
                        ? '仅可辞退空闲员工（请先在项目阶段撤下；政府单锁死员工不可辞退）'
                        : m.isStarter || m.id.startsWith('starter_')
                          ? `⚠️ 创始元老！辞退需赔 ${severance}万，且将严重打击军心，全体士气暴跌 -18~22！`
                          : `解雇补偿：1 个月工资 ${severance}万，全体士气随机 -3~5`
                    }
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                    {m.isStarter || m.id.startsWith('starter_')
                      ? `辞退元老 (赔${severance}万·士气大降)`
                      : `辞退 (赔${severance}万)`}
                  </button>
                </div>
              </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mobile-sticky-cta">
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            dispatch({ type: 'FINISH_HR_PHASE' });
          }}
          className="victorian-primary-btn px-7 py-3 text-sm sm:text-base"
        >
          确认人事阵容，进入【阶段 3：项目运筹】
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
