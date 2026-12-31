export interface EnVictoryEndingText {
  title: string;
  subtitle: string;
  stamp: string;
  headline: string;
  epilogue: string;
}

export interface EnFailureEndingText {
  title: string;
  subtitle: string;
  stamp: string;
  headline: string;
  epilogue: string;
  unlockHint: string;
}

export interface EnGradeRemarkText {
  label: string;
  comment: string;
}

export interface EnAchievementText {
  title: string;
  condition: string;
  flavor: string;
}

export const EN_VICTORY_ENDINGS: Record<string, EnVictoryEndingText> = {
  END_IPO_BELL: {
    title: 'Main Board IPO · Ringing the Bell!',
    subtitle: 'Peak Governance × Peak Profit · Legendary Ending',
    stamp: 'IPO BELL',
    headline:
      'Miracle on the Harbour! "Aethereal" Lists on the Main Board as the HKEX Gong Echoes Across Victoria Harbour!',
    epilogue:
      'Over 24 relentless months, you took a five-person satellite office and conquered the capital markets with spotless governance and explosive in-house product revenue. Under the blinding spotlights, you and your founding core strike the listing gong together—every 2 a.m. war room and narrow escape has turned into pure gold.',
  },
  END_TECH_TITAN: {
    title: 'Industry Unicorn · Commercial Juggernaut',
    subtitle: 'Solid Governance × Peak Profit · Titan Rising Ending',
    stamp: 'TECH UNICORN',
    headline:
      'Revenue Skyrockets! Aethereal Emerges as a Greater Bay Area Digital Powerhouse',
    epilogue:
      'Armed with ruthless deal-closing instincts and a snowballing cash pile, you scaled the headcount fast and locked down flagship enterprise contracts across the region. Sure, the occasional late-night crunch sparks pantry grumbling, but fat bonuses keep everyone smiling—and the front row of every industry summit has your name reserved.',
  },
  END_RICH_TYCOON: {
    title: 'Wild West Growth · Cash-Drunk Maverick',
    subtitle: 'Loose Governance × Peak Profit · Legendary Tycoon Ending',
    stamp: 'CASH MOUNTAIN',
    headline:
      'Corporate Sorcery! Zero Process, Pure Vibes—Yet the Balance Sheet Is Overflowing With Cash',
    epilogue:
      'Nobody quite understands how an IT shop where people bicker in the pantry and scramble to backfill compliance logs managed to amass a literal mountain of cash. Call it uncanny market instinct—or shameless luck. Even the internal auditors could only shake their heads and mutter: "Fine. Hard to argue with those margins."',
  },
  END_GROUP_PILLAR: {
    title: 'Pillar of the Group · Digital Nerve Centre',
    subtitle: 'Peak Governance × Steady Profit · HQ Favourite Ending',
    stamp: 'GROUP PILLAR',
    headline:
      'Rock Solid! Aethereal Officially Upgraded to Tier-1 Group Digital Headquarters',
    epilogue:
      'In two years you forged an ironclad unit: sky-high morale, zero major audit findings, and clockwork delivery. The Group Board voted unanimously to grant you expanded headcount and a seat at the strategy table—never again will you have to build freebie vanity dashboards just to keep sister divisions happy!',
  },
  END_STEADY_CRAFT: {
    title: 'Boutique Craftsmanship · Built to Last',
    subtitle: 'Solid Governance × Steady Profit · Evergreen Studio Ending',
    stamp: 'EVERGREEN',
    headline:
      'No Burnout, No Meltdown: The Rare IT Shop Where Engineers Can Actually Afford a Mortgage',
    epilogue:
      'You refused to chase empty hype cycles and refused to wring your team dry. Through a brutal tech winter, your office stood like a warm, well-oiled Victoria Harbour workshop—paycheques on time, milestones delivered, profits steady. Word spread fast: this is the dream gig everyone in town wants.',
  },
  END_SURVIVOR_GRIT: {
    title: 'Scrapyard Warlord · Extreme Survivor',
    subtitle: 'Loose Governance × Steady Profit · Iron-Will Ending',
    stamp: 'SURVIVED',
    headline:
      '730 Days of Chaos! How One Scrappy IT Team Fought Through Every Crisis Alive',
    epilogue:
      'Two years on a relentless rollercoaster—Black Rainstorm outages, ghosting vendors, surprise audit raids, and multiple waves of staff turnover. Yet by sheer stubborn grit you kept the ledger safely in the black. Around the industry, they call you the unkillable cockroach of enterprise IT.',
  },
  END_IDEALIST_POOR: {
    title: 'Reputation Saint · Broke Idealist',
    subtitle: 'Peak Governance × Tight Cash · Cult-Hero Ending',
    stamp: 'BELOVED BOSS',
    headline:
      'Thin Margins, Priceless Goodwill: The IT Shop Showered With Client Plaques and Industry Respect',
    epilogue:
      'Client offices are lined with your commendation banners, employees swear you are the last decent boss left in tech, and the audit binder is cleaner than fresh snow. The only hiccup is razor-thin profit—though VCs have already spotted your sterling brand and are lining up a fresh cheque.',
  },
  END_PAPER_TIGER: {
    title: 'Optics Grandmaster · Deck-Driven Survival',
    subtitle: 'Solid Governance × Tight Cash · Corporate Actor Ending',
    stamp: 'OPTICS WIN',
    headline:
      'Gorgeously Animated Slides, Paper-Thin Ledger: Masterful Executive Storytelling Secures Another Two-Year Mandate',
    epilogue:
      'Top-line growth was sluggish and cash stayed perpetually tight, yet through impeccably timed upward management, glossy quarterly decks, and passable compliance scores, you charmed the Board into rubber-stamping your next two-year term.',
  },
  END_QUIET_RESET: {
    title: 'Graceful Exit · Waiting for Spring',
    subtitle: 'Loose Governance × Tight Cash · Quiet Reset Ending',
    stamp: 'WRAPPED UP',
    headline:
      'Two Years Complete: Neither Legend Nor Disaster—Time to Pack Up and Go Again',
    epilogue:
      'Squeezed between tight budgets and internal friction, you somehow ground out all 24 months without going bust or getting sacked. Sunset light spills across the quiet desks as you close your notebook and exhale—next run, you know how Aethereal really works.',
  },
  END_SWEATSHOP: {
    title: 'Sweatshop Empire · Trainee Assembly Line',
    subtitle: 'Hidden Ending · The Ultimate Form of "Cost Optimisation"',
    stamp: 'SWEATSHOP',
    headline:
      'Industry Shocker! Wall-to-Wall Intern Lanyards Earn "Aethereal" Title of Most Hardcore Boot Camp of the Year!',
    epilogue:
      'Term complete. Push open the glass doors of your harbourfront office and all you see are fresh-faced Management Trainees armed with iced lemon tea and instant noodles—over half the company is bargain-bin junior labour! Sipping from your thermos, you beam on patrol: "Exposure to multiple projects is the best compensation for young people!" Anonymous job-board threads may have blacklisted you, but your cost-crushing wizardry is now a permanent cautionary case study in business schools.',
  },
  END_DARK_ENTERPRISE: {
    title: 'Shadow Conglomerate · High-Seas Casino Tycoon',
    subtitle: 'Hidden Ending · Over a Dozen Casino Voyages and Still Standing',
    stamp: 'DARK EMPIRE',
    headline:
      'Victoria Harbour Urban Legend! Code and Tenders by Day, High-Seas Casino Cruises by Night—"Aethereal" Becomes a Corporate Underworld Myth!',
    epilogue:
      'Twenty-four months without an audit meltdown or a cash crunch—all while sneaking the company chop aboard international-waters gambling ships more than twelve times and walking away unscathed! Tonight, neon lights and roulette gold shimmer across the harbour. Everyone whispers that you are an IT subsidiary by day, and an untouchable shadow syndicate by night.',
  },
  END_REVOLVING_DOOR: {
    title: 'Revolving Door · Iron Barracks, Flowing Soldiers',
    subtitle: 'Hidden Ending · ≥10 Departures and Still ≥10 Staff at Finish',
    stamp: 'REVOLVING DOOR',
    headline:
      'Harbourfront HR Marvel! "Aethereal" Says Goodbye to Over Ten Veterans in Two Years—Yet Every Desk Is Still Packed!',
    epilogue:
      'Firings, resignations, big-tech poaching, even Mark Six lottery retirements—your glass entrance spun like a turbine as more than ten colleagues packed their boxes. Miraculously, fresh hires kept pouring in to fill every seat, leaving you ten-plus strong at the final whistle. Local headhunters agree: your company is basically the Whampoa Military Academy of Hong Kong tech.',
  },
};

