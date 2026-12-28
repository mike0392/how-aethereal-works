export type TurnPhase =
  | 'SETTLEMENT'
  | 'TALENT'
  | 'HR'
  | 'PROJECTS'
  | 'EVENT'
  | 'EXEC_ACTION';

/**
 * 7 大核心职业（除 FDE 外，前台统一使用中文岗位名：
 * 客户关系 / 方案研发 / 弱电工程 / 网络安全 / 项目管理 / 财务招采 / FDE）
 */
export type StaffRole = 'BD' | 'DEV' | 'SI_ENG' | 'SEC' | 'PMO' | 'FIN' | 'FDE';

export type StaffStatus =
  | 'IDLE'
  | 'ASSIGNED'
  | 'LOCKED_OUTSOURCING'
  | 'TRAINING_FDE';

/** 员工能力档位：新增 TRAINEE（管培生） */
export type StaffTier = 'TRAINEE' | 'JUNIOR' | 'STANDARD' | 'ELITE' | 'ACE';

export type FdeSkillId =
  | 'ARCH_TEMPLATE'
  | 'VENDOR_WHISPERER'
  | 'COMPLIANCE_GUARDIAN'
  | 'MENTOR_AURA'
  | 'CLIENT_CHARMER';

export interface FdePassiveSkill {
  id: FdeSkillId;
  name: string;
  badge: string;
  description: string;
}

export type CompanyScaleTier = 1 | 2 | 3;

export type TechBranchId = 'DARK' | 'ROYAL' | 'HERO';

export type TechId =
  | 'DARK_L1'
  | 'DARK_L2A'
  | 'DARK_L2B'
  | 'DARK_L3A'
  | 'DARK_L3B'
  | 'DARK_L4A'
  | 'DARK_L4B'
  | 'DARK_L5A'
  | 'DARK_L5B'
  | 'DARK_L6'
  | 'ROYAL_L1'
  | 'ROYAL_L2A'
  | 'ROYAL_L2B'
  | 'ROYAL_L3A'
  | 'ROYAL_L3B'
  | 'ROYAL_L4A'
  | 'ROYAL_L4B'
  | 'ROYAL_L5A'
  | 'ROYAL_L5B'
  | 'ROYAL_L6'
  | 'HERO_L1'
  | 'HERO_L2A'
  | 'HERO_L2B'
  | 'HERO_L3A'
  | 'HERO_L3B'
  | 'HERO_L4A'
  | 'HERO_L4B'
  | 'HERO_L5A'
  | 'HERO_L5B'
  | 'HERO_L6';

export interface ActiveTechResearch {
  techId: TechId;
  totalMonths: number;
  remainingMonths: number;
  startedTurn: number;
}

export type StaffNegativeEventType =
  | 'GOSSIP' // 传闲话：1-3月每月降 2 士气
  | 'SLACKING' // 怠工摸鱼：1-6月自身效率 -30%
  | 'SICK_LEAVE'; // 病假：当月不能工作

export interface StaffActiveDebuff {
  type: StaffNegativeEventType;
  label: string;
  remainingMonths: number;
}

export interface StaffTrait {
  name: string;
  description: string;
  efficiencyDelta?: number;
  moraleDelta?: number;
  riskShield?: number;
  riskChanceDelta?: number;
}

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  tier: StaffTier;
  monthlySalary: number; // 万元/月
  signingFee: number; // 一次性签约费（万元）
  efficiency: number;
  loyalty: number; // 0-100
  traits: StaffTrait[];
  fdeSkill?: FdePassiveSkill;
  hasFdePotential: boolean;
  fdePotentialUnlockTurn?: number; // 初始 5 人需 9 个月后（第 10 回合）方可开启培养
  status: StaffStatus;
  assignedProjectId: string | null;
  fdeTrainingRemaining: number; // 0 表示未在培养
  hiredTurn: number;
  avatarIndex: number; // 1..36 对应 public/images/portraits/char_XX.webp
  isStarter?: boolean;

  // 管培生转正进度（参加完 3 个验收项目后在月报人力模块手动确认是否转正）
  traineeCompletedProjects: number;
  traineePromotionDeclined?: boolean;

  // FDE 加薪周期追踪（入职/晋升满 6 个月后要求加薪 >= 20%）
  fdeActivatedTurn?: number;
  nextRaiseDemandTurn?: number;
  raiseRefusalCount: number;

  // 负面事件与防重复年度追踪（每名员工每年最多 1 次负面事件 / 150+ 每年最多 1 次被挖角）
  activeDebuff?: StaffActiveDebuff | null;
  lastNegativeEventYear?: number;
  lastPoachAttemptYear?: number;
}

