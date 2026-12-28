import type { GameMode, GameState } from '../types/game';

export type AchievementTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export type AchievementCategory =
  | 'ENDING'
  | 'HR'
  | 'BUSINESS'
  | 'ACTION'
  | 'LEGEND';

export type AchievementId =
  | 'ACH_FIRST_ENDING'
  | 'ACH_DARK_ENDING'
  | 'ACH_ROYAL_ENDING'
  | 'ACH_HERO_ENDING'
  | 'ACH_FAILURE_ENDING'
  | 'ACH_FIRE_TEN'
  | 'ACH_FIRE_ALL_STARTERS'
  | 'ACH_LOTTERY_QUIT'
  | 'ACH_DOUBLE_HUNDRED'
  | 'ACH_TRAINEE_ACADEMY'
  | 'ACH_SIX_FDES'
  | 'ACH_FIRST_BID_LOSS'
  | 'ACH_THREE_OUTSOURCED'
  | 'ACH_THREE_INHOUSE'
  | 'ACH_TWENTY_EVENTS'
  | 'ACH_TEN_PARENT_MEETINGS'
  | 'ACH_TEN_BEGGING'
  | 'ACH_TEN_FIREFIGHTS'
  | 'ACH_FIRST_GAMBLE'
  | 'ACH_FIRST_PR'
  | 'ACH_ACCEPT_RAISE'
  | 'ACH_REJECT_RAISE'
  | 'ACH_NO_BONUS'
  | 'ACH_FULL_BONUS'
  | 'ACH_VOLUNTARY_QUIT'
  | 'ACH_USE_OVERTIME'
  | 'ACH_NEGATIVE_CASHFLOW'
  | 'ACH_MAX_SCALE'
  | 'ACH_THIRTY_PROJECTS'
  | 'ACH_PLATINUM_AETHEREAL';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  condition: string;
  flavor: string;
  tier: AchievementTier;
  category: AchievementCategory;
  artwork: string;
  medalMotif: string;
  /** 仅在结局画面真正揭晓后检测，避免提前剧透 */
  requiresEndingRevealed?: boolean;
  /** 白金全成就：自动检测其余全部 28 项成就 */
  isPlatinumMaster?: boolean;
  check: (state: GameState, isEndingRevealed: boolean) => boolean;
}

export interface UnlockedAchievementRecord {
  achievementId: AchievementId;
  unlockedAt: string;
  companyName: string;
  gameMode: GameMode;
  turn: number;
}

export type AchievementStore = Partial<
  Record<AchievementId, UnlockedAchievementRecord>
>;

export const ACHIEVEMENT_STORAGE_KEY = 'how_aethereal_works_achievements_v1';

export const ACHIEVEMENT_TIER_META: Record<
  AchievementTier,
  {
    label: string;
    shortLabel: string;
    ribbonBg: string;
    badgeClass: string;
    ringColor: string;
    accentHex: string;
  }
> = {
  BRONZE: {
    label: '青铜勋章',
    shortLabel: '青铜',
    ribbonBg: 'from-[#8C5230] via-[#B87344] to-[#6E3B1E]',
    badgeClass: 'border-[#7C4624] bg-[#F5E3D3] text-[#6E3B1E]',
    ringColor: '#B87344',
    accentHex: '#B87344',
  },
  SILVER: {
    label: '白银勋章',
    shortLabel: '白银',
    ribbonBg: 'from-[#64748B] via-[#CBD5E1] to-[#475569]',
    badgeClass: 'border-[#475569] bg-[#EDF2F7] text-[#334155]',
    ringColor: '#94A3B8',
    accentHex: '#64748B',
  },
  GOLD: {
    label: '黄金勋章',
    shortLabel: '黄金',
    ribbonBg: 'from-[#9A630F] via-[#F2C96B] to-[#8A5410]',
    badgeClass: 'border-[#8A5410] bg-[#FEF3C7] text-[#78350F]',
    ringColor: '#E5A93C',
    accentHex: '#C5871E',
  },
  PLATINUM: {
    label: '白金殿堂皇冠',
    shortLabel: '白金',
    ribbonBg: 'from-[#4338CA] via-[#FDE68A] to-[#0F766E]',
    badgeClass: 'border-[#322318] bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#E0E7FF] text-[#322318]',
    ringColor: '#F59E0B',
    accentHex: '#B45309',
  },
};

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  ENDING: '终局里程碑',
  HR: '用人之道',
  BUSINESS: '经营运筹',
  ACTION: '领导手腕',
  LEGEND: '殿堂荣光',
};

