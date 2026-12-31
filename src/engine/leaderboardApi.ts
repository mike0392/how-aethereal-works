import { L } from '../i18n';
import type { EvaluationGrade, GameState } from '../types/game';

export type LeaderboardMode = 'NORMAL' | 'DARK' | 'ROYAL' | 'HERO';

export interface LeaderboardEntry {
  id: number;
  mode: LeaderboardMode;
  company_name: string;
  final_assets: number;
  op_grade: EvaluationGrade;
  mgmt_grade: EvaluationGrade;
  ending_title: string;
  created_at: string;
}

export type AllLeaderboards = Record<LeaderboardMode, LeaderboardEntry[]>;

export interface LeaderboardModeMeta {
  id: LeaderboardMode;
  label: string;
  shortLabel: string;
  icon: string;
  badgeClass: string;
  subtitle: string;
}

export const LEADERBOARD_MODES: LeaderboardModeMeta[] = [
  {
    id: 'NORMAL',
    label: '经典模式',
    shortLabel: '经典模式',
    icon: '🛡️',
    badgeClass: 'bg-[#EAE0CC] text-[#322318] border-[#322318]',
    subtitle: '无运营天赋 · 纯粹硬核经营',
  },
  {
    id: 'DARK',
    label: '暗黑商人',
    shortLabel: '暗黑商人',
    icon: '🕶️',
    badgeClass: 'bg-[#3C2232] text-[#FCE7F3] border-[#6D28D9]',
    subtitle: '天赋流派 · 灰产与公海赌王',
  },
  {
    id: 'ROYAL',
    label: '运营大师',
    shortLabel: '运营大师',
    icon: '⚙️',
    badgeClass: 'bg-[#E2EDF5] text-[#1D425A] border-[#2C5E7A]',
    subtitle: '天赋流派 · 资本运作与效率登峰',
  },
  {
    id: 'HERO',
    label: '超人领袖',
    shortLabel: '超人领袖',
    icon: '⚡',
    badgeClass: 'bg-[#FEF3C7] text-[#7A4409] border-[#B45309]',
    subtitle: '天赋流派 · 维港赌神与亲力亲为',
  },
];

export const LEADERBOARD_MODE_MAP: Record<LeaderboardMode, LeaderboardModeMeta> =
  LEADERBOARD_MODES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<LeaderboardMode, LeaderboardModeMeta>,
  );

export function getLeaderboardModeForState(state: GameState): LeaderboardMode {
  if (state.gameMode === 'TALENT' && state.selectedTechBranch) {
    return state.selectedTechBranch;
  }
  return 'NORMAL';
}

export interface SubmitScorePayload {
  mode: LeaderboardMode;
  companyName: string;
  finalAssets: number;
  opGrade: EvaluationGrade;
  mgmtGrade: EvaluationGrade;
  endingTitle: string;
}

export interface SubmitScoreResult {
  ok: boolean;
  mode: LeaderboardMode;
  qualified: boolean;
  rank: number | null;
  entryId: number | null;
  entries: LeaderboardEntry[];
}

const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '');

function leaderboardUrl(query = ''): string {
  return `${API_BASE}/api/leaderboard${query}`;
}

export async function fetchAllLeaderboards(): Promise<AllLeaderboards> {
  const res = await fetch(leaderboardUrl('?mode=ALL'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const data = (await res.json().catch(() => null)) as
    | { ok?: boolean; boards?: AllLeaderboards; error?: string }
    | null;
  if (!res.ok || !data?.ok || !data.boards) {
    if (res.status === 404) {
      throw new Error(
        L(
          '尚未配置排行榜后端地址，请联系管理员配置 VITE_API_BASE',
          'Leaderboard backend URL is not configured. Please contact the administrator to set VITE_API_BASE.',
        ),
      );
    }
    throw new Error(
      data?.error ||
        L(
          `获取排行榜失败 (${res.status})`,
          `Failed to fetch leaderboard (${res.status})`,
        ),
    );
  }
  return data.boards;
}

export async function submitLeaderboardScore(
  payload: SubmitScorePayload,
): Promise<SubmitScoreResult> {
  const res = await fetch(leaderboardUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => null)) as
    | (SubmitScoreResult & { error?: string })
    | null;
  if (!res.ok || !data?.ok) {
    if (res.status === 404) {
      throw new Error(
        L(
          '尚未配置排行榜后端地址，暂不支持上传战绩',
          'Leaderboard backend URL is not configured; score submission is unavailable.',
        ),
      );
    }
    throw new Error(
      data?.error ||
        L(
          `上传战绩失败 (${res.status})`,
          `Failed to submit score (${res.status})`,
        ),
    );
  }
  return data;
}