export interface StaffCandidate extends Staff {
  revealed: boolean;
  hired: boolean;
}

export type ProjectCategory =
  | 'INTEGRATION'
  | 'ELV'
  | 'CYBERSECURITY'
  | 'SOFTWARE'
  | 'OUTSOURCING';

export type ProjectDeliveryMode = 'OUTSOURCED_MGMT' | 'IN_HOUSE';
export type ProjectScaleTier = 'SMALL' | 'MEDIUM' | 'LARGE' | 'MEGA';
export type ProjectClientType = 'INTERNAL' | 'GOVERNMENT' | 'ENTERPRISE';
export type BudgetTier = 'FRUGAL' | 'STANDARD' | 'ACCELERATE';

export interface DeferredPayment {
  id: string;
  projectName: string;
  clientName: string;
  amount: number;
  originalTurn: number;
  dueTurn: number;
  delayMonths: number;
  paymentKind?: 'GOV_RETENTION' | 'ENTERPRISE_DELAY';
  revenueBucket?: 'IN_HOUSE' | 'OUTSOURCED_MGMT' | 'OUTSOURCING';
}

export type BuffItemId =
  | 'AI_BOOST'
  | 'OVERTIME_ORDER'
  | 'SECRETARY_ADVICE'
  | 'VENDOR_COUPON'
  | 'TEMP_TEAM_PERMIT'
  | 'PRODUCTIZATION_KIT'
  | 'VIP_GIFT_VOUCHER';

export interface BuffItemConfig {
  id: BuffItemId;
  name: string;
  price: number;
  purchasable: boolean;
  badge: string;
  description: string;
  effectSummary: string;
  warningText?: string;
}

export interface ProjectTemplate {
  templateId: string;
  name: string;
  category: ProjectCategory;
  scaleTier: ProjectScaleTier;
  clientName: string;
  description: string;
  minBudget: number;
  maxBudget: number;
  upfrontRatio: number;
  minDuration: number;
  maxDuration: number;
  requiredRoles: StaffRole[];
  hardGateRoles?: StaffRole[];
  fixedComboRequired?: boolean;
  complianceRequirement: number;
  kpiReward: number;
  reputationReward: number;
  monthlyPayoutRange?: [number, number];
  internalChance: number;
  minReputation: number;
  /** 系列项目前置模板 ID：完成上一期后才会进入抽牌池 */
  prerequisiteTemplateId?: string;
  seriesTag?: string;
}

export interface Project {
  id: string;
  templateId: string;
  name: string;
  category: ProjectCategory;
  deliveryMode: ProjectDeliveryMode;
  profitMarginRate: number;
  scaleTier: ProjectScaleTier;
  isLargeOrder: boolean;
  clientName: string;
  clientType: ProjectClientType;
  description: string;
  isInternal: boolean;
  seriesTag?: string;
  totalBudget: number;
  upfrontCost: number;
  monthlyPayout: number;
  durationMonths: number;
  elapsedMonths: number;
  progress: number;
  requiredRoles: StaffRole[];
  hardGateRoles: StaffRole[];
  fixedComboRequired: boolean;
  complianceRequirement: number;
  complianceShield: number;
  kpiReward: number;
  reputationReward: number;
  assignedStaffIds: string[];
  lockedStaffIds: string[];
  budgetTier: BudgetTier;
  activeBuffs: BuffItemId[];
  purchasedBuffThisTurn: boolean; // 每月每个项目最多购买一款付费道具
  purchasedBuffIdThisTurn?: BuffItemId | null; // 记录本月现购道具ID，支持锁定前原价撤回退款
  vendorCouponApplied: boolean;
  secretaryShieldActive: boolean;
  bossRescuedThisTurn: boolean;
  acceptedTurn: number;
  /** 暗黑商人 L4A【腐蚀员工】：员工反馈的黑灰产项目（恶魔卡片） */
  isGrayMarket?: boolean;
  /** 运营大师 L5B【资本运作大师】：通过大客户的礼品券提前入账的金额 */
  earlyPaidAmount?: number;
  /** 提前付款后若原工期到期仍未完工，是否已触发全额扣款 */
  earlyPayClawbackTriggered?: boolean;
  /** 抠门省钱已累计节省金额（上限为项目预计利润的 30%） */
  frugalSavedTotal?: number;
}