export const EN_FAILURE_ENDINGS: Record<
  'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN',
  EnFailureEndingText
> = {
  KPI_DISMISSED: {
    title: 'Annual KPI Missed · Summary Dismissal',
    subtitle: 'Year-End Review Elimination · Performance Red Line Breached',
    stamp: 'DISMISSED',
    headline:
      'Group HR Bulletin: Subsidiary GM Relieved Immediately After Falling Below 60 on Year-End KPI Review!',
    epilogue:
      'Drizzle streaks down the boardroom glass while that glaring red KPI threshold glows on the projector screen. Carrying a cardboard box stuffed with notebooks and lanyards, you step out of HQ—in a conglomerate, beating the market means nothing if you flunk the internal scorecard.',
    unlockHint:
      'Triggered when Group KPI is below 60 at fiscal year-end (Month 12 or Month 24).',
  },
  AUDIT_MELTDOWN: {
    title: 'Audit Compliance Meltdown · Operations Frozen',
    subtitle: 'Compliance Red Line Elimination · Total Control Failure',
    stamp: 'AUDIT FREEZE',
    headline:
      'Breaking Notice! Internal Compliance Plunges Below 20—All Subsidiary Operations Sealed Pending Investigation!',
    epilogue:
      'Fluorescent lights blaze past midnight as crimson audit seals are slapped across server racks and filing rooms. Months of corners cut and buried risks have detonated all at once, slamming an abrupt full stop on every grand ambition.',
    unlockHint:
      'Triggered when Audit Compliance stays below 20 for 2 consecutive months without meltdown immunity.',
  },
  BANKRUPT: {
    title: 'Cash Flow Collapsed · Bankruptcy Declared',
    subtitle: 'Consecutive Deficit Elimination · Liquidity Exhausted',
    stamp: 'BANKRUPT',
    headline:
      'Flash Alert! Aethereal IT Subsidiary Enters Formal Liquidation After Three Straight Months in the Red!',
    epilogue:
      'Late afternoon sun washes over an empty harbourfront office, illuminating unopened rent demands and final payroll statements beside dark monitors. You close the ledger one last time—next run, protecting cash flow is the first law of survival.',
    unlockHint:
      'Triggered when cash on hand remains negative for 3 consecutive months.',
  },
};

