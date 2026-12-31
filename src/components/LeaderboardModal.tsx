import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Crown,
  Loader2,
  Medal,
  RefreshCw,
  Trophy,
  X,
} from 'lucide-react';
import { VICTORY_ENDINGS } from '../data/endings';
import { audioEngine } from '../engine/audioEngine';
import {
  fetchAllLeaderboards,
  LEADERBOARD_MODES,
  type AllLeaderboards,
  type LeaderboardMode,
} from '../engine/leaderboardApi';
import { formatMoney, L, useLanguage } from '../i18n';
import {
  getLeaderboardModeLocalized,
  getVictoryEndingLocalized,
} from '../i18n/localize';
import type { EndingType, EvaluationGrade } from '../types/game';

interface LeaderboardModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: LeaderboardMode;
  highlightEntryId?: number | null;
}

const GRADE_BADGE: Record<EvaluationGrade, string> = {
  S: 'bg-[#F2C96B] text-[#322318] border-[#8A5410]',
  A: 'bg-[#D7EBE2] text-[#1D4E3E] border-[#2E6B5E]',
  B: 'bg-[#DCE8F2] text-[#1F4A66] border-[#3A637B]',
  C: 'bg-[#F5E4BE] text-[#7A4B16] border-[#B45309]',
  D: 'bg-[#FDF2EE] text-[#9B2C2C] border-[#9B2C2C]',
};

const EMPTY_BOARDS: AllLeaderboards = {
  NORMAL: [],
  DARK: [],
  ROYAL: [],
  HERO: [],
};

