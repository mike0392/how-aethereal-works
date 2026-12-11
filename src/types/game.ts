export type TurnPhase =
  | 'SETTLEMENT'
  | 'HR'
  | 'PROJECTS'
  | 'EVENT'
  | 'EXEC_ACTION';

export type StaffRole = 'BD' | 'DEV' | 'SI_ENG' | 'SEC' | 'PMO' | 'FIN' | 'FDE';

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

export type StaffStatus =
  | 'IDLE'
  | 'ASSIGNED'
  | 'LOCKED_OUTSOURCING'
  | 'TRAINING_FDE';

export type StaffTier = 'JUNIOR' | 'STANDARD' | 'ELITE' | 'ACE';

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
  efficiency: number; // 能力差距拉大：60 ~ 170
  loyalty: number; // 0-100
  traits: StaffTrait[];
  fdeSkill?: FdePassiveSkill; // FDE 角色专属被动技能（平衡可控）
  hasFdePotential: boolean;
  status: StaffStatus;
  assignedProjectId: string | null;
  fdeTrainingRemaining: number; // 0 表示未在培养
  hiredTurn: number;
  avatarSeed: number;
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

/** 外包管理项目 vs 自研项目 */
export type ProjectDeliveryMode = 'OUTSOURCED_MGMT' | 'IN_HOUSE';

/** 项目规模档位（随市场口碑解锁） */
export type ProjectScaleTier = 'SMALL' | 'MEDIUM' | 'LARGE' | 'MEGA';

export type BudgetTier = 'FRUGAL' | 'STANDARD' | 'ACCELERATE';

export type BuffItemId =
  | 'AI_BOOST'
  | 'OVERTIME_ORDER'
  | 'SECRETARY_ADVICE'
  | 'VENDOR_COUPON'
  | 'TEMP_TEAM_PERMIT'
  | 'PRODUCTIZATION_KIT';

export interface BuffItemConfig {
  id: BuffItemId;
  name: string;
  price: number; // 0 表示不可直接购买（仅老板行动获取）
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
  upfrontRatio: number; // 自研项目垫资比例（外包管理单在验收时扣减90%成本，前期垫资极低）
  minDuration: number;
  maxDuration: number;
  requiredRoles: StaffRole[];
  hardGateRoles?: StaffRole[];
  fixedComboRequired?: boolean; // 大单/超大单固定职业搭配要求
  complianceRequirement: number;
  kpiReward: number;
  reputationReward: number;
  monthlyPayoutRange?: [number, number]; // 仅外包驻场类按月回款
  internalChance: number;
  minReputation: number; // 口碑门槛
  allowOutsourcedMgmt?: boolean; // 是否允许生成外包管理项目（默认 true）
}

export interface Project {
  id: string;
  templateId: string;
  name: string;
  category: ProjectCategory;
  deliveryMode: ProjectDeliveryMode;
  profitMarginRate: number; // 1.0 = 自研全额毛利，0.2 = 免DEV外包管理，0.30~0.50 = 含DEV外包管理
  scaleTier: ProjectScaleTier;
  isLargeOrder: boolean; // 大单/超大单：逾期交付触发严厉违约罚款
  clientName: string;
  description: string;
  isInternal: boolean;
  totalBudget: number; // 总合同额（万元）
  upfrontCost: number; // 承接垫资/投标费（万元）
  monthlyPayout: number; // 人员外包类月结合同额（万元/月）
  durationMonths: number;
  elapsedMonths: number;
  progress: number; // 0-100
  requiredRoles: StaffRole[];
  hardGateRoles: StaffRole[];
  fixedComboRequired: boolean;
  complianceRequirement: number;
  complianceShield: number; // 书记规劝提供的项目合规保护
  kpiReward: number;
  reputationReward: number;
  assignedStaffIds: string[];
  lockedStaffIds: string[]; // 外包项目次月起已选人员不可撤换减少，但可继续增加
  budgetTier: BudgetTier;
  activeBuffs: BuffItemId[]; // 本回合贴在该项目上的增益道具
  vendorCouponApplied: boolean;
  secretaryShieldActive: boolean;
  bossRescuedThisTurn: boolean;
  acceptedTurn: number;
}

export interface ProjectOpportunity extends Project {
  revealed: boolean;
  decision: 'PENDING' | 'ACCEPTED' | 'SKIPPED' | 'BID_LOST';
  hasCompetitor: boolean;
  baseBidWinRate: number; // 50..100（无竞争者为 100）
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
  | 'TEAM_CRISIS';

export type NpcAvatarType =
  | 'leader'
  | 'partner'
  | 'auditor'
  | 'client'
  | 'engineer'
  | 'vendor'
  | 'hr'
  | 'sec';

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
  dialogue: string;
  contextNote: string;
  requiredCategory?: ProjectCategory;
  minTurn?: number;
  triggerWhenLowCash?: boolean;
  triggerWhenHasFdeOrSenior?: boolean;
  options: [EventOption, EventOption, EventOption];
}

/** 月结时间推进期间小概率弹出的即时抉择事件（每月 0~2 次） */
export type MidMonthEventKind = 'EXTRA_EXPENSE_MORALE' | 'EXTRA_INCOME_COMPLIANCE';