export const EN_VICTORY_UNLOCK_HINTS: Record<string, string> = {
  END_IPO_BELL:
    'Survive 24 months · High Management (S/A) × High Profit (S, Total Liquid Assets > HK$22M)',
  END_TECH_TITAN:
    'Survive 24 months · Mid Management (B) × High Profit (S, Total Liquid Assets > HK$22M)',
  END_RICH_TYCOON:
    'Survive 24 months · Low Management (C/D) × High Profit (S, Total Liquid Assets > HK$22M)',
  END_GROUP_PILLAR:
    'Survive 24 months · High Management (S/A) × Mid Profit (A/B, HK$11M–HK$22M)',
  END_STEADY_CRAFT:
    'Survive 24 months · Mid Management (B) × Mid Profit (A/B, HK$11M–HK$22M)',
  END_SURVIVOR_GRIT:
    'Survive 24 months · Low Management (C/D) × Mid Profit (A/B, HK$11M–HK$22M)',
  END_IDEALIST_POOR:
    'Survive 24 months · High Management (S/A) × Low Profit (C/D, ≤ HK$11M)',
  END_PAPER_TIGER:
    'Survive 24 months · Mid Management (B) × Low Profit (C/D, ≤ HK$11M)',
  END_QUIET_RESET:
    'Survive 24 months · Low Management (C/D) × Low Profit (C/D, ≤ HK$11M)',
  END_SWEATSHOP:
    'Secret condition: Rumour has it one firm finished the term with more than half its desks filled by bargain-rate rookies...',
  END_DARK_ENTERPRISE:
    'Secret condition: Rumour has it one boss hit the high-seas casino cruises over a dozen times in two years—and still made it to the finish line...',
  END_REVOLVING_DOOR:
    'Secret condition: Rumour has it one firm waved goodbye to over ten staff in two years, yet still had ten-plus heads warming the seats at settlement...',
};

