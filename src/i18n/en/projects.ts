import type { Language } from '../index';

export interface ProjectTextTranslation {
  name: string;
  clientName: string;
  description: string;
  seriesTag?: string;
}

export const EN_SERIES_TAGS: Record<string, string> = {
  '低轨航天系列 · I期': 'LEO Aerospace Series · Phase I',
  'AI智造系列 · I期': 'AI Smart Mfg Series · Phase I',
  '跨境金融系列 · I期': 'Cross-Border FinTech Series · Phase I',
  '智慧枢纽系列 · I期': 'Smart Hub Series · Phase I',
  '智慧医疗系列 · I期': 'Smart Healthcare Series · Phase I',
  '低轨航天系列 · II期': 'LEO Aerospace Series · Phase II',
  'AI智造系列 · II期': 'AI Smart Mfg Series · Phase II',
  '跨境金融系列 · II期': 'Cross-Border FinTech Series · Phase II',
  '低轨航天系列 · III期终章': 'LEO Aerospace Series · Phase III Finale',
  '智慧枢纽系列 · II期巨单': 'Smart Hub Series · Phase II Mega',
  '智慧医疗系列 · II期巨单': 'Smart Healthcare Series · Phase II Mega',
  '😈 恶魔卡片 · 黑灰产': '😈 Devil Card · Shadow Ops',
};

export const EN_COMPETITOR_NAMES: Record<string, string> = {
  '某上市大厂生态集成部': 'Listed Big-Tech Ecosystem SI Division',
  '头部央企数科铁军': 'Top SOE Digital Tech Iron Brigade',
  '亚太低价卷王总包商': 'APAC Cutthroat Low-Bid Prime Contractor',
  '知名安全独角兽渠道队': 'Famed Cyber Unicorn Channel Squad',
  '老牌跨国咨询科技部': 'Legacy Global Big-4 Tech Consulting',
};

export const EN_GRAY_MARKET_BY_NAME: Record<
  string,
  { name: string; clientName: string; description: string }
> = {
  '【黑灰产】跨境灰产支付通道密包': {
    name: '[Gray Market] Offshore Shadow Payment Gateway',
    clientName: 'Anonymous Offshore Patron (Insider Tip)',
    description:
      'Under-the-table high-margin gig quietly brokered by a compromised staffer: bypasses all compliance and reputation gates with +50% profit over peer tiers, but awards zero metric growth on completion.',
  },
  '【黑灰产】地下流量劫持与暗网清洗中台': {
    name: '[Gray Market] Underground Traffic Hijack & Darknet Laundering Hub',
    clientName: 'Clandestine Channel Syndicate (Insider Tip)',
    description:
      'Shady yet wildly lucrative off-book contract: ignores compliance and hard role gates for pure cash windfall, with zero positive metric gains upon delivery.',
  },
  '【黑灰产】离岸博彩数据实时分发专线': {
    name: '[Gray Market] Offshore Gaming Real-Time Data Leased Line',
    clientName: 'Mysterious Overseas Data Center (Insider Tip)',
    description:
      'Direct cash settlement, no tender, zero gates — a true Devil Card! +50% profit over peer tiers, but yields zero KPI, reputation, compliance, or morale upon completion.',
  },
  '【黑灰产】灰产机房隐蔽弱电与翻墙骨干布线': {
    name: '[Gray Market] Covert Server Room ELV & Tunnel Backbone Cabling',
    clientName: 'Unnamed Middleman (Insider Tip)',
    description:
      'After-hours stealth installation with zero upfront cost and zero vetting. +50% profit over peer tiers, though completion counts toward zero corporate metrics.',
  },
};

const STARTER_ZH_DESCRIPTION =
  '上任前遗留的小型自研内控项目，已推进 25%，由 Rona 与 CoCo 联手跟进。';
const STARTER_EN_DESCRIPTION =
  'A legacy in-house internal control project inherited before your tenure—already at 25% progress, jointly handled by Rona and CoCo.';

