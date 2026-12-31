import type { Language } from '../index';
import type { TechBranchMeta, TechNodeConfig } from '../../data/techTree';
import type { TechBranchId, TechId } from '../../types/game';

export interface EnTechBranchCopy {
  name: string;
  subtitle: string;
  tagline: string;
  badge: string;
  leftLaneName: string;
  rightLaneName: string;
  signaturePreview: string;
}

export interface EnTechNodeCopy {
  name: string;
  shortTag: string;
  effectSummary: string;
  flavorText: string;
}

export const EN_TECH_BRANCHES: Record<TechBranchId, EnTechBranchCopy> = {
  DARK: {
    name: 'Shadow Tycoon',
    subtitle: 'Ignore Compliance · Pure Profit',
    tagline:
      'Rip off the internal-control shackles — scale profits through offshore scapegoats, ruthless cost-cutting, and industrialized grey-market arbitrage!',
    badge: 'Shadow',
    leftLaneName: 'Ruthless Margin Track',
    rightLaneName: 'Grey Arbitrage Track',
    signaturePreview:
      'Immunity to Compliance < 20 Audit Meltdown right at L1; L6 adds +12% arbitrage per project & unlimited Mark Six high-roller draws!',
  },
  ROYAL: {
    name: 'Ops Master',
    subtitle: 'Peak Efficiency · Org Evolution',
    tagline:
      'Command the floor with precision — streamline CI/CD pipelines, shatter concurrency caps, and achieve zero-defect delivery all the way to the Main Board IPO!',
    badge: 'Mastery',
    leftLaneName: 'Engineering Velocity Track',
    rightLaneName: 'Platform & QA Track',
    signaturePreview:
      'Lowers in-house power gates, breaks concurrency cap to 2.05x, and L6 grants +8% automatic monthly progress to all projects!',
  },
  HERO: {
    name: 'Super Executive',
    subtitle: 'One-Man Army · Fortune Bender',
    tagline:
      'Become Central\'s golden-aura CEO and Victoria Harbour\'s luckiest shark — bend fate with extra actions, double firefighting, rerolls, and high-stakes Blackjack!',
    badge: 'Legend',
    leftLaneName: 'Executive Overdrive Track',
    rightLaneName: 'Destiny & High-Roller Track',
    signaturePreview:
      'Lower HP costs + double firefighting + fate rerolls; L6 grants +1 Exec Action/turn & permanent burnout hospitalization immunity!',
  },
};