export const EN_MGMT_GRADE_REMARKS: Record<
  'S' | 'A' | 'B' | 'C' | 'D',
  EnGradeRemarkText
> = {
  S: {
    label: 'Governance Paragon · Textbook Captain',
    comment:
      'Auditors arrived to grill you and left taking notes; staff turnover is lower than a tenured civil-service post; clients gasp in disbelief that your team actually follows SOPs!',
  },
  A: {
    label: 'Steady Hand · Culture & Controls Locked In',
    comment:
      'You walked the occasional tightrope between midnight decks and sudden Black Rainstorms, yet team spirit and internal controls never faltered—HQ executives praise you by name at every town hall.',
  },
  B: {
    label: 'Pragmatic Fixer · Bumpy Yet Passing',
    comment:
      'A few backdated sign-offs here, a skipped team-building there—powered by silver-tongued diplomacy and an iron stomach, you steered this little IT boat safely past two years of reefs.',
  },
  C: {
    label: 'Chief Firefighter · Dancing on the Edge',
    comment:
      'Your antics are daily pantry folklore and compliance red lines served as your skipping rope, yet you somehow patched every ticking bomb seconds before detonation.',
  },
  D: {
    label: 'Creative Director of Organized Chaos',
    comment:
      'Surviving 24 full months on governance this improvised—without getting sacked or audit-frozen—remains one of the great unsolved mysteries of modern corporate management.',
  },
};

export const EN_OP_GRADE_REMARKS: Record<
  'S' | 'A' | 'B' | 'C' | 'D',
  EnGradeRemarkText
> = {
  S: {
    label: 'Money-Printing Commercial Miracle',
    comment:
      'Cash reserves are so thick Finance gets hand cramps tallying bank interest; flagship in-house deals and outsourcing cash cows both soar, and investment bankers queue downstairs just to buy you coffee!',
  },
  A: {
    label: 'High-Growth Profit Engine',
    comment:
      'Scaled from a scrappy start-up pod into an industry heavyweight with climbing revenues and fat reserves—your year-end bonus pool turned every sister subsidiary green with envy.',
  },
  B: {
    label: 'Steady-Profit Sweet Spot',
    comment:
      'No overnight windfalls, but always a healthy safety cushion on the books. Every honest dollar was earned cleanly, quietly outperforming 80% of peer IT subsidiaries.',
  },
  C: {
    label: 'Skimming-the-Ground Cash-Flow Acrobats',
    comment:
      'Your bank balance looked like an erratic ECG—every payroll eve survived on last-second client collections and shameless HQ favours, yet somehow the pulse never flatlined.',
  },
  D: {
    label: 'Non-Profit IT Survival Specimen',
    comment:
      'Two years of non-stop hustle and the ledger reveals every cent went to rent, payroll, and cloud bills. The only real profit? Priceless "industry experience."',
  },
};

export const EN_ACHIEVEMENT_TIER_META: Record<
  'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM',
  { label: string; shortLabel: string }
> = {
  BRONZE: {
    label: 'Bronze Medal',
    shortLabel: 'Bronze',
  },
  SILVER: {
    label: 'Silver Medal',
    shortLabel: 'Silver',
  },
  GOLD: {
    label: 'Gold Medal',
    shortLabel: 'Gold',
  },
  PLATINUM: {
    label: 'Platinum Achievement',
    shortLabel: 'Platinum',
  },
};

export const EN_ACHIEVEMENT_CATEGORY_LABELS: Record<
  'ENDING' | 'HR' | 'BUSINESS' | 'ACTION' | 'LEGEND',
  string
> = {
  ENDING: 'Ending Milestones',
  HR: 'People & Culture',
  BUSINESS: 'Operations & Strategy',
  ACTION: 'Executive Moves',
  LEGEND: 'Hall of Fame',
};