export interface ProjectOpportunity extends Project {
  revealed: boolean;
  decision: 'PENDING' | 'ACCEPTED' | 'SKIPPED' | 'BID_LOST';
  hasCompetitor: boolean;
  baseBidWinRate: number; // 30..100（无竞争者为 100）
  competitorName?: string;
  lastBidRollNote?: string;
}

export type AuditRiskSeverity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AuditRisk {
  id: string;
  title: string;
  source: string;
  severity: AuditRiskSeverity;
  createdTurn: number;
  compliancePenalty: number;
  cashPenalty: number;
  kpiPenalty: number;
}

export type EventCategory =
  | 'LEADER_PIVOT'
  | 'PARTNER_SLEEPWALK'
  | 'AUDIT_STORM'
  | 'CLIENT_CHAOS'
  | 'TEAM_CRISIS'
  | 'HK_SPECIAL'
  | 'POSITIVE_OPPORTUNITY';

export type NpcAvatarType =
  | 'leader'
  | 'partner'
  | 'auditor'
  | 'client'
  | 'engineer'
  | 'vendor'
  | 'hr'
  | 'sec'
  | 'icac'
  | 'labour'
  | 'itib'
  | 'ird';

export interface MetricDelta {
  cash?: number;
  kpi?: number;
  compliance?: number;
  morale?: number;
  reputation?: number;
  bossHp?: number;
}

export interface EventOption {
  id: string;
  label: string;
  flavorText: string;
  effects: MetricDelta;
  projectProgressDelta?: number;
  projectCategoryTarget?: ProjectCategory;
  grantBuff?: BuffItemId;
  auditRiskChance?: number;
  auditRiskDraft?: {
    title: string;
    severity: AuditRiskSeverity;
    compliancePenalty: number;
    cashPenalty: number;
    kpiPenalty: number;
  };
  riskHint?: string;
  stampText: string;
  stampTone: 'green' | 'red' | 'amber';
}

export interface EventCard {
  id: string;
  title: string;
  category: EventCategory;
  npcName: string;
  npcRole: string;
  npcAvatar: NpcAvatarType;
  sketchImage: string; // /images/events/{id}.webp 独立素描插画
  dialogue: string;
  contextNote: string;
  requiredCategory?: ProjectCategory;
  requiredMonth?: number; // 4 = 复活节, 12 = 圣诞节等
  minTurn?: number;
  triggerWhenLowCash?: boolean;
  triggerWhenHasFdeOrSenior?: boolean;
  options: [EventOption, EventOption, EventOption];
}

export type MidMonthEventKind = 'EXTRA_EXPENSE_MORALE' | 'EXTRA_INCOME_COMPLIANCE';