export const EN_TECH_NODES: Record<TechId, EnTechNodeCopy> = {
  // ==================== 🕶️ DARK: Shadow Tycoon (10 nodes) ====================
  DARK_L1: {
    name: 'Offshore Shell Firewall',
    shortTag: 'Meltdown Immunity',
    effectSummary:
      'Core Immunity: Even if Compliance drops below 20, you never trigger an "Audit Meltdown" game over! (However, while Compliance < 20, you pay HK$200K/month in offshore hush money and lose -2 Reputation.)',
    flavorText:
      '"Nest enough Cayman and BVI shells, and audit notices will never catch up to our company chop."',
  },
  DARK_L2A: {
    name: 'Cutthroat Actuarial Squeeze',
    shortTag: 'Extreme Cost-Cut',
    effectSummary:
      'In-house [Penny-Pinching] profit savings rise from 12% to 20%, while its progress slowdown eases from -10% to -5%.',
    flavorText:
      '"Downgrade the servers, halve QA, squeeze vendors — every dollar shaved goes straight to EBITDA!"',
  },
  DARK_L2B: {
    name: 'Back-Channel Kickback Desk',
    shortTag: 'Grey Cash +25%',
    effectSummary:
      'All [Grey-Market Side Hustle] cash payouts across the 50 mid-month interludes increase by +25%.',
    flavorText:
      '"Pass-through fees and advisory kickbacks pay 25% more once you know which back door to knock on."',
  },
  DARK_L3A: {
    name: 'Shadow Subcontracting Squeeze',
    shortTag: 'Outsource -6% · Sign -40%',
    effectSummary:
      'Extra -6% subcontracting cost on all Outsourced Management projects; one-time hiring signing fees reduced by 40%.',
    flavorText:
      '"Subcontract three layers down to tier-3 shops, and pay new hires in three-year vesting vaporware."',
  },
  DARK_L3B: {
    name: 'Shell Company Fall-Guy Protocol',
    shortTag: 'Audit Fines -50%',
    effectSummary:
      'When quarterly/annual audits expose buried risks, cash fines are cut by 50%, and audit blowups no longer deduct Internal KPI!',
    flavorText:
      '"Every mess was caused by a temporary vendor or a departed predecessor — zero impact on our scorecard."',
  },
  DARK_L4A: {
    name: 'Payroll Complicity Network',
    shortTag: 'Payroll +15% · 40% Demon Card (+50% Profit)',
    effectSummary:
      'Pay +15% extra monthly payroll as hush money & informant stipends; 40% monthly chance to surface a staff-tipped Grey-Market Project (Demon Card: ignores all stat gates, grants zero stat rewards on completion, but pays +50% profit over same-tier projects)!',
    flavorText:
      '"Once the hush-money bonus lands, your troops will quietly slide the juiciest off-book deals right onto your desk."',
  },
  DARK_L4B: {
    name: 'Off-Book Treasury Arbitrage',
    shortTag: 'Yield +3%/mo · KPI Pass 40',
    effectSummary:
      'At month-end, if Cash > HK$1M, automatically earn 3% grey bridge-loan yield (capped at +HK$250K/month); annual Internal KPI pass line lowered from 60 to 40!',
    flavorText:
      '"Never let client prepayments sit idle — roll them into short-term bridge lending for effortless yield."',
  },
  DARK_L5A: {
    name: 'Shell Consortium Bid Pass',
    shortTag: 'Bypass Gov Gate',
    effectSummary:
      'Completely bypass the Compliance ≥ 50 gate on Government bids, and gain +18% overall win rate across all competitive tenders!',
    flavorText:
      '"Missing a license? Form a three-shell bidding ring — even the page numbers align to perfection."',
  },
  DARK_L5B: {
    name: 'Industrialized Grey-Ops Engine',
    shortTag: 'Grey +55% · No KPI Hit',
    effectSummary:
      'Greatly boosts mid-month grey-income trigger rate and adds another +30% payout (+55% total); projects delivered below compliance requirements incur zero KPI penalty!',
    flavorText:
      '"Once grey income becomes predictable recurring cash flow, compliance reports are just expensive scrap paper."',
  },
  DARK_L6: {
    name: 'Dark Path · High-Seas Whale',
    shortTag: 'Ultimate · +12% Arb · HK$2M Multi-Draw',
    effectSummary:
      'Arbitrage an extra +12% contract-value capital premium on every accepted project; [Embezzle Funds for Offshore Gambling] unlocks HK$500K / HK$1M / HK$2M stakes and consecutive draws ignoring HP & action points (up to 10 draws or until negative cash)!',
    flavorText:
      '"Revenue engineering, financial alchemy, and HK$2M-a-hand all-ins — you are the capital market\'s most feared apex predator!"',
  },

  // ==================== ⚙️ ROYAL: Ops Master (10 nodes) ====================
  ROYAL_L1: {
    name: 'Standardized Agile Playbook',
    shortTag: 'In-House Gate 110',
    effectSummary:
      'Core role power threshold for in-house delivery drops from 120/slot to 110/slot, noticeably accelerating all in-house projects!',
    flavorText:
      '"Crisp API contracts and spec reviews beat ten midnight war-rooms."',
  },
  ROYAL_L2A: {
    name: 'Cross-Functional Guild Handbook',
    shortTag: 'Cross 55% · Overflow 28%',
    effectSummary:
      'Cross-role coverage efficiency rises from 40% to 55%; overflow support efficiency beyond full staffing rises from 20% to 28%.',
    flavorText:
      '"Tear down the silos — engineers understand P&L, and sales actually understands system architecture."',
  },
  ROYAL_L2B: {
    name: 'Digital Internal-Control Ledger',
    shortTag: 'Compliance +6 · Safe AI',
    effectSummary:
      'All projects gain +6 baseline Compliance Shield at sign-off; using [AI Platform Boost] no longer plants compliance risks!',
    flavorText:
      '"Every contract, sign-off trail, and data-masking log is immutably audited on-chain."',
  },
  ROYAL_L3A: {
    name: 'Lean Engineering Foundation',
    shortTag: 'In-House 100 · Accel +16%',
    effectSummary:
      'In-house core role power threshold drops further to 100/slot; [Cash Acceleration] monthly progress boost rises from +10% to +16%.',
    flavorText:
      '"Once automated CI/CD hums, extra budget finally scales delivery speed linearly."',
  },
  ROYAL_L3B: {
    name: 'Automated QA & Zero-Defect Gates',
    shortTag: 'Clear 1 Risk/Q · Half Sleepwalk',
    effectSummary:
      'Automatically clears 1 buried audit risk before each quarterly audit (helping earn the +5 clean-audit Compliance bonus); partner sleepwalk frequency cut in half!',
    flavorText:
      '"Catch defects at the integration gate — subcontractors can\'t slip shoddy builds past automated tests."',
  },
  ROYAL_L4A: {
    name: 'Multi-Squad Concurrency Engine',
    shortTag: 'Concurrency Cap 2.05x',
    effectSummary:
      'Pure manpower monthly concurrency speed cap rises from 1.7x to 2.05x; Team Morale ≥ 80 triggers a +12% high-morale velocity boost!',
    flavorText:
      '"Decoupled microservices and parallel squads — big teams finally stop stepping on each other\'s toes."',
  },
  ROYAL_L4B: {
    name: 'Reusable Productization Platform',
    shortTag: 'Kit / 2 Projects · Shop -30%',
    effectSummary:
      '[In-House Productization Kit] drops every 2 in-house projects instead of 3, boosting progress by +18%; all shop items are permanently 30% off!',
    flavorText:
      '"Turn past deliveries into reusable modules and watch compounding engineering leverage kick in."',
  },
  ROYAL_L5A: {
    name: 'FDE Master Academy',
    shortTag: '2-Mo Train · Cap 168',
    effectSummary:
      'FDE training shortened from 3 to 2 months and cost cut from HK$300K to HK$200K; FDE efficiency cap rises to 168, and newly hired non-FDE cap rises to 142!',
    flavorText:
      '"An internal academy churning out elite full-stack FDEs fluent in both code and C-suite politics."',
  },
  ROYAL_L5B: {
    name: 'Capital Operations Virtuoso',
    shortTag: 'HK$300K Voucher · Early Pay +10%',
    effectSummary:
      'Unlocks exclusive item [VIP Client Gift Voucher] (HK$300K each, limit 1/month): attach to an Enterprise project for immediate early payout +10% performance bonus and +10% monthly progress; if unfinished past the original deadline, the client claws back 100%!',
    flavorText:
      '"Use precision performance bets to turbocharge working capital — just never miss a milestone."',
  },
  ROYAL_L6: {
    name: 'World-Class Engineering Excellence',
    shortTag: 'Ultimate · All +8% Progress',
    effectSummary:
      'All non-outsourced active projects gain +8% automatic systemic progress every month; +15 additional Compliance Shield across all projects; +1 extra grace month for overdue large orders!',
    flavorText:
      '"No gambling, no shady shortcuts — you built a precision tech powerhouse worthy of a century-long legacy!"',
  },

  // ==================== ⚡ HERO: Super Executive (10 nodes) ====================
  HERO_L1: {
    name: 'Iron Will · Energy Mastery',
    shortTag: 'Max HP +20 · Regen +23',
    effectSummary:
      'Boss Max HP permanently +20 (immediately restores +20 HP); natural monthly HP recovery increases from +15 to +23 HP!',
    flavorText:
      '"Signing tenders at 2 AM, jogging along the Victoria Harbour promenade by 6 AM."',
  },
  HERO_L2A: {
    name: 'Ruthless Executive Calendar',
    shortTag: 'Actions -5 HP · Rest +65',
    effectSummary:
      'All HP-consuming Executive Actions cost -5 HP (min 5 HP); [Rest & Recover] restores +65 HP instead of +50 HP.',
    flavorText:
      '"Kill every useless sync and spend every drop of executive stamina where it actually moves the needle."',
  },
  HERO_L2B: {
    name: 'Central Connections & Face',
    shortTag: 'Beg +35% · PR +2 Rep',
    effectSummary:
      '[Tap Personal Network] cash raised increases by +35% (cap rises to HK$700K); [Corporate PR] grants +2 extra Market Reputation per use.',
    flavorText:
      '"Three sentences over dim sum in Central and bridge capital is wired — that\'s personal credit equity."',
  },
  HERO_L3A: {
    name: 'CEO-as-Chief-Architect',
    shortTag: 'Firefight +22% · 2x/Turn',
    effectSummary:
      '[Hands-On Firefighting] single-use progress surge jumps from +10% to +22%, and can be executed up to 2 times per turn!',
    flavorText:
      '"Hand me the keyboard! I solo-coded the core gateway overnight back when you lot were still in uni!"',
  },
  HERO_L3B: {
    name: 'Charmed Life · Harbour Koi Aura',
    shortTag: 'Risk -50% · Drama -50%',
    effectSummary:
      'Halves audit-risk probabilities across all Crisis Event options; halves staff gossip, slacking, and sick-leave trigger rates!',
    flavorText:
      '"Somehow every landmine that blows up everyone else magically turns into a stepping stone under your feet."',
  },
  HERO_L4A: {
    name: 'Boardroom Upward Management',
    shortTag: 'Inject 40% · KPI +4',
    effectSummary:
      '[HQ Executive Alignment] capital injection chance rises from 10% to 40% (up to HK$800K), plus +4 extra Internal KPI every session!',
    flavorText:
      '"Three razor-sharp strategy slides and the Chairman approves fresh budget before the coffee cools."',
  },
  HERO_L4B: {
    name: 'Clutch Turnaround Instinct',
    shortTag: 'Event Reroll · Gains +30%',
    effectSummary:
      'Unlocks 1 free "Reroll Fate" per turn during Phase 4 [Crisis Event]; all positive cash & metric gains from Crisis Events are boosted by +30%!',
    flavorText:
      '"When the alarm bells ring, you always reshuffle a losing hand into a royal flush at the last second."',
  },
  HERO_L5A: {
    name: 'Magnetic Executive Charisma',
    shortTag: 'Gym +10 HP · 75 Morale Lock',
    effectSummary:
      '[Hit the Gym] doubles Max HP gain (+10) and boosts Morale +5; team immunity threshold against poaching & resignations relaxes from 90 to 75 Morale!',
    flavorText:
      '"Work for a leader like this, and headhunters offering double comp get left on read."',
  },
  HERO_L5B: {
    name: 'God of Gamblers · Harbour Shark',
    shortTag: 'Blackjack Duel · Safe VIP',
    effectSummary:
      '[Embezzle Funds for Offshore Gambling] upgrades to a Blackjack duel mini-game (Win +HK$1M / Blackjack +HK$5M / Push HK$0 / Lose -HK$500K); VIP Client Entertainment (KTV/Happy Valley) incurs zero Compliance loss and cuts outsourcing costs by -10%!',
    flavorText:
      '"Truth lives on the felt — an Ace of Spades plus a face card is the sweetest sound on Victoria Harbour."',
  },
  HERO_L6: {
    name: 'Fate-Bender · Legendary Helmsman',
    shortTag: 'Ultimate · +1 Action · No ER',
    effectSummary:
      'Permanently +1 Executive Action per turn (3 standard / 4 after Workout); halves all negative Crisis Event losses; permanent immunity to burnout hospitalization!',
    flavorText:
      '"Carrying an entire tech empire on your shoulders — Victoria Harbour\'s business legends now begin and end with your name!"',
  },
};

export function localizeTechBranch(
  branch: TechBranchMeta,
  lang: Language,
): TechBranchMeta {
  if (lang !== 'en') return branch;
  const en = EN_TECH_BRANCHES[branch.id];
  if (!en) return branch;
  return {
    ...branch,
    name: en.name,
    subtitle: en.subtitle,
    tagline: en.tagline,
    leftLaneName: en.leftLaneName,
    rightLaneName: en.rightLaneName,
    signaturePreview: en.signaturePreview,
  };
}

export function localizeTechNode(
  node: TechNodeConfig,
  lang: Language,
): TechNodeConfig {
  if (lang !== 'en') return node;
  const en = EN_TECH_NODES[node.id];
  if (!en) return node;
  return {
    ...node,
    name: en.name,
    shortTag: en.shortTag,
    effectSummary: en.effectSummary,
    flavorText: en.flavorText,
  };
}