function isFailureEnding(ending: GameState['ending']): boolean {
  return (
    ending === 'BANKRUPT' ||
    ending === 'KPI_DISMISSED' ||
    ending === 'AUDIT_MELTDOWN'
  );
}

export const ALL_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ACH_FIRST_ENDING',
    title: '因出发才美好',
    condition: '（不限模式）完成一次游戏结局',
    flavor: '无论结局是敲钟上市还是体面转身，敢接下这家科技子公司，本身就是最勇敢的出发。',
    tier: 'BRONZE',
    category: 'ENDING',
    artwork: '/images/endings/end_steady_craft.webp',
    medalMotif: '🧭',
    requiresEndingRevealed: true,
    check: (state, isEndingRevealed) => isEndingRevealed && Boolean(state.ending),
  },
  {
    id: 'ACH_DARK_ENDING',
    title: '无间道上不归人',
    condition: '完成暗影商人天赋结局',
    flavor: '游走在合规边缘与资本暗流之间，你亲手写就了维港最令人忌惮的暗黑商战传奇。',
    tier: 'GOLD',
    category: 'ENDING',
    artwork: '/images/talents/talent_dark_merchant.webp',
    medalMotif: '🕶️',
    requiresEndingRevealed: true,
    check: (state, isEndingRevealed) =>
      isEndingRevealed &&
      Boolean(state.ending) &&
      !isFailureEnding(state.ending) &&
      state.gameMode === 'TALENT' &&
      state.selectedTechBranch === 'DARK',
  },
  {
    id: 'ACH_ROYAL_ENDING',
    title: '一切尽在掌握',
    condition: '完成运营大师天赋结局',
    flavor: '羽扇轻摇间打通敏捷交付、零缺陷内控与资产复利，正统王道运营尽在你的算度之中。',
    tier: 'GOLD',
    category: 'ENDING',
    artwork: '/images/talents/talent_ops_master.webp',
    medalMotif: '⚙️',
    requiresEndingRevealed: true,
    check: (state, isEndingRevealed) =>
      isEndingRevealed &&
      Boolean(state.ending) &&
      !isFailureEnding(state.ending) &&
      state.gameMode === 'TALENT' &&
      state.selectedTechBranch === 'ROYAL',
  },
  {
    id: 'ACH_HERO_ENDING',
    title: '还是得我亲自下场',
    condition: '完成超级领导天赋结局',
    flavor: '千军易得，一将难求——当所有难题都解决不了的时候，老板自己燃起金光冲在最前线！',
    tier: 'GOLD',
    category: 'ENDING',
    artwork: '/images/talents/talent_super_leader.webp',
    medalMotif: '⚡',
    requiresEndingRevealed: true,
    check: (state, isEndingRevealed) =>
      isEndingRevealed &&
      Boolean(state.ending) &&
      !isFailureEnding(state.ending) &&
      state.gameMode === 'TALENT' &&
      state.selectedTechBranch === 'HERO',
  },
  {
    id: 'ACH_FAILURE_ENDING',
    title: '该面对的总是要面对',
    condition: '完成一次淘汰结局',
    flavor: '破产清算、审计熔断、考核免职……职场浮沉起落，直面惨痛教训才是下一次翻盘的序章。',
    tier: 'BRONZE',
    category: 'ENDING',
    artwork: '/images/endings/end_kpi_dismissed.webp',
    medalMotif: '📜',
    requiresEndingRevealed: true,
    check: (state, isEndingRevealed) =>
      isEndingRevealed && isFailureEnding(state.ending),
  },
  {
    id: 'ACH_FIRE_TEN',
    title: '鸟尽弓藏',
    condition: '一场游戏辞退十位员工',
    flavor: '一纸 N+1 通知书发到第十封，人力总监已经练就了三分钟办完离职交接的肌肉记忆。',
    tier: 'SILVER',
    category: 'HR',
    artwork: '/images/achievements/ach_fire_ten.webp',
    medalMotif: '📦',
    check: (state) => (state.stats.firedCount ?? 0) >= 10,
  },
  {
    id: 'ACH_FIRE_ALL_STARTERS',
    title: '剩下的路我一人走',
    condition: '辞退全部初始员工',
    flavor: 'Peter、CoCo、Leona、Rona、William 悉数告别——昔日五人创始老班底，如今只剩你独守维港夕阳。',
    tier: 'GOLD',
    category: 'HR',
    artwork: '/images/achievements/ach_fire_all_starters.webp',
    medalMotif: '🌇',
    check: (state) => (state.stats.firedStarterIds?.length ?? 0) >= 5,
  },
  {
    id: 'ACH_LOTTERY_QUIT',
    title: '谁是老板',
    condition: '遇到员工中彩票提出离职',
    flavor: '昨晚喜提千万头奖，今早请全司喝完顶级奶茶微笑辞职——那一刻，全公司最羡慕的人不是你。',
    tier: 'GOLD',
    category: 'HR',
    artwork: '/images/actions/lottery_win.webp',
    medalMotif: '🎰',
    check: (state) => (state.stats.lotteryWinnersCount ?? 0) >= 1,
  },
  {
    id: 'ACH_DOUBLE_HUNDRED',
    title: '怎么做的业务',
    condition: '考核与审计同时达到100',
    flavor: '集团考核满分、内控审计零瑕双双封顶 100！同行纷纷打听：你们公司真不是神仙开的吗？',
    tier: 'GOLD',
    category: 'BUSINESS',
    artwork: '/images/achievements/ach_double_hundred.webp',
    medalMotif: '💯',
    check: (state) =>
      state.metrics.kpi >= 100 && state.metrics.compliance >= 100,
  },
  {
    id: 'ACH_TRAINEE_ACADEMY',
    title: '培训班开张',
    condition: '公司聘请超过6位管培生',
    flavor: '满屋都是挂着管培生工牌、手捧冻柠茶认真记笔记的新面孔，隔壁楼还以为你开了 IT 培训学院！',
    tier: 'SILVER',
    category: 'HR',
    artwork: '/images/achievements/ach_trainee_academy.webp',
    medalMotif: '🎓',
    check: (state) =>
      (state.stats.hiredTraineeCount ?? 0) > 6 ||
      state.staff.filter((s) => s.tier === 'TRAINEE').length > 6,
  },
  {
    id: 'ACH_SIX_FDES',
    title: '组织变革基本落实',
    condition: '公司同时有10位FDE',
    flavor: '十位能谈需求、能写架构、能盯现场的 SSR 金卡全栈同堂效力，你的组织进化已傲视全行业！',
    tier: 'GOLD',
    category: 'HR',
    artwork: '/images/achievements/ach_six_fdes.webp',
    medalMotif: '🌟',
    check: (state) => state.staff.filter((s) => s.role === 'FDE').length >= 10,
  },
  {
    id: 'ACH_FIRST_BID_LOSS',
    title: '谁说一定都是你赚',
    condition: '首次投标落选未中标',
    flavor: '通宵装订的百页标书遗憾陪跑，看着对手握手签约——别灰心，江湖路远，下一标赢回来！',
    tier: 'BRONZE',
    category: 'BUSINESS',
    artwork: '/images/achievements/ach_first_bid_loss.webp',
    medalMotif: '📋',
    check: (state) => (state.stats.bidLostCount ?? 0) >= 1,
  },
  {
    id: 'ACH_THREE_OUTSOURCED',
    title: '贸易风险知多少',
    condition: '同时承接推进三个外包项目',
    flavor: '三份外包合约同时开跑，左手催分包商交货、右手盯甲方签收，赚的是每一分惊心动魄的差价！',
    tier: 'SILVER',
    category: 'BUSINESS',
    artwork: '/images/events/evt_partner_missing_zero.webp',
    medalMotif: '🚢',
    check: (state) =>
      state.activeProjects.filter(
        (p) =>
          p.deliveryMode === 'OUTSOURCED_MGMT' || p.category === 'OUTSOURCING',
      ).length >= 3,
  },
  {
    id: 'ACH_THREE_INHOUSE',
    title: '自主可控',
    condition: '同时承接推进三个自研项目',
    flavor: '三线并进全部自研攻关，核心代码与知识产权牢牢握在自己手中，硬核技术底座正在成型！',
    tier: 'SILVER',
    category: 'BUSINESS',
    artwork: '/images/achievements/ach_three_inhouse.webp',
    medalMotif: '🔬',
    check: (state) =>
      state.activeProjects.filter(
        (p) => p.deliveryMode === 'IN_HOUSE' && p.category !== 'OUTSOURCING',
      ).length >= 3,
  },
  {
    id: 'ACH_TWENTY_EVENTS',
    title: '何来的一帆风顺',
    condition: '遇到并处理20次突发事件',
    flavor: '八号风球、审计突袭、甲方改需求、友商失联……二十次大风大浪闯过来，你已练就泰山崩于前而色不变。',
    tier: 'SILVER',
    category: 'BUSINESS',
    artwork: '/images/events/evt_hk_typhoon8.webp',
    medalMotif: '⛈️',
    check: (state) => (state.stats.eventsResolvedCount ?? 0) >= 20,
  },
  {
    id: 'ACH_TEN_PARENT_MEETINGS',
    title: '不务正业？',
    condition: '一局游戏内进行10次和母公司开会',
    flavor: '总部会议室连前台阿姨都记住你的茶水偏好了——向上管理与合规汇报，确实也是生产力！',
    tier: 'SILVER',
    category: 'ACTION',
    artwork: '/images/actions/hq_meeting.webp',
    medalMotif: '🏛️',
    check: (state) => (state.stats.parentMeetingCount ?? 0) >= 10,
  },
  {
    id: 'ACH_TEN_BEGGING',
    title: '给两糟钱儿花花',
    condition: '一局游戏内进行10次领导化缘',
    flavor: '十度出门化缘、刷遍港陆兄弟单位人情卡——为了给团队按时发薪，老板的面子算什么！',
    tier: 'SILVER',
    category: 'ACTION',
    artwork: '/images/actions/beg_funds.webp',
    medalMotif: '💰',
    check: (state) => (state.stats.beggingCount ?? 0) >= 10,
  },
  {
    id: 'ACH_TEN_FIREFIGHTS',
    title: '幕后推手',
    condition: '一局游戏内领导推进过10次项目',
    flavor: '十次通宵亲自改方案、写代码、盯联调——团队都不知道，最卷的交付主力其实是老板本人！',
    tier: 'SILVER',
    category: 'ACTION',
    artwork: '/images/actions/firefight.webp',
    medalMotif: '🔥',
    check: (state) => (state.stats.firefightCount ?? 0) >= 10,
  },
  {
    id: 'ACH_FIRST_GAMBLE',
    title: 'Heaven or Hell',
    condition: '领导行动完成一次博彩',
    flavor: '踏上维港夜色中的公海赌船那一刻，天堂与地狱只在筹码落下的一念之间。',
    tier: 'BRONZE',
    category: 'ACTION',
    artwork: '/images/actions/embezzle_lottery.webp',
    medalMotif: '🎲',
    check: (state) => (state.stats.gamblingCount ?? 0) >= 1,
  },
  {
    id: 'ACH_FIRST_PR',
    title: '忽悠，继续忽悠',
    condition: '一局游戏内领导行动提升十次口碑',
    flavor: '十度站上峰会聚光灯畅谈数字化蓝图，台下掌声雷动——故事讲得够多够响，全行业都记住了你的名字！',
    tier: 'SILVER',
    category: 'ACTION',
    artwork: '/images/actions/pr_promotion.webp',
    medalMotif: '📣',
    check: (state) => (state.stats.prCampaignCount ?? 0) >= 10,
  },
  {
    id: 'ACH_ACCEPT_RAISE',
    title: '人人为我，我为人人',
    condition: '同意员工的涨薪需求',
    flavor: '财散人聚，干脆批下涨薪申请！核心战将士气大振，誓与公司共赴下一程。',
    tier: 'BRONZE',
    category: 'HR',
    artwork: '/images/events/evt_pos_team_hackathon.webp',
    medalMotif: '🤝',
    check: (state) => (state.stats.fdeRaiseAcceptedCount ?? 0) >= 1,
  },
  {
    id: 'ACH_REJECT_RAISE',
    title: '等你自己走',
    condition: '驳回员工的涨薪需求',
    flavor: '轻轻合上预算表画出一张大饼——至于人家留不留，全凭公司士气和缘分了。',
    tier: 'BRONZE',
    category: 'HR',
    artwork: '/images/events/evt_competitor_poach.webp',
    medalMotif: '🧊',
    check: (state) => (state.stats.fdeRaiseRejectedCount ?? 0) >= 1,
  },
  {
    id: 'ACH_NO_BONUS',
    title: '公司也困难',
    condition: '不发放年终奖金',
    flavor: '岁末寒冬送上一封情真意切的感谢信——账上现金是保住了，茶水间却安静得可怕。',
    tier: 'BRONZE',
    category: 'HR',
    artwork: '/images/events/evt_hk_christmas.webp',
    medalMotif: '❄️',
    check: (state) => (state.stats.annualBonusNoneCount ?? 0) >= 1,
  },
  {
    id: 'ACH_FULL_BONUS',
    title: '不过了？',
    condition: '全额发放奖金',
    flavor: '2.2 倍月薪外加豪华年终礼盒全额豪发！全员欢呼刷爆朋友圈，只有财务默默捂住了心口。',
    tier: 'BRONZE',
    category: 'HR',
    artwork: '/images/achievements/ach_full_bonus.webp',
    medalMotif: '🧧',
    check: (state) => (state.stats.annualBonusGenerousCount ?? 0) >= 1,
  },
  {
    id: 'ACH_VOLUNTARY_QUIT',
    title: '不是所有人都讲奉献',
    condition: '遇到员工主动离职',
    flavor: '清晨的工位上只剩工牌与一封体面的辞职信——江湖路远，各有前程，终须一别。',
    tier: 'BRONZE',
    category: 'HR',
    artwork: '/images/achievements/ach_voluntary_quit.webp',
    medalMotif: '✉️',
    check: (state) =>
      (state.stats.attritionCount ?? 0) +
        (state.stats.poachedCount ?? 0) +
        (state.stats.lotteryWinnersCount ?? 0) >=
      1,
  },
  {
    id: 'ACH_USE_OVERTIME',
    title: '现在都挺卷的',
    condition: '使用加班命令推进项目',
    flavor: '凌晨两点的写字楼依旧灯火通明，冰美式与加班命令齐飞，节点进度条终于硬生生往前挪了一大截！',
    tier: 'BRONZE',
    category: 'BUSINESS',
    artwork: '/images/achievements/ach_use_overtime.webp',
    medalMotif: '☕',
    check: (state) => (state.stats.overtimeOrderUsedCount ?? 0) >= 1,
  },
  {
    id: 'ACH_NEGATIVE_CASHFLOW',
    title: '战略性亏损？',
    condition: '连续亏损两个月后转为盈利（避免连续三月亏损淘汰）',
    flavor: '账面连续两月赤字、眼看就要触发破产清算，你愣是在第三个月极限回款翻红——这叫战略性亏损，懂吗？',
    tier: 'GOLD',
    category: 'BUSINESS',
    artwork: '/images/events/evt_cloud_bill_shock.webp',
    medalMotif: '📉',
    check: (state) => (state.stats.strategicTurnaroundCount ?? 0) >= 1,
  },
  {
    id: 'ACH_MAX_SCALE',
    title: '鸟枪换炮',
    condition: '公司规模升到顶级（第三级）',
    flavor: '整层海景写字楼乔迁启幕，20 工位、9 项目并发、花篮排满长廊——昔日小作坊终于蜕变为行业劲旅！',
    tier: 'SILVER',
    category: 'BUSINESS',
    artwork: '/images/actions/expansion_tier3.webp',
    medalMotif: '🏙️',
    check: (state) => state.companyScaleTier >= 3,
  },
  {
    id: 'ACH_THIRTY_PROJECTS',
    title: '真的很忙',
    condition: '一局内完成30个项目验收',
    flavor: '24 个月马不停蹄连签连验整整三十个项目，打印机冒烟、公章盖到发烫——你们公司真是卷出天际了！',
    tier: 'GOLD',
    category: 'BUSINESS',
    artwork: '/images/events/evt_gen_ppt_midnight.webp',
    medalMotif: '📑',
    check: (state) => (state.stats.completedProjects ?? 0) >= 30,
  },
  {
    id: 'ACH_PLATINUM_AETHEREAL',
    title: '何以美好',
    condition: '完成其他所有成就',
    flavor: '历经风霜、尝遍商战百味、走过所有辉煌与低谷——你以无双智慧与滚烫初心，亲手回答了“何以美好”！',
    tier: 'PLATINUM',
    category: 'LEGEND',
    artwork: '/images/achievements/ach_platinum_aethereal.webp',
    medalMotif: '👑',
    isPlatinumMaster: true,
    check: () => false, // 由 findNewlyEarnedAchievements 统一基于其他 28 项成就判定
  },
];