export interface MidMonthPopupEvent {
  id: string;
  day: number;
  kind: MidMonthEventKind;
  title: string;
  npcName: string;
  npcRole: string;
  npcAvatar: NpcAvatarType;
  description: string;
  cashDelta: number;
  moraleDelta?: number;
  complianceDelta?: number;
  auditRiskChance?: number;
  auditRiskTitle?: string;
  acceptLabel: string;
  rejectLabel: string;
  choice: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export type ExecActionId =
  | 'FIREFIGHT'
  | 'HEADHUNT'
  | 'BIZ_RECEPTION' // 原请供应商吃饭 -> 商务接待
  | 'BEG_FUNDS'
  | 'PR_PROMOTION'
  | 'REST_RECOVER'
  | 'HQ_MEETING' // 新增：和母公司开会疏通关系
  | 'EMBEZZLE_LOTTERY' // 新增：挪用公款50万买六合彩
  | 'WORKOUT'; // 新增：锻炼身体

export interface ExecActionLog {
  actionId: ExecActionId;
  title: string;
  summary: string;
  stampText: string;
  stampTone: 'green' | 'red' | 'amber';
  specialModal?: {
    title: string;
    description: string;
    image: string;
    effectsLine: string;
  };
}

export interface DailyLogEntry {
  day: number;
  title: string;
  detail: string;
  tone: 'income' | 'expense' | 'progress' | 'warning' | 'milestone';
  cashDelta?: number;
  projectId?: string;
  projectProgressAfter?: number;
}

export interface AuditLiquidationItem {
  riskId: string;
  title: string;
  source: string;
  severity: AuditRiskSeverity;
  exploded: boolean;
  resolutionText: string;
  complianceDelta: number;
  cashDelta: number;
  kpiDelta: number;
}

export interface AuditLiquidationSummary {
  type: 'QUARTERLY' | 'ANNUAL';
  quarterLabel: string;
  items: AuditLiquidationItem[];
  totalComplianceDelta: number;
  totalCashDelta: number;
  totalKpiDelta: number;
  annualKpiTarget?: number;
  annualKpiPassed?: boolean;
  annualBonusCash?: number;
  quarterKpiPenaltyNote?: string;
}

export interface MonthlyProjectSummary {
  projectId: string;
  projectName: string;
  category: ProjectCategory;
  deliveryMode: ProjectDeliveryMode;
  scaleTier: ProjectScaleTier;
  progressBefore: number;
  progressAfter: number;
  completed: boolean;
  overdue: boolean;
  payoutCash: number;
  subcontractCost: number;
  overdueFine: number;
  kpiDelta: number;
  reputationDelta: number;
  statusStamp?: string;
}

/** 月结人力模块中的 FDE 加薪请求（交互式：玩家需选择同意或拒绝） */
export interface FdeRaiseRequest {
  id: string;
  staffId: string;
  staffName: string;
  avatarIndex: number;
  currentSalary: number;
  raisePct: number; // >= 20%
  proposedSalary: number;
  refusalCountBefore: number;
  status: 'PENDING' | 'ACCEPTED' | 'REFUSED_STAYED' | 'REFUSED_QUIT';
  outcomeNote?: string;
}

export interface StaffHrReportEvent {
  id: string;
  staffName: string;
  role: StaffRole;
  kind:
    | 'TRAINEE_PROMOTED'
    | 'FDE_GRADUATED'
    | 'GOSSIP'
    | 'SLACKING'
    | 'SICK_LEAVE'
    | 'LOTTERY_JACKPOT'
    | 'POACHED'
    | 'POACH_BLOCKED_MORALE'
    | 'ATTRITION';
  title: string;
  detail: string;
  tone: 'positive' | 'warning' | 'danger' | 'celebration';
}

export interface TraineePromotionRequest {
  id: string;
  staffId: string;
  staffName: string;
  role: StaffRole;
  avatarIndex: number;
  currentEfficiency: number;
  proposedEfficiency: number;
  currentSalary: number;
  proposedSalary: number;
  completedProjects: number;
  status: 'PENDING' | 'PROMOTED' | 'KEPT_TRAINEE';
  outcomeNote?: string;
}

export interface MonthlyFinancialStatement {
  inHouseProjectRevenue: number;
  outsourcedMgmtRevenue: number;
  staffOutsourcingRevenue: number;
  otherRevenue: number;
  totalRevenue: number;

  subcontractCost: number;
  projectDirectCost: number;
  totalDirectCost: number;
  grossProfit: number;
  grossMarginPct: number;

  payrollExpense: number;
  overheadExpense: number;
  moraleWelfareExpense: number;
  fineAndAuditExpense: number;
  totalOperatingExpense: number;

  netProfit: number;
  openingCash: number;
  closingCash: number;

  // 环比上月对比
  prevMonthRevenue?: number;
  prevMonthNetProfit?: number;
  prevMonthCash?: number;
}

export interface MonthlyReport {
  settledTurn: number;
  cashStart: number;
  cashEnd: number;
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
  dailyLogs: DailyLogEntry[];
  projectSummaries: MonthlyProjectSummary[];
  midMonthEvents: MidMonthPopupEvent[];
  financialStatement: MonthlyFinancialStatement;
  metricDeltas: MetricDelta;
  pmoClearedRiskTitle?: string;
  secMitigatedRiskTitle?: string;
  finComplianceNote?: string;
  companyScaleUpgradedTo?: {
    tier: CompanyScaleTier;
    label: string;
    newMaxHeadcount: number;
    newMaxActiveProjects: number;
    sketchImage: string;
  };
  fdePassiveTriggers?: string[];
  productizationAwardedCount?: number;
  graduatedFdeNames: string[];
  attritionStaffNames: string[];
  hospitalizedNotice?: string;
  auditLiquidation?: AuditLiquidationSummary;

