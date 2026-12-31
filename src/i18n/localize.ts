import {
  BUFF_ITEMS,
  COMPANY_SCALE_TIERS,
  EVENT_CATEGORY_META,
  PROJECT_CATEGORY_META,
  PROJECT_CLIENT_META,
  PROJECT_DELIVERY_META,
  PROJECT_SCALE_META,
  STAFF_ROLE_META,
  STAFF_TIER_META,
} from '../data/buffItems';
import {
  ACHIEVEMENT_CATEGORY_LABELS,
  ACHIEVEMENT_TIER_META,
  type AchievementCategory,
  type AchievementDef,
  type AchievementTier,
} from '../data/achievements';
import {
  MANAGEMENT_REVIEWS,
  OPERATION_REVIEWS,
  VICTORY_ENDINGS,
} from '../data/endings';
import { TECH_BRANCH_META, type TechNodeConfig } from '../data/techTree';
import { BGM_MOOD_META, type BgmMood } from '../engine/audioEngine';
import {
  LEADERBOARD_MODE_MAP,
  type LeaderboardMode,
} from '../engine/leaderboardApi';
import type {
  BuffItemId,
  CompanyScaleTier,
  EndingType,
  EvaluationGrade,
  EventCategory,
  ProjectCategory,
  ProjectClientType,
  ProjectDeliveryMode,
  ProjectScaleTier,
  Staff,
  StaffRole,
  StaffTier,
  StaffTrait,
  TechBranchId,
} from '../types/game';
import type { Language } from './index';
import {
  EN_ACHIEVEMENTS,
  EN_ACHIEVEMENT_CATEGORY_LABELS,
  EN_ACHIEVEMENT_TIER_META,
  EN_FAILURE_ENDINGS,
  EN_MGMT_GRADE_REMARKS,
  EN_OP_GRADE_REMARKS,
  EN_VICTORY_ENDINGS,
  EN_VICTORY_UNLOCK_HINTS,
} from './en/endingsAndAchievements';
import {
  EN_BGM_MOOD_META,
  EN_BUFF_ITEMS,
  EN_COMPANY_SCALE_TIERS,
  EN_EVENT_CATEGORY_META,
  EN_FDE_SKILLS,
  EN_LEADERBOARD_MODES,
  EN_PROJECT_CATEGORY_META,
  EN_PROJECT_CLIENT_META,
  EN_PROJECT_DELIVERY_META,
  EN_PROJECT_SCALE_META,
  EN_STAFF_ROLE_META,
  EN_STAFF_TIER_META,
  EN_STAFF_TRAITS,
} from './en/meta';
import { EN_TECH_BRANCHES, EN_TECH_NODES } from './en/techTree';

export { localizeProjectDisplay, localizeCompetitorName } from './en/projects';
export { localizeMidMonthEvent, localizeMidMonthTemplate } from './en/midMonthEvents';
export { localizeEventCard, localizeAnnualBonusOptions } from './en/events';

export function getBuffItemLocalized(id: BuffItemId, lang: Language) {
  const base = BUFF_ITEMS[id];
  if (lang !== 'en') return base;
  const en = EN_BUFF_ITEMS[id];
  return en ? { ...base, ...en } : base;
}

export function getStaffRoleLocalized(role: StaffRole, lang: Language) {
  const base = STAFF_ROLE_META[role];
  if (lang !== 'en') return base;
  const en = EN_STAFF_ROLE_META[role];
  return en ? { ...base, ...en } : base;
}

export function getStaffTierLocalized(tier: StaffTier, lang: Language) {
  const base = STAFF_TIER_META[tier];
  if (lang !== 'en') return base;
  const en = EN_STAFF_TIER_META[tier];
  return en ? { ...base, ...en } : base;
}

export function getFdeSkillLocalized(
  skill: NonNullable<Staff['fdeSkill']>,
  lang: Language,
): NonNullable<Staff['fdeSkill']> {
  if (lang !== 'en') return skill;
  const en = EN_FDE_SKILLS[skill.id];
  return en ? { ...skill, ...en } : skill;
}

export function getStaffTraitLocalized(trait: StaffTrait, lang: Language): StaffTrait {
  if (lang !== 'en') return trait;
  const en = EN_STAFF_TRAITS[trait.name];
  return en ? { ...trait, ...en } : trait;
}

export function getProjectCategoryLocalized(cat: ProjectCategory, lang: Language) {
  const base = PROJECT_CATEGORY_META[cat];
  if (lang !== 'en') return base;
  const en = EN_PROJECT_CATEGORY_META[cat];
  return en ? { ...base, ...en } : base;
}

export function getProjectDeliveryLocalized(mode: ProjectDeliveryMode, lang: Language) {
  const base = PROJECT_DELIVERY_META[mode];
  if (lang !== 'en') return base;
  const en = EN_PROJECT_DELIVERY_META[mode];
  return en ? { ...base, ...en } : base;
}

