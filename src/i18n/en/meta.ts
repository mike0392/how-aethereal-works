import type {
  BuffItemId,
  CompanyScaleTier,
  EventCategory,
  FdeSkillId,
  ProjectCategory,
  ProjectClientType,
  ProjectDeliveryMode,
  ProjectScaleTier,
  StaffRole,
  StaffTier,
} from '../../types/game';
import type { BgmMood } from '../../engine/audioEngine';
import type { LeaderboardMode } from '../../engine/leaderboardApi';

export const EN_BUFF_ITEMS: Record<
  BuffItemId,
  {
    name: string;
    badge: string;
    description: string;
    effectSummary: string;
    warningText?: string;
  }
> = {
  AI_BOOST: {
    name: 'AI Copilot Turbocharge',
    badge: 'AI Boost',
    description:
      'Plug in an LLM coding & proposal pipeline to steadily accelerate this month’s delivery pace.',
    effectSummary: 'Project progress +9% this month',
    warningText: '⚠️ 18% chance of planting a compliance risk from sloppy data masking',
  },
  OVERTIME_ORDER: {
    name: 'Mandatory Crunch Directive',
    badge: 'Crunch OT',
    description:
      '“Team, company’s covering late-night dim sum and taxi claims this weekend—let’s push one more sprint!”',
    effectSummary: 'Project progress +6% this month',
    warningText: '⚠️ Company-wide Team Morale -1',
  },
  SECRETARY_ADVICE: {
    name: 'Compliance Officer’s Counsel',
    badge: 'Audit Shield',
    description:
      'Run a pre-emptive compliance self-audit and patch the paper trail, fully waiving KPI penalties for under-compliance on this project.',
    effectSummary:
      'Project Compliance Shield +4; waives under-compliance KPI deduction (halves cyber heavy fines)',
  },
  VENDOR_COUPON: {
    name: 'Vendor Goodwill Rebate',
    badge: 'Hospitality Loot',
    description:
      'A handshake discount earned after the boss bonded with ecosystem partners over corporate hospitality.',
    effectSummary:
      'Rebates 10% of project upfront/cost (capped at HK$200K); halves partner sleepwalking penalties',
  },
  TEMP_TEAM_PERMIT: {
    name: 'Hire Specialist Contractor',
    badge: 'Temp Expert',
    description:
      'Bring in 1 external specialist contractor for the month to fill a missing role and satisfy hard gates (Price = 20% of projected profit).',
    effectSummary:
      'Temporarily covers 1 missing role this turn (clears hard gate at 85% efficiency)',
  },
  PRODUCTIZATION_KIT: {
    name: 'In-House Product Asset Kit',
    badge: 'IP Reuse',
    description:
      'Automatically distilled (1–2 packs) every 3 in-house deliveries—reusable platform modules that speed up builds.',
    effectSummary: 'In-House projects only: +11% progress this month (zero side effects)',
  },
  VIP_GIFT_VOUCHER: {
    name: 'Key Account Gift Voucher',
    badge: 'Capital Play',
    description:
      '[Ops Maestro L5B Exclusive · Max 1/mo] Cash in an early-payment milestone agreement with an enterprise key account, plus a performance bonus and speed boost!',
    effectSummary:
      'Enterprise deals only: collect payment immediately this month +10% fulfillment bonus & +10% progress',
    warningText:
      '⚠️ On-time enterprise deals with deadline ≤ M24 only; client claws back 100% if unfinished past deadline!',
  },
};

export const EN_PROJECT_DELIVERY_META: Record<
  ProjectDeliveryMode,
  { label: string; shortLabel: string; summary: string }
> = {
  OUTSOURCED_MGMT: {
    label: 'Outsourced Management',
    shortLabel: 'Outsourced',
    summary:
      '20% net margin without R&D; 30%–50% net margin on deep co-integration outsourced deals with R&D. Staff are no longer locked.',
  },
  IN_HOUSE: {
    label: 'In-House Build',
    shortLabel: 'In-House · Full Margin',
    summary:
      'Core delivery by your own team (higher core role threshold: 120/slot). Captures full gross margin; every 3 completed yields Product Asset Kits.',
  },
};