function formatDate(raw: string): string {
  if (!raw) return '—';
  // SQLite datetime('now') -> "YYYY-MM-DD HH:MM:SS" (UTC)
  const iso = raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return raw.slice(0, 10);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

function localizeEndingTitle(rawTitle: string, lang: 'zh' | 'en'): string {
  if (lang !== 'en') return rawTitle;
  const matched = Object.values(VICTORY_ENDINGS).find((e) => e.title === rawTitle);
  if (!matched) return rawTitle;
  return getVictoryEndingLocalized(
    matched.type as Exclude<
      EndingType,
      'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'
    >,
    'en',
  ).title;
}

export function LeaderboardModal({
  open,
  onClose,
  initialMode = 'NORMAL',
  highlightEntryId = null,
}: LeaderboardModalProps) {
  const { lang, isEn, t } = useLanguage();
  const [activeMode, setActiveMode] = useState<LeaderboardMode>(initialMode);
  const [boards, setBoards] = useState<AllLeaderboards>(EMPTY_BOARDS);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const reqSeqRef = useRef(0);

  useEffect(() => {
    if (open) {
      setActiveMode(initialMode);
    }
  }, [open, initialMode]);

  const loadBoards = useCallback(async () => {
    const seq = ++reqSeqRef.current;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchAllLeaderboards();
      if (seq === reqSeqRef.current) {
        setBoards(data);
      }
    } catch (err) {
      if (seq === reqSeqRef.current) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : L(
                '暂时无法连接到线上排行榜服务器。',
                'Unable to connect to the online leaderboard server right now.',
              ),
        );
      }
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (open) {
      void loadBoards();
    }
  }, [open, loadBoards]);

  if (!open) return null;

  const currentMeta = getLeaderboardModeLocalized(activeMode, lang);
  const rows = boards[activeMode] ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#140C07]/84 p-3 backdrop-blur-xs sm:p-5">
      <div className="storybook-panel animate-pop-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden text-[#322318]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
          <div className="flex items-center gap-2.5">
            <span className="brass-icon-btn flex h-9 w-9 items-center justify-center text-[#322318]">
              <Trophy className="h-5 w-5 text-[#8A5410]" />
            </span>
            <div>
              <h2 className="font-storybook text-lg font-black tracking-wide sm:text-xl">
                {t('全球富豪排行榜 · TOP 10', 'Global Tycoon Leaderboard · TOP 10')}
              </h2>
              <p className="text-[11px] text-[#E6CFA3]">
                {t(
                  '按 24 个月通关【最终现金资产】独立排名 · 四大模式各保留前 10 名',
                  'Ranked by 24-month Final Liquid Assets · Top 10 preserved per mode',
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                void loadBoards();
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C59449] bg-[#4A3423] px-3 py-1.5 text-xs font-black text-[#FAF3E0] transition hover:bg-[#5E422C] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              {t('刷新', 'Refresh')}
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                onClose();
              }}
              className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
              aria-label={t('关闭排行榜', 'Close Leaderboard')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 border-b-2 border-[#322318] bg-[#EADBC0] px-4 py-3 sm:grid-cols-4 sm:px-5">
          {LEADERBOARD_MODES.map((rawMode) => {
            const m = getLeaderboardModeLocalized(rawMode.id, lang);
            const isActive = activeMode === m.id;
            const count = boards[m.id]?.length ?? 0;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tab');
                  setActiveMode(m.id);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-black transition ${
                  isActive
                    ? 'border-[#322318] bg-[#322318] text-[#FAF3E0] shadow-[2px_2px_0px_#C59449]'
                    : 'border-[#322318]/40 bg-[#FAF3E0] text-[#4B3626] hover:border-[#322318] hover:bg-white'
                }`}
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? 'bg-[#C59449]/30 text-amber-200'
                      : 'bg-[#EADBC0] text-[#6E5641]'
                  }`}
                >
                  {count}/10
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#322318]/25 bg-[#F5EAD2] px-3.5 py-2 text-xs">
            <div className="flex items-center gap-2 font-black text-[#322318]">
              <span>{currentMeta.icon}</span>
              <span>{currentMeta.label}</span>
              <span className="text-[#7A614A]">· {currentMeta.subtitle}</span>
            </div>
            <span className="font-bold text-[#7A614A]">
              {t(
                '排序依据：最终现金资产（现金 + 待收尾款）',
                'Sorted by: Final Liquid Assets (Cash + Pending Receivables)',
              )}
            </span>
          </div>

          {errorMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border-2 border-[#9B2C2C] bg-[#FDF2EE] p-3.5 text-xs font-bold text-[#9B2C2C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <div>{errorMsg}</div>
                <div className="mt-1 text-[11px] font-medium text-[#7A2E2E]">
                  {t(
                    '提示：本地离线开发若未运行 Cloudflare Worker 后端，部署到 Cloudflare 后即可自动连通 D1 数据库。',
                    'Tip: Local dev without the Cloudflare Worker backend won’t reach D1—deploy to Cloudflare to connect automatically.',
                  )}
                </div>
              </div>
            </div>
          )}

          {loading && rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-sm font-bold text-[#6E5641]">
              <Loader2 className="mb-2 h-7 w-7 animate-spin text-[#B45309]" />
              {t('正在拉取全球战绩榜单...', 'Loading global leaderboard...')}
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#322318]/30 bg-white/70 py-14 text-center">
              <Crown className="mb-2 h-9 w-9 text-[#C59449]" />
              <div className="font-storybook text-base font-black text-[#322318]">
                {isEn
                  ? `[${currentMeta.label}] Throne Awaits!`
                  : `【${currentMeta.label}】虚位以待！`}
              </div>
              <p className="mt-1 text-xs font-bold text-[#6E5641]">
                {t(
                  '完成 24 个月通关后，在终局结算页面即可上传公司战绩，争夺首任榜首！',
                  'Clear all 24 months and submit your run from the Finale screen to claim the #1 spot!',
                )}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border-2 border-[#322318] bg-white shadow-[3px_3px_0px_#322318]">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b-2 border-[#322318] bg-[#EADBC0] text-[11px] font-black text-[#322318]">
                  <tr>
                    <th className="w-16 px-3 py-2.5 text-center">{t('排名', 'Rank')}</th>
                    <th className="px-3 py-2.5">{t('公司名称', 'Company')}</th>
                    <th className="px-3 py-2.5 text-right">{t('最终现金资产', 'Final Assets')}</th>
                    <th className="w-24 px-2 py-2.5 text-center">{t('经营评价', 'Finance')}</th>
                    <th className="w-24 px-2 py-2.5 text-center">{t('管理评价', 'Mgmt')}</th>
                    <th className="px-3 py-2.5">{t('通关结局', 'Ending')}</th>
                    <th className="w-28 px-3 py-2.5 text-right">{t('上榜时间', 'Recorded')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#322318]/15 font-bold">
                  {rows.map((entry, idx) => {
                    const rank = idx + 1;
                    const isHighlight =
                      highlightEntryId !== null && entry.id === highlightEntryId;
                    return (
                      <tr
                        key={entry.id}
                        className={`transition ${
                          isHighlight
                            ? 'bg-[#FEF3C7]'
                            : rank === 1
                              ? 'bg-[#FFFBF0]'
                              : 'hover:bg-[#FAF3E0]/70'
                        }`}
                      >
                        <td className="px-3 py-2.5 text-center">
                          {rank === 1 ? (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#8A5410] bg-[#F2C96B] text-xs font-black text-[#322318]">
                              🥇
                            </span>
                          ) : rank === 2 ? (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#64748B] bg-[#E2E8F0] text-xs font-black text-[#1E293B]">
                              🥈
                            </span>
                          ) : rank === 3 ? (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#9A5B25] bg-[#F5D6B8] text-xs font-black text-[#5C2D0C]">
                              🥉
                            </span>
                          ) : (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F5EAD2] text-[11px] font-black text-[#5C4532]">
                              {rank}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5 font-black text-[#322318]">
                            <span>{entry.company_name}</span>
                            {isHighlight && (
                              <span className="rounded-full bg-[#D97724] px-1.5 py-0.5 text-[9px] text-white">
                                {t('本次上榜', 'Your Run')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-black tabular-nums text-[#8B4A1B]">
                          {formatMoney(Number.isFinite(Number(entry.final_assets)) ? Number(entry.final_assets) : 0, lang)}
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <span
                            className={`inline-flex h-6 w-8 items-center justify-center rounded-md border text-[11px] font-black ${
                              GRADE_BADGE[entry.op_grade] ?? GRADE_BADGE.C
                            }`}
                          >
                            {entry.op_grade}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <span
                            className={`inline-flex h-6 w-8 items-center justify-center rounded-md border text-[11px] font-black ${
                              GRADE_BADGE[entry.mgmt_grade] ?? GRADE_BADGE.C
                            }`}
                          >
                            {entry.mgmt_grade}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[11px] text-[#5C4532]">
                          <span className="inline-flex items-center gap-1">
                            <Medal className="h-3 w-3 shrink-0 text-[#B45309]" />
                            {localizeEndingTitle(entry.ending_title, lang)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right text-[11px] tabular-nums text-[#7A614A]">
                          {formatDate(entry.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
