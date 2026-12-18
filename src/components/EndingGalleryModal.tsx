import { useState } from 'react';
import {
  Award,
  BookMarked,
  Clapperboard,
  Construction,
  Crown,
  Eye,
  Film,
  Lock,
  Play,
  RotateCcw,
  Skull,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  ALL_ENDING_GALLERY_ENTRIES,
  countUnlockedEndings,
  type EndingGalleryCategory,
  type EndingGalleryEntry,
  type EndingGalleryStore,
} from '../data/endingGallery';
import { audioEngine } from '../engine/audioEngine';
import { ComicStamp } from './ComicVisuals';

interface EndingGalleryModalProps {
  open: boolean;
  onClose: () => void;
  galleryStore: EndingGalleryStore;
  onResetGallery: () => void;
}

type CollectionMainTab = 'ENDINGS' | 'VIDEOS' | 'ACHIEVEMENTS';
type GalleryFilter = 'ALL' | EndingGalleryCategory;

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
  onResetGallery,
}: EndingGalleryModalProps) {
  const [mainTab, setMainTab] = useState<CollectionMainTab>('ENDINGS');
  const [filter, setFilter] = useState<GalleryFilter>('ALL');
  const [selectedEntry, setSelectedEntry] = useState<EndingGalleryEntry | null>(
    null,
  );
  const [videoPlaying, setVideoPlaying] = useState(false);

  if (!open) return null;

  const totalCount = ALL_ENDING_GALLERY_ENTRIES.length;
  const unlockedCount = countUnlockedEndings(galleryStore);
  const pct = Math.round((unlockedCount / totalCount) * 100);

  const filteredEntries =
    filter === 'ALL'
      ? ALL_ENDING_GALLERY_ENTRIES
      : ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === filter);

  const endingFilterTabs: {
    id: GalleryFilter;
    label: string;
    count: number;
  }[] = [
    { id: 'ALL', label: '全部结局', count: totalCount },
    {
      id: 'VICTORY',
      label: '通关传奇',
      count: ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === 'VICTORY')
        .length,
    },
    {
      id: 'HIDDEN',
      label: '神秘隐藏',
      count: ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === 'HIDDEN')
        .length,
    },
    {
      id: 'FAILURE',
      label: '淘汰警示',
      count: ALL_ENDING_GALLERY_ENTRIES.filter((e) => e.category === 'FAILURE')
        .length,
    },
  ];

  const handleReset = () => {
    if (
      window.confirm(
        '确定清空本机全部结局图鉴收集记录吗？（不会影响当前游戏进度存档）',
      )
    ) {
      audioEngine.playSfx('click');
      onResetGallery();
      setSelectedEntry(null);
    }
  };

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
                《何以美好》内容收藏馆
                <span className="rounded-full border border-amber-300/60 bg-[#4A3320] px-2.5 py-0.5 text-xs font-black text-amber-200">
                  结局 {unlockedCount}/{totalCount}
                </span>
              </h2>
              <p className="text-[11px] font-bold text-[#E6CFA3]">
                维多利亚珍藏档案 · 汇集全结局手绘画卷、官方宣传片放映室与职场成就殿堂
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
            aria-label="关闭内容收藏"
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
            结局图鉴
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
            视频收藏
            <span className="rounded-full bg-[#9B2C2C] px-2 py-0.5 text-[10px] text-white">
              1 部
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
            成就收藏
            <span className="rounded-full bg-[#664F3B] px-2 py-0.5 text-[10px] text-amber-100">
              建设中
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
                      {t.label}（{t.count}）
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 sm:flex">
                  <span className="text-[11px] font-black text-[#664F3B]">
                    收集进度 {pct}%
                  </span>
                  <div className="w-32 overflow-hidden rounded-full border-2 border-[#322318] bg-[#FAF3E0]">
                    <div
                      className="h-2.5 bg-gradient-to-r from-[#D97724] via-[#E5A93C] to-[#2E6B5E] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                {unlockedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 rounded-full border border-[#9B2C2C]/50 bg-[#FDF2EE] px-2.5 py-1 text-[11px] font-black text-[#9B2C2C] hover:bg-[#9B2C2C] hover:text-white transition cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    重置图鉴
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEntries.map((entry) => {
                  const rec = galleryStore[entry.type];
                  const unlocked = Boolean(rec);
                  const isHiddenLocked = !unlocked && entry.category === 'HIDDEN';

                  return (
                    <div
                      key={entry.type}
                      onClick={() => {
                        if (unlocked) {
                          audioEngine.playSfx('flip');
                          setSelectedEntry(entry);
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
                              全幅赏析
                            </div>
                          </>
                        ) : (
                          <div className="relative flex h-full w-full flex-col items-center justify-center p-4 text-center">
                            <img
                              src={entry.artwork}
                              alt="未解锁剪影"
                              className="absolute inset-0 h-full w-full object-cover opacity-20 blur-md grayscale brightness-50 scale-105"
                            />
                            <div className="relative z-10 flex flex-col items-center gap-1.5">
                              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#C59449]/70 bg-[#24170E]/90 text-[#E5C27A]">
                                <Lock className="h-4 w-4" />
                              </span>
                              <span className="font-storybook text-xs font-black tracking-widest text-[#E5C27A]">
                                {isHiddenLocked ? '神秘隐藏画卷' : '尚未解锁'}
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
                              ? '淘汰结局'
                              : entry.category === 'HIDDEN'
                                ? '隐藏结局'
                                : '通关结局'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <h3 className="font-storybook text-sm font-black text-[#322318]">
                            {unlocked
                              ? entry.title
                              : isHiddenLocked
                                ? '？？？神秘隐藏结局'
                                : entry.title}
                          </h3>
                          <p className="mt-0.5 text-[11px] font-bold text-[#7A614A]">
                            {unlocked
                              ? entry.subtitle
                              : isHiddenLocked
                                ? '达成特定条件后自动揭晓真容'
                                : entry.subtitle}
                          </p>
                          <p className="mt-2 rounded-lg border border-[#322318]/15 bg-[#FAF3E0] px-2.5 py-1.5 text-[11px] font-bold leading-relaxed text-[#5C4532]">
                            {unlocked
                              ? entry.headline
                              : `🔓 解锁条件：${entry.unlockHint}`}
                          </p>
                        </div>

                        {unlocked && rec && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-dashed border-[#322318]/20 pt-2 text-[10px] font-black text-[#664F3B]">
                            <span className="inline-flex items-center gap-1 text-[#1F5447]">
                              <Award className="h-3 w-3" />
                              达成 {rec.timesAchieved} 次
                            </span>
                            <span>最高资产 {rec.bestCash}万</span>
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
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#C59449]/60 bg-[#2A1B10] px-4 py-3 text-[#FAF3E0] sm:px-5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Film className="h-5 w-5 shrink-0 text-[#F2C96B]" />
                    <div className="min-w-0">
                      <h3 className="font-storybook text-sm font-black leading-snug text-[#F7DF9C] sm:text-base">
                        《何以美好》官方实机史诗宣传片 · Official Trailer
                      </h3>
                      <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#D9C39A]">
                        720P 移动端/平板全兼容高清 · 45 秒五幕史诗剪辑 · 含专属交响配乐
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#C59449] bg-[#3D2614] px-3 py-0.5 text-[10px] font-black text-amber-200">
                    HD 720P · 全端流畅
                  </span>
                </div>

                <div className="relative aspect-video w-full bg-black">
                  {videoPlaying ? (
                    <video
                      src="/videos/How_Aethereal_Works_Trailer.mp4"
                      poster="/images/title-bg.jpg"
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      onPlay={() => {
                        if (audioEngine.getPrefs().bgmEnabled) {
                          audioEngine.setBgmEnabled(false);
                        }
                      }}
                      className="h-full w-full object-contain"
                    >
                      <source
                        src="/videos/How_Aethereal_Works_Trailer.mp4"
                        type="video/mp4"
                      />
                    </video>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setVideoPlaying(true);
                      }}
                      className="group relative flex h-full w-full items-center justify-center overflow-hidden cursor-pointer"
                    >
                      <img
                        src="/images/title-bg.jpg"
                        alt="宣传片封面"
                        className="h-full w-full object-cover brightness-75 transition duration-500 group-hover:scale-105 group-hover:brightness-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/40" />
                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <span className="flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-[#F2C96B] bg-[#322318]/90 text-[#F7DF9C] shadow-[0_0_30px_rgba(242,201,107,0.45)] transition group-hover:scale-110 group-hover:bg-[#D97724] group-hover:text-white">
                          <Play className="ml-1 h-9 w-9 fill-current" />
                        </span>
                        <span className="rounded-full border border-amber-300/70 bg-[#1D120A]/85 px-5 py-1.5 font-storybook text-sm font-black tracking-widest text-amber-100">
                          点击放映官方宣传片（45s）
                        </span>
                      </div>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F5EAD2] px-5 py-3 text-xs font-bold text-[#5C4532]">
                  <span>
                    🎞️ 涵盖：维港暗流序幕 · 核心五阶段实机速剪 · 三大运营天赋觉醒 · 上市敲钟与隐藏结局预览
                  </span>
                  {videoPlaying && (
                    <button
                      type="button"
                      onClick={() => setVideoPlaying(false)}
                      className="rounded-full border border-[#322318]/40 bg-white px-3 py-1 text-[11px] font-black text-[#322318] hover:bg-[#EADBC0] cursor-pointer"
                    >
                      返回封面
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: 成就收藏（建设中） ==================== */}
        {mainTab === 'ACHIEVEMENTS' && (
          <div className="flex flex-1 flex-col items-center justify-center bg-[#FAF3E0] p-8 text-center">
            <div className="max-w-lg rounded-2xl border-2 border-dashed border-[#8B6B46] bg-[#F5EAD2] p-8 shadow-[4px_4px_0px_#322318]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#322318] bg-[#F2C96B] text-[#322318] shadow-[3px_3px_0px_#322318]">
                <Construction className="h-8 w-8" />
              </div>
              <h3 className="font-storybook mt-4 text-2xl font-black text-[#322318]">
                成就收藏馆 · 建设中，敬请期待
              </h3>
              <p className="mt-2.5 text-xs font-bold leading-relaxed text-[#5C4532]">
                工匠们正在加紧锻造维港职场荣誉勋章墙！未来将收录「上市敲钟传奇」「零隐患完美审计」「公海赌神」「全员不离职铁军」等里程碑成就与专属称号，敬请期待后续版本更新！
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-black text-[#7A614A]">
                <span className="rounded-full border border-[#322318]/30 bg-white/80 px-3 py-1">
                  🏆 商业传奇勋章
                </span>
                <span className="rounded-full border border-[#322318]/30 bg-white/80 px-3 py-1">
                  🛡️ 零缺陷内控奖章
                </span>
                <span className="rounded-full border border-[#322318]/30 bg-white/80 px-3 py-1">
                  🎰 暗黑商战奇闻录
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Artwork Lightbox Modal */}
      {selectedEntry && galleryStore[selectedEntry.type] && (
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
                  {selectedEntry.subtitle}
                </div>
                <h3 className="font-storybook text-lg font-black">
                  {selectedEntry.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
                aria-label="关闭大图赏析"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-[#1C120B]">
              <img
                src={selectedEntry.artwork}
                alt={selectedEntry.title}
                className="max-h-[55vh] w-full object-contain"
              />
            </div>

            <div className="space-y-3 border-t-2 border-[#C59449] bg-[#FAF3E0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-storybook text-base font-black text-[#322318]">
                  {selectedEntry.headline}
                </div>
                <ComicStamp
                  text={selectedEntry.stamp}
                  tone={selectedEntry.category === 'FAILURE' ? 'red' : 'amber'}
                  size="sm"
                />
              </div>
              <p className="rounded-xl border border-[#322318]/25 bg-[#F5EAD2] p-3.5 text-xs font-bold leading-relaxed text-[#3D2B1F]">
                {selectedEntry.epilogue}
              </p>
              {(() => {
                const rec = galleryStore[selectedEntry.type]!;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black text-[#664F3B]">
                    <span>
                      🏛️ 记录公司：{rec.companyName}（
                      {rec.bestMode === 'TALENT' ? '天赋模式' : '正常模式'}）
                    </span>
                    <span>
                      🏆 达成 {rec.timesAchieved} 次 ｜ 最高期末总资产{' '}
                      {rec.bestCash} 万 ｜ 首达{' '}
                      {formatDateShort(rec.firstUnlockedAt)}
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