export const ACHIEVEMENT_MAP: Record<AchievementId, AchievementDef> =
  ALL_ACHIEVEMENTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<AchievementId, AchievementDef>,
  );

const BASE_ACHIEVEMENT_IDS: AchievementId[] = ALL_ACHIEVEMENTS.filter(
  (a) => !a.isPlatinumMaster,
).map((a) => a.id);

export function loadAchievementStore(): AchievementStore {
  try {
    const raw = localStorage.getItem(ACHIEVEMENT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AchievementStore;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAchievementStore(store: AchievementStore): void {
  try {
    localStorage.setItem(ACHIEVEMENT_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function clearAchievementStore(): AchievementStore {
  try {
    localStorage.removeItem(ACHIEVEMENT_STORAGE_KEY);
  } catch {
    // ignore
  }
  return {};
}

export function unlockAchievementRecord(
  currentStore: AchievementStore,
  achievementId: AchievementId,
  state: GameState,
): AchievementStore {
  if (currentStore[achievementId]) return currentStore;
  const next: AchievementStore = {
    ...currentStore,
    [achievementId]: {
      achievementId,
      unlockedAt: new Date().toISOString(),
      companyName: state.companyName || 'Aethereal',
      gameMode: state.gameMode,
      turn: Math.min(state.turn, state.maxTurns),
    },
  };
  saveAchievementStore(next);
  return next;
}

export function countUnlockedAchievements(store: AchievementStore): number {
  return ALL_ACHIEVEMENTS.filter((a) => Boolean(store[a.id])).length;
}

/**
 * 扫描当前局状态，返回尚未收录且尚未在待确认队列中的新达成成就列表（严格去重，绝不重复触发）。
 * 当其余全部 28 项成就均已收录进 store 时，自动解锁终极白金成就【何以美好】！
 */
export function findNewlyEarnedAchievements(
  state: GameState,
  store: AchievementStore,
  alreadyQueuedIds: Set<AchievementId>,
  isEndingRevealed: boolean,
): AchievementDef[] {
  const newlyEarned: AchievementDef[] = [];

  for (const ach of ALL_ACHIEVEMENTS) {
    if (ach.isPlatinumMaster) continue;
    if (store[ach.id] || alreadyQueuedIds.has(ach.id)) continue;
    if (ach.requiresEndingRevealed && !isEndingRevealed) continue;
    if (ach.check(state, isEndingRevealed)) {
      newlyEarned.push(ach);
    }
  }

  // 当其余全部 28 项成就都已确认收录，且【何以美好】尚未解锁/入队时，触发终极白金成就！
  const platinumId: AchievementId = 'ACH_PLATINUM_AETHEREAL';
  if (!store[platinumId] && !alreadyQueuedIds.has(platinumId)) {
    const allBaseCollected = BASE_ACHIEVEMENT_IDS.every((id) =>
      Boolean(store[id]),
    );
    if (allBaseCollected) {
      newlyEarned.push(ACHIEVEMENT_MAP[platinumId]);
    }
  }

  return newlyEarned;
}
