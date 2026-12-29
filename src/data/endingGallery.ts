import type { EndingType, GameMode, GameState } from '../types/game';
import { evaluateFinalRun, VICTORY_ENDINGS } from './endings';

export type EndingGalleryCategory = 'VICTORY' | 'HIDDEN' | 'FAILURE';

export interface EndingGalleryEntry {
  type: EndingType;
  category: EndingGalleryCategory;
  title: string;
  subtitle: string;
  stamp: string;
  artwork: string;
  headline: string;
  epilogue: string;
  unlockHint: string;
  badgeColor: string;
}

export interface UnlockedEndingRecord {
  endingType: EndingType;
  firstUnlockedAt: string;
  lastUnlockedAt: string;
  timesAchieved: number;
  bestCash: number;
  bestMode: GameMode;
  companyName: string;
}

export type EndingGalleryStore = Partial<
  Record<EndingType, UnlockedEndingRecord>
>;

export const ENDING_GALLERY_STORAGE_KEY =
  'how_aethereal_works_ending_gallery_v1';

const VICTORY_UNLOCK_HINTS: Record<
  Exclude<EndingType, 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'>,
  string
> = {
  END_IPO_BELL: '存活 24 个月 · 管理评价高（S/A）× 盈利评价高（S，总流动资产 > 2200万）',
  END_TECH_TITAN: '存活 24 个月 · 管理评价中（B）× 盈利评价高（S，总流动资产 > 2200万）',
  END_RICH_TYCOON: '存活 24 个月 · 管理评价低（C/D）× 盈利评价高（S，总流动资产 > 2200万）',
  END_GROUP_PILLAR: '存活 24 个月 · 管理评价高（S/A）× 盈利评价中（A/B，1100万–2200万）',
  END_STEADY_CRAFT: '存活 24 个月 · 管理评价中（B）× 盈利评价中（A/B，1100万–2200万）',
  END_SURVIVOR_GRIT: '存活 24 个月 · 管理评价低（C/D）× 盈利评价中（A/B，1100万–2200万）',
  END_IDEALIST_POOR: '存活 24 个月 · 管理评价高（S/A）× 盈利评价低（C/D，≤ 1100万）',
  END_PAPER_TIGER: '存活 24 个月 · 管理评价中（B）× 盈利评价低（C/D，≤ 1100万）',
  END_QUIET_RESET: '存活 24 个月 · 管理评价低（C/D）× 盈利评价低（C/D，≤ 1100万）',
  END_SWEATSHOP: '神秘隐藏条件：传闻某家公司通关时，工位里一大半坐的都是廉价新人……',
  END_DARK_ENTERPRISE: '神秘隐藏条件：传闻某家公司老板两年间沉迷公海赌船十余次，竟还活着撑到了终点……',
  END_REVOLVING_DOOR: '神秘隐藏条件：传闻某家公司两年送走了十余位同事，结算时工位却依旧坐满十余人……',
};

const VICTORY_ORDER: Exclude<
  EndingType,
  'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'
>[] = [
  'END_IPO_BELL',
  'END_TECH_TITAN',
  'END_RICH_TYCOON',
  'END_GROUP_PILLAR',
  'END_STEADY_CRAFT',
  'END_SURVIVOR_GRIT',
  'END_IDEALIST_POOR',
  'END_PAPER_TIGER',
  'END_QUIET_RESET',
  'END_SWEATSHOP',
  'END_DARK_ENTERPRISE',
  'END_REVOLVING_DOOR',
];