  // 月报人力模块新增事件
  hrEvents: StaffHrReportEvent[];
  fdeRaiseRequests: FdeRaiseRequest[];
  traineePromotionRequests?: TraineePromotionRequest[];
  deferredPaymentsAdded?: DeferredPayment[];
  deferredPaymentsCollected?: DeferredPayment[];
  annualBonusDecision?: {
    fiscalYear: number;
    totalPayroll: number;
    chosenOptionId: 'PENDING' | 'NONE' | 'NORMAL' | 'GENEROUS';
    outcomeNote?: string;
  };
  lotteryWinnerPopup?: {
    staffName: string;
    role: StaffRole;
    prizeText: string;
    dismissed: boolean;
  };
  completedTech?: {
    techId: TechId;
    name: string;
    branch: TechBranchId;
    effectSummary: string;
  };
  techProgressNote?: string;
}

export type EvaluationGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export type EndingType =
  | 'BANKRUPT'
  | 'KPI_DISMISSED'
  | 'AUDIT_MELTDOWN'
  // 9 种 24 个月通关结局（管理等级 × 运营等级 3×3 矩阵）
  | 'END_IPO_BELL' // 高管 × 高营：港交所上市敲钟传奇！
  | 'END_TECH_TITAN' // 中管 × 高营：行业霸主独角兽
  | 'END_RICH_TYCOON' // 低管 × 高营：土豪暴发户传奇
  | 'END_GROUP_PILLAR' // 高管 × 中营：集团数字化柱石
  | 'END_STEADY_CRAFT' // 中管 × 中营：稳健小而美工坊
  | 'END_SURVIVOR_GRIT' // 低管 × 中营：夹缝极限生还者
  | 'END_IDEALIST_POOR' // 高管 × 低营：口碑封神穷开心
  | 'END_PAPER_TIGER' // 中管 × 低营：面子工程大师
  | 'END_QUIET_RESET' // 低管 × 低营：体面转身再出发
  // 隐藏结局
  | 'END_SWEATSHOP' // 隐藏结局：结束时公司超过一半员工为管培生 → 血汗工厂
  | 'END_DARK_ENTERPRISE' // 隐藏结局：存活满 24 月且领导行动赌博超过 12 次 → 黑暗企业
  | 'END_REVOLVING_DOOR'; // 隐藏结局：存活满 24 月、累计离职/挖角/辞退 ≥ 10 人且期末在职 ≥ 10 人 → 人来人往

export interface GameMetrics {
  cash: number;
  kpi: number;
  compliance: number;
  morale: number;
  reputation: number;
  bossHp: number;
  maxBossHp: number; // 可通过【锻炼身体】永久提升 +5
}

export interface HistoryPoint {
  turn: number;
  cash: number;
  kpi: number;
  compliance: number;
  morale: number;
  reputation: number;
  headcount: number;
  revenue: number;
  expense: number;
  netProfit: number;
}

export interface CareerStats {
  totalRevenue: number;
  totalExpense: number;
  // 24 个月全周期损益科目明细（供终局整体财务报表使用）
  inHouseRevenueTotal?: number;
  outsourcedMgmtRevenueTotal?: number;
  staffOutsourcingRevenueTotal?: number;
  otherRevenueTotal?: number;
  subcontractCostTotal?: number;
  projectDirectCostTotal?: number;
  payrollExpenseTotal?: number;
  overheadExpenseTotal?: number;
  moraleWelfareExpenseTotal?: number;
  fineAndAuditExpenseTotal?: number;
  completedProjects: number;
  internalProjectsCompleted: number;
  outsourcedMgmtCompleted: number;
  inHouseCompleted: number;
  failedOrOverdueProjects: number;
  totalOverdueFines: number;
  hiredCount: number;
  firedCount: number;
  fdeCultivatedCount: number;
  traineesPromotedCount?: number;
  attritionCount?: number;
  auditsSurvived: number;
  risksExploded: number;
  beggingCount: number;
  poachedCount: number;
  lotteryWinnersCount: number;
  gamblingCount?: number; // 领导行动累计赌博次数（含公海赌博与 21 点对决）
  // 成就系统扩展追踪统计
  firedStarterIds?: string[]; // 累计辞退的初始五位创始元老 ID（不重复）
  hiredTraineeCount?: number; // 累计聘请管培生人数
  bidLostCount?: number; // 累计竞标落选次数
  eventsResolvedCount?: number; // 累计处理突发事件次数
  parentMeetingCount?: number; // 累计和母公司开会疏通次数
  firefightCount?: number; // 累计领导亲自下场推进项目次数
  prCampaignCount?: number; // 累计领导对外企业宣传次数
  fdeRaiseAcceptedCount?: number; // 累计同意员工涨薪需求次数
  fdeRaiseRejectedCount?: number; // 累计驳回员工涨薪需求次数
  annualBonusNoneCount?: number; // 累计选择不发年终奖次数
  annualBonusGenerousCount?: number; // 累计选择全额超发年终奖次数
  overtimeOrderUsedCount?: number; // 累计使用加班命令推进项目次数
  negativeCashFlowMonths?: number; // 累计月结出现负现金流月数
  strategicTurnaroundCount?: number; // 连续亏损两个月后转为盈利（避免连续三月亏损淘汰）次数
}

export type GameMode = 'NORMAL' | 'TALENT';

export interface GameState {
  version: number;
  companyName: string; // 公司名称（默认 Aethereal，可在开局页面自定义）
  gameMode: GameMode; // NORMAL = 正常模式（无运营天赋）；TALENT = 天赋模式（含运营天赋）
  turn: number;
  maxTurns: number;
  phase: TurnPhase;
  metrics: GameMetrics;
  negativeCashStreak: number;
  lowComplianceStreak: number;
  companyScaleTier: CompanyScaleTier; // 1=10人/5单, 2=15人/7单, 3=20人/9单
  maxHeadcount: number;
  maxActiveProjects: number;
  staff: Staff[];
  activeProjects: Project[];
  pendingReceivables: DeferredPayment[]; // 企业单 20% 概率触发的 1-3 个月延期应收账款
  completedTemplateIds: string[]; // 记录已完成的模板 ID，用于解锁系列二期/衍生项目
  buffInventory: Record<BuffItemId, number>;
  auditRisks: AuditRisk[];
  internalCompletedThisQuarter: number;
  inHouseProductCounter: number;

