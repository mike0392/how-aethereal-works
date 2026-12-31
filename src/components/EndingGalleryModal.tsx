import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  CheckCircle2,
  Clapperboard,
  Crown,
  Eye,
  Film,
  Lock,
  Play,
  Skull,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  ALL_ACHIEVEMENTS,
  countUnlockedAchievements,
  type AchievementCategory,
  type AchievementDef,
  type AchievementStore,
} from '../data/achievements';
import {
  ALL_ENDING_GALLERY_ENTRIES,
  countUnlockedEndings,
  type EndingGalleryCategory,
  type EndingGalleryEntry,
  type EndingGalleryStore,
} from '../data/endingGallery';
import { audioEngine } from '../engine/audioEngine';
import { formatMoney, useLanguage } from '../i18n';
import {
  getAchievementCategoryLocalized,
  getAchievementLocalized,
  getAchievementTierLocalized,
  getEndingUnlockHintLocalized,
  getFailureEndingLocalized,
  getVictoryEndingLocalized,
} from '../i18n/localize';
import type { EndingType } from '../types/game';
import { AchievementMedalBadge } from './AchievementPopupModal';
import { ComicStamp } from './ComicVisuals';
import { CreditsAnimationPlayer } from './CreditsAnimationPlayer';

interface EndingGalleryModalProps {
  open: boolean;
  onClose: () => void;
  galleryStore: EndingGalleryStore;
  achievementStore: AchievementStore;
}

type CollectionMainTab = 'ENDINGS' | 'VIDEOS' | 'ACHIEVEMENTS';
type GalleryFilter = 'ALL' | EndingGalleryCategory;
type AchievementFilter = 'ALL' | 'UNLOCKED' | 'LOCKED' | AchievementCategory;