export function getProjectScaleLocalized(tier: ProjectScaleTier, lang: Language) {
  const base = PROJECT_SCALE_META[tier];
  if (lang !== 'en') return base;
  const en = EN_PROJECT_SCALE_META[tier];
  return en ? { ...base, ...en } : base;
}

export function getProjectClientLocalized(client: ProjectClientType, lang: Language) {
  const base = PROJECT_CLIENT_META[client];
  if (lang !== 'en') return base;
  const en = EN_PROJECT_CLIENT_META[client];
  return en ? { ...base, ...en } : base;
}

export function getCompanyScaleLocalized(tier: CompanyScaleTier, lang: Language) {
  const base = COMPANY_SCALE_TIERS[tier];
  if (lang !== 'en') return base;
  const en = EN_COMPANY_SCALE_TIERS[tier];
  return en ? { ...base, ...en } : base;
}

export function getEventCategoryLocalized(cat: EventCategory, lang: Language) {
  const base = EVENT_CATEGORY_META[cat];
  if (lang !== 'en') return base;
  const en = EN_EVENT_CATEGORY_META[cat];
  return en ? { ...base, ...en } : base;
}

export function getBgmMoodLocalized(mood: BgmMood, lang: Language) {
  const base = BGM_MOOD_META[mood];
  if (lang !== 'en') return base;
  const en = EN_BGM_MOOD_META[mood];
  return en ? { ...base, ...en } : base;
}

export function getLeaderboardModeLocalized(mode: LeaderboardMode, lang: Language) {
  const base = LEADERBOARD_MODE_MAP[mode];
  if (lang !== 'en') return base;
  const en = EN_LEADERBOARD_MODES[mode];
  return en ? { ...base, ...en } : base;
}

export function getTechBranchLocalized(branch: TechBranchId, lang: Language) {
  const base = TECH_BRANCH_META[branch];
  if (lang !== 'en') return base;
  const en = EN_TECH_BRANCHES[branch];
  return en ? { ...base, ...en } : base;
}

export function getTechNodeLocalized(
  node: TechNodeConfig,
  lang: Language,
): TechNodeConfig {
  if (lang !== 'en') return node;
  const en = EN_TECH_NODES[node.id];
  return en ? { ...node, ...en } : node;
}

export function getAchievementLocalized(ach: AchievementDef, lang: Language): AchievementDef {
  if (lang !== 'en') return ach;
  const en = EN_ACHIEVEMENTS[ach.id];
  return en ? { ...ach, ...en } : ach;
}

export function getAchievementTierLocalized(tier: AchievementTier, lang: Language) {
  const base = ACHIEVEMENT_TIER_META[tier];
  if (lang !== 'en') return base;
  const en = EN_ACHIEVEMENT_TIER_META[tier];
  return en ? { ...base, ...en } : base;
}

export function getAchievementCategoryLocalized(cat: AchievementCategory, lang: Language) {
  if (lang !== 'en') return ACHIEVEMENT_CATEGORY_LABELS[cat];
  return EN_ACHIEVEMENT_CATEGORY_LABELS[cat] ?? ACHIEVEMENT_CATEGORY_LABELS[cat];
}

export function getGradeRemarkLocalized(
  kind: 'MGMT' | 'OP',
  grade: EvaluationGrade,
  lang: Language,
): { label: string; title: string; comment: string } {
  if (lang !== 'en') {
    const base =
      kind === 'MGMT' ? MANAGEMENT_REVIEWS[grade] : OPERATION_REVIEWS[grade];
    return { label: base.title, title: base.title, comment: base.comment };
  }
  const en =
    kind === 'MGMT' ? EN_MGMT_GRADE_REMARKS[grade] : EN_OP_GRADE_REMARKS[grade];
  return { label: en.label, title: en.label, comment: en.comment };
}

export function getVictoryEndingLocalized(
  type: Exclude<EndingType, 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'>,
  lang: Language,
  companyName?: string,
) {
  const base = VICTORY_ENDINGS[type];
  const merged =
    lang === 'en' && EN_VICTORY_ENDINGS[type]
      ? { ...base, ...EN_VICTORY_ENDINGS[type] }
      : base;
  if (!companyName) return merged;
  return {
    ...merged,
    headline: merged.headline.replace(/Aethereal|何以美好/g, companyName),
  };
}

export function getFailureEndingLocalized(
  type: 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN',
  lang: Language,
  companyName?: string,
) {
  const en = EN_FAILURE_ENDINGS[type];
  if (lang !== 'en') return null;
  if (!companyName) return en;
  return {
    ...en,
    headline: en.headline.replace(/Aethereal|何以美好/g, companyName),
  };
}

export function getEndingUnlockHintLocalized(
  type: EndingType,
  fallbackZh: string,
  lang: Language,
): string {
  if (lang !== 'en') return fallbackZh;
  if (type === 'BANKRUPT' || type === 'KPI_DISMISSED' || type === 'AUDIT_MELTDOWN') {
    return EN_FAILURE_ENDINGS[type].unlockHint;
  }
  return EN_VICTORY_UNLOCK_HINTS[type] ?? fallbackZh;
}