const FAILURE_ENTRIES: EndingGalleryEntry[] = [
  {
    type: 'KPI_DISMISSED',
    category: 'FAILURE',
    title: '年度考核未达标 · 就地免职',
    subtitle: '年终考核淘汰结局 · 绩效红线失守',
    stamp: '考核免职',
    artwork: '/images/endings/end_kpi_dismissed.webp',
    headline: '《集团人事快报：因财年末内部考核未及 60 分，子公司总经理即刻调离！》',
    epilogue:
      '细雨打在会议室落地窗上，投影幕布上那条刺眼的考核红线格外醒目。你抱着装满手账与工牌的纸箱走出董事会——商业战场之外，内部考核这根指挥棒同样不容小觑。',
    unlockHint: '在第 12 月或第 24 月财年末，内部考核分低于 60 分时触发。',
    badgeColor: '#9B2C2C',
  },
  {
    type: 'AUDIT_MELTDOWN',
    category: 'FAILURE',
    title: '审计合规熔断 · 停业调查',
    subtitle: '合规红线淘汰结局 · 内控全面失守',
    stamp: '审计熔断',
    artwork: '/images/endings/end_audit_meltdown.webp',
    headline: '《重磅通报！内控合规值跌破 20 红线，全司业务紧急封存核查！》',
    epilogue:
      '深夜的办公区灯火通明，一道道猩红封条贴上了机柜与档案室大门。长期堆积的隐患与踩线操作终于在今晚集中引爆，所有雄心壮志被迫按下暂停键。',
    unlockHint: '在未免疫熔断的情况下，审计合规值连续 2 个回合不满 20 分时触发。',
    badgeColor: '#7C2D12',
  },
  {
    type: 'BANKRUPT',
    category: 'FAILURE',
    title: '资金链断裂 · 宣告破产',
    subtitle: '连续亏损淘汰结局 · 现金流枯竭',
    stamp: '资金断裂',
    artwork: '/images/endings/end_bankrupt.webp',
    headline: '《突发！Aethereal IT 子公司现金连续三月赤字，正式启动清算！》',
    epilogue:
      '夕阳洒进空荡荡的维港写字楼，熄灭的显示器旁堆着未拆封的催租函与工资结算单。你最后一次合上公司账本——也许下一次重来，稳住现金流才是活下去的第一铁律。',
    unlockHint: '账面现金连续 3 个回合为负数时触发破产清算。',
    badgeColor: '#6B2118',
  },
];

export const ALL_ENDING_GALLERY_ENTRIES: EndingGalleryEntry[] = [
  ...VICTORY_ORDER.map((type): EndingGalleryEntry => {
    const meta = VICTORY_ENDINGS[type];
    return {
      type,
      category: meta.isHidden ? 'HIDDEN' : 'VICTORY',
      title: meta.title,
      subtitle: meta.subtitle,
      stamp: meta.stamp,
      artwork: meta.artwork,
      headline: meta.headline,
      epilogue: meta.epilogue,
      unlockHint: VICTORY_UNLOCK_HINTS[type],
      badgeColor: meta.badgeColor,
    };
  }),
  ...FAILURE_ENTRIES,
];

export function loadEndingGallery(): EndingGalleryStore {
  try {
    const raw = localStorage.getItem(ENDING_GALLERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as EndingGalleryStore;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveEndingGallery(store: EndingGalleryStore): void {
  try {
    localStorage.setItem(ENDING_GALLERY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function clearEndingGallery(): EndingGalleryStore {
  try {
    localStorage.removeItem(ENDING_GALLERY_STORAGE_KEY);
  } catch {
    // ignore
  }
  return {};
}

export function recordUnlockedEnding(state: GameState): {
  store: EndingGalleryStore;
  isNewlyUnlocked: boolean;
  newlyUnlockedTypes: EndingType[];
} {
  const store = loadEndingGallery();
  if (!state.ending) {
    return { store, isNewlyUnlocked: false, newlyUnlockedTypes: [] };
  }

  const isFailure =
    state.ending === 'BANKRUPT' ||
    state.ending === 'KPI_DISMISSED' ||
    state.ending === 'AUDIT_MELTDOWN';

  // 若同时满足常规通关评价结局和隐藏结局，则一次性全部收录！
  const achievedTypes: EndingType[] = [];
  if (isFailure) {
    achievedTypes.push(state.ending);
  } else {
    const evalReport = evaluateFinalRun(state);
    achievedTypes.push(evalReport.ending.type);
    for (const h of evalReport.hiddenEndings) {
      if (!achievedTypes.includes(h.type)) {
        achievedTypes.push(h.type);
      }
    }
  }

  const now = new Date().toISOString();
  const pendingRec = (state.pendingReceivables ?? []).reduce(
    (s, r) => s + r.amount,
    0,
  );
  const liquidAssets = Math.round((state.metrics.cash + pendingRec) * 100) / 100;
  const newlyUnlockedTypes: EndingType[] = [];

  for (const type of achievedTypes) {
    const prev = store[type];
    if (!prev) {
      newlyUnlockedTypes.push(type);
    }
    store[type] = {
      endingType: type,
      firstUnlockedAt: prev?.firstUnlockedAt ?? now,
      lastUnlockedAt: now,
      timesAchieved: (prev?.timesAchieved ?? 0) + 1,
      bestCash: prev ? Math.max(prev.bestCash, liquidAssets) : liquidAssets,
      bestMode: state.gameMode,
      companyName: state.companyName || 'Aethereal',
    };
  }

  saveEndingGallery(store);
  return {
    store,
    isNewlyUnlocked: newlyUnlockedTypes.length > 0,
    newlyUnlockedTypes,
  };
}

export function countUnlockedEndings(store: EndingGalleryStore): number {
  return ALL_ENDING_GALLERY_ENTRIES.filter((e) => Boolean(store[e.type])).length;
}