export const EN_PROJECT_SCALE_META: Record<
  ProjectScaleTier,
  { label: string; overdueFineNote: string }
> = {
  SMALL: {
    label: 'Small Deal',
    overdueFineNote: 'Overdue deducts KPI & Reputation',
  },
  MEDIUM: {
    label: 'Mid-Size Deal',
    overdueFineNote: 'Overdue deducts KPI & Reputation',
  },
  LARGE: {
    label: 'Large Deal',
    overdueFineNote: '⚠️ Overdue incurs 12%/mo contract penalty',
  },
  MEGA: {
    label: 'Mega Deal',
    overdueFineNote: '🔥 Overdue incurs 15%/mo contract penalty',
  },
};

export const EN_PROJECT_CLIENT_META: Record<
  ProjectClientType,
  { label: string; shortLabel: string; ruleHint: string }
> = {
  INTERNAL: {
    label: 'Internal Group KPI Deal',
    shortLabel: 'Internal',
    ruleHint: 'Sign-off grants heavy Internal KPI; does not lock staff',
  },
  GOVERNMENT: {
    label: 'External · Gov Tender',
    shortLabel: 'Gov Tender',
    ruleHint:
      'Higher value · Mandatory bidding · Needs Compliance ≥ 50 · Locks staff next month · 90% payout on sign-off (10% held 3 mos) · KPI +2–3',
  },
  ENTERPRISE: {
    label: 'External · Enterprise',
    shortLabel: 'Enterprise',
    ruleHint:
      'Relaxed entry · Does not lock staff · 35% chance of 1–3 mo payment delay · KPI +2–3',
  },
};

export const EN_PROJECT_CATEGORY_META: Record<
  ProjectCategory,
  { label: string; shortLabel: string; featureHint: string }
> = {
  INTEGRATION: {
    label: 'System Integration',
    shortLabel: 'Integration',
    featureHint: 'High value & long cycle · Multi-role coordination · Prone to partner sleepwalking',
  },
  ELV: {
    label: 'ELV & Fit-Out',
    shortLabel: 'ELV Works',
    featureHint: 'Heavy upfront outlay · Requires ELV Eng · Final payment drag risk',
  },
  CYBERSECURITY: {
    label: 'Cybersecurity',
    shortLabel: 'Cybersec',
    featureHint: 'High margin · Hard gate: Cybersec/FDE · Strict compliance redline',
  },
  SOFTWARE: {
    label: 'Custom Software',
    shortLabel: 'Software',
    featureHint: 'Light upfront cost · In-house needs R&D · Prone to client scope creep',
  },
  OUTSOURCING: {
    label: 'Staff Augmentation',
    shortLabel: 'Bodyshop',
    featureHint: 'Zero upfront, monthly billing · No staff lock · Buff items disabled',
  },
};

export const EN_STAFF_ROLE_META: Record<
  StaffRole,
  { label: string; shortLabel: string; coreDuty: string }
> = {
  PMO: {
    label: 'Project Mgmt',
    shortLabel: 'PMO',
    coreDuty:
      'Core coordinator for outsourced and multi-role builds; lowers quarterly audit detonation risk',
  },
  SEC: {
    label: 'Cybersecurity',
    shortLabel: 'Cybersec',
    coreDuty: 'Hard gate for Cybersecurity deals and high-risk security defense delivery',
  },
  SI_ENG: {
    label: 'ELV Engineering',
    shortLabel: 'ELV Eng',
    coreDuty: 'Hard gate for ELV & Fit-Out works; on-site integration and commissioning workhorse',
  },
  DEV: {
    label: 'Solutions R&D',
    shortLabel: 'R&D',
    coreDuty: 'Core delivery for in-house software builds and high-margin R&D outsourced deals',
  },
  FIN: {
    label: 'Finance & Proc.',
    shortLabel: 'Fin/Proc',
    coreDuty: 'Squeezes outsourced vendor costs; boosts tender cashflow and credit bid scores',
  },
  BD: {
    label: 'Client Relations',
    shortLabel: 'BD',
    coreDuty: 'Account management, deal closing, collections, and outsourced mgmt slots',
  },
  FDE: {
    label: 'FDE',
    shortLabel: 'FDE',
    coreDuty:
      'All-round ace (+30% efficiency) with a signature passive skill; demands a raise every 6 months',
  },
};