export const EN_PROJECT_TEMPLATES: Record<string, ProjectTextTranslation> = {
  // ==================== STARTER & FALLBACKS ====================
  starter_proj_1: {
    name: 'Departmental Ops Dashboard Lite V1',
    clientName: 'Group Corporate Planning Dept',
    description: STARTER_EN_DESCRIPTION,
  },

  // ==================== SMALL ====================
  sm_sw_miniapp: {
    name: 'Smart Civic Repair & Work-Order Mini-App',
    clientName: 'District Civic Service Centre',
    description:
      'Snap-a-photo ticket dispatch mini-app. Modest ticket size, ideal for building early-game track record and street cred.',
  },
  sm_sw_bi_report: {
    name: 'Departmental Ops Dashboard Lite V1',
    clientName: 'Group Corporate Planning Dept',
    description:
      'Turns 12 monthly Excel spreadsheets into a shiny wallboard. Tight budget, disproportionately heavy KPI weight.',
  },
  sm_elv_office_cam: {
    name: 'Campus Turnstile, LPR Gate & CCTV Blind-Spot Retrofit',
    clientName: 'Tech Park Property Management',
    description:
      'Add 40 HD bullet cameras and license-plate recognition barriers. Straightforward on-site work for an ELV/SI engineer.',
  },
  sm_int_oa_bridge: {
    name: 'OA Approval Flow & Finance API Light Integration',
    clientName: 'Subsidiary Manufacturing Co.',
    description:
      'Wire up attendance, expense claims, and voucher sync. Half the API docs are missing, but the scope stays manageable.',
  },
  sm_sec_pentest: {
    name: 'Key Web Portal Quarterly Pen-Test & Hardening',
    clientName: 'Urban Investment Digital Office',
    description:
      'High-risk port sweep and security baseline sign-off. Requires a cybersecurity specialist to hold the line.',
  },
  sm_out_helpdesk: {
    name: 'Gov Service Hall On-Site IT Helpdesk Outsourcing',
    clientName: 'District Administrative Approval Bureau',
    description:
      'Zero upfront outlay with steady monthly billing to keep cash flow breathing (staff-aug deals cannot use items).',
  },
  sm_aero_ground_s1: {
    name: 'Commercial Micro-Sat Ground Station Data Feed (Phase I)',
    clientName: 'StarSea Commercial Aerospace Lab',
    description:
      'Ingest LEO micro-satellite downlink telemetry frames. Nail Phase I to unlock the Phase II Constellation Cloud Control mega-deal!',
    seriesTag: EN_SERIES_TAGS['低轨航天系列 · I期'],
  },
  sm_ai_vision_s1: {
    name: 'Embodied AI Vision QC Prototype (Phase I)',
    clientName: 'Greater Bay Precision Mfg Centre',
    description:
      'Deploy a visual defect-detection model on one pilot line. Deliver cleanly to unlock Phase II Industrial LLM rollouts!',
    seriesTag: EN_SERIES_TAGS['AI智造系列 · I期'],
  },
  sm_elv_meeting_fitout: {
    name: 'Grade-A Office Paperless Smart Boardroom ELV Fit-Out',
    clientName: 'Central Land Property Holdings',
    description:
      'Structured cabling, fine-pitch LED wall, and AV control fit-out. Fast turnaround, reliable settlement.',
  },
  sm_sec_phishing_drill: {
    name: 'Multinational Bank Firm-Wide Anti-Phishing Red Team Drill',
    clientName: 'UnionLink Commercial Bank',
    description:
      'Run lifelike spear-phishing simulations and deliver a training report—bonus points for catching three VPs who click every link.',
  },
  sm_infra_water_iot: {
    name: 'Aging Water Mains Acoustic Leak-Detection IoT',
    clientName: 'Municipal Water Infrastructure Authority',
    description:
      'Install NB-IoT acoustic leak sensors across 80 trunk valve chambers and pipe live alerts to a monitoring wall.',
  },
  sm_sw_hr_payroll: {
    name: 'HK–Mainland Cross-Border Attendance & MPF Payroll System',
    clientName: 'Greater Bay Commerce Holdings',
    description:
      'Reconcile cross-border public holidays, tax filings, and MPF deductions while Finance and HR ping the group chat hourly.',
  },

  // ==================== MEDIUM ====================
  md_sw_ai_contract: {
    name: 'AI Smart Contract Review Workbench',
    clientName: 'Group Legal & Risk Shared Services',
    description:
      'RAG-powered red-flagging of predatory clauses. The General Counsel insists on "100% accuracy, non-negotiable."',
  },
  md_elv_ai_video: {
    name: 'Commercial Complex AI Video Security Upgrade',
    clientName: 'StarPlaza Commercial Properties',
    description:
      'Swap out 600 legacy dome cameras and rack edge-AI boxes. Demands tight Finance procurement and ELV coordination.',
  },
  md_sec_zero_trust: {
    name: 'Group Zero-Trust Security Architecture Overhaul',
    clientName: 'Group Cyber Governance Office',
    description:
      'Company-wide intranet overhaul: must be ironclad against nation-state threats yet never make an executive type one extra OTP.',
  },
  md_int_group_cloud: {
    name: 'Group Multi-Cloud Hybrid DR Prime Integration',
    clientName: 'HQ Information Technology Centre',
    description:
      'Unify three private clouds under one glass-pane portal. The steering-committee slide deck is thicker than the codebase.',
  },
  md_out_fin_fullstack: {
    name: 'Banking Client On-Site Full-Stack Staff-Aug Framework',
    clientName: 'Joint-Stock Bank R&D Centre',
    description:
      'Zero upfront outlay with hefty monthly retainers. Pair engineers with a sharp BD lead to keep renewals flowing.',
  },
  md_fin_clearing_s1: {
    name: 'Cross-Border Multi-Currency Clearing Gateway (Phase I)',
    clientName: 'Pacific Financial Clearing Centre',
    description:
      'Wire up real-time HKD/RMB reconciliation and AML screening. Deliver to unlock the Phase II APAC Risk Hub!',
    seriesTag: EN_SERIES_TAGS['跨境金融系列 · I期'],
  },
  md_port_customs_s1: {
    name: 'Smart Border Control Passenger Flow Sensing (Phase I)',
    clientName: 'Shenzhen–HK Land Port Construction Office',
    description:
      'Crowd heat-map alerts and e-Channel gate integration. A clean handover opens the door to the Phase II International Airport Hub!',
    seriesTag: EN_SERIES_TAGS['智慧枢纽系列 · I期'],
  },
  md_infra_bridge_twin: {
    name: 'Cross-Sea Bridge Structural Health Digital Twin',
    clientName: 'Guangdong–HK Transport Infrastructure Group',
    description:
      'Stream 3,000 pylon stress and anemometer sensors for real-time typhoon deflection alerts.',
  },
  md_elv_hotel_smart: {
    name: '5-Star Harbour-View Hotel Full-Building Smart ELV Fit-Out',
    clientName: 'Victoria Harbour Grand Hotels',
    description:
      'Turnkey guestroom automation, fibre-to-the-room, and ballroom AV/lighting. Sign-off inspectors bring white gloves and decibel meters.',
  },
  md_sec_soc_cloud: {
    name: 'Multinational Pharma Global SOC Build-Out',
    clientName: 'KangTai BioTech Corp',
    description:
      '24×7 SIEM situational awareness and SOAR automated playbooks to guard flagship drug-discovery IP.',
  },
  md_sw_low_alt_drone: {
    name: 'Low-Altitude Economy Drone Corridor Dispatch Platform',
    clientName: 'Metro Low-Altitude Logistics Demo Zone',
    description:
      '3D geofencing and delivery-drone airspace deconfliction—the star exhibit every VIP tour stops to film.',
  },

  // ==================== LARGE ====================
  lg_int_ioc: {
    name: 'Smart Industrial Park Unified IOC Platform',
    clientName: 'Hi-Tech Industrial Group',
    description:
      'Integrate 14 subsystems onto one command wall. Demands deep ELV + R&D co-commissioning; steep monthly penalties if overdue!',
  },
  lg_elv_hospital_room: {
    name: 'Tertiary Hospital Core Server Room & Campus ELV Overhaul',
    clientName: 'Provincial No. 1 People’s Hospital',
    description:
      'Zero-downtime cutover for UPS, precision cooling, and campus security. Unlocks the Phase II Smart Hospital AI Mega-Deal!',
    seriesTag: EN_SERIES_TAGS['智慧医疗系列 · I期'],
  },
  lg_sec_llm_honeypot: {
    name: 'Provincial Gov LLM Honeypot & Perimeter Defense',
    clientName: 'Provincial Gov Cloud Security Centre',
    description:
      'High-margin flagship cybersecurity contract. Strictly requires Cybersecurity + R&D heavyweights anchored together.',
  },
  lg_sw_supply_erp: {
    name: 'Cross-Province Supply Chain & Biz-Fin Integrated ERP',
    clientName: 'East China Logistics Holdings',
    description:
      'Rip and replace a decade-old legacy ERP. Mandates R&D + Finance/Procurement specialists working hand in glove.',
  },
  lg_aero_constellation_s2: {
    name: 'LEO Constellation Multi-Sat Cloud Control (Phase II)',
    clientName: 'StarSea Commercial Aerospace Group',
    description:
      '[Phase I Follow-On] Orchestrate 64 on-orbit LEO satellites with inter-satellite link telemetry. Unlocks the Phase III Deep-Space Finale!',
    seriesTag: EN_SERIES_TAGS['低轨航天系列 · II期'],
  },
  lg_ai_factory_s2: {
    name: 'Industrial LLM Multi-Line Smart Mfg Platform (Phase II)',
    clientName: 'Greater Bay Precision Mfg Group',
    description:
      '[Phase I Follow-On] Scale AI vision QC across 12 lighthouse factories and wire in LLM-driven production scheduling!',
    seriesTag: EN_SERIES_TAGS['AI智造系列 · II期'],
  },
  lg_fin_risk_hub_s2: {
    name: 'APAC Digital Asset Real-Time Risk Hub (Phase II)',
    clientName: 'Pacific Financial Clearing HQ',
    description:
      '[Phase I Follow-On] Millisecond cross-border anti-fraud and privacy-computing engine. Demands the Cyber + R&D + Finance iron triangle!',
    seriesTag: EN_SERIES_TAGS['跨境金融系列 · II期'],
  },
  lg_infra_green_dc: {
    name: 'Liquid-Cooled AI Supercomputing Centre MEP & ELV Turnkey',
    clientName: 'South China Green-Power AI Holdings',
    description:
      'High-density liquid-cooled racks, 10G optical fabric, and autonomous thermal-inspection robots end to end.',
  },
  lg_sec_quantum_vpn: {
    name: 'Post-Quantum Cryptography Financial Leased-Line Upgrade',
    clientName: 'HK–Guangdong Financial Data Corridor',
    description:
      'Quantum-resistant key distribution and border encryption gateways—bleeding-edge technical prestige.',
  },

  // ==================== MEGA ====================
  mg_int_smart_rail: {
    name: 'Metro-Cluster Smart Rail Multi-Modal Sensing Prime Contract',
    clientName: 'Municipal Rail Transit Construction Corp',
    description:
      'Once-in-a-career flagship turnkey mega-project spanning 7–9 months of all-hands execution. Nail this and enter the hall of fame!',
  },
  mg_sec_energy_grid: {
    name: 'National Energy Dispatch Defense-in-Depth Cyber Project',
    clientName: 'National Energy Regional Dispatch Centre',
    description:
      'Ceiling-tier cybersecurity mega-deal. Strictly mandates the Cyber + ELV + R&D iron-triangle lineup!',
  },
  mg_elv_smart_city: {
    name: 'New District City-Wide Smart Traffic & ELV IoT Turnkey',
    clientName: 'Future Science City Management Committee',
    description:
      'Massive hardware procurement and field rollout. Must be escorted by an ELV + Finance/Procurement powerhouse duo!',
  },
  mg_aero_mission_s3: {
    name: 'Commercial Aerospace Deep-Space TT&C Centre (Phase III)',
    clientName: 'StarSea Commercial Aerospace Group',
    description:
      '[Aerospace Series Finale] Full-stack ground antenna array integration + flight-control cloud + space-grade hardening. A generational masterpiece!',
    seriesTag: EN_SERIES_TAGS['低轨航天系列 · III期终章'],
  },
  mg_airport_hub_s2: {
    name: 'International Aviation Hub Full-Stack ELV & Integration (Phase II)',
    clientName: 'Greater Bay International Airport Authority',
    description:
      '[Smart Hub Mega Follow-On] Terminal 3 baggage tracking, biometric boarding, and full-stack ELV prime integration!',
    seriesTag: EN_SERIES_TAGS['智慧枢纽系列 · II期巨单'],
  },
  mg_hospital_ai_s2: {
    name: 'Smart Hospital Campus-Wide AI Clinical Backbone (Phase II)',
    clientName: 'Provincial No. 1 People’s Hospital',
    description:
      '[Healthcare Mega Follow-On] Unify campus imaging LLMs, EMR privacy firewalls, and smart OR IoT end to end!',
    seriesTag: EN_SERIES_TAGS['智慧医疗系列 · II期巨单'],
  },

  // ==================== GRAY MARKET TIER FALLBACKS ====================
  gray_market_small: {
    name: '[Gray Market] Offshore Shadow Payment Gateway',
    clientName: 'Anonymous Offshore Patron (Insider Tip)',
    description:
      'Under-the-table high-margin gig: bypasses all compliance and reputation gates with +50% profit over peer tiers, but awards zero metric growth.',
    seriesTag: EN_SERIES_TAGS['😈 恶魔卡片 · 黑灰产'],
  },
  gray_market_medium: {
    name: '[Gray Market] Underground Traffic Hijack & Darknet Laundering Hub',
    clientName: 'Clandestine Channel Syndicate (Insider Tip)',
    description:
      'Shady yet wildly lucrative off-book contract: ignores compliance and hard role gates for pure cash windfall, with zero metric gains.',
    seriesTag: EN_SERIES_TAGS['😈 恶魔卡片 · 黑灰产'],
  },
  gray_market_large: {
    name: '[Gray Market] Offshore Gaming Real-Time Data Leased Line',
    clientName: 'Mysterious Overseas Data Center (Insider Tip)',
    description:
      'Direct cash settlement, no tender, zero gates — a true Devil Card! +50% profit over peer tiers, zero metric growth on completion.',
    seriesTag: EN_SERIES_TAGS['😈 恶魔卡片 · 黑灰产'],
  },
  gray_market_mega: {
    name: '[Gray Market] Covert Server Room ELV & Tunnel Backbone Cabling',
    clientName: 'Unnamed Middleman (Insider Tip)',
    description:
      'After-hours stealth installation with zero upfront cost and zero vetting. +50% profit over peer tiers, zero corporate metric growth.',
    seriesTag: EN_SERIES_TAGS['😈 恶魔卡片 · 黑灰产'],
  },
};

