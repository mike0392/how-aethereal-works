import type { EventCard, EventOption } from '../../types/game';
import type { AnnualBonusOption } from '../../data/events';
import { formatMoney, type Language } from '../index';

export interface EnEventOptionTranslation {
  label: string;
  description: string;
  riskHint?: string;
  stampText: string;
  auditRiskTitle?: string;
  auditRiskSource?: string;
}

export interface EnEventCardTranslation {
  title: string;
  speaker: string;
  npcRole: string;
  dialogue: string;
  contextNote: string;
  options: Record<string, EnEventOptionTranslation>;
}

export const EN_EVENT_CARDS: Record<string, EnEventCardTranslation> = {
  // ==================== Core 20 Workplace Events ====================
  evt_boss_changed: {
    title: 'Musical Chairs at the Top',
    speaker: 'Director Chen (Board Office)',
    npcRole: 'Group Executive HR',
    dialogue:
      '"Red-header memo just dropped! VP Wang, who used to oversee our tech division, has been reassigned to Cultural Tourism. The newly parachuted VP Lin starts Monday — word is he despises the old regime’s slide decks. Better get your loyalty oath ready!"',
    contextNote:
      'New emperor, new court. Just as you decoded the last VP’s quirks, HQ strategy is about to whiplash again.',
    options: {
      opt_rewrite_deck: {
        label: 'Pull an all-nighter rewriting the strategy deck and welcome brief to pledge allegiance first',
        description:
          'You read the new boss’s room early and score KPI points, though PR materials cost cash and the team is running on fumes.',
        stampText: 'FIRST MOVER',
      },
      opt_data_report: {
        label: 'Skip the fluff — present clean compliance ledgers and full project P&Ls',
        description:
          'Hard numbers and spotless books win compliance and reputation points, even if the new VP finds you a bit dry.',
        stampText: 'BY THE BOOK',
      },
      opt_wait_and_see: {
        label: 'Lie low, keep quiet, and focus on frontline delivery and team stability',
        description:
          'The team avoids pointless churn and morale rebounds, though you barely register on the new VP’s radar.',
        stampText: 'WAIT & SEE',
      },
    },
  },

  evt_summit_allin: {
    title: 'One Silicon Valley Summit, Now All-In on the Latest Hype',
    speaker: 'VP Wang (Group Tech Division)',
    npcRole: 'Group Senior Leadership',
    dialogue:
      '"I couldn’t sleep a wink after last night’s Silicon Valley summit! Traditional systems integration is dead. By next month I want a live Embodied AI + Low-Altitude Economy case study — and I want the deck on Monday!"',
    contextNote:
      'Your core projects are mid-delivery, and nobody on staff has ever even touched a drone controller.',
    options: {
      opt_ppt_demo: {
        label: 'Whip up a concept sizzle reel overnight and rent a robot dog for a staged demo',
        description:
          'Spend a little to buy peace of mind and max out the VP’s emotional gratification.',
        riskHint: '⚠️ May plant an audit landmine (ad-hoc rental procurement compliance)',
        stampText: 'DECK PASSED',
        auditRiskTitle:
          'Missing acceptance vouchers for "Embodied AI Demo" equipment rental and promo collateral',
      },
      opt_real_rd: {
        label: 'Bite the bullet, spin up a real R&D project, and pull core engineers onto it',
        description:
          'Real budget goes into genuine exploration, earning hard-won industry credibility.',
        stampText: 'REAL PIVOT',
      },
      opt_push_back: {
        label: 'Write a 3,000-word feasibility memo politely pushing back on hype-chasing',
        description:
          'Data and payment-term math protect your core business, though the VP’s face turns thunderous.',
        stampText: 'PUSHED BACK',
      },
    },
  },

  evt_impossible_kpi: {
    title: 'Double External Revenue, Free Internal Support, Frozen Headcount',
    speaker: 'Director Liu (Group KPI Office)',
    npcRole: 'Corporate Planning & KPI',
    dialogue:
      '"Mid-year review just wrapped. HQ is raising your external revenue target by 40%, and you’ll also support sister departments’ digital requests pro bono in the spirit of synergy. Headcount? Frozen for the year!"',
    contextNote:
      'Dead silence in the boardroom. Only the AC compressor outside is weeping.',
    options: {
      opt_sign_pledge: {
        label: 'Grit your teeth, sign the blood oath, and rally the team with pep talks',
        description:
          'Compliance on the surface protects your KPI score while the staff survives on IV espresso.',
        stampText: 'BLOOD OATH',
      },
      opt_trade_terms: {
        label: 'Plead poverty on the spot: free internal work, but billable hours count toward KPI',
        description:
          'You haggle personally until your voice gives out, winning a sliver of breathing room.',
        stampText: 'HARD BARGAIN',
      },
      opt_outsourcing_cover: {
        label: 'Quietly hire a flexible-staffing agency off the books to plug the delivery gap',
        description:
          'Cash buys warm bodies to ease the crunch, but you are tiptoeing across a compliance minefield.',
        riskHint: '⚠️ High chance of an audit landmine (unauthorized subcontracting)',
        stampText: 'BACKDOOR HIRE',
        auditRiskTitle:
          'Unauthorized third-party labor subcontracting bypassing centralized procurement',
      },
    },
  },

  evt_free_3d_screen: {
    title: 'VIP Inspection Next Week: Sister Dept Demands a Free 3D Dashboard',
    speaker: 'Director Zhao (Sister Department)',
    npcRole: 'Group General Office',
    dialogue:
      '"Do me a solid, brother! Big Boss is inspecting next Wednesday. We need a cyberpunk 3D digital-twin cockpit — hardcoded mock data is fine. Budget? Hey, we’re all family here, no need to talk money!"',
    contextNote:
      'Zero budget, 5-day crunch. Do it for free or get tattled on to Group leadership.',
    options: {
      opt_build_free: {
        label: 'Pull all-nighters and build it free — sneak our company logo into the corner',
        description:
          'Team morale is radioactive, but the Big Boss nods approvingly during the walkthrough.',
        stampText: 'POLITICAL WIN',
      },
      opt_template_reuse: {
        label: 'Reskin an old project dashboard and stuff it with plausible fake numbers',
        description:
          'Cheap and fast — just pray the VIP doesn’t click any drill-down charts live.',
        riskHint: '⚠️ May plant an audit landmine (fabricated demo data & unapproved assets)',
        stampText: 'SMOKE & MIRRORS',
        auditRiskTitle:
          'Fabricated inspection dashboard data and unauthorized use of intranet assets',
      },
      opt_send_quote: {
        label: 'Follow protocol and send over a formal HK$180K project quotation',
        description:
          'Impeccable compliance, though the sister department immediately blacklists your extension.',
        stampText: 'BY PROTOCOL',
      },
    },
  },

  evt_partner_ghosting: {
    title: 'Night Before Acceptance, Partner PM Vanishes Into Thin Air',
    speaker: 'Partner Sales Rep Ma',
    npcRole: 'Ecosystem Partner',
    dialogue:
      '"Bro, our PM dropped his phone in a hotpot last night, totally unreachable... Wait, the API spec we sent you was the deprecated V1.0 from two years ago? Maybe tomorrow’s acceptance can just be... talked through?"',
    contextNote:
      'Final client sign-off is at 9:00 AM tomorrow, and every core endpoint is throwing HTTP 500.',
    options: {
      opt_allnighter_patch: {
        label: 'Lead an all-nighter packet-sniffing reverse-engineering sprint to ship a shim',
        description:
          'Pure engineering grit welds the hull shut. The project survives; your pulse barely does.',
        stampText: 'CLUTCH SAVE',
      },
      opt_pay_emergency: {
        label: 'Hire an emergency third-party specialist overnight and argue with the partner later',
        description:
          'Cash solves the fire tonight; the partner will almost certainly play dumb when invoiced.',
        stampText: 'PAID FIX',
      },
      opt_postpone_blame: {
        label: 'Send a formal letter blaming the partner and request an acceptance postponement',
        description:
          'Technically you’re right, but as prime contractor you still eat the reputation and schedule hit.',
        stampText: 'DELAYED',
      },
    },
  },

  evt_partner_missing_zero: {
    title: 'Joint Bid Disaster: Partner Dropped a Zero From Their Quote',
    speaker: 'Hardware Partner Old Sun',
    npcRole: 'Consortium Hardware Vendor',
    dialogue:
      '"We’re doomed! Our commercial rep fat-fingered the HK$1.8M server quote as HK$180K — and the award notice just went public! We’re walking away; you’re the lead bidder, figure it out!"',
    contextNote:
      'Abandoning the bid forfeits your bid bond and gets you blacklisted by the client for three years.',
    options: {
      opt_split_loss: {
        label: 'Subsidize part of the shortfall and force the partner to deliver through tears',
        description:
          'Painful cash bleed saves your bidding record — and earns you a Vendor Favor Voucher.',
        stampText: 'BLEED TO WIN',
      },
      opt_swap_spec: {
        label: 'Quietly collude with the partner to substitute downgraded hardware',
        description:
          'Saves serious cash now, but if an auditor checks serial numbers, the sky falls.',
        riskHint: '⚠️ Very high chance of a severe audit landmine (unauthorized spec downgrade)',
        stampText: 'BAIT & SWITCH',
        auditRiskTitle:
          'Unauthorized downgrade of awarded hardware specs deviating from tender BOM',
      },
      opt_legal_cancel: {
        label: 'Trigger legal recourse and proactively ask the client to void and re-tender',
        description:
          'Compliance stays spotless, but you lose the deal, the bid bond, and client goodwill.',
        stampText: 'CUT LOSSES',
      },
    },
  },

  evt_partner_overpromise: {
    title: 'Partner Sales Boasted About Non-Existent AI Features to the Client',
    speaker: 'Partner Star Salesman Kevin',
    npcRole: 'Channel Partner',
    dialogue:
      '"I just promised the Client Director our AI can predict which exact server-room Ethernet cable will snap in the next 72 hours! He was thrilled — he literally wrote it into the acceptance checklist in pen!"',
    contextNote:
      'Your lead architect is already marching toward the conference room wielding a mechanical keyboard.',
    options: {
      opt_rule_engine: {
        label: 'Have R&D crunch out a "Smart Fault Prediction Rule Engine" to spin the promise',
        description:
          'Repackaging fortune-telling as "threshold trend forecasting" takes a layer of skin off engineering.',
        stampText: 'SPUN IT',
      },
      opt_clarify_client: {
        label: 'Visit the client immediately to clarify technical boundaries and strike the clause',
        description:
          'You eat a royal scolding, but avoid a dead-end delivery and fraudulent sign-off.',
        stampText: 'REALITY CHECK',
      },
      opt_fake_alert: {
        label: 'Roll with it — code a random-number alert popup to get through acceptance',
        description:
          'Applause on demo day; whoever handles audit and ops later is on their own.',
        riskHint: '⚠️ High chance of an audit landmine (fraudulent acceptance feature)',
        stampText: 'VAPORWARE',
        auditRiskTitle:
          'Fraudulent acceptance demo (fabricated AI cable-fault prediction module)',
      },
    },
  },

  evt_elv_cabinet_fire: {
    title: 'ELV Subcontractor Wired 220V Mains Into the Client’s Network Rack',
    speaker: 'Client Facilities Manager Zhang',
    npcRole: 'Site Operations Lead',
    dialogue:
      '"Your subcontractors shoved 220V live power into a low-voltage switch port! The entire 3rd-floor rack is billowing blue smoke, and their foreman just grabbed his toolbox and jumped in a cab! Explain yourselves NOW!"',
    contextNote:
      'ELV-exclusive crisis: the client’s core switch is now a roasted sweet potato.',
    options: {
      opt_replace_fast: {
        label: 'Buy a brand-new replacement switch out of pocket overnight and compensate in full',
        description:
          'Hurts the wallet, but decisive ownership earns the client’s grudging respect.',
        stampText: 'FULL REDRESS',
      },
      opt_secondhand_fix: {
        label: 'Source a used identical switch from Sham Shui Po electronics stalls overnight',
        description:
          'Cuts the bill in half, but asset tags and warranty records are ticking time bombs.',
        riskHint: '⚠️ High chance of an audit landmine (cover-up & used-hardware swap)',
        stampText: 'SHADY SWAP',
        auditRiskTitle:
          'Unreported rack fire incident covered up with non-OEM secondhand hardware',
      },
      opt_freeze_claim: {
        label: 'Call police to document evidence, halt work, and file an insurance claim',
        description:
          'No wasted cash, but site work freezes solid and the schedule tanks.',
        stampText: 'SITE FROZEN',
      },
    },
  },

  evt_audit_380_invoice: {
    title: 'Auditors Obsess Over a Three-Year-Old HK$380 Cable Receipt',
    speaker: 'Auditor Yan',
    npcRole: 'Group Internal Audit Team',
    dialogue:
      '"This HK$380 expense claim from three years ago for RJ45 connectors — where are the three competitive price-comparison screenshots? You have 48 hours to produce original quotes, warehouse sign-offs, and a handwritten statement from the purchaser!"',
    contextNote:
      'The purchaser quit two years ago to open an artisanal pour-over coffee shop.',
    options: {
      opt_dig_archive: {
        label: 'Pause side tasks, ransack basement archives, and track down the ex-employee',
        description:
          'Total chaos for two days, but you barely close the compliance loop.',
        stampText: 'LOOP CLOSED',
      },
      opt_self_refund: {
        label: 'Refund the HK$380 out of pocket with a heartfelt self-criticism memo to close the case',
        description:
          'Exemplary contrition buys a quick exit before they dig any deeper.',
        stampText: 'QUICK SETTLE',
      },
      opt_photoshop_quote: {
        label: 'Have admin fabricate three retro e-commerce price screenshots overnight',
        description:
          'Fast and painless — until an auditor inspects the PNG creation timestamps.',
        riskHint: '⚠️ Very high chance of an audit landmine (forged audit evidence)',
        stampText: 'FORGED PROOF',
        auditRiskTitle:
          'Suspected fabrication of historical price-comparison screenshots during internal audit',
      },
    },
  },

  evt_colorful_black: {
    title: 'New Client Director Scraps 80% of UI — Demands "Colorful Black"',
    speaker: 'New Client Digital Director Chen',
    npcRole: 'Client Digital Transformation',
    dialogue:
      '"My predecessor’s UI looks prehistoric! I want understated luxury, executive gravitas, yet futuristic — give me a ‘colorful black’! Oh, and rewrite the core workflow to match my last company’s habits. Same contract price, of course!"',
    contextNote:
      'Software-exclusive nightmare: scope creep just detonated your sprint plan.',
    options: {
      opt_overtime_redo: {
        label: 'Swallow your pride, buy bubble tea for the devs, and grind out the redesign',
        description:
          'Client stays happy, but delivery slips and engineering morale takes a beating.',
        stampText: 'SCOPE EATEN',
      },
      opt_change_order: {
        label: 'Pull out the SOW and insist on a paid Change Request addendum',
        description:
          'The client grudgingly signs a small change fee, though you’re no longer their favorite vendor.',
        stampText: 'CHANGE ORDER',
      },
      opt_dark_theme_hack: {
        label: 'Slap on a slick dark-mode skin with particle effects — touch zero backend logic',
        description:
          'Masterclass in visual sleight of hand; the new director is somehow mesmerized.',
        riskHint: '⚠️ May plant an audit landmine (undocumented scope deviation)',
        stampText: 'SKIN DEEP',
        auditRiskTitle:
          'Unreviewed software requirement changes; deliverables deviate from meeting minutes',
      },
    },
  },

  evt_outsourcing_stock: {
    title: 'On-Site Outsourced Engineer Caught Day-Trading at Client Desk',
    speaker: 'Client Vendor Manager Ms. Li',
    npcRole: 'Client On-Site Supervisor',
    dialogue:
      '"Your seconded engineer was caught during our 10:00 AM floor check running dual-monitor candlestick charts with a live stock-tip stream on speaker! Give me a disciplinary plan today or we dock the entire month’s man-days!"',
    contextNote:
      'Staff-augmentation exclusive blowup: your cash cow almost flatlined.',
    options: {
      opt_apologize_fine: {
        label: 'Show up with a fruit basket, apologize, and credit back part of the monthly fee',
        description:
          'A little cash and pride lost, but the lucrative staffing framework contract stays intact.',
        stampText: 'FEE CREDITED',
      },
      opt_strict_discipline: {
        label: 'Issue a company-wide reprimand and install employee monitoring spyware to prove resolve',
        description:
          'The client applauds your discipline; your entire engineering floor erupts in mutiny.',
        stampText: 'IRON FIST',
      },
      opt_private_dinner: {
        label: 'Take the client supervisor out for a quiet dinner to make the photos disappear',
        description:
          'Zero billing deduction this month, though entertainment receipts just raised an audit eyebrow.',
        riskHint: '⚠️ May plant an audit landmine (irregular client hospitality)',
        stampText: 'HUSH DINNER',
        auditRiskTitle:
          'Unreported on-site misconduct accompanied by irregular client entertainment expenses',
      },
    },
  },

  evt_competitor_poach: {
    title: 'Poaching Alert! Rival Offers Double Pay to Your Star Engineer',
    speaker: 'Core Tech Lead',
    npcRole: 'Team Pillar',
    dialogue:
      '"Boss, I really love this team, but a Big Tech headhunter just slid a double-salary offer across my desk, and my mortgage rate just reset... Level with me — what’s my future here?"',
    contextNote:
      'Losing your anchor engineer will rattle active deliveries and team confidence.',
    options: {
      opt_retention_bonus: {
        label: 'Approve a HK$180K retention bonus on the spot + promise lead architect authority',
        description:
          'Hard cash talks — your star tears up the rival offer right in front of you!',
        stampText: 'STAR RETAINED',
      },
      opt_heart_talk: {
        label: 'Take them for late-night skewers, play the loyalty card, and promise year-end profit share',
        description:
          'You pour your heart out and barely hold the line, draining your own stamina.',
        stampText: 'HEART TO HEART',
      },
      opt_let_go_blessing: {
        label: 'Respect market rates, throw a classy farewell, and lock down handover docs immediately',
        description:
          'No budget blown, though the team feels deflated and project velocity dips.',
        stampText: 'CLASSY EXIT',
      },
    },
  },

  evt_zeroday_alert: {
    title: 'Production Zero-Day RCE Vulnerability — Overnight Regulatory Notice',
    speaker: 'Cyber Emergency Duty Officer',
    npcRole: 'Security Regulator',
    dialogue:
      '"2:15 AM urgent notice! A critical remote code execution 0-day was detected on the live platform your firm built. Patch and submit a root-cause forensics report by 12:00 noon today or face a public naming-and-shaming!"',
    contextNote:
      'Peak cybersecurity crunch time — every minute counts.',
    options: {
      opt_emergency_warroom: {
        label: 'Spin up an all-night war room, take downtime to patch, and hire emergency hardening support',
        description:
          'Costly sprint, but you pass re-verification at 11:50 AM with ten minutes to spare!',
        stampText: 'PATCHED IN TIME',
      },
      opt_waf_workaround: {
        label: 'Slap on a temporary WAF rule to block scanners and defer the real patch to next week',
        description:
          'Cheap and quick, but any deep regulatory re-scan will blow the lid right off.',
        riskHint: '⚠️ High chance of a security audit landmine (unremediated 0-day)',
        stampText: 'BAND-AID FIX',
        auditRiskTitle:
          'Critical 0-day RCE masked with temporary WAF rule without fixing root vulnerability',
      },
      opt_shut_system: {
        label: 'Pull the plug on production for 48 hours for a full forensic overhaul',
        description:
          'Compliance first, though the client’s angry calls melt your phone battery.',
        stampText: 'HARD SHUTDOWN',
      },
    },
  },

  evt_client_payment_delay: {
    title: 'Client Finance Closes Books Early — Payment Pushed to "Next Spring"',
    speaker: 'Client Finance Section Chief Sun',
    npcRole: 'Client Accounts Payable',
    dialogue:
      '"We got your invoice, sure, but our VP flew abroad on an inspection tour and locked his signing pen in his drawer. Take a 10% haircut for our express lane, or queue up again next spring?"',
    contextNote:
      'Cash reserves are tight; stretched receivables are slowly bleeding you dry.',
    options: {
      opt_discount_fastcash: {
        label: 'Swallow the discount for express settlement and bank HK$140K immediately',
        description:
          'Cash is king — surviving beats defending your pride!',
        stampText: 'CASH IN HAND',
      },
      opt_boss_camp_office: {
        label: 'Camp outside the client VP’s office corridor yourself until he signs',
        description:
          'Shameless persistence pries HK$110K loose, at heavy cost to your dignity and stamina.',
        stampText: 'CAMPED OUT',
      },
      opt_wait_standard: {
        label: 'Send a formal payment notice and wait in line — never discount contract terms',
        description:
          'Contractual integrity and compliance hold firm, though zero cash lands this month.',
        stampText: 'HELD THE LINE',
      },
    },
  },

  evt_cloud_bill_shock: {
    title: 'Idle Test GPUs Left Running — Cloud Bill Spikes to HK$180K',
    speaker: 'DevOps Engineer Ah Zhe',
    npcRole: 'Infrastructure Team',
    dialogue:
      '"Boss, SOS! Someone spun up eight H100s on the public cloud last week for a fine-tuning script and forgot to shut them down. The cloud vendor just sent a suspension warning for HK$180K..."',
    contextNote:
      'Your heart and your company cash flow both skip a beat.',
    options: {
      opt_negotiate_cloud: {
        label: 'Plead personally with the cloud key account manager for a 50% courtesy waiver',
        description:
          'They cut you a loyalty credit — you pay HK$100K net and enforce hard budget alerts.',
        stampText: 'BILL HALVED',
      },
      opt_pay_and_review: {
        label: 'Pay in full without docking staff pay, and roll out proper GPU approval gates',
        description:
          'The team is genuinely moved; morale and governance both tick upward.',
        stampText: 'OWNED IT',
      },
      opt_shift_project_cost: {
        label: 'Split the compute bill and bury it inside active client project expense lines',
        description:
          'Books look neat on the surface, but cross-project cost-shifting is audit catnip.',
        riskHint: '⚠️ High chance of an audit landmine (cross-project cost misallocation)',
        stampText: 'COOKED BOOKS',
        auditRiskTitle:
          'Improper cross-project allocation of public cloud GPU compute expenses',
      },
    },
  },

  evt_group_reorg_rumor: {
    title: 'Pantry Gossip: "HQ Is Merging & Downsizing Our Subsidiary"',
    speaker: 'HR & Admin Mei',
    npcRole: 'General Management',
    dialogue:
      '"Boss, an anonymous thread on the workplace forum claims HQ is folding us into a sister unit by year-end. Half the engineers have been updating their CVs all afternoon — nobody has pushed a single commit!"',
    contextNote:
      'Rumors travel faster than deployment failures, and morale is wobbling.',
    options: {
      opt_townhall_feast: {
        label: 'Hold a candid all-hands town hall + treat the whole company to a seafood buffet',
        description:
          'Full stomachs and transparent numbers calm the nerves overnight.',
        stampText: 'STEADY SHIP',
      },
      opt_ask_hq: {
        label: 'March straight to Group HQ and get explicit written backing from the top',
        description:
          'You return with a reassuring endorsement from HQ that steadies both morale and KPI.',
        stampText: 'HQ BACKING',
      },
      opt_ignore_rumor: {
        label: 'Blast a stern all-staff email ordering everyone "not to spread rumors"',
        description:
          'Costs nothing, but reads like a guilty confession — morale keeps sliding.',
        stampText: 'COLD MEMO',
      },
    },
  },

  evt_procurement_audit_tip: {
    title: 'Surprise E-Procurement Check: Three Vendors Share One Phone Number',
    speaker: 'Compliance & Risk Officer',
    npcRole: 'Group Risk Control',
    dialogue:
      '"Our system flagged the three hardware resellers from your last RFQ — all three listed the exact same landline number! This looks like bid-rigging. We need a convincing explanation immediately!"',
    contextNote:
      'In truth, a lazy buyer just asked a buddy to supply two "cover quotes."',
    options: {
      opt_redo_bidding: {
        label: 'Void the RFQ proactively, rerun open bidding, and issue an internal rectification',
        description:
          'Slight schedule slip and extra procurement cost, but the bomb is completely defused.',
        stampText: 'DEFUSED',
      },
      opt_explain_mistake: {
        label: 'File a memo blaming "vendor clerical typos" and push the contract through',
        description:
          'Buys a reprieve today, but leaves a glaring red flag permanently in the ledger.',
        riskHint: '⚠️ High chance of a severe audit landmine (suspected bid-rigging)',
        stampText: 'BLUFFED IT',
        auditRiskTitle:
          'Suspected related-party bid-rigging signed without re-tendering',
      },
      opt_hire_lawfirm: {
        label: 'Hire external compliance counsel for an independent review opinion',
        description:
          'Third-party backing cools the scrutiny and upgrades your procurement playbook.',
        stampText: 'COUNSEL CLEAR',
      },
    },
  },

  evt_integration_legacy_api: {
    title: 'Site Survey Shock: Client’s Core System Runs on Windows XP',
    speaker: 'Field Implementation Engineer',
    npcRole: 'Integration Delivery',
    dialogue:
      '"Boss, the client’s mission-critical database sits on a sealed Windows XP tower. No API, no source code, the original vendor went bankrupt in 2016, and the client forbids rebooting it!"',
    contextNote:
      'Classic systems-integration horror: welcome to digital archaeology.',
    options: {
      opt_rpa_screen: {
        label: 'Deploy RPA click-bots + OCR screen scraping to brute-force the integration',
        description:
          'Your architect gagged looking at it, but miraculously it works in production!',
        stampText: 'RPA HACK',
      },
      opt_db_mirror: {
        label: 'Assign a senior engineer to build a low-level read-only mirror sync tool',
        description:
          'Slower but rock-solid; the client’s IT head calls you a true professional.',
        stampText: 'CLEAN ARCH',
      },
      opt_scope_exclude: {
        label: 'Formally descope the legacy module as "technically non-integrable"',
        description:
          'Dodges a massive headache, though the client thinks you’re dodging hard work.',
        stampText: 'DESCOPED',
      },
    },
  },

  evt_annual_award_show: {
    title: 'Industry Summit Invites You to Accept "Digital Pioneer Award"',
    speaker: 'Summit Committee Secretary',
    npcRole: 'Industry Association',
    dialogue:
      '"Congratulations on being shortlisted! Just sponsor HK$150K for a booth + gala table, and tomorrow you take center stage for the trophy — plus photo ops with two heavyweight client CIOs for your press release!"',
    contextNote:
      'Everyone knows these awards are pay-to-play, yet market visibility is hard to come by.',
    options: {
      opt_buy_award: {
        label: 'Pay up, take the trophy center stage, and plaster the photo across LinkedIn and the lobby',
        description:
          'Marketing spend buys rare brand visibility and nods of approval from Group HQ.',
        stampText: 'TROPHY BOUGHT',
      },
      opt_free_panel: {
        label: 'Skip the sponsorship and pitch a hardcore technical case study for a free panel seat',
        description:
          'You command the stage off-the-cuff with real substance — credibility earned on merit!',
        stampText: 'MERIT WIN',
      },
      opt_decline_award: {
        label: 'Politely decline and put the budget toward quarterly team afternoon tea and OT meals',
        description:
          'Zero external buzz, but the office vibe is warm and appreciative.',
        stampText: 'TEAM FIRST',
      },
    },
  },

  evt_open_source_license: {
    title: 'Code Scan Red Alert: Core Module Pulled In a Viral GPL Library',
    speaker: 'IP Legal Counsel',
    npcRole: 'Group Legal Department',
    dialogue:
      '"Open-source compliance scan just tripped a red alarm! Your core delivery imports a copyleft GPL library. Ship this commercially and you could be forced to open-source the entire codebase — or face an IP lawsuit!"',
    contextNote:
      'Junior dev: "Wait, I thought anything you can git clone off GitHub is free..."',
    options: {
      opt_rewrite_clean: {
        label: 'Immediately refactor and swap it out for an Apache/MIT-licensed alternative',
        description:
          'Costs a bit of sprint velocity this month, but eliminates the IP liability completely.',
        stampText: 'CLEAN CODE',
      },
      opt_buy_commercial: {
        label: 'Purchase a proper commercial license from the maintainer once and for all',
        description:
          'Money buys total peace of mind without losing a single day on the schedule!',
        stampText: 'LICENSED',
      },
      opt_hide_source: {
        label: 'Obfuscate and compile into stripped binaries and bet nobody decompiles it',
        description:
          'Saves cash and time today, while burying a legal landmine under the client’s server.',
        riskHint: '⚠️ High chance of a legal & audit landmine (open-source IP infringement)',
        stampText: 'OBFUSCATED',
        auditRiskTitle:
          'Commercial deliverable embeds copyleft GPL library without license, creating IP liability',
      },
    },
  },

  // ==================== 15 Hong Kong Corporate & Civic Events ====================
  evt_hk_icac: {
    title: 'ICAC Corruption Prevention Visit: Tender Gift & Conflict Review',
    speaker: 'Officer Chan (Corruption Prevention Dept)',
    npcRole: 'Hong Kong ICAC',
    dialogue:
      '"Good morning! We’re from the ICAC Corruption Prevention Department, conducting a routine review of your HK tender conflict-of-interest declarations. By the way, were those double-yolk lotus mooncake hampers from vendors logged?"',
    contextNote:
      'ICAC’s famous North Point coffee smells lovely — and nobody ever wants an invitation to drink it.',
    options: {
      opt_icac_workshop: {
        label: 'Invite ICAC to run a company-wide integrity seminar and upgrade the e-declaration log',
        description:
          'Modest cost and effort yield gold-standard compliance credentials and client trust!',
        stampText: 'INTEGRITY STAR',
      },
      opt_icac_submit: {
        label: 'Hand over the past year’s full hospitality and gift ledger for transparent review',
        description:
          'They flag a couple of sloppy expense attachments; minor tweaks get you cleared cleanly.',
        stampText: 'CLEARED',
      },
      opt_icac_hide: {
        label: 'Bury a few pricey mooncake and vintage wine receipts under "miscellaneous supplies"',
        description:
          'Gets you through the afternoon, but a spot re-check will trigger a compliance catastrophe.',
        riskHint: '⚠️ Very high chance of a severe audit landmine (undisclosed vendor gifts)',
        stampText: 'RISKY COVER',
        auditRiskTitle:
          'Concealed vendor gifts and undisclosed conflict-of-interest crossing anti-corruption lines',
      },
    },
  },

  evt_hk_labour: {
    title: 'Labour Dept Surprise Site Inspection: Unverified Subcontractor Crew',
    speaker: 'Labour Inspector Lam',
    npcRole: 'Hong Kong Labour Department',
    dialogue:
      '"Hello, Labour Department joint inspection! Please produce Hong Kong IDs, Green Cards, employees’ compensation insurance policies, and sub-employment contracts for every worker on site immediately!"',
    contextNote:
      'On Hong Kong ELV and engineering sites, the main contractor carries joint liability for sub-tier labor compliance.',
    options: {
      opt_labour_strict: {
        label: 'Dismiss undocumented casuals on the spot and hire a licensed, fully insured crew',
        description:
          'Expensive, but the inspector actually commends your swift compliance response.',
        stampText: 'LICENSED CREW',
      },
      opt_labour_docs: {
        label: 'Have Finance & Procurement pull an all-nighter completing insurance and attendance logs',
        description:
          'Paperwork lands minutes before the deadline — everyone exhales a huge sigh of relief.',
        stampText: 'SAVED BY DOCS',
      },
      opt_labour_blame: {
        label: 'Claim the sub-subcontractor hired them privately and refuse to sign the rectification',
        description:
          'You catch an official warning letter, and the client starts questioning your site governance.',
        riskHint: '⚠️ High chance of an audit landmine (joint labor-compliance liability)',
        stampText: 'WARNING LETTER',
        auditRiskTitle:
          'Unresolved Labour Department site employment compliance warning',
      },
    },
  },

  evt_hk_mtr: {
    title: 'MTR Morning Rush Signal Fault — Cross-Harbour Commute Paralyzed',
    speaker: 'MTR Announcement & Admin Group',
    npcRole: 'Citywide Transit Disruption',
    dialogue:
      '"Signal fault on both the Tsuen Wan and Island Lines — Admiralty Station is packed solid! Half the staff is stranded on Cross-Harbour Tunnel buses and Star Ferries, and the 10:00 AM client review is looming!"',
    contextNote:
      'A routine 20-minute commute just turned into a two-hour urban triathlon.',
    options: {
      opt_mtr_wfh: {
        label: 'Declare instant company-wide WFH and move the client review to video call',
        description:
          'Humane call wins cheers in Slack, and home productivity barely dips at all!',
        stampText: 'SMOOTH WFH',
      },
      opt_mtr_taxi: {
        label: 'Reimburse taxis and harbour tunnel tolls for everyone — reach the client site on time',
        description:
          'Red and green cabs roll up in force; the client marvels at your rain-or-shine dedication.',
        stampText: 'ON TIME',
      },
      opt_mtr_strict: {
        label: 'Enforce strict attendance deductions and tell everyone to hustle in regardless',
        description:
          'Zero extra spend, but soaked, fuming staffers arrive dripping with resentment.',
        stampText: 'IRON CLOCK',
      },
    },
  },

  evt_hk_typhoon8: {
    title: 'Observatory Hoists Typhoon Signal No. 8! Citywide Shutdown',
    speaker: 'Hong Kong Observatory Alert',
    npcRole: 'Tropical Cyclone Warning',
    dialogue:
      '"Northeast Gale or Storm Signal No. 8 will be issued within two hours! Office towers empty in a stampede, supermarket shelves vanish, and memes about the ‘Li’s Force Field’ flood every group chat."',
    contextNote:
      'Leaving work for T8 is sacred Hong Kong office law — yet your project deadline is at month-end.',
    options: {
      opt_t8_dismiss: {
        label: 'Release staff an hour early to get home safely and issue a typhoon meal allowance',
        description:
          'The company chat lights up with "best boss ever" stickers — morale surges!',
        stampText: 'SAFETY FIRST',
      },
      opt_t8_remote: {
        label: 'Dismiss on time, but have a core squad monitor the release window remotely with double comp leave',
        description:
          'Respects safety guidelines while keeping the go-live on track; fair comp leave keeps peace.',
        stampText: 'STORM GO-LIVE',
      },
      opt_t8_stay: {
        label: 'Order the site crew to finish server-room cabling before evacuating',
        description:
          'Blatantly breaches Labour Dept typhoon guidelines — serious safety risk and furious staff!',
        riskHint: '⚠️ May plant an occupational safety & compliance landmine',
        stampText: 'BRAVED T8',
        auditRiskTitle:
          'Improperly ordered on-site work during Typhoon Signal No. 8, breaching OSH guidelines',
      },
    },
  },

  evt_hk_christmas: {
    title: 'December Harbour Christmas Break Collides With Year-End Crunch',
    speaker: 'Admin & Account Managers',
    npcRole: 'HK Christmas Public Holidays',
    dialogue:
      '"Jingle Bells! Winter Solstice and the Christmas long weekend are here, and Statue Square’s tree is lit! Expat colleagues and HK clients are all chaining annual leave for ski trips — what about our year-end deliverables?"',
    contextNote:
      'December seasonal event: balancing festive goodwill against Q4 delivery pressure.',
    options: {
      opt_xmas_party: {
        label: 'Knock off half a day early for a Secret Santa party + roast goose & turkey buffet',
        description:
          'Schedule loosens by a couple of days, but team spirit and belonging hit all-time highs!',
        stampText: 'FESTIVE JOY',
      },
      opt_xmas_shift: {
        label: 'Run an A/B holiday rota with triple duty red packets and send client Christmas hampers',
        description:
          'Festive yet reliable — HK clients email back raving about the thoughtful hampers.',
        stampText: 'CLASSY ROTA',
      },
      opt_xmas_freeze: {
        label: 'Freeze all annual leave approvals through Christmas — all hands on deck for KPI',
        description:
          'Year-end metrics stay safe, while silent fury chills the air around the pantry Christmas tree.',
        stampText: 'GRINCH MODE',
      },
    },
  },

  evt_hk_easter: {
    title: 'Four-Day Easter Holiday: Everyone Flew to Japan Mid-Integration',
    speaker: 'PMO Representative',
    npcRole: 'HK Easter Public Holidays',
    dialogue:
      '"Boss, Good Friday through Easter Monday is a four-day break and the Airport Express is jammed! Client counterparts all flew to Hokkaido for cherry blossoms, and our own staff booked flights months ago..."',
    contextNote:
      'April seasonal event: all of Hong Kong hits pause for Easter.',
    options: {
      opt_easter_enjoy: {
        label: 'Embrace the holiday rhythm and hand out Easter chocolate boxes so everyone truly rests',
        description:
          'Team returns recharged and energized, and even you catch a rare breather!',
        stampText: 'RECHARGED',
      },
      opt_easter_refactor: {
        label: 'With clients away and no new scope, offer voluntary refactoring shifts with comp leave',
        description:
          'Four uninterrupted days without client pings produce the cleanest code of the year!',
        stampText: 'QUIET SPRINT',
      },
      opt_easter_call: {
        label: 'Schedule twice-daily remote stand-ups throughout Easter so nobody slips',
        description:
          'Engineers dial in from Kansai Airport clutching onigiri — everyone returns stone-faced.',
        stampText: 'HOLIDAY PING',
      },
    },
  },

  evt_hk_itib_fund: {
    title: 'HK ITIB Innovation & Tech Fund Opens New Application Window',
    speaker: 'ITC Program Manager Grace',
    npcRole: 'Innovation & Technology Bureau',
    dialogue:
      '"Hello! The new round of Enterprise Support Scheme (ESS) and Tech Voucher matching grants is now open! Submit genuine R&D architecture and Hong Kong deployment cases for generous co-funding!"',
    contextNote:
      'Positive opportunity: Hong Kong I&T policy tailwinds boost both cash and reputation.',
    options: {
      opt_itib_honest: {
        label: 'Have senior engineers draft a rigorous R&D proposal for full audited reimbursement',
        description:
          'Solid grant money lands in the bank, and the official showcase boosts market prestige!',
        stampText: 'GRANT WON',
      },
      opt_itib_agency: {
        label: 'Engage a specialist grant consultancy to file for the baseline funding tier',
        description:
          'After modest agency fees, clean net subsidy rolls in without distracting delivery.',
        stampText: 'SMOOTH CLAIM',
      },
      opt_itib_inflate: {
        label: 'Pad R&D man-days and subcontractor invoices to max out the grant ceiling',
        description:
          'Fat payout today, but ITC post-grant audits are notoriously unforgiving.',
        riskHint: '⚠️ Very high chance of an audit landmine (grant claim fabrication)',
        stampText: 'PADDED CLAIM',
        auditRiskTitle:
          'Inflated R&D man-days and vouchers on I&T grant claim, facing full clawback',
      },
    },
  },

  evt_hk_cyber_police: {
    title: 'HK Police CSTCB Launches Corporate Cybersecurity Joint Inspection',
    speaker: 'Senior Inspector (CSTCB)',
    npcRole: 'Cyber Security & Tech Crime Bureau',
    dialogue:
      '"Good day, Cyber Security and Technology Crime Bureau! Cross-border phishing and ransomware are surging. We strongly advise completing a core gateway pen-test drill and log-retention compliance check immediately."',
    contextNote:
      'Hong Kong’s commercial infrastructure has zero tolerance for lax security — ace this for bonus credibility.',
    options: {
      opt_cyber_drill: {
        label: 'Go all-in on the red-vs-blue drill and harden both internal and client gateways',
        description:
          'Zero-incident pass! Compliance surges and enterprise clients take notice.',
        stampText: 'CYBER ACE',
      },
      opt_cyber_self: {
        label: 'Submit existing antivirus and bastion-host log inventories for standard filing',
        description:
          'Smooth, low-drama pass without heavy spend.',
        stampText: 'FILED CLEAN',
      },
      opt_cyber_delay: {
        label: 'Cite "peak go-live crunch" to stall re-inspection and patch updates',
        description:
          'Saves a few days now, while unpatched risks fester and compliance flashes yellow.',
        riskHint: '⚠️ May plant a cybersecurity compliance landmine',
        stampText: 'STALLED',
        auditRiskTitle:
          'Overdue remediation of high-risk ports and log retention flagged by CSTCB',
      },
    },
  },

  evt_hk_digital_office: {
    title: 'HK Digital Policy Office Launches "Smart Business" Vendor Directory',
    speaker: 'DPO Officer Ms. Wong',
    npcRole: 'Digital Policy Office (HK)',
    dialogue:
      '"The Digital Policy Office is selecting qualified local IT providers for the official Digital Transformation Reference List. Listed firms gain direct access to SME and public-sector procurement pipelines!"',
    contextNote:
      'Positive opportunity: landing on the official whitelist elevates both brand and deal flow.',
    options: {
      opt_do_showcase: {
        label: 'Curate flagship case studies into a bilingual dossier and nail the live roadshow',
        description:
          'You make the official shortlist! Market reputation and HQ KPI both celebrate.',
        stampText: 'SHORTLISTED',
      },
      opt_do_basic: {
        label: 'Submit baseline credentials online for low-cost ecosystem visibility',
        description:
          'Clean listing with a steady lift in reputation and inbound leads.',
        stampText: 'LISTED',
      },
      opt_do_pass: {
        label: 'Skip the paperwork blitz and keep everyone laser-focused on current deadlines',
        description:
          'All bandwidth stays on active builds, pushing delivery progress forward nicely.',
        stampText: 'HEADS DOWN',
      },
    },
  },

  evt_hk_ird_tax: {
    title: 'IRD Green Envelope Arrives: Profits Tax Assessment & Review',
    speaker: 'Assessor Mr. Chow',
    npcRole: 'Inland Revenue Department (IRD)',
    dialogue:
      '"Your company’s green Profits Tax Return and provisional tax demand note have been issued. Please verify cross-border tech service deduction vouchers — late settlement incurs a 5%–10% surcharge."',
    contextNote:
      'No Hong Kong director ever opens an IRD green envelope with a calm pulse.',
    options: {
      opt_ird_cpa: {
        label: 'Engage a Big Four / licensed HK CPA to audit cleanly and pay tax on time',
        description:
          'Tax and audit fees sting, but your books are gleaming and compliance shoots up!',
        stampText: 'CLEAN AUDIT',
      },
      opt_ird_apply_holdover: {
        label: 'Apply legally for provisional tax holdover using enhanced R&D tax deductions',
        description:
          'Smart, lawful tax planning preserves cash flow — and IRD approves it!',
        stampText: 'TAX SMART',
      },
      opt_ird_aggressive: {
        label: 'Stuff piles of receipt-less personal spending into "travel expenses" to slash profit',
        description:
          'Lighter tax bill today, straight onto IRD’s field-audit watchlist tomorrow.',
        riskHint: '⚠️ High chance of a tax audit landmine (bogus deductions)',
        stampText: 'TAX GAMBLE',
        auditRiskTitle:
          'Unsubstantiated Profits Tax deductions facing IRD back-tax and treble-penalty risk',
      },
    },
  },

  evt_hk_science_park: {
    title: 'HKSTP Golden Egg Tech Matching Day Extends a Prime Slot',
    speaker: 'Incubation Manager Raymond',
    npcRole: 'HK Science & Technology Parks',
    dialogue:
      '"Next week’s Greater Bay Area Enterprise Tech Day at Sha Tin’s Golden Egg has a prime pitch slot reserved for you — over twenty local bank and property-group CIOs will be in the room!"',
    contextNote:
      'Positive opportunity: prime stage to break into Hong Kong’s blue-chip corporate circle.',
    options: {
      opt_stp_demo: {
        label: 'Bring your A-team to Sha Tin for a live booth demo and sign a consulting retainer',
        description:
          'Standing-room buzz lands an advisory fee on the spot and lifts brand prestige!',
        stampText: 'STAGE HIT',
      },
      opt_stp_recruit: {
        label: 'Set up a campus-style hiring booth on the side to boost employer branding',
        description:
          'Sharp brand optics make your own team proud to tell friends where they work!',
        stampText: 'BRAND LIFT',
      },
      opt_stp_online: {
        label: 'Just send digital brochures remotely to save transit time and staffing cost',
        description:
          'Light-touch presence gives you a modest visibility bump.',
        stampText: 'REMOTE DROP',
      },
    },
  },

  evt_hk_mpf: {
    title: 'MPF eMPF Platform Cutover: Payroll Contribution Audit Crunch',
    speaker: 'MPFA Compliance Reminder',
    npcRole: 'Mandatory Provident Fund Authority',
    dialogue:
      '"Notice: Effective this month, your MPF contributions migrate to the eMPF electronic platform. All new hires, trainees, and contract staff must be filed accurately by the deadline — late payments incur a 5% surcharge."',
    contextNote:
      'Tedious yet non-negotiable Hong Kong statutory compliance.',
    options: {
      opt_mpf_extra: {
        label: 'Complete the cutover on time and add a 2% voluntary employer top-up for veterans',
        description:
          'Zero compliance risk, and veteran staff beam seeing extra retirement top-ups!',
        stampText: 'WARM & CLEAN',
      },
      opt_mpf_standard: {
        label: 'Stay late reconciling every payroll line and remit to the exact cent on time',
        description:
          'Flawless migration preserves your spotless statutory record.',
        stampText: 'ON THE DOT',
      },
      opt_mpf_miss: {
        label: 'Forget to enroll the new trainees and seconded staff — wait for the system to flag it',
        description:
          'Surcharge notice arrives fast, and staff start questioning Finance’s competence.',
        stampText: 'LATE FINE',
        auditRiskTitle:
          'Internal control compliance gap left unresolved after statutory filing error',
      },
    },
  },

  evt_hk_black_rain: {
    title: 'Black Rainstorm Warning Hits! Client Server Room Flooding',
    speaker: 'On-Call Field Engineer',
    npcRole: 'Severe Weather Emergency',
    dialogue:
      '"It’s a literal waterfall outside! The client’s low-lying server room in Chai Wan is taking on water — sandbags are failing. Do we dispatch pumps and backup generators right now?"',
    contextNote:
      'Once-in-a-century black rain puts your emergency delivery chops to the ultimate test.',
    options: {
      opt_rain_rescue: {
        label: 'Pay for an emergency flood-response crew and hot-standby racks to keep zero downtime',
        description:
          'Heroic save in the deluge! Client execs send personal thanks as reputation and KPI soar.',
        stampText: 'STORM HERO',
      },
      opt_rain_cloud: {
        label: 'Fail over traffic remotely to the off-site DR cloud and wait for rain to clear before site entry',
        description:
          'Keeps staff safe while preventing downtime — textbook business continuity!',
        stampText: 'DR FAILOVER',
      },
      opt_rain_wait: {
        label: 'Send a force-majeure disclaimer email and assess the damage after the rain stops',
        description:
          'Saves rescue cash, but the client’s core racks drown — they’ll never forgive you.',
        stampText: 'FLOODED OUT',
      },
    },
  },

  evt_hk_central_lunch: {
    title: 'Central Landmark Business Lunch: VIP Client Adds Extra Seats',
    speaker: 'HK Blue-Chip Director Victor',
    npcRole: 'Key Decision Maker',
    dialogue:
      '"I invited two bank IT heads for dim sum to chat about next year’s tech budget. We’re waiting in a Michelin private room at Landmark in Central — bring your sharpest case studies!"',
    contextNote:
      'Lunch in Central isn’t cheap, but one table can unlock a multi-million-dollar pipeline.',
    options: {
      opt_lunch_treat: {
        label: 'Pick up the tab graciously with custom executive whitepapers and charm the room',
        description:
          'Pricey Central bill, but you just broke into Hong Kong’s inner FinTech circle!',
        stampText: 'INNER CIRCLE',
      },
      opt_lunch_aa: {
        label: 'Stick strictly to corporate hospitality caps and suggest a humble cha chaan teng instead',
        description:
          'Thrifty and 100% audit-proof — the client actually respects your no-nonsense tech vibe.',
        stampText: 'NO-FRILLS TEA',
      },
      opt_lunch_lavish: {
        label: 'Order grand cru Burgundy and split the receipt into five "office stationery" claims',
        description:
          'Maximum flex at the table, maximum red flag in the audit ledger.',
        riskHint: '⚠️ High chance of a split-receipt hospitality audit landmine',
        stampText: 'SPLIT RECEIPT',
        auditRiskTitle:
          'Lavish executive banquet split across multiple fake office-supply expense claims',
      },
    },
  },

  evt_hk_office_ac: {
    title: 'Grade-A HK Office Tower Charges Eye-Watering Weekend AC Rates',
    speaker: 'Building Property Management',
    npcRole: 'Commercial Landlord',
    dialogue:
      '"Dear Tenant: Central air-conditioning shuts off Saturday at 1:00 PM. After-hours chilled air is billed at HK$800 per hour (2-hour minimum). Please submit the form and payment in advance."',
    contextNote:
      'In a Hong Kong Grade-A tower, the priciest part of weekend OT isn’t takeout — it’s the air-con.',
    options: {
      opt_ac_pay: {
        label: 'Keep the AC blasting for the weekend crew — and order iced lemon tea all around',
        description:
          'Cool office, crisp velocity, and staff appreciate that you don’t penny-pinch comfort.',
        stampText: 'CHILL & SHIP',
      },
      opt_ac_home: {
        label: 'Clear the floor Friday at 6 PM sharp — ban weekend office entry and allow flexible WFH',
        description:
          'Zero wasted AC fees and weekend happiness rockets upward!',
        stampText: 'LIGHTS OUT',
      },
      opt_ac_fan: {
        label: 'Buy a batch of cheap USB desk fans and have everyone sweat through Saturday OT',
        description:
          'The office turns into a sauna, keyboards get slippery, and morale craters.',
        stampText: 'SAUNA OT',
      },
    },
  },

  // ==================== 15 Positive & General Workplace Events ====================
  evt_pos_client_praise: {
    title: 'Client Sends Gold-Trimmed Pennant & Praise Letter to Group HQ!',
    speaker: 'Longtime Client IT Director',
    npcRole: 'Delighted Client',
    dialogue:
      '"Six months live and zero outages on the system you delivered! We’ve sent an official commendation letter copied to your Group HQ — and referred you to our sister agency next door!"',
    contextNote:
      'A rare golden highlight — pure rocket fuel for reputation and KPI.',
    options: {
      opt_praise_share: {
        label: 'Forward the letter to all staff and drop spot thank-you red packets to the project crew',
        description:
          'Instant recognition sends morale soaring alongside reputation and KPI!',
        stampText: 'SHARED GLORY',
      },
      opt_praise_pr: {
        label: 'Turn it into a flagship PR case study and circulate it to Group executives',
        description:
          'Zero-cost visibility across HQ lifts both your KPI score and market profile!',
        stampText: 'FLAGSHIP PR',
      },
      opt_praise_upsell: {
        label: 'Strike while the iron is hot and pitch an annual Gold Health-Check add-on',
        description:
          'The client happily signs a quick maintenance rider — pure margin straight to the bank!',
        stampText: 'CLEAN UPSELL',
      },
    },
  },

  evt_pos_audit_commend: {
    title: 'Group Annual Audit Names You "Compliance & Risk Model Unit"',
    speaker: 'Chief Internal Auditor',
    npcRole: 'Group Audit Committee',
    dialogue:
      '"Following our review, your contract ledgers and internal-control closure rates rank at the very top of the entire Group! We’re issuing a Group-wide commendation plus a special governance grant!"',
    contextNote:
      'All those painful nights doing things by the book finally paid off!',
    options: {
      opt_commend_cash: {
        label: 'Accept the governance cash award and publish your playbook as a Group template',
        description:
          'Compliance climbs higher and real bonus cash hits your operating account!',
        stampText: 'AUDIT STAR',
      },
      opt_commend_team: {
        label: 'Pour the entire award into the staff welfare fund to celebrate Finance & PMO',
        description:
          'Back-office unsung heroes get the spotlight for once — company morale explodes!',
        stampText: 'HERO REWARD',
      },
      opt_commend_brand: {
        label: 'Feature the "Zero-Defect Compliance" badge front-and-center in new tender decks',
        description:
          'SOE and Hong Kong blue-chip buyers eat this up — market reputation rises steadily!',
        stampText: 'GOLD BADGE',
      },
    },
  },

  evt_pos_patent_bonus: {
    title: 'Core In-House Algorithm Wins Invention Patent + Innovation Grant',
    speaker: 'IP Commercialization Officer',
    npcRole: 'Tech Transfer Center',
    dialogue:
      '"Great news! Both architecture invention patents and all four software copyrights you filed last year are officially granted — and the district patent subsidy just cleared too!"',
    contextNote:
      'Deep engineering investment starts paying real cash and brand dividends.',
    options: {
      opt_patent_split: {
        label: 'Share a chunk of the grant with the inventors and plow the rest into R&D',
        description:
          'Cash in the bank and engineering pride ignited across the floor!',
        stampText: 'PATENT WIN',
      },
      opt_patent_license: {
        label: 'Package the core module as a paid SDK and license it to ecosystem partners',
        description:
          'Asset-light licensing revenue lights up the P&L!',
        stampText: 'SDK REVENUE',
      },
      opt_patent_kit: {
        label: 'Productize the patented stack into an In-House Asset Kit (+1 Productization Kit)',
        description:
          'Collect the base grant plus a reusable delivery accelerator for future builds!',
        stampText: 'ASSET PACKED',
      },
    },
  },

  evt_pos_team_hackathon: {
    title: 'Friday Geek Hackathon Produces an Automation Miracle',
    speaker: 'Engineering Geek Squad',
    npcRole: 'Solutions R&D Team',
    dialogue:
      '"Boss, look! We spent lunch breaks and Friday afternoon on an internal hackathon and built a tool that auto-generates tender test reports and deploy scripts — cuts repetitive grunt work in half!"',
    contextNote:
      'Engineering culture at its finest.',
    options: {
      opt_hack_apply: {
        label: 'Roll it out across every active project immediately and award a pizza feast',
        description:
          'All active projects jump forward together and team energy is electric!',
        stampText: 'TURBO BOOST',
      },
      opt_hack_opensource: {
        label: 'Sanitize and open-source a safe module on GitHub to win developer mindshare',
        description:
          'Passes 1,000 GitHub stars overnight — industry street cred shoots up!',
        stampText: 'OPEN SOURCE',
      },
      opt_hack_doc: {
        label: 'Submit it as a Group Tech Innovation Award entry to harvest KPI credit',
        description:
          'The Group Tech Committee applauds enthusiastically, giving your KPI a solid lift.',
        stampText: 'INNOVATION KPI',
      },
    },
  },

  evt_pos_old_client_addon: {
    title: 'Repeat Client Calls With Urgent Ops Mini-Contract — Same-Month Cash',
    speaker: 'Repeat Client Ops Manager',
    npcRole: 'Long-Term Client',
    dialogue:
      '"We’re running a quarterly DR drill next week and we only trust your crew’s hands. Here’s a HK$160K direct-award escort gig — minimal paperwork, paid in full this month!"',
    contextNote:
      'High-margin repeat cash flow earned purely through past delivery quality.',
    options: {
      opt_addon_take: {
        label: 'Take it cleanly with a proper addendum and deliver a spotless DR drill',
        description:
          'Fast cash lands on the books alongside fresh reputation and compliance points!',
        stampText: 'REPEAT CASH',
      },
      opt_addon_trainee: {
        label: 'Have seniors mentor juniors on the gig and share out a small project bonus',
        description:
          'Revenue flows in, rookies level up, and the team is beaming!',
        stampText: 'PAID TRAINING',
      },
      opt_addon_gift: {
        label: 'Offer a friendship 50% at-cost rate in exchange for priority shortlist status next year',
        description:
          'Long-term chess! The client is deeply moved and your reputation surges.',
        stampText: 'LONG GAME',
      },
    },
  },

  evt_pos_industry_report: {
    title: 'Top Analyst Firm Features Your Case Study Free in Annual Report',
    speaker: 'Senior Industry Analyst',
    npcRole: 'Leading Research Firm',
    dialogue:
      '"While researching APAC enterprise digital deliveries this year, we were impressed by your execution quality. We’d love to feature your firm pro bono in our annual industry quadrant report!"',
    contextNote:
      'Organic analyst recognition without spending a cent on pay-to-play PR.',
    options: {
      opt_report_full: {
        label: 'Give a personal interview and share sanitized architecture diagrams for max impact',
        description:
          'The report goes viral in industry circles — reputation and HQ KPI both jump!',
        stampText: 'ANALYST PICK',
      },
      opt_report_team: {
        label: 'Give the interview spotlight to your core architects so the team shines',
        description:
          'Engineers feel genuinely celebrated; team cohesion and brand prestige climb together!',
        stampText: 'TEAM SHINE',
      },
      opt_report_lowkey: {
        label: 'Approve an anonymized case study only, guarding client confidentiality strictly',
        description:
          'Quiet discipline earns deep compliance trust from regulators and blue-chip clients.',
        stampText: 'DISCREET PRO',
      },
    },
  },

  evt_pos_vendor_rebate: {
    title: 'Core Hardware OEM Annual Channel Rebate Arrives!',
    speaker: 'OEM Channel Manager',
    npcRole: 'Strategic OEM Partner',
    dialogue:
      '"Congrats! Your integration purchases hit our quarterly tier target. HQ just approved a compliant channel rebate — take it as a credit-note cash offset or convert part into deep discount vouchers!"',
    contextNote:
      'Clean, above-board commercial rebate pouring fresh liquidity into the books.',
    options: {
      opt_rebate_cash: {
        label: 'Take the full rebate via formal corporate credit note straight into cash flow',
        description:
          'Transparent cash hits the account with a neat compliance bonus on top!',
        stampText: 'CASH REBATE',
      },
      opt_rebate_coupon: {
        label: 'Take half in cash + 1 [Vendor Favor Voucher] saved for a big upcoming bid',
        description:
          'Balanced play: fresh liquidity plus a scarce strategic bidding coupon!',
        stampText: 'CASH + VOUCHER',
      },
      opt_rebate_training: {
        label: 'Convert the entire rebate into OEM certification training seats for all staff',
        description:
          'Everyone earns shiny industry certs for free — morale and compliance both jump!',
        stampText: 'UPSKILLED',
      },
    },
  },

  evt_pos_health_day: {
    title: 'Group Union Sponsors "Staff Wellness & Acupressure Massage Day"',
    speaker: 'Group Union Chair',
    npcRole: 'Employee Care Center',
    dialogue:
      '"Word is your subsidiary works crazy hours. The union allocated a free wellness grant — licensed TCM therapists are coming on-site for neck & shoulder massages, and yes, you’re getting 30 minutes too, Boss!"',
    contextNote:
      'A rare zero-cost recharge for minds, backs, and necks.',
    options: {
      opt_health_all: {
        label: 'Accept gladly! Rotate everyone through massages — and top up your own stamina too',
        description:
          'Stiff necks vanish; both team morale and your own energy bar rebound nicely!',
        stampText: 'RELAXED',
      },
      opt_health_upgrade: {
        label: 'Chip in a little company budget to upgrade everyone to premium annual health checkups',
        description:
          'Thoughtful perk wins raves — belonging and morale hit the roof!',
        stampText: 'TOP PERK',
      },
      opt_health_invite: {
        label: 'Invite a few on-site client reps to join the tea break and shoulder therapy',
        description:
          'Subtle, wholesome relationship-building that boosts client warmth effortlessly!',
        stampText: 'WARM BONDS',
      },
    },
  },

  evt_gen_ppt_midnight: {
    title: '1:00 AM Group Chat Ping: Reformat Tomorrow’s 9 AM Deck From Scratch',
    speaker: 'Group Secretariat Assistant Wu',
    npcRole: 'Executive Office',
    dialogue:
      '"Thanks for your hard work, bosses! Leadership just decided tomorrow’s 9 AM review will use the new deck template — all tables in 16pt FangSong, charts in vintage bronze-gold. Final file due by 8:00 AM!"',
    contextNote:
      'Classic late-night corporate theater where font choice outranks revenue.',
    options: {
      opt_ppt_boss: {
        label: 'Pull the all-nighter yourself and let your team sleep through the night',
        description:
          'Your dark circles double in size, but when staff hear what you did, respect skyrockets!',
        stampText: 'TOOK THE HIT',
      },
      opt_ppt_team: {
        label: 'Wake two senior staff to reformat overnight, then pay double meal stipends + comp leave',
        description:
          'The deck dazzles at 9 AM for strong KPI marks, though late-night fatigue still stings.',
        stampText: 'POLISHED DECK',
      },
      opt_ppt_plain: {
        label: 'Politely reply that "core financials are intact; presenting the clean original deck"',
        description:
          'Everyone gets a full night’s sleep, while the VP publicly calls you out for "low effort."',
        stampText: 'NO CRUNCH',
      },
    },
  },

  evt_gen_hardware_shortage: {
    title: 'Upstream Chip Crunch Sends Enterprise Switch Prices Up 30%',
    speaker: 'Distributor Old Liang',
    npcRole: 'Supply Chain Partner',
    dialogue:
      '"Sorry boss, fab queues are completely jammed. Those enterprise switches we quoted just jumped 30% on the spot market — pay the markup to grab stock now, or wait three months on backorder!"',
    contextNote:
      'Supply-chain shocks can swallow integration and ELV margins overnight.',
    options: {
      opt_hw_pay: {
        label: 'Bite the bullet and pay spot markup to protect the client’s promised go-live',
        description:
          'Expensive, but rock-solid delivery reliability cements client trust.',
        stampText: 'SPOT BOUGHT',
      },
      opt_hw_alt: {
        label: 'Work with engineering on an equivalent domestic substitute and pass formal client review',
        description:
          'Takes extra persuasion and testing, but saves big cash while staying 100% compliant!',
        stampText: 'CLEAN ALT',
      },
      opt_hw_gray: {
        label: 'Quietly source refurbished gray-market pulls to plug the gap cheaply',
        description:
          'Looks great on the cost sheet — until warranty checks or audits detonate.',
        riskHint: '⚠️ Very high chance of a severe audit landmine (gray-market refurbished gear)',
        stampText: 'GRAY MARKET',
        auditRiskTitle:
          'Procurement and delivery of non-authorized gray-market refurbished hardware',
      },
    },
  },

  evt_gen_intern_drop_db: {
    title: 'Junior Dev Runs Wipe Script on Staging DB — Whole Floor Freezes',
    speaker: 'Sweating Junior Engineer',
    npcRole: 'R&D Project Team',
    dialogue:
      '"B-boss, I’m so sorry! I pointed the test-data cleanup script at the staging database by mistake... Last night’s auto-backup is safe, but all of today’s integration test records are gone!"',
    contextNote:
      'Mercifully not production — but tomorrow’s demo environment is now a blank slate.',
    options: {
      opt_db_recover: {
        label: 'Calm the rookie without blame, roll back from backup, and lock down DB permissions',
        description:
          'Blameless postmortem turns a scare into stronger guardrails and higher team trust!',
        stampText: 'BLAMELESS FIX',
      },
      opt_db_vendor: {
        label: 'Hire a database recovery specialist for precision Binlog point-in-time flashback',
        description:
          'Every single record comes back intact — zero impact on the project timeline!',
        stampText: 'BINLOG SAVED',
      },
      opt_db_punish: {
        label: 'Make an example of them at all-hands and dock the entire squad’s monthly bonus',
        description:
          'Projects toughness on paper, but fear paralyzes the floor and nobody dares touch code.',
        stampText: 'SCARE TACTIC',
      },
    },
  },

  evt_gen_client_poc_free: {
    title: 'Industry Giant Dangles Bait: Two Months of Free On-Site POC',
    speaker: 'Enterprise Procurement Director',
    npcRole: 'Mega Prospect',
    dialogue:
      '"We’ve got a multi-ten-million-HK$ program next year! We’re inviting three vendors to run a free two-month on-site deep POC — whoever impresses us most makes the shortlist. Are you in?"',
    contextNote:
      'The timeless IT gamble: free consulting trap or once-in-a-lifetime whale?',
    options: {
      opt_poc_smart: {
        label: 'Offer a 2-week sandbox demo using your existing prototype — no free source code',
        description:
          'Poised and firm: you flex your tech muscle, earn respect, and protect burn rate.',
        stampText: 'SMART SCOPE',
      },
      opt_poc_allin: {
        label: 'Pour cash and elite engineers into the free POC and swing for the fences',
        description:
          'The whale is blown away and market buzz spikes, though active deliveries feel the squeeze.',
        stampText: 'ALL-IN POC',
      },
      opt_poc_decline: {
        label: 'Politely pass on unpaid POCs and double down on paying clients in hand',
        description:
          'Zero wasted burn — your team accelerates cleanly on contracted work!',
        stampText: 'NO FREEBIES',
      },
    },
  },

  evt_gen_iso_renewal: {
    title: 'ISO 27001 & CMMI Surprise Surveillance Audit: Paperwork Reckoning',
    speaker: 'Lead Certification Auditor',
    npcRole: 'International Certification Body',
    dialogue:
      '"Surveillance audit for Information Security and Software Maturity starts next week. If key project review minutes or risk registers are missing, your certificates will be suspended — disqualifying you from major tenders!"',
    contextNote:
      'A certificate is just paper — until you lose it and can’t even enter a tender room.',
    options: {
      opt_iso_real: {
        label: 'Rally the team to compile genuine process logs and security drill evidence',
        description:
          'You renew with flying colors and genuinely level up internal governance!',
        stampText: 'CERT RENEWED',
      },
      opt_iso_consult: {
        label: 'Bring in a certification consultant for five days to organize the audit trail',
        description:
          'Cash buys smooth efficiency without pulling engineers off core builds.',
        stampText: 'EXPERT ASSIST',
      },
      opt_iso_fake: {
        label: 'Have clerks backdate and batch-print dozens of "perfect review forms" overnight',
        description:
          'Passes the eye test today — until Group cross-checks handwriting and dates.',
        riskHint: '⚠️ High chance of an audit landmine (backdated compliance records)',
        stampText: 'BACKDATED',
        auditRiskTitle:
          'Batch-backdated process review records fabricated for ISO/CMMI surveillance audit',
      },
    },
  },

  evt_gen_ai_hallucination: {
    title: 'Live Demo LLM Hallucinates Client Chairman Works for Their Rival',
    speaker: 'Mortified Presales Architect',
    npcRole: 'Live Product Demo',
    dialogue:
      '"Disaster! The Client Chairman just typed his own name into our AI assistant, and the model confidently hallucinated that he defected to their arch-rival last year. The room went dead silent!"',
    contextNote:
      'Welcome to the brand-new era of generative AI public-humiliation moments.',
    options: {
      opt_ai_humor: {
        label: 'Defuse with sharp wit, flip on strict RAG private-KB lock mode, and re-run live',
        description:
          'Turns cringe into a masterclass on enterprise guardrails — the Chairman bursts out laughing!',
        stampText: 'SMOOTH SAVE',
      },
      opt_ai_guardrail: {
        label: 'Immediately license an enterprise LLM safety guardrail and content-filter gateway',
        description:
          'Cures hallucinations and compliance exposure at the root while boosting security cred!',
        stampText: 'GUARDRAILED',
      },
      opt_ai_blame: {
        label: 'Blame the open-source base model, wrap up awkwardly, and bolt for the elevator',
        description:
          'Sub-zero chill fills the room as the client shakes their head at your AI readiness.',
        stampText: 'CRINGE EXIT',
      },
    },
  },

  evt_gen_coffee_union: {
    title: 'Pantry "Quiet-Quitting Union" Forms Over Shrinking Office Perks',
    speaker: 'Staff Rep Xiao Zhou',
    npcRole: 'Internal Feedback',
    dialogue:
      '"Boss, folks are burning out on OT, the snack rack has been empty for six months, and the water dispenser leaks... The 3:00 PM pantry roast session is getting real — morale is tanking!"',
    contextNote:
      'Small everyday comforts often carry outsized weight in team morale.',
    options: {
      opt_coffee_upgrade: {
        label: 'Overhaul the pantry immediately: fresh-ground beans, sparkling water, and Friday desserts',
        description:
          'The complaint circle turns into a fan club overnight — morale climbs fast!',
        stampText: 'PANTRY REVIVAL',
      },
      opt_coffee_talk: {
        label: 'Sit down in the pantry with milk tea for everyone and share transparent business goals',
        description:
          'Empathy and openness win genuine buy-in for a very modest outlay.',
        stampText: 'OPEN CHAT',
      },
      opt_coffee_ban: {
        label: 'Remove the pantry lounge sofas and ban casual chatting during office hours',
        description:
          'The pantry goes quiet — while passive-aggressive slacking moves underground.',
        stampText: 'CRACKDOWN',
      },
    },
  },
};