export const EN_STAFF_TIER_META: Record<StaffTier, { label: string }> = {
  TRAINEE: { label: 'Grad Trainee' },
  JUNIOR: { label: 'Junior / Slacker' },
  STANDARD: { label: 'Regular Staff' },
  ELITE: { label: 'Core Veteran' },
  ACE: { label: 'Top Ace' },
};

export const EN_EVENT_CATEGORY_META: Record<EventCategory, { label: string }> = {
  LEADER_PIVOT: { label: 'HQ Strategic Pivot' },
  PARTNER_SLEEPWALK: { label: 'Partner Sleepwalking' },
  AUDIT_STORM: { label: 'Audit & Compliance Storm' },
  CLIENT_CHAOS: { label: 'Bizarre Client Demands' },
  TEAM_CRISIS: { label: 'Internal Team Drama' },
  HK_SPECIAL: { label: 'Hong Kong Gov & Biz' },
  POSITIVE_OPPORTUNITY: { label: 'Windfall & Opportunity' },
};

export const EN_COMPANY_SCALE_TIERS: Record<
  CompanyScaleTier,
  { label: string; requirementText: string }
> = {
  1: {
    label: 'Tier 1 · Boutique Studio',
    requirementText:
      'Base cap: 10 Staff · 5 Active Projects · 3 Tender Flips/mo · Rent HK$80K/mo',
  },
  2: {
    label: 'Tier 2 · Regional Tech Firm',
    requirementText:
      'Deliver ≥ 6 projects & (Cash > HK$3M or Total Revenue > HK$6M) → 15 Staff / 7 Projects / 4 Flips (Rent HK$150K/mo)',
  },
  3: {
    label: 'Tier 3 · Group Flagship Pillar',
    requirementText:
      'Deliver ≥ 10 projects & (Cash > HK$6M or Total Revenue > HK$15M) → 20 Staff / 9 Projects / 5 Flips (Rent HK$240K/mo)',
  },
};

export const EN_FDE_SKILLS: Record<
  FdeSkillId,
  { name: string; badge: string; description: string }
> = {
  ARCH_TEMPLATE: {
    name: 'Architecture Reuse Master',
    badge: 'Passive · In-House +4%',
    description:
      'Contributes an extra +4% steady progress at month-end on In-House projects using modular blueprints.',
  },
  VENDOR_WHISPERER: {
    name: 'Ecosystem Cost Tamer',
    badge: 'Passive · Save HK$20K',
    description:
      'Trims redundant overhead to save +HK$20K at month-end on their project (plus an extra -2% subcontract cost on Outsourced sign-off).',
  },
  COMPLIANCE_GUARDIAN: {
    name: 'Clean-Code Perfectionist',
    badge: 'Passive · Sign-off Comp +2',
    description:
      'Delivers spotless code and documentation at final acceptance, automatically restoring +2 Compliance.',
  },
  MENTOR_AURA: {
    name: 'Mentor Aura',
    badge: 'Passive · Co-op Morale +2',
    description:
      'When working alongside teammates on a project, rallies the squad to restore an extra +2 Team Morale at month-end.',
  },
  CLIENT_CHARMER: {
    name: 'Client Reassurance Anchor',
    badge: 'Passive · Rep/KPI +1',
    description:
      'Wins glowing client praise on final sign-off, granting an extra +1 Market Reputation and +1 Internal KPI.',
  },
};