export const EN_ACHIEVEMENTS: Record<string, EnAchievementText> = {
  ACH_FIRST_ENDING: {
    title: 'Beauty Begins With Departure',
    condition: 'Complete any ending (any mode)',
    flavor:
      'Whether you ring the IPO bell or bow out gracefully, having the nerve to take the helm of this tech subsidiary is the boldest first step of all.',
  },
  ACH_DARK_ENDING: {
    title: 'Point of No Return',
    condition: 'Complete a Victory ending with the Shadow Merchant talent branch',
    flavor:
      'Dancing along compliance red lines and capital undercurrents, you authored Victoria Harbour’s most feared dark-arts business legend.',
  },
  ACH_ROYAL_ENDING: {
    title: 'All According to Plan',
    condition: 'Complete a Victory ending with the Ops Master talent branch',
    flavor:
      'Agile delivery, zero-defect controls, and compounding returns—orthodox operational mastery played out down to your last decimal.',
  },
  ACH_HERO_ENDING: {
    title: 'Fine, I’ll Do It Myself',
    condition: 'Complete a Victory ending with the Super Leader talent branch',
    flavor:
      'Armies are easy to hire, heroes are not—when every escalation stalls out, the boss powers up and charges straight onto the front line!',
  },
  ACH_FAILURE_ENDING: {
    title: 'Face the Music',
    condition: 'Trigger any elimination ending',
    flavor:
      'Bankruptcy, audit freeze, KPI dismissal... corporate life has its brutal falls, and owning the wreckage is the prologue to your comeback.',
  },
  ACH_FIRE_TEN: {
    title: 'Outlived Their Usefulness',
    condition: 'Fire 10 employees in a single run',
    flavor:
      'By the tenth N+1 severance letter, your HR Director has perfected the three-minute offboarding handshake down to pure muscle memory.',
  },
  ACH_FIRE_ALL_STARTERS: {
    title: 'I Walk the Rest Alone',
    condition: 'Fire all 5 original starter employees',
    flavor:
      'Peter, CoCo, Leona, Rona, and William—all gone. The original five-person founding crew has vanished, leaving you alone with the Victoria Harbour sunset.',
  },
  ACH_LOTTERY_QUIT: {
    title: 'Who’s the Boss Now?',
    condition: 'Have an employee win the lottery and resign',
    flavor:
      'Hit a multi-million jackpot last night, bought the whole office artisanal milk tea this morning, and handed in their badge with a serene smile—nobody in the building envies you right now.',
  },
  ACH_DOUBLE_HUNDRED: {
    title: 'How Are You Even Running This?',
    condition: 'Reach 100 in both Group KPI and Audit Compliance simultaneously',
    flavor:
      'Perfect 100 on Group KPI and a spotless 100 on Audit Compliance at the same time! Rivals are quietly asking if your firm is run by literal deities.',
  },
  ACH_TRAINEE_ACADEMY: {
    title: 'Boot Camp Now Enrolling',
    condition: 'Hire more than 6 Management Trainees',
    flavor:
      'Every desk is packed with trainee badges, iced lemon teas, and frantic note-taking—the tower next door thinks you opened an IT cram school!',
  },
  ACH_SIX_FDES: {
    title: 'Org Transformation Complete',
    condition: 'Employ 10 FDEs simultaneously',
    flavor:
      'Ten SSR gold-tier Forward Deployed Engineers who can pitch clients, architect systems, and ship on site—your org chart is the envy of the entire industry!',
  },
  ACH_FIRST_BID_LOSS: {
    title: 'Can’t Win Them All',
    condition: 'Lose your first tender bid',
    flavor:
      'An all-nighter binding a hundred-page RFP only to watch the rival shake hands on stage—chin up, the pipeline is long and the next bid is yours.',
  },
  ACH_THREE_OUTSOURCED: {
    title: 'Arbitrage High-Wire Act',
    condition: 'Run 3 outsourced projects simultaneously',
    flavor:
      'Three subcontracted deals spinning at once—chasing vendors with your left hand and sweet-talking clients with your right, earning every heart-stopping margin point!',
  },
  ACH_THREE_INHOUSE: {
    title: 'Full-Stack Sovereignty',
    condition: 'Run 3 in-house R&D projects simultaneously',
    flavor:
      'Three proprietary builds advancing in parallel with every line of core code and IP firmly in your own hands—a real tech moat is taking shape!',
  },
  ACH_TWENTY_EVENTS: {
    title: 'Never a Smooth Sail',
    condition: 'Encounter and resolve 20 random events',
    flavor:
      'Typhoon Signal No. 8, surprise audits, scope-creeping clients, vanishing vendors... twenty storms later, you don’t even blink when the roof blows off.',
  },
  ACH_TEN_PARENT_MEETINGS: {
    title: 'Do You Even Do Real Work?',
    condition: 'Hold 10 HQ Meetings with the parent company in one run',
    flavor:
      'Even the HQ lobby receptionist has memorised your tea order—upward management and compliance optics really are a core competency!',
  },
  ACH_TEN_BEGGING: {
    title: 'Spare a Few Bucks, Boss?',
    condition: 'Use Beg for Funds 10 times in one run',
    flavor:
      'Ten rounds of hat-in-hand fundraising, cashing in every favour across Hong Kong and Mainland sister units—what’s a little ego when payroll is due?',
  },
  ACH_TEN_FIREFIGHTS: {
    title: 'The Secret Carry',
    condition: 'Use Executive Push / Firefight on projects 10 times in one run',
    flavor:
      'Ten all-nighters rewriting specs, patching code, and babysitting integration tests—the team has no idea their hardest-working IC is the GM!',
  },
  ACH_FIRST_GAMBLE: {
    title: 'Heaven or Hell',
    condition: 'Complete one Gambling executive action',
    flavor:
      'The moment you step onto that moonlit high-seas casino ship off Victoria Harbour, paradise and ruin hang on a single spin.',
  },
  ACH_FIRST_PR: {
    title: 'Keep Selling the Dream',
    condition: 'Run 10 PR / Reputation executive actions in one run',
    flavor:
      'Ten summit keynotes preaching digital transformation to thunderous applause—tell a story loud enough and often enough, and the whole industry buys in!',
  },
  ACH_ACCEPT_RAISE: {
    title: 'One for All, All for One',
    condition: 'Approve an employee’s raise request',
    flavor:
      'Share the wealth, keep the talent! You sign off the bump without hesitation, and your star performer rallies behind you for the next climb.',
  },
  ACH_REJECT_RAISE: {
    title: 'Let Them Walk',
    condition: 'Reject an employee’s raise request',
    flavor:
      'You calmly close the budget sheet and serve up a fresh vision pie—whether they stay or polish their CV is up to morale and fate now.',
  },
  ACH_NO_BONUS: {
    title: 'Times Are Tough for Us Too',
    condition: 'Pay zero year-end bonus',
    flavor:
      'A heartfelt thank-you email in the dead of winter—cash on the books is safe, though the office pantry has gone chillingly silent.',
  },
  ACH_FULL_BONUS: {
    title: 'No Tomorrow?',
    condition: 'Pay the full generous year-end bonus',
    flavor:
      '2.2× monthly salary plus luxury gift hampers for everyone! Social feeds explode with cheers while Finance quietly clutches their chest.',
  },
  ACH_VOLUNTARY_QUIT: {
    title: 'Not Everyone Works for Passion',
    condition: 'Have an employee leave voluntarily',
    flavor:
      'Just a lanyard and a polite resignation letter waiting on a clean desk at dawn—different roads ahead, and time to part ways.',
  },
  ACH_USE_OVERTIME: {
    title: 'Everyone’s Grinding These Days',
    condition: 'Use an Overtime Order to push a project',
    flavor:
      'Office lights burning at 2 a.m., iced Americanos flying alongside crunch mandates—and sure enough, that milestone bar lurches forward!',
  },
  ACH_NEGATIVE_CASHFLOW: {
    title: 'Strategic Loss, Obviously',
    condition:
      'Recover to positive cash after 2 consecutive negative months (dodging 3-month bankruptcy)',
    flavor:
      'Two straight months in the red with liquidators practically at the lobby, then a clutch Month-3 collection flips the books green—that’s called a strategic loss, look it up.',
  },
  ACH_MAX_SCALE: {
    title: 'Upgrading the Arsenal',
    condition: 'Expand the company to maximum scale (Tier 3)',
    flavor:
      'A full sea-view floor, 20 workstations, 9 concurrent project slots, and congratulatory flower stands lining the corridor—the little workshop is a heavyweight now!',
  },
  ACH_THIRTY_PROJECTS: {
    title: 'Booked and Busy',
    condition: 'Complete and accept 30 projects in a single run',
    flavor:
      'Thirty signed-off deliveries in 24 relentless months—printers smoking, company chop glowing red-hot. Your throughput is borderline inhuman!',
  },
  ACH_PLATINUM_AETHEREAL: {
    title: 'How Aethereal Works',
    condition: 'Unlock all other achievements',
    flavor: 'Through hardships to the stars.\nPer aspera ad astra',
  },
};