function formatDateShort(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function EndingGalleryModal({
  open,
  onClose,
  galleryStore,
  achievementStore,
}: EndingGalleryModalProps) {
  const { lang, isEn, t } = useLanguage();
  const [mainTab, setMainTab] = useState<CollectionMainTab>('ENDINGS');
  const [filter, setFilter] = useState<GalleryFilter>('ALL');
  const [achFilter, setAchFilter] = useState<AchievementFilter>('ALL');
  const [selectedEntry, setSelectedEntry] = useState<EndingGalleryEntry | null>(
    null,
  );
  const [selectedAchievement, setSelectedAchievement] =
    useState<AchievementDef | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!open || mainTab !== 'VIDEOS') {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
      setVideoPlaying(false);
    }
  }, [open, mainTab]);

  const handleToggleVideoPlayback = () => {
    const v = videoRef.current;
    if (!v) return;
    setVideoError(null);
    if (v.paused || v.ended) {
      audioEngine.playSfx('click');
      if (audioEngine.getPrefs().bgmEnabled) {
        audioEngine.setBgmEnabled(false);
      }
      if (v.ended) {
        v.currentTime = 0;
      }
      const playPromise = v.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setVideoPlaying(true);
          })
          .catch(() => {
            // 若移动端策略阻止有声直放，自动回退为静音起播并提示
            v.muted = true;
            v.play()
              .then(() => {
                setVideoPlaying(true);
              })
              .catch(() => {
                setVideoError(
                  t(
                    '当前设备未能自动起播，请再次轻点视频画面重试',
                    'Autoplay was blocked on this device—tap the video again to play',
                  ),
                );
                setVideoPlaying(false);
              });
          });
      } else {
        setVideoPlaying(true);
      }
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  if (!open) return null;

  const totalCount = ALL_ENDING_GALLERY_ENTRIES.length;
  const unlockedCount = countUnlockedEndings(galleryStore);
  const pct = Math.round((unlockedCount / totalCount) * 100);

  const totalAchCount = ALL_ACHIEVEMENTS.length;
  const unlockedAchCount = countUnlockedAchievements(achievementStore);
  const achPct = Math.round((unlockedAchCount / totalAchCount) * 100);

  const filteredAchievements = ALL_ACHIEVEMENTS.filter((a) => {
    if (achFilter === 'ALL') return true;
    if (achFilter === 'UNLOCKED') return Boolean(achievementStore[a.id]);
    if (achFilter === 'LOCKED') return !achievementStore[a.id];
    return a.category === achFilter;
  });

  const filteredEntries =
    filter === 'ALL'
      ? ALL_ENDING_GALLERY_ENTRIES
      : ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === filter);

  const localizeEntry = (entry: EndingGalleryEntry): EndingGalleryEntry => {
    if (lang !== 'en') return entry;
    const unlockHint = getEndingUnlockHintLocalized(entry.type, entry.unlockHint, lang);
    if (
      entry.type === 'BANKRUPT' ||
      entry.type === 'KPI_DISMISSED' ||
      entry.type === 'AUDIT_MELTDOWN'
    ) {
      const enFail = getFailureEndingLocalized(entry.type, lang);
      return enFail ? { ...entry, ...enFail, unlockHint } : { ...entry, unlockHint };
    }
    const enVic = getVictoryEndingLocalized(
      entry.type as Exclude<EndingType, 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'>,
      lang,
    );
    return {
      ...entry,
      title: enVic.title,
      subtitle: enVic.subtitle,
      stamp: enVic.stamp,
      headline: enVic.headline,
      epilogue: enVic.epilogue,
      unlockHint,
    };
  };

  const endingFilterTabs: {
    id: GalleryFilter;
    label: string;
    count: number;
  }[] = [
    { id: 'ALL', label: t('全部结局', 'All Endings'), count: totalCount },
    {
      id: 'VICTORY',
      label: t('通关传奇', 'Victory'),
      count: ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === 'VICTORY')
        .length,
    },
    {
      id: 'HIDDEN',
      label: t('神秘隐藏', 'Secret'),
      count: ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === 'HIDDEN')
        .length,
    },
    {
      id: 'FAILURE',
      label: t('淘汰警示', 'Elimination'),
      count: ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === 'FAILURE')
        .length,
    },
  ];

  const localizedSelectedEntry = selectedEntry ? localizeEntry(selectedEntry) : null;
  const localizedSelectedAchievement = selectedAchievement
    ? getAchievementLocalized(selectedAchievement, lang)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#140B06]/82 p-3 backdrop-blur-xs sm:p-5">
      <div className="storybook-panel animate-pop-in relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden">
        {/* Top Espresso Gold Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
          <div className="flex items-center gap-3">
            <span className="brass-icon-btn flex h-9 w-9 items-center justify-center text-[#322318]">
              <BookMarked className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-storybook flex flex-wrap items-center gap-2 text-lg font-black tracking-wide sm:text-xl">
                {t('《何以美好》内容收藏馆', 'How Aethereal Works · Collections')}
                <span className="rounded-full border border-amber-300/60 bg-[#4A3320] px-2.5 py-0.5 text-xs font-black text-amber-200">
                  {t('结局', 'Endings')} {unlockedCount}/{totalCount}
                </span>
                <span className="rounded-full border border-amber-300/60 bg-[#5A3A18] px-2.5 py-0.5 text-xs font-black text-amber-100">
                  {t('成就', 'Achievements')} {unlockedAchCount}/{totalAchCount}
                </span>
              </h2>
              <p className="text-[11px] font-bold text-[#E6CFA3]">
                {t(
                  '维多利亚珍藏档案 · 汇集全结局手绘画卷、官方宣传片放映室与职场成就殿堂',
                  'Victorian Archive · Illustrated Ending Gallery, Cinema Room & Career Achievements Hall',
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setVideoPlaying(false);
              onClose();
            }}
            className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
            aria-label={t('关闭内容收藏', 'Close Collections')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main 3 Collection Folder Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#322318] bg-[#DFCDA9] px-5 pt-2.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tab');
              setMainTab('ENDINGS');
            }}
            className={`inline-flex items-center gap-2 rounded-t-xl border-x-2 border-t-2 border-[#322318] px-4 py-2 text-xs font-black transition cursor-pointer sm:text-sm ${
              mainTab === 'ENDINGS'
                ? 'bg-[#FAF3E0] text-[#322318] -mb-0.5 pb-2.5'
                : 'bg-[#CBB489] text-[#5C4532] hover:bg-[#EADBC0]'
            }`}
          >
            <BookMarked className="h-4 w-4 text-[#8B4A1B]" />
            {t('结局图鉴', 'Endings')}
            <span className="rounded-full bg-[#322318] px-2 py-0.5 text-[10px] text-amber-200">
              {unlockedCount}/{totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tab');
              setMainTab('VIDEOS');
            }}
            className={`inline-flex items-center gap-2 rounded-t-xl border-x-2 border-t-2 border-[#322318] px-4 py-2 text-xs font-black transition cursor-pointer sm:text-sm ${
              mainTab === 'VIDEOS'
                ? 'bg-[#FAF3E0] text-[#322318] -mb-0.5 pb-2.5'
                : 'bg-[#CBB489] text-[#5C4532] hover:bg-[#EADBC0]'
            }`}
          >
            <Clapperboard className="h-4 w-4 text-[#9B2C2C]" />
            {t('视频收藏', 'Videos')}
            <span className="rounded-full bg-[#9B2C2C] px-2 py-0.5 text-[10px] text-white">
              {t('2 部', '2')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tab');
              setMainTab('ACHIEVEMENTS');
            }}
            className={`inline-flex items-center gap-2 rounded-t-xl border-x-2 border-t-2 border-[#322318] px-4 py-2 text-xs font-black transition cursor-pointer sm:text-sm ${
              mainTab === 'ACHIEVEMENTS'
                ? 'bg-[#FAF3E0] text-[#322318] -mb-0.5 pb-2.5'
                : 'bg-[#CBB489] text-[#5C4532] hover:bg-[#EADBC0]'
            }`}
          >
            <Trophy className="h-4 w-4 text-[#B45309]" />
            {t('成就收藏', 'Achievements')}
            <span className="rounded-full bg-[#B45309] px-2 py-0.5 text-[10px] text-amber-50">
              {unlockedAchCount}/{totalAchCount}
            </span>
          </button>
        </div>

        {/* ==================== TAB 1: 结局图鉴 ==================== */}
        {mainTab === 'ENDINGS' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318]/25 bg-[#F3E7CE] px-5 py-2.5">
              <div className="flex flex-wrap gap-1.5">
                {endingFilterTabs.map((t) => {
                  const active = filter === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('tab');
                        setFilter(t.id);
                      }}
                      className={`rounded-full border-2 px-3 py-1 text-xs font-black transition cursor-pointer ${
                        active
                          ? 'border-[#322318] bg-[#322318] text-amber-200 shadow-[2px_2px_0px_#8A5410]'
                          : 'border-[#322318]/40 bg-[#FAF3E0] text-[#5C4532] hover:bg-[#FFF8E6]'
                      }`}
                    >
                      {isEn ? `${t.label} (${t.count})` : `${t.label}（${t.count}）`}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 sm:flex">
                  <span className="text-[11px] font-black text-[#664F3B]">
                    {t('收集进度', 'Collection')} {pct}%
                  </span>
                  <div className="w-32 overflow-hidden rounded-full border-2 border-[#322318] bg-[#FAF3E0]">
                    <div
                      className="h-2.5 bg-gradient-to-r from-[#D97724] via-[#E5A93C] to-[#2E6B5E] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEntries.map((rawEntry) => {
                  const entry = localizeEntry(rawEntry);
                  const rec = galleryStore[entry.type];
                  const unlocked = Boolean(rec);
                  const isHiddenLocked = !unlocked && entry.category === 'HIDDEN';

                  return (
                    <div
                      key={entry.type}
                      onClick={() => {
                        if (unlocked) {
                          audioEngine.playSfx('flip');
                          setSelectedEntry(rawEntry);
                        }
                      }}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 transition ${
                        unlocked
                          ? 'cursor-pointer border-[#322318] bg-white/95 shadow-[4px_4px_0px_#322318] hover:-translate-y-1'
                          : 'border-[#322318]/40 bg-[#EFE4CC]/80'
                      }`}
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b-2 border-[#322318] bg-[#21150D]">
                        {unlocked ? (
                          <>
                            <img
                              loading="lazy"
                              decoding="async"
                              src={entry.artwork}
                              alt={entry.title}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <div className="absolute right-2.5 top-2.5">
                              <ComicStamp
                                text={entry.stamp}
                                tone={
                                  entry.category === 'FAILURE'
                                    ? 'red'
                                    : entry.category === 'HIDDEN'
                                      ? 'violet'
                                      : 'amber'
                                }
                                size="sm"
                              />
                            </div>
                            <div className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full border border-amber-200/60 bg-[#1A1008]/80 px-2.5 py-0.5 text-[10px] font-black text-amber-200 opacity-0 transition group-hover:opacity-100">
                              <Eye className="h-3 w-3" />
                              {t('全幅赏析', 'View Full')}
                            </div>
                          </>
                        ) : (
                          <div className="relative flex h-full w-full flex-col items-center justify-center p-4 text-center">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={entry.artwork}
                              alt={t('未解锁剪影', 'Locked Silhouette')}
                              className="absolute inset-0 h-full w-full object-cover opacity-20 blur-md grayscale brightness-50 scale-105"
                            />
                            <div className="relative z-10 flex flex-col items-center gap-1.5">
                              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#C59449]/70 bg-[#24170E]/90 text-[#E5C27A]">
                                <Lock className="h-4 w-4" />
                              </span>
                              <span className="font-storybook text-xs font-black tracking-widest text-[#E5C27A]">
                                {isHiddenLocked
                                  ? t('神秘隐藏画卷', 'Secret Illustration')
                                  : t('尚未解锁', 'Locked')}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="absolute left-2.5 top-2.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border border-[#322318] px-2 py-0.5 text-[10px] font-black ${
                              entry.category === 'FAILURE'
                                ? 'bg-[#9B2C2C] text-white'
                                : entry.category === 'HIDDEN'
                                  ? 'bg-[#63456B] text-[#FAF3E0]'
                                  : 'bg-[#F2C96B] text-[#322318]'
                            }`}
                          >
                            {entry.category === 'FAILURE' ? (
                              <Skull className="h-3 w-3" />
                            ) : entry.category === 'HIDDEN' ? (
                              <Sparkles className="h-3 w-3" />
                            ) : (
                              <Crown className="h-3 w-3" />
                            )}
                            {entry.category === 'FAILURE'
                              ? t('淘汰结局', 'Elimination')
                              : entry.category === 'HIDDEN'
                                ? t('隐藏结局', 'Secret Ending')
                                : t('通关结局', 'Victory Ending')}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <h3 className="font-storybook text-sm font-black text-[#322318]">
                            {unlocked
                              ? entry.title
                              : isHiddenLocked
                                ? t('？？？神秘隐藏结局', '??? Secret Hidden Ending')
                                : entry.title}
                          </h3>
                          <p className="mt-0.5 text-[11px] font-bold text-[#7A614A]">
                            {unlocked
                              ? entry.subtitle
                              : isHiddenLocked
                                ? t('达成特定条件后自动揭晓真容', 'Revealed automatically once secret conditions are met')
                                : entry.subtitle}
                          </p>
                          <p className="mt-2 rounded-lg border border-[#322318]/15 bg-[#FAF3E0] px-2.5 py-1.5 text-[11px] font-bold leading-relaxed text-[#5C4532]">
                            {unlocked
                              ? entry.headline
                              : `${t('🔓 解锁条件：', '🔓 Unlock: ')}${entry.unlockHint}`}
                          </p>
                        </div>

                        {unlocked && rec && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-dashed border-[#322318]/20 pt-2 text-[10px] font-black text-[#664F3B]">
                            <span className="inline-flex items-center gap-1 text-[#1F5447]">
                              <Award className="h-3 w-3" />
                              {isEn ? `Cleared ${rec.timesAchieved}×` : `达成 ${rec.timesAchieved} 次`}
                            </span>
                            <span>
                              {t('最高资产', 'Best')} {formatMoney(rec.bestCash, lang)}
                            </span>
                            <span>{formatDateShort(rec.firstUnlockedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ==================== TAB 2: 视频收藏 ==================== */}
        {mainTab === 'VIDEOS' && (
          <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-5 sm:p-6">
            <div className="mx-auto max-w-4xl space-y-5">
              <div className="overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#1D120A] shadow-[5px_5px_0px_#322318]">
                <div className="flex items-center gap-2 border-b-2 border-[#C59449]/60 bg-[#2A1B10] px-4 py-2.5 text-[#FAF3E0] sm:px-5">
                  <Film className="h-4 w-4 shrink-0 text-[#F2C96B]" />
                  <h3 className="font-octo-latin text-base font-black tracking-[0.2em] text-[#F7DF9C]">
                    OP
                  </h3>
                </div>

                <div
                  onClick={handleToggleVideoPlayback}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleVideoPlayback();
                    }
                  }}
                  aria-label={t(
                    videoPlaying ? '点击暂停播放宣传片' : '点击播放宣传片',
                    videoPlaying ? 'Click to pause OP' : 'Click to play OP',
                  )}
                  className="group relative aspect-video w-full cursor-pointer overflow-hidden bg-black select-none"
                >
                  <video
                    ref={videoRef}
                    src="videos/How_Aethereal_Works_Trailer.mp4"
                    poster="images/title-bg.webp"
                    playsInline
                    preload="metadata"
                    {...({
                      'webkit-playsinline': 'true',
                      'x5-playsinline': 'true',
                      'x5-video-player-type': 'h5',
                    } as Record<string, string>)}
                    onPlay={() => {
                      setVideoPlaying(true);
                      if (audioEngine.getPrefs().bgmEnabled) {
                        audioEngine.setBgmEnabled(false);
                      }
                    }}
                    onPause={() => setVideoPlaying(false)}
                    onEnded={() => {
                      setVideoPlaying(false);
                      setVideoProgress(0);
                      if (videoRef.current) {
                        videoRef.current.currentTime = 0;
                      }
                    }}
                    onTimeUpdate={(e) => {
                      const el = e.currentTarget;
                      if (el.duration > 0) {
                        setVideoProgress((el.currentTime / el.duration) * 100);
                      }
                    }}
                    onError={() => {
                      setVideoPlaying(false);
                      setVideoError(
                        t(
                          '视频加载失败，请检查网络或刷新页面重试',
                          'Failed to load video. Check your connection or refresh.',
                        ),
                      );
                    }}
                    className="h-full w-full object-contain"
                  >
                    <source
                      src="videos/How_Aethereal_Works_Trailer.mp4"
                      type="video/mp4"
                    />
                  </video>

                  {/* 默认居中的纯播放按钮；开始播放后完全隐藏，再次点击画面即可中止播放 */}
                  {!videoPlaying && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-t from-black/70 via-black/30 to-black/40 p-4 text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#F2C96B] bg-[#322318]/90 text-[#F7DF9C] shadow-[0_0_30px_rgba(242,201,107,0.5)] transition group-hover:scale-110 group-hover:bg-[#D97724] group-hover:text-white sm:h-20 sm:w-20">
                        <Play className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" />
                      </span>
                      {videoError && (
                        <span className="mt-2 rounded-full bg-red-950/90 px-3 py-1 text-[11px] font-bold text-rose-200">
                          ⚠️ {videoError}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 播放时底部极简进度条 */}
                  {videoProgress > 0 && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1 bg-black/50">
                      <div
                        className="h-full bg-gradient-to-r from-[#D97724] via-[#F2C96B] to-[#FFF3C4] transition-[width] duration-200"
                        style={{ width: `${Math.min(100, videoProgress)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
              {/* Video 2: 结尾制作组演职员表动画 */}
              <CreditsAnimationPlayer active={open && mainTab === 'VIDEOS'} />
            </div>
          </div>
        )}

        {/* ==================== TAB 3: 成就收藏 ==================== */}
        {mainTab === 'ACHIEVEMENTS' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#322318]/25 bg-[#F3E7CE] px-5 py-2.5">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'ALL', label: t('全部成就', 'All'), count: totalAchCount },
                    { id: 'UNLOCKED', label: t('已解锁', 'Unlocked'), count: unlockedAchCount },
                    {
                      id: 'LOCKED',
                      label: t('未解锁', 'Locked'),
                      count: totalAchCount - unlockedAchCount,
                    },
                    ...(
                      ['ENDING', 'HR', 'BUSINESS', 'ACTION', 'LEGEND'] as AchievementCategory[]
                    ).map((cat) => ({
                      id: cat as AchievementFilter,
                      label: getAchievementCategoryLocalized(cat, lang),
                      count: ALL_ACHIEVEMENTS.filter((a) => a.category === cat)
                        .length,
                    })),
                  ] as { id: AchievementFilter; label: string; count: number }[]
                ).map((item) => {
                  const active = achFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('tab');
                        setAchFilter(item.id);
                      }}
                      className={`rounded-full border-2 px-3 py-1 text-xs font-black transition cursor-pointer ${
                        active
                          ? 'border-[#322318] bg-[#322318] text-amber-200 shadow-[2px_2px_0px_#8A5410]'
                          : 'border-[#322318]/40 bg-[#FAF3E0] text-[#5C4532] hover:bg-[#FFF8E6]'
                      }`}
                    >
                      {isEn ? `${item.label} (${item.count})` : `${item.label}（${item.count}）`}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 sm:flex">
                  <span className="text-[11px] font-black text-[#664F3B]">
                    {t('勋章收集', 'Medals')} {achPct}%
                  </span>
                  <div className="w-32 overflow-hidden rounded-full border-2 border-[#322318] bg-[#FAF3E0]">
                    <div
                      className="h-2.5 bg-gradient-to-r from-[#B87344] via-[#F2C96B] to-[#2E6B5E] transition-all duration-500"
                      style={{ width: `${achPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-5">
              {filteredAchievements.length === 0 ? (
                <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-[#C59449] bg-[#F5EAD2] text-sm font-black text-[#664F3B]">
                  {t('该筛选分类下暂无成就记录', 'No achievements match this filter')}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredAchievements.map((rawAch) => {
                    const ach = getAchievementLocalized(rawAch, lang);
                    const rec = achievementStore[ach.id];
                    const unlocked = Boolean(rec);
                    const tierMeta = getAchievementTierLocalized(ach.tier, lang);

                    return (
                      <div
                        key={ach.id}
                        onClick={() => {
                          if (unlocked) {
                            audioEngine.playSfx('flip');
                            setSelectedAchievement(rawAch);
                          }
                        }}
                        className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 transition ${
                          unlocked
                            ? ach.tier === 'PLATINUM'
                              ? 'cursor-pointer border-[#B45309] bg-gradient-to-b from-[#FFFDF5] to-[#FEF7E0] shadow-[4px_4px_0px_#8A5410] hover:-translate-y-1'
                              : 'cursor-pointer border-[#322318] bg-white/95 shadow-[4px_4px_0px_#322318] hover:-translate-y-1'
                            : 'border-[#322318]/35 bg-[#EFE4CC]/80'
                        }`}
                      >
                        {/* Artwork Banner + Medal */}
                        <div className="relative aspect-[16/9] w-full overflow-hidden border-b-2 border-[#322318] bg-[#21150D]">
                          <img
                            loading="lazy"
                            decoding="async"
                            src={ach.artwork}
                            alt={unlocked ? ach.title : t('未解锁成就插画', 'Locked Achievement Artwork')}
                            onError={(e) => {
                              const el = e.currentTarget;
                              if (!el.dataset.fb) {
                                el.dataset.fb = '1';
                                el.src = 'images/actions/default.webp';
                              }
                            }}
                            className={`h-full w-full object-cover transition duration-500 ${
                              unlocked
                                ? 'group-hover:scale-105'
                                : 'opacity-22 blur-[3px] grayscale brightness-50 scale-105'
                            }`}
                          />

                          {/* Top-Left Tier Pill */}
                          <div className="absolute left-2.5 top-2.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black shadow-xs ${tierMeta.badgeClass}`}
                            >
                              <Trophy className="h-3 w-3" />
                              {tierMeta.shortLabel}
                            </span>
                          </div>

                          {/* Top-Right Status Badge */}
                          <div className="absolute right-2.5 top-2.5">
                            {unlocked ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/80 bg-[#1B4332]/90 px-2 py-0.5 text-[10px] font-black text-emerald-100">
                                <CheckCircle2 className="h-3 w-3" />
                                {t('已收录', 'Unlocked')}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/50 bg-[#24170E]/85 px-2 py-0.5 text-[10px] font-black text-amber-200/85">
                                <Lock className="h-3 w-3" />
                                {t('未解锁', 'Locked')}
                              </span>
                            )}
                          </div>

                          {/* Floating Medal Emblem */}
                          <div className="absolute bottom-1.5 right-2.5">
                            <AchievementMedalBadge
                              tier={ach.tier}
                              motif={ach.medalMotif}
                              size="sm"
                              unlocked={unlocked}
                            />
                          </div>

                          {unlocked && (
                            <div className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full border border-amber-200/60 bg-[#1A1008]/80 px-2.5 py-0.5 text-[10px] font-black text-amber-200 opacity-0 transition group-hover:opacity-100">
                              <Eye className="h-3 w-3" />
                              {t('赏析勋章', 'Inspect Medal')}
                            </div>
                          )}
                        </div>

                        {/* Achievement Text Details */}
                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-storybook text-sm font-black text-[#322318]">
                                {ach.title}
                              </h3>
                              <span className="shrink-0 text-[10px] font-bold text-[#7A614A]">
                                {getAchievementCategoryLocalized(ach.category, lang)}
                              </span>
                            </div>
                            <p className="mt-1.5 rounded-lg border border-[#322318]/15 bg-[#FAF3E0] px-2.5 py-1.5 text-[11px] font-bold leading-relaxed text-[#4B3626]">
                              {unlocked ? '✓ ' : '🔓 '}
                              {ach.condition}
                            </p>
                            {unlocked && (
                              <p className="mt-1.5 line-clamp-2 whitespace-pre-line text-[11px] font-medium leading-relaxed text-[#664F3B]">
                                {ach.tier === 'PLATINUM'
                                  ? ach.flavor
                                  : isEn
                                    ? `"${ach.flavor}"`
                                    : `“${ach.flavor}”`}
                              </p>
                            )}
                          </div>

                          {unlocked && rec && (
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-dashed border-[#322318]/20 pt-2 text-[10px] font-black text-[#664F3B]">
                              <span className="truncate text-[#1F5447]">
                                🏛️ {rec.companyName}
                              </span>
                              <span>
                                {isEn ? `Month ${rec.turn}` : `第 ${rec.turn} 月`} · {formatDateShort(rec.unlockedAt)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Unlocked Achievement Lightbox Modal */}
      {localizedSelectedAchievement && achievementStore[localizedSelectedAchievement.id] && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#0D0704]/88 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedAchievement(null)}
        >
          <div
            className="storybook-panel animate-pop-in relative w-full max-w-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between border-b-2 border-[#322318] bg-gradient-to-r px-5 py-3 text-[#FFFDF5] ${getAchievementTierLocalized(localizedSelectedAchievement.tier, lang).ribbonBg}`}
            >
              <div>
                <div className="text-[11px] font-bold text-amber-100">
                  {getAchievementTierLocalized(localizedSelectedAchievement.tier, lang).label} ·{' '}
                  {getAchievementCategoryLocalized(localizedSelectedAchievement.category, lang)}
                </div>
                <h3 className="font-storybook text-lg font-black">
                  {isEn
                    ? localizedSelectedAchievement.title
                    : `「${localizedSelectedAchievement.title}」`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAchievement(null)}
                className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
                aria-label={t('关闭成就详情', 'Close Achievement Details')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative bg-[#1C120B]">
              <img
                loading="lazy"
                decoding="async"
                src={localizedSelectedAchievement.artwork}
                alt={localizedSelectedAchievement.title}
                className="max-h-[52vh] w-full object-contain"
              />
              <div className="absolute bottom-3 right-4">
                <AchievementMedalBadge
                  tier={localizedSelectedAchievement.tier}
                  motif={localizedSelectedAchievement.medalMotif}
                  size="lg"
                  unlocked
                />
              </div>
            </div>

            <div className="space-y-3 border-t-2 border-[#C59449] bg-[#FAF3E0] p-5">
              <div className="flex flex-wrap items-center gap-2 text-sm font-black text-[#322318]">
                <CheckCircle2 className="h-4 w-4 text-[#2E6B5E]" />
                <span>
                  {t('达成条件：', 'Requirement: ')}
                  {localizedSelectedAchievement.condition}
                </span>
              </div>
              <p className="whitespace-pre-line rounded-xl border border-[#322318]/25 bg-[#F5EAD2] p-3.5 text-xs font-bold leading-relaxed text-[#3D2B1F]">
                {localizedSelectedAchievement.tier === 'PLATINUM'
                  ? localizedSelectedAchievement.flavor
                  : isEn
                    ? `"${localizedSelectedAchievement.flavor}"`
                    : `“${localizedSelectedAchievement.flavor}”`}
              </p>
              {(() => {
                const rec = achievementStore[localizedSelectedAchievement.id]!;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black text-[#664F3B]">
                    <span>
                      {isEn
                        ? `🏛️ Company: ${rec.companyName} (${rec.gameMode === 'TALENT' ? 'Talent Mode' : 'Normal Mode'})`
                        : `🏛️ 达成公司：${rec.companyName}（${rec.gameMode === 'TALENT' ? '天赋模式' : '正常模式'}）`}
                    </span>
                    <span>
                      {isEn
                        ? `📅 Unlocked Month ${rec.turn} · ${formatDateShort(rec.unlockedAt)}`
                        : `📅 第 ${rec.turn} 回合解锁 · ${formatDateShort(rec.unlockedAt)}`}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Full Artwork Lightbox Modal */}
      {localizedSelectedEntry && galleryStore[localizedSelectedEntry.type] && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#0D0704]/88 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="storybook-panel animate-pop-in relative w-full max-w-4xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3 text-[#FAF3E0]">
              <div>
                <div className="text-[11px] font-bold text-amber-300">
                  {localizedSelectedEntry.subtitle}
                </div>
                <h3 className="font-storybook text-lg font-black">
                  {localizedSelectedEntry.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
                aria-label={t('关闭大图赏析', 'Close Artwork View')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-[#1C120B]">
              <img
                loading="lazy"
                decoding="async"
                src={localizedSelectedEntry.artwork}
                alt={localizedSelectedEntry.title}
                className="max-h-[55vh] w-full object-contain"
              />
            </div>

            <div className="space-y-3 border-t-2 border-[#C59449] bg-[#FAF3E0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-storybook text-base font-black text-[#322318]">
                  {localizedSelectedEntry.headline}
                </div>
                <ComicStamp
                  text={localizedSelectedEntry.stamp}
                  tone={localizedSelectedEntry.category === 'FAILURE' ? 'red' : 'amber'}
                  size="sm"
                />
              </div>
              <p className="rounded-xl border border-[#322318]/25 bg-[#F5EAD2] p-3.5 text-xs font-bold leading-relaxed text-[#3D2B1F]">
                {localizedSelectedEntry.epilogue}
              </p>
              {(() => {
                const rec = galleryStore[localizedSelectedEntry.type]!;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black text-[#664F3B]">
                    <span>
                      {isEn
                        ? `🏛️ Company: ${rec.companyName} (${rec.bestMode === 'TALENT' ? 'Talent Mode' : 'Normal Mode'})`
                        : `🏛️ 记录公司：${rec.companyName}（${rec.bestMode === 'TALENT' ? '天赋模式' : '正常模式'}）`}
                    </span>
                    <span>
                      {isEn
                        ? `🏆 Cleared ${rec.timesAchieved}× | Peak Assets ${formatMoney(rec.bestCash, lang)} | First ${formatDateShort(rec.firstUnlockedAt)}`
                        : `🏆 达成 ${rec.timesAchieved} 次 ｜ 最高期末总资产 ${rec.bestCash} 万 ｜ 首达 ${formatDateShort(rec.firstUnlockedAt)}`}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