export const EN_STAFF_TRAITS: Record<string, { name: string; description: string }> = {
  // TRAINEE_TRAITS
  管培新苗: {
    name: 'Fresh Grad Sprout',
    description:
      'Eager and energetic—complete 3 delivered projects to convert full-time with a big efficiency jump (Salary +15%)!',
  },
  校园学霸: {
    name: 'Campus Top Scholar',
    description:
      'Strong theory, light field time—clears role hard gates and levels up into a full-time regular after 3 projects (Salary +15%).',
  },
  职场海绵: {
    name: 'Career Sponge',
    description:
      'Cheap and high-value—shadow seniors through 3 signed-off projects to earn full-time conversion (Salary +15%).',
  },

  // JUNIOR_TRAITS
  摸鱼达人: {
    name: 'Paid-Break Virtuoso',
    description: 'One-hour paid milk-tea breaks daily; delivery efficiency -10%.',
  },
  复制粘贴侠: {
    name: 'Copy-Paste Crusader',
    description: 'Lives on Ctrl+C / Ctrl+V; efficiency -6% with occasional quality risks.',
  },
  甩锅学徒: {
    name: 'Blame-Shifting Apprentice',
    description: 'Spins up a group chat at the first sign of trouble; progress drags -8%.',
  },
  应届小白: {
    name: 'Wide-Eyed Rookie',
    description: 'Low salary and agreeable; slightly lower efficiency (-4%) but fairly steady.',
  },

  // BD
  画饼大师: {
    name: 'Blue-Sky Visionary',
    description: 'Client momentum +8%, though occasionally overpromises.',
  },
  人脉女王: {
    name: 'Queen of Connections',
    description: 'Silky-smooth client relations; project efficiency +16%.',
  },
  人脉天王: {
    name: 'King of Connections',
    description: 'Well-connected across Central & Wan Chai; project efficiency +16%.',
  },
  港岛社交家: {
    name: 'HK Island Socialite',
    description: 'Elite account schmoozing; progress +14% and Team Morale +2.',
  },
  PPT造梦师: {
    name: 'Slide-Deck Dreamweaver',
    description: 'Dazzling pitch decks, modest execution; efficiency +4%.',
  },
  催款狠人: {
    name: 'Relentless Collector',
    description: 'Chases overdue invoices without mercy; efficiency +12%.',
  },

  // DEV
  代码洁癖: {
    name: 'Code Neat-Freak',
    description: 'Immaculate code quality and steady delivery (+12%); reduces hidden risk.',
  },
  文档过敏: {
    name: 'Allergic to Docs',
    description: 'Ships code blazingly fast (+18%), but leaves sign-off documentation risks.',
  },
  全栈卷王: {
    name: 'Full-Stack Grinder',
    description: 'Does the work of two squads (+20% efficiency), slightly drains morale.',
  },
  架构大牛: {
    name: 'Principal Architect',
    description: 'Solves thorny technical bottlenecks in one stroke; efficiency +24%.',
  },
  咖啡永动机: {
    name: 'Espresso Perpetual Engine',
    description: 'Never drops offline during overnight integrations; efficiency +14%.',
  },

  // SI_ENG
  工地战神: {
    name: 'Site Warlord',
    description: 'Commands server rooms and cabling single-handedly; on-site efficiency +20%.',
  },
  现场女武神: {
    name: 'Field Valkyrie',
    description: 'Unstoppable in server rooms and ELV sites; on-site efficiency +20%.',
  },
  老实人: {
    name: 'Dependable Workhorse',
    description: 'Diligent and never shifts blame (+8% efficiency); loyal and lowers risk.',
  },
  线缆魔术师: {
    name: 'Cable Magician',
    description: 'Obsessively tidy rack wiring that passes inspection first try (+16%, lowers risk).',
  },
  差旅达人: {
    name: 'Frequent-Flyer Tech',
    description: 'Lives on client sites year-round; efficiency +12%.',
  },
  焊枪老炮: {
    name: 'Soldering Veteran',
    description: 'Can resurrect any legacy hardware from the dead; efficiency +18%.',
  },

  // SEC
  零信任偏执狂: {
    name: 'Zero-Trust Paranoiac',
    description: 'Audits every single config line (+14%); sharply lowers security risks.',
  },
  红队退役: {
    name: 'Ex-Red-Teamer',
    description: 'Pen-test and drill champion; cybersecurity delivery efficiency +22%.',
  },
  等保活字典: {
    name: 'Walking Compliance Codex',
    description: 'Recites security clauses verbatim (+12%); strongly reinforces Compliance Shield.',
  },
  漏洞猎手: {
    name: 'Zero-Day Hunter',
    description: 'Patches critical vulnerabilities before launch; efficiency +18%.',
  },

  // PMO
  台账魔人: {
    name: 'Ledger Perfectionist',
    description: 'Every invoice and contract archived to perfection (+12%); an auditor’s nemesis.',
  },
  向上管理: {
    name: 'Upward-Mgmt Pro',
    description: 'Master of HQ weekly status decks; coordination efficiency +16%.',
  },
  外包管家: {
    name: 'Vendor Wrangler',
    description: 'Locks subcontractors onto milestones with zero slippage; efficiency +18%.',
  },
  流程铁面: {
    name: 'Ironclad Process Cop',
    description: 'Blocks shady expense claims cold (+10%); holds the compliance bottom line.',
  },

  // FIN
  砍价圣手: {
    name: 'Master Haggler',
    description: 'Always shaves a slice off subcontractor quotes; coordination efficiency +14%.',
  },
  票据显微镜: {
    name: 'Receipt Microscope',
    description: 'Spots red-flag invoices at a glance (+10%); elite compliance defense.',
  },
  招采铁娘子: {
    name: 'Iron Lady of Tenders',
    description: 'Top-tier gov & enterprise bid packaging (+16% efficiency, lowers risk).',
  },
  招采神算手: {
    name: 'Tender Grandmaster',
    description: 'Top-tier gov & enterprise bid packaging (+16% efficiency, lowers risk).',
  },
  精算达人: {
    name: 'Precision Actuary',
    description: 'Pinpoint P&L modeling (+12% efficiency); steadily reins in project variance.',
  },

  // FDE
  六边形战士: {
    name: 'Hexagon All-Rounder',
    description: 'Specs, code, and site ops in one person (+24%); immune to R&D vs. product turf wars.',
  },
  客户定海神针: {
    name: 'Executive Room Anchor',
    description: 'Walks into the client boardroom and everyone calms down (+20%, Morale +2).',
  },
  一线架构师: {
    name: 'Frontline Architect',
    description: 'Builds a live demo on-site for instant sign-off; blazing delivery (+26%).',
  },
};