export interface MidMonthPopupEvent {
  id: string;
  day: number; // 触发日期 5..26
  kind: MidMonthEventKind;
  title: string;
  npcName: string;
  npcRole: string;
  npcAvatar: NpcAvatarType;
  description: string;
  cashDelta: number; // 负数=额外费用，正数=额外收入
  moraleDelta?: number; // 接受后提升士气
  complianceDelta?: number; // 接受后减少合规
  auditRiskChance?: number;
  auditRiskTitle?: string;
  acceptLabel: string;
  rejectLabel: string;
  choice: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export type ExecActionId =
  | 'FIREFIGHT'
  | 'HEADHUNT'
  | 'DINE_VENDOR'
  | 'BEG_FUNDS'
  | 'PR_PROMOTION'
  | 'REST_RECOVER';

export interface ExecActionLog {
  actionId: ExecActionId;
  title: string;
  summary: string;
  stampText: string;
  stampTone: 'green' | 'red' | 'amber';
}

export interface DailyLogEntry {
  day: number; // 1..30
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
  subcontractCost: number; // 外包管理项目验收扣减成本
  overdueFine: number; // 大单逾期罚款
  kpiDelta: number;
  reputationDelta: number;
  statusStamp?: string;
}

/** 月结财务报表（利润表 + 现金流结构） */
export interface MonthlyFinancialStatement {
  // 一、营业收入构成
  inHouseProjectRevenue: number; // 自研项目验收收入
  outsourcedMgmtRevenue: number; // 外包管理项目合同收入
  staffOutsourcingRevenue: number; // 人员外包月结收入
  otherRevenue: number; // 补贴 / 化缘 / 折扣返利 / 月中表外增收
  totalRevenue: number;

  // 二、营业直接成本
  subcontractCost: number; // 外包管理项目 90% 分包结算成本
  projectDirectCost: number; // 项目加速费 / 扣减折让（不含前期已付垫资）
  totalDirectCost: number;
  grossProfit: number;
  grossMarginPct: number;

  // 三、期间费用与营业外支出
  payrollExpense: number; // 薪酬福利
  overheadExpense: number; // 办公室房租 + 云服务 + 工位
  moraleWelfareExpense: number; // 月中额外团建福利费用
  fineAndAuditExpense: number; // 大单逾期罚款 + 违约金 + 审计罚款
  totalOperatingExpense: number;

  // 四、净利润与现金结余
  netProfit: number;
  openingCash: number;
  closingCash: number;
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
  };
  fdePassiveTriggers?: string[];
  productizationAwardedCount?: number;
  graduatedFdeNames: string[];
  attritionStaffNames: string[];
  hospitalizedNotice?: string;
  auditLiquidation?: AuditLiquidationSummary;
}

export type EndingType =
  | 'BANKRUPT'
  | 'KPI_DISMISSED'
  | 'AUDIT_MELTDOWN'
  | 'VICTORY_UNICORN'
  | 'VICTORY_STEADY'
  | 'VICTORY_SURVIVOR';

export interface GameMetrics {
  cash: number;
  kpi: number;
  compliance: number;
  morale: number;
  reputation: number;
  bossHp: number;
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
  completedProjects: number;
  internalProjectsCompleted: number;
  outsourcedMgmtCompleted: number;
  inHouseCompleted: number;
  failedOrOverdueProjects: number;
  totalOverdueFines: number;
  hiredCount: number;
  firedCount: number;
  fdeCultivatedCount: number;
  auditsSurvived: number;
  risksExploded: number;
  beggingCount: number;
}

export interface GameState {
  version: number;
  turn: number; // 1..36
  maxTurns: number; // 36
  phase: TurnPhase;
  metrics: GameMetrics;
  negativeCashStreak: number;
  companyScaleTier: CompanyScaleTier; // 1=12人, 2=18人, 3=25人(封顶)
  maxHeadcount: number;
  maxActiveProjects: number;
  staff: Staff[];
  activeProjects: Project[];
  buffInventory: Record<BuffItemId, number>;
  auditRisks: AuditRisk[];
  internalCompletedThisQuarter: number;
  inHouseProductCounter: number; // 自研项目每完成 3 单获得 1-2 次产品化道具

  // Phase 1 月结数据
  pendingReport: MonthlyReport | null;

  // Phase 2 HR 抽卡池（默认 2 张，挖角 3 张）
  hrCandidates: StaffCandidate[];
  hrRerolledThisTurn: boolean;
  headhuntBoostActive: boolean;
  headhuntBoostNextTurn: boolean;

  // Phase 3 项目抽卡池
  projectOpportunities: ProjectOpportunity[];
  vendorDinnerShieldTurns: number;

  // Phase 4 突发事件
  currentEvent: EventCard | null;
  selectedEventOptionId: string | null;
  lastEventResult: {
    optionLabel: string;
    stampText: string;
    stampTone: 'green' | 'red' | 'amber';
    summaryLines: string[];
    plantedRisk: boolean;
  } | null;
  recentEventIds: string[];

  // Phase 5 老板自由事项
  execActionsUsed: ExecActionId[];
  execActionLogs: ExecActionLog[];
  bossHospitalizedThisTurn: boolean;
  bossHospitalizedNextTurn: boolean;

  // 全局统计与历史
  history: HistoryPoint[];
  stats: CareerStats;
  ending: EndingType | null;
  endingReason: string | null;
}