const CLIENT_SUFFIX_MAP: Array<[string, string]> = [
  ['（内部指令）', ' (Group Directive)'],
  ['（政府标）', ' (Gov Tender)'],
  ['（商业企客）', ' (Enterprise)'],
];

function applyClientSuffix(rawZhClientName: string, enBaseClientName: string): string {
  for (const [zhSuffix, enSuffix] of CLIENT_SUFFIX_MAP) {
    if (rawZhClientName.endsWith(zhSuffix)) {
      return `${enBaseClientName}${enSuffix}`;
    }
  }
  return enBaseClientName;
}

export function localizeProjectDisplay(
  proj: {
    templateId: string;
    name: string;
    clientName: string;
    description: string;
    seriesTag?: string;
  },
  lang: Language,
): {
  name: string;
  clientName: string;
  description: string;
  seriesTag?: string;
} {
  if (lang !== 'en') {
    return {
      name: proj.name,
      clientName: proj.clientName,
      description: proj.description,
      seriesTag: proj.seriesTag,
    };
  }

  const localizedSeriesTag = proj.seriesTag
    ? (EN_SERIES_TAGS[proj.seriesTag] ?? proj.seriesTag)
    : undefined;

  const grayEntry = EN_GRAY_MARKET_BY_NAME[proj.name];
  if (grayEntry) {
    return {
      name: grayEntry.name,
      clientName: grayEntry.clientName,
      description: grayEntry.description,
      seriesTag: localizedSeriesTag,
    };
  }

  const tplEntry = EN_PROJECT_TEMPLATES[proj.templateId];
  if (tplEntry) {
    const description =
      proj.description === STARTER_ZH_DESCRIPTION
        ? STARTER_EN_DESCRIPTION
        : tplEntry.description;
    return {
      name: tplEntry.name,
      clientName: applyClientSuffix(proj.clientName, tplEntry.clientName),
      description,
      seriesTag: localizedSeriesTag ?? tplEntry.seriesTag,
    };
  }

  return {
    name: proj.name,
    clientName: proj.clientName,
    description: proj.description,
    seriesTag: localizedSeriesTag,
  };
}

export function localizeCompetitorName(
  name: string | undefined,
  lang: Language,
): string | undefined {
  if (!name || lang !== 'en') return name;
  return EN_COMPETITOR_NAMES[name] ?? name;
}