  // 运营天赋系统（天赋模式下初始三选一锁线，单轨 9 月 / 双轨 18 月 / 终极 20-21 月）
  selectedTechBranch: TechBranchId | null;
  unlockedTechIds: TechId[];
  activeTechResearch: ActiveTechResearch | null;
  eventRerolledThisTurn: boolean;
  firefightUsesThisTurn: number;
  lotteryUsesThisTurn: number; // 暗黑商人 L6 黑暗之路 · 公海赌王：本回合已连续博彩次数（上限 10 次或负资产为止）
  vipGiftVoucherBoughtThisTurn: boolean; // 运营大师 L5B 资本运作大师：本月是否已购大客户的礼品券（限购 1 张/月）

  // Phase 1 月结数据
  pendingReport: MonthlyReport | null;

  // Phase 2 HR 抽卡池
  hrCandidates: StaffCandidate[];
  hrRerolledThisTurn: boolean;
  headhuntBoostActive: boolean;
  headhuntBoostNextTurn: boolean;

  // Phase 3 项目 10 牌盲选池（按公司规模每月可翻 3/4/5 张）
  projectOpportunities: ProjectOpportunity[];
  projectFlipQuota: number;
  projectFlipsUsed: number;

  // 商务接待 / 特殊升级增益
  vendorDinnerShieldTurns: number;
  vendorPerfectShieldNextTurn: boolean; // KTV/赛马升级：完全消除下月伙伴梦游
  outsourceCostBonusDiscountNextTurn: number; // KTV/赛马升级：下月外包成本额外 -5%

  // Phase 4 突发事件（支持确认前自由切换选项）
  currentEvent: EventCard | null;
  draftEventOptionId: string | null;
  selectedEventOptionId: string | null;
  lastEventResult: {
    optionLabel: string;
    stampText: string;
    stampTone: 'green' | 'red' | 'amber';
    summaryLines: string[];
    plantedRisk: boolean;
  } | null;
  recentEventIds: string[];

  // Phase 5 领导行动（锻炼身体可让下月行动 3 次）
  execActionsLimitThisTurn: number;
  execActionsLimitNextTurn: number;
  execActionsUsed: ExecActionId[];
  execActionLogs: ExecActionLog[];
  bossHospitalizedThisTurn: boolean;
  bossHospitalizedNextTurn: boolean;

  // 全局统计与历史
  history: HistoryPoint[];
  stats: CareerStats;
  ending: EndingType | null;
  endingReason: string | null;
  /** 月结产生的通关/淘汰结局先暂缓弹窗，待玩家观看完当月 30 天滚动月结并点击确认后再揭晓 */
  endingDeferredUntilReportAck?: boolean;
  /** 本局是否使用过后台调试器（使用过则禁止上传至线上排行榜） */
  usedDebug?: boolean;
}