export const EN_BGM_MOOD_META: Record<
  BgmMood,
  { label: string; subtitle: string }
> = {
  TRIUMPHANT: { label: 'Triumphant March', subtitle: 'Unstoppable Momentum' },
  ELEGANT_1: { label: 'Victoria Waltz', subtitle: 'Poised & Composed' },
  ELEGANT_2: { label: 'Amber Tea Salon', subtitle: 'Calm & Leisurely' },
  TENSE: { label: 'Audit Alarm Sonata', subtitle: 'Risk Alert' },
  MELANCHOLY: { label: 'Rainy Pantry Blues', subtitle: 'Low Morale' },
  EERIE: { label: 'Red-Ink Nocturne', subtitle: 'In the Red' },
};

export const EN_LEADERBOARD_MODES: Record<
  LeaderboardMode,
  { label: string; shortLabel: string; subtitle: string }
> = {
  NORMAL: {
    label: 'Classic Mode',
    shortLabel: 'Classic',
    subtitle: 'No Ops Talents · Pure Hardcore Management',
  },
  DARK: {
    label: 'Shadow Tycoon',
    shortLabel: 'Shadow Tycoon',
    subtitle: 'Talent Track · Gray Markets & High-Seas Gambler',
  },
  ROYAL: {
    label: 'Ops Maestro',
    shortLabel: 'Ops Maestro',
    subtitle: 'Talent Track · Capital Plays & Peak Efficiency',
  },
  HERO: {
    label: 'Ironclad CEO',
    shortLabel: 'Ironclad CEO',
    subtitle: 'Talent Track · Victoria Harbour Shark & Hands-On Grit',
  },
};