export const EN_ANNUAL_BONUS_OPTIONS: Record<
  'NONE' | 'NORMAL' | 'GENEROUS',
  { label: string; description: string; stampText: string }
> = {
  NONE: {
    label: 'Market winter — zero year-end bonus (heartfelt thank-you email only)',
    description:
      'Saves every cent of cash flow, but the company chat goes dead silent and morale plummets (-25 Morale).',
    stampText: 'ZERO BONUS',
  },
  NORMAL: {
    label: 'Market-rate payout: standard 13th-month salary',
    description:
      'Meets baseline expectations cleanly and gives team sentiment a steady lift.',
    stampText: '13TH MONTH',
  },
  GENEROUS: {
    label: 'Lavish payout: 2.2x monthly salary + festive gift hampers',
    description:
      'Staff light up social feeds celebrating — morale surges and employer reputation climbs!',
    stampText: 'BIG BONUS',
  },
};

/**
 * Returns a localized copy of an EventCard without mutating the original.
 */
export function localizeEventCard(card: EventCard, lang: Language): EventCard {
  if (lang === 'zh') return card;
  const tr = EN_EVENT_CARDS[card.id];
  if (!tr) return card;

  const localizeOption = (opt: EventOption): EventOption => {
    const optTr = tr.options[opt.id];
    if (!optTr) return opt;
    return {
      ...opt,
      label: optTr.label,
      flavorText: optTr.description,
      riskHint: optTr.riskHint ?? opt.riskHint,
      stampText: optTr.stampText,
      auditRiskDraft: opt.auditRiskDraft
        ? {
            ...opt.auditRiskDraft,
            title: optTr.auditRiskTitle ?? opt.auditRiskDraft.title,
          }
        : undefined,
    };
  };

  return {
    ...card,
    title: tr.title,
    npcName: tr.speaker,
    npcRole: tr.npcRole,
    dialogue: tr.dialogue,
    contextNote: tr.contextNote,
    options: [
      localizeOption(card.options[0]),
      localizeOption(card.options[1]),
      localizeOption(card.options[2]),
    ],
  };
}

/**
 * Returns localized copies of AnnualBonusOption[] with formatted HK$ costs when lang === 'en'.
 */
export function localizeAnnualBonusOptions(
  options: AnnualBonusOption[],
  lang: Language,
): AnnualBonusOption[] {
  if (lang === 'zh') return options;
  return options.map((opt) => {
    const tr = EN_ANNUAL_BONUS_OPTIONS[opt.id];
    if (!tr) return opt;
    const costSuffix =
      opt.cashCost > 0 ? ` (${formatMoney(opt.cashCost, 'en')})` : '';
    return {
      ...opt,
      label: `${tr.label}${costSuffix}`,
      flavorText: tr.description,
      stampText: tr.stampText,
    };
  });
}
