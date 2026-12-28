import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Crown,
  Pencil,
  Play,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AudioPrefs } from '../engine/audioEngine';
import { DEFAULT_COMPANY_NAME } from '../engine/gameReducer';
import {
  getBranchNodes,
  TECH_BRANCH_META,
  TECH_BRANCH_ORDER,
} from '../data/techTree';
import type { GameMode, GameState, TechBranchId } from '../types/game';

interface TitleScreenProps {
  savedState: GameState;
  hasProgress: boolean;
  onContinue: (companyName: string) => void;
  onStartNew: (
    companyName: string,
    gameMode: GameMode,
    selectedTechBranch: TechBranchId | null,
  ) => void;
  onOpenGuide: () => void;
  onOpenGallery: () => void;
  onOpenLeaderboard: () => void;
  autoOpenModeSelect?: boolean;
  onModeSelectConsumed?: () => void;
  unlockedEndingCount: number;
  totalEndingCount: number;
  unlockedAchievementCount: number;
  totalAchievementCount: number;
  audioPrefs: AudioPrefs;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
}

const EMBERS = [
  { left: '14%', bottom: '18%', size: 5, delay: '0s', duration: '6.5s' },
  { left: '26%', bottom: '28%', size: 4, delay: '1.2s', duration: '7.8s' },
  { left: '38%', bottom: '22%', size: 6, delay: '2.4s', duration: '6.2s' },
  { left: '49%', bottom: '32%', size: 5, delay: '0.6s', duration: '8.4s' },
  { left: '58%', bottom: '24%', size: 7, delay: '1.9s', duration: '7.1s' },
  { left: '66%', bottom: '30%', size: 4, delay: '3.1s', duration: '6.8s' },
  { left: '76%', bottom: '20%', size: 5, delay: '0.9s', duration: '7.5s' },
  { left: '84%', bottom: '26%', size: 4, delay: '2.7s', duration: '8.0s' },
];

const HERO_ROLE_TAGS: {
  code: string;
  left: string;
  top: string;
  delay: string;
  duration: string;
  accent?: string;
}[] = [
  { code: '弱电工程', left: '13.2%', top: '63.2%', delay: '0.0s', duration: '6.4s' },
  {
    code: '网络安全',
    left: '24.8%',
    top: '63.8%',
    delay: '1.1s',
    duration: '6.8s',
    accent: 'text-rose-200',
  },
  { code: '方案研发', left: '36.2%', top: '62.8%', delay: '2.2s', duration: '6.2s' },
  {
    code: 'FDE',
    left: '49.8%',
    top: '63.8%',
    delay: '0.5s',
    duration: '7.0s',
    accent: 'text-amber-200',
  },
  { code: '项目管理', left: '62.6%', top: '62.8%', delay: '1.7s', duration: '6.5s' },
  { code: '财务招采', left: '76.2%', top: '63.2%', delay: '2.8s', duration: '6.6s' },
  { code: '客户关系', left: '88.5%', top: '63.5%', delay: '3.6s', duration: '6.3s' },
];

export function TitleScreen({
  savedState,
  hasProgress,
  onContinue,
  onStartNew,
  onOpenGuide,
  onOpenGallery,
  onOpenLeaderboard,
  autoOpenModeSelect = false,
  onModeSelectConsumed,
  unlockedEndingCount,
  totalEndingCount,
  unlockedAchievementCount,
  totalAchievementCount,
  audioPrefs,
  onToggleBgm,
  onToggleSfx,
}: TitleScreenProps) {
  const [companyNameInput, setCompanyNameInput] = useState<string>(
    () => savedState.companyName || DEFAULT_COMPANY_NAME,
  );
  const [startModalStep, setStartModalStep] = useState<
    'CLOSED' | 'MODE_SELECT' | 'TALENT_SELECT'
  >(() => (autoOpenModeSelect ? 'MODE_SELECT' : 'CLOSED'));

  useEffect(() => {
    if (autoOpenModeSelect) {
      setStartModalStep('MODE_SELECT');
      onModeSelectConsumed?.();
    }
  }, [autoOpenModeSelect, onModeSelectConsumed]);
  const [chosenBranch, setChosenBranch] = useState<TechBranchId>(
    () => savedState.selectedTechBranch ?? 'ROYAL',
  );
  const displayTurn = Math.min(savedState.turn, savedState.maxTurns);
  const fiscalYear = Math.ceil(displayTurn / 12);

  const normalizedName =
    companyNameInput.trim().slice(0, 24) || DEFAULT_COMPANY_NAME;

  const handleOpenModeModal = () => {
    if (
      hasProgress &&
      !window.confirm('当前已有进行中的存档，确定开启全新征程并覆盖旧进度吗？')
    ) {
      return;
    }
    setStartModalStep('MODE_SELECT');
  };

  const savedModeLabel =
    savedState.gameMode === 'TALENT' && savedState.selectedTechBranch
      ? `天赋·${TECH_BRANCH_META[savedState.selectedTechBranch].name}`
      : savedState.gameMode === 'TALENT'
        ? '天赋模式'
        : '正常模式';

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#160f0b] text-amber-50 select-none">
      {/* Pixel-Locked 16:9 Stage */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="title-stage-16x9 animate-stage-breathe">
          <img
            loading="eager"
            decoding="async"
            src="/images/title-bg.webp"
            alt="《何以美好》HOW AETHEREAL WORKS 七人职场群像主视觉"
            className="h-full w-full object-fill opacity-95"
          />

          {/* SEC Cybersecurity Character — Intermittent Crimson Red-Eye Gleam & Rising Red Wisp */}
          <div
            className="pointer-events-none absolute"
            style={{ left: '27.0%', top: '42.6%' }}
            aria-hidden="true"
          >
            <div className="sec-eye-glint relative">
              <div
                className="h-5 w-5 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,235,238,0.98) 0%, rgba(255,32,64,0.92) 34%, rgba(220,18,48,0.35) 68%, transparent 100%)',
                  boxShadow:
                    '0 0 14px 4px rgba(255, 24, 58, 0.85), 0 0 26px 8px rgba(200, 12, 42, 0.45)',
                }}
              />
              <div
                className="absolute top-1/2 left-1/2 h-[2px] w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,48,78,0.9) 35%, #fff5f5 50%, rgba(255,48,78,0.9) 65%, transparent 100%)',
                }}
              />
              <div
                className="absolute top-1/2 left-1/2 h-5 w-[1.5px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(255,48,78,0.85) 38%, #ffffff 50%, rgba(255,48,78,0.85) 62%, transparent 100%)',
                }}
              />
            </div>

            <svg
              viewBox="0 0 40 60"
              className="sec-red-wisp absolute -top-11 -left-3 h-14 w-9 overflow-visible"
            >
              <defs>
                <linearGradient id="secWispGrad" x1="0" y1="1" x2="0.4" y2="0">
                  <stop offset="0%" stopColor="#ff1e42" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#ff3b5c" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#ff7a90" stopOpacity="0" />
                </linearGradient>
                <filter id="secWispBlur" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="1.4" />
                </filter>
              </defs>
              <path
                d="M14 54 C11 40, 21 30, 18 18 C16 10, 24 4, 29 0"
                fill="none"
                stroke="url(#secWispGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                filter="url(#secWispBlur)"
              />
              <path
                d="M15 54 C13 42, 20 32, 18 20 C17 13, 22 7, 26 3"
                fill="none"
                stroke="#ffd1d8"
                strokeWidth="1.1"
                strokeLinecap="round"
                opacity="0.75"
              />
            </svg>
          </div>

          {/* 7 Ethereal Breathing Profession Tags */}
          {HERO_ROLE_TAGS.map((tag) => (
            <div
              key={tag.code}
              className="role-ethereal-tag absolute flex flex-col items-center"
              style={{
                left: tag.left,
                top: tag.top,
                animationDelay: tag.delay,
                animationDuration: tag.duration,
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="h-[1px] w-3 bg-gradient-to-r from-transparent to-amber-300/75" />
                <span
                  className={`font-storybook text-[11px] font-extrabold tracking-[0.2em] sm:text-xs ${
                    tag.accent ?? 'text-amber-100/95'
                  }`}
                  style={{
                    textShadow:
                      '0 2px 10px rgba(0,0,0,0.98), 0 0 12px rgba(245,186,86,0.55)',
                    paddingLeft: '0.2em',
                  }}
                >
                  {tag.code}
                </span>
                <span className="h-[1px] w-3 bg-gradient-to-l from-transparent to-amber-300/75" />
              </div>
              <span className="mt-0.5 h-1 w-1 rotate-45 bg-amber-300/80 shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
            </div>
          ))}
        </div>

        {/* Chiaroscuro Twilight & Warm Sepia Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(245, 179, 86, 0.08) 0%, rgba(24, 16, 10, 0.36) 55%, rgba(16, 10, 6, 0.9) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[50%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 10, 6, 0) 0%, rgba(18, 11, 7, 0.68) 44%, rgba(14, 9, 6, 0.97) 100%)',
          }}
        />

        {EMBERS.map((e, i) => (
          <span
            key={i}
            className="ember-particle"
            style={{
              left: e.left,
              bottom: e.bottom,
              width: `${e.size}px`,
              height: `${e.size}px`,
              animationDelay: e.delay,
              animationDuration: e.duration,
            }}
          />
        ))}
      </div>

      {/* Top Bar: Left Chronicle + Audio Toggles */}
      <div className="relative z-10 flex items-start justify-between px-5 pt-4 sm:px-9 sm:pt-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-full border border-[#C59449]/60 bg-[#23170F]/80 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.2em] text-amber-200/90 uppercase backdrop-blur-xs">
            <Compass className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">24 MONTHS CHRONICLE · V2.0</span>
          </div>

          <button
            type="button"
            onClick={onToggleBgm}
            className="flex items-center gap-1.5 rounded-full border border-[#C59449]/65 bg-[#23170F]/85 px-3 py-1.5 text-[11px] font-bold text-amber-100 transition hover:border-amber-300 hover:bg-[#3A271A]"
            title="开关背景音乐 BGM"
          >
            {audioPrefs.bgmEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-rose-300" />
            )}
            <span>BGM {audioPrefs.bgmEnabled ? '开' : '关'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className="flex items-center gap-1.5 rounded-full border border-[#C59449]/65 bg-[#23170F]/85 px-3 py-1.5 text-[11px] font-bold text-amber-100 transition hover:border-amber-300 hover:bg-[#3A271A]"
            title="开关交互音效 SFX"
          >
            <span>音效 {audioPrefs.sfxEnabled ? '开' : '关'}</span>
          </button>
        </div>
      </div>

      {/* Lower-Center Monumental Title Lockup & Menu */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pb-7 pt-32 text-center sm:pt-48">
        <div className="relative flex flex-col items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -top-9 h-40 w-40 opacity-24 sm:h-48 sm:w-48"
          >
            <polygon
              points="60,4 72,48 116,60 72,72 60,116 48,72 4,60 48,48"
              fill="none"
              stroke="#f6d28b"
              strokeWidth="1.5"
            />
            <circle
              cx="60"
              cy="60"
              r="34"
              fill="none"
              stroke="#f6d28b"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
          </svg>

          <div className="mb-1.5 flex items-center gap-3 text-xs font-bold tracking-[0.34em] text-amber-200/90 uppercase sm:text-sm">
            <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-amber-300/80 sm:w-14" />
            <span>职场经营卡牌史诗</span>
            <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-amber-300/80 sm:w-14" />
          </div>

          <h1
            className="font-storybook text-5xl font-black tracking-[0.26em] text-transparent sm:text-7xl"
            style={{
              backgroundImage:
                'linear-gradient(180deg, #ffffff 0%, #fef3c7 48%, #d9a04a 100%)',
              WebkitBackgroundClip: 'text',
              filter:
                'drop-shadow(0 6px 20px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 28px rgba(245, 179, 86, 0.45))',
              paddingLeft: '0.26em',
            }}
          >
            何以美好
          </h1>

          <div className="mt-2.5 flex w-full max-w-xl flex-col items-center">
            <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-amber-200/90 to-transparent" />
            <div
              className="font-octo-latin my-1.5 text-base font-extrabold tracking-[0.34em] text-amber-100 sm:text-2xl"
              style={{
                textShadow:
                  '0 3px 14px rgba(0, 0, 0, 0.98), 0 0 18px rgba(245, 179, 86, 0.45)',
                paddingLeft: '0.34em',
              }}
            >
              HOW AETHEREAL WORKS
            </div>
            <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-amber-200/90 to-transparent" />
          </div>

          <p className="mt-2.5 max-w-xl text-xs font-medium tracking-wider text-amber-100/85 sm:text-sm">
            深耕港陆商政风云 · 统筹七大职场英杰 · 带领科技子公司跨越 24 个月冲刺敲钟
          </p>

          {/* Editable Company Name Pill (Default: Aethereal) */}
          <div className="mt-4 flex w-full max-w-md items-center gap-2 rounded-full border border-[#C59449]/75 bg-[#20140D]/88 px-4 py-2 shadow-[0_4px_18px_rgba(0,0,0,0.65)] backdrop-blur-xs focus-within:border-amber-300 focus-within:ring-2 focus-within:ring-amber-300/35">
            <Building2 className="h-4 w-4 shrink-0 text-amber-300" />
            <label
              htmlFor="company-name-input"
              className="shrink-0 text-xs font-black tracking-wider text-amber-200/90"
            >
              公司名称
            </label>
            <span className="h-3.5 w-[1px] shrink-0 bg-amber-300/30" />
            <input
              id="company-name-input"
              type="text"
              maxLength={24}
              value={companyNameInput}
              onChange={(e) => setCompanyNameInput(e.target.value)}
              onBlur={() => {
                if (!companyNameInput.trim()) {
                  setCompanyNameInput(DEFAULT_COMPANY_NAME);
                }
              }}
              placeholder={DEFAULT_COMPANY_NAME}
              className="min-w-0 flex-1 bg-transparent text-sm font-black tracking-wide text-amber-50 placeholder-amber-200/45 outline-none select-text"
            />
            <Pencil className="h-3.5 w-3.5 shrink-0 text-amber-300/65" />
          </div>
        </div>

        {/* Start Menu Actions: 5 个固定等宽等高按键均匀排列 */}
        <div className="mt-5 grid w-full max-w-4xl grid-cols-2 gap-2.5 sm:grid-cols-5">
          {/* 1. 新游戏 */}
          <button
            type="button"
            onClick={handleOpenModeModal}
            className="victorian-primary-btn flex h-[60px] w-full flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-center"
          >
            <span className="font-storybook flex items-center justify-center gap-1.5 text-sm font-black tracking-[0.12em]">
              <Sparkles className="h-4 w-4 shrink-0" />
              新游戏
            </span>
            <span className="mt-0.5 max-w-full truncate text-[10px] font-bold opacity-90">
              开启全新征程
            </span>
          </button>

          {/* 2. 继续游戏 */}
          <button
            type="button"
            disabled={!hasProgress}
            onClick={() => hasProgress && onContinue(normalizedName)}
            title={
              hasProgress
                ? `${normalizedName} · ${savedModeLabel} · FY${fiscalYear} 第 ${displayTurn}/${savedState.maxTurns} 月 · 现金 ${savedState.metrics.cash}万`
                : '暂无进行中的存档'
            }
            className={`octo-menu-btn group flex h-[60px] w-full flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-center ${
              hasProgress
                ? 'text-amber-100'
                : 'cursor-not-allowed opacity-45 grayscale'
            }`}
          >
            <span className="font-storybook flex items-center justify-center gap-1.5 text-sm font-black tracking-[0.12em] text-amber-200 group-hover:text-white">
              <Play className="h-3.5 w-3.5 shrink-0 fill-amber-300 text-amber-300" />
              继续游戏
            </span>
            <span className="mt-0.5 max-w-full truncate text-[10px] font-bold text-amber-200/75">
              {hasProgress
                ? `FY${fiscalYear} 第${displayTurn}月 · ${savedState.metrics.cash}万`
                : '暂无存档'}
            </span>
          </button>

          {/* 3. 内容收藏 */}
          <button
            type="button"
            onClick={onOpenGallery}
            className="octo-menu-btn group flex h-[60px] w-full flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-center text-amber-100/95"
          >
            <span className="font-storybook flex items-center justify-center gap-1.5 text-sm font-black tracking-[0.12em] group-hover:text-white">
              <BookMarked className="h-4 w-4 shrink-0 text-amber-300" />
              内容收藏
            </span>
            <span className="mt-0.5 max-w-full truncate text-[10px] font-bold text-amber-200/80">
              结局 {unlockedEndingCount}/{totalEndingCount} · 成就 {unlockedAchievementCount}/{totalAchievementCount}
            </span>
          </button>

          {/* 4. 排行榜 */}
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="octo-menu-btn group flex h-[60px] w-full flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-center text-amber-100/95"
          >
            <span className="font-storybook flex items-center justify-center gap-1.5 text-sm font-black tracking-[0.12em] group-hover:text-white">
              <Trophy className="h-4 w-4 shrink-0 text-amber-300" />
              排行榜
            </span>
            <span className="mt-0.5 max-w-full truncate text-[10px] font-bold text-amber-200/80">
              四模式 TOP 10
            </span>
          </button>

          {/* 5. 游戏说明 */}
          <button
            type="button"
            onClick={onOpenGuide}
            className="octo-menu-btn group col-span-2 flex h-[60px] w-full flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-center text-amber-100/95 sm:col-span-1"
          >
            <span className="font-storybook flex items-center justify-center gap-1.5 text-sm font-black tracking-[0.12em] group-hover:text-white">
              <BookOpen className="h-4 w-4 shrink-0 text-amber-300" />
              游戏说明
            </span>
            <span className="mt-0.5 max-w-full truncate text-[10px] font-bold text-amber-200/80">
              规则与玩法指南
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Chronicle Strip */}
      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-amber-200/15 bg-[#120b07]/85 px-4 py-2.5 text-[11px] font-semibold tracking-wider text-amber-100/65">
        <span>项目管理 · 客户关系 · 财务招采 · 方案研发 · 弱电工程 · 网络安全 · FDE</span>
        <span className="hidden sm:inline">❖</span>
        <span>50 突发事件 · 50 月中插曲 · 38 系列项目 · 15 种结局 · 30 项成就 · 三大运营天赋</span>
      </footer>

      {/* Modal 1: 选择游戏模式（正常模式 vs 天赋模式） */}
      {startModalStep === 'MODE_SELECT' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#140C07]/82 p-4 backdrop-blur-xs">
          <div className="storybook-panel animate-pop-in w-full max-w-2xl overflow-hidden text-[#322318]">
            <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
              <div className="flex items-center gap-2.5">
                <span className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]">
                  <Compass className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-storybook text-lg font-black tracking-wide">
                    选择游戏模式 · {normalizedName}
                  </h2>
                  <p className="text-[11px] text-[#E6CFA3]">
                    决定本局 24 个月经营是否启用「运营天赋」系统
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStartModalStep('CLOSED')}
                className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 bg-[#FAF3E0] p-5 sm:grid-cols-2">
              {/* 正常模式 */}
              <button
                type="button"
                onClick={() => {
                  setStartModalStep('CLOSED');
                  onStartNew(normalizedName, 'NORMAL', null);
                }}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#322318] bg-white/95 p-5 text-left shadow-[4px_4px_0px_#322318] transition hover:-translate-y-0.5 hover:bg-[#FFFBF0]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#322318] bg-[#EAE0CC] text-[#322318]">
                      <Shield className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#322318] bg-[#F5EAD2] px-2.5 py-0.5 text-[10px] font-black text-[#5C4532]">
                      经典硬核
                    </span>
                  </div>
                  <h3 className="font-storybook mt-3 text-xl font-black text-[#322318]">
                    正常模式
                  </h3>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed text-[#5C4532]">
                    普通经营玩法，<strong>不包含运营天赋环节</strong>。全凭真实的招人配置、标书博弈、现金流调度与风险应对，在 24 个月内硬核求生！
                  </p>
                  <ul className="mt-3 space-y-1 text-[11px] font-bold text-[#6E5641]">
                    <li>• 纯粹原版数值与规则</li>
                    <li>• 无运营天赋加成与额外入口</li>
                    <li>• 考验最扎实的经营基本功</li>
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-center gap-1.5 rounded-full border-2 border-[#322318] bg-[#322318] py-2 text-xs font-black text-[#FAF3E0] transition group-hover:bg-[#4A3423]">
                  <Play className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                  进入正常模式
                </div>
              </button>

              {/* 天赋模式 */}
              <button
                type="button"
                onClick={() => setStartModalStep('TALENT_SELECT')}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#8A5410] bg-gradient-to-b from-[#FFF8E6] to-[#F7E7C4] p-5 text-left shadow-[4px_4px_0px_#322318] transition hover:-translate-y-0.5 hover:brightness-[1.02]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#322318] bg-[#F2C96B] text-[#322318]">
                      <Crown className="h-5 w-5 text-[#7A4409]" />
                    </span>
                    <span className="rounded-full border border-[#8A5410] bg-[#D97724] px-2.5 py-0.5 text-[10px] font-black text-white">
                      三大流派 · 30 项天赋
                    </span>
                  </div>
                  <h3 className="font-storybook mt-3 text-xl font-black text-[#322318]">
                    天赋模式
                  </h3>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed text-[#4B3626]">
                    开启<strong>「运营天赋」</strong>系统！开局从<strong>暗黑商人 / 运营大师 / 超人领袖</strong>三大专精路线中择一修炼，解锁颠覆规则的终极奥义！
                  </p>
                  <ul className="mt-3 space-y-1 text-[11px] font-bold text-[#7A4B16]">
                    <li>• 🕶️ 暗黑商人：腐蚀员工恶魔卡 · 200万连抽博彩</li>
                    <li>• ⚙️ 运营大师：礼品券提前收款 · 效率登峰推进</li>
                    <li>• ⚡ 超人领袖：维港赌神21点 · 多动免送医</li>
                    <li className="pt-1 text-[#8B2635]">
                      • ⚖️ 环境修正：事件维度扣减加重 · 外包利+10% · 自研额-12%且口碑+1
                    </li>
                  </ul>
                </div>

                <div className="victorian-primary-btn mt-5 w-full py-2 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  下一步：选择运营天赋路线 →
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 天赋模式专属 · 三大运营天赋路线选择面板 */}
      {startModalStep === 'TALENT_SELECT' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#140C07]/86 p-3 backdrop-blur-xs sm:p-5">
          <div className="storybook-panel animate-pop-in flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden text-[#322318]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] bg-[#322318] px-5 py-3.5 text-[#FAF3E0]">
              <div className="flex items-center gap-2.5">
                <span className="brass-icon-btn flex h-9 w-9 items-center justify-center text-[#322318]">
                  <Crown className="h-5 w-5 text-[#8A5410]" />
                </span>
                <div>
                  <h2 className="font-storybook text-lg font-black tracking-wide sm:text-xl">
                    选择本局运营天赋路线（三选一 · 专精修炼）
                  </h2>
                  <p className="text-[11px] text-[#E6CFA3]">
                    单轨约 7 月成型 · 双轨约 13 月齐备 · L6 终极奥义约第 15–16 月大成
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStartModalStep('CLOSED')}
                className="brass-icon-btn flex h-8 w-8 items-center justify-center text-[#322318]"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#FAF3E0] p-4 sm:p-5">
              <div className="grid gap-4 lg:grid-cols-3">
                {TECH_BRANCH_ORDER.map((bId) => {
                  const meta = TECH_BRANCH_META[bId];
                  const bNodes = getBranchNodes(bId);
                  const l1 = bNodes.find((n) => n.tier === 1)!;
                  const l6 = bNodes.find((n) => n.tier === 6)!;
                  const isSelected = chosenBranch === bId;
                  return (
                    <div
                      key={bId}
                      onClick={() => setChosenBranch(bId)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setChosenBranch(bId);
                        }
                      }}
                      className={`flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white/95 text-left transition ${
                        isSelected
                          ? 'border-[#D97724] shadow-[5px_5px_0px_#322318] ring-4 ring-[#F2C96B]/65 -translate-y-1'
                          : 'border-[#322318] shadow-[3px_3px_0px_#322318] opacity-90 hover:opacity-100'
                      }`}
                    >
                      {/* Bespoke Illustrated Portrait Banner */}
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b-2 border-[#322318] bg-[#1C120B]">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={meta.artwork}
                          alt={meta.name}
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1A1008]/95 via-[#1A1008]/55 to-transparent" />
                        <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between gap-2">
                          <div>
                            <div className="font-storybook flex items-center gap-1.5 text-lg font-black text-amber-100 drop-shadow">
                              <span>{meta.icon}</span>
                              <span>{meta.name}</span>
                            </div>
                            <div className="text-[11px] font-bold text-amber-200/90">
                              {meta.subtitle}
                            </div>
                          </div>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-[#D97724] px-2.5 py-0.5 text-[10px] font-black text-white shadow">
                              <CheckCircle2 className="h-3 w-3" />
                              已选定
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <p className="text-xs font-bold leading-relaxed text-[#4B3626]">
                            {meta.tagline}
                          </p>
                          <div className="mt-2.5 space-y-2 text-[11px]">
                            <div className="rounded-lg border border-[#322318]/25 bg-[#FAF3E0] p-2">
                              <div className="font-black text-[#8B4A1B]">
                                L1 启蒙（{l1.durationMonths}月 · {l1.cost}万）：{l1.name}
                              </div>
                              <div className="mt-0.5 text-[#4B3626]">
                                {l1.effectSummary}
                              </div>
                            </div>
                            <div className="rounded-lg border border-[#322318]/25 bg-[#F5EAD2] p-2">
                              <div className="font-black text-[#322318]">
                                双轨演进：{meta.leftLaneName} × {meta.rightLaneName}
                              </div>
                              <div className="mt-0.5 text-[#5C4532]">
                                左右双轨共 8 项进阶天赋（每项 2 个月）
                              </div>
                            </div>
                            <div className="rounded-lg border-2 border-[#C59449] bg-[#FFF8E6] p-2">
                              <div className="font-black text-[#8A5410]">
                                👑 L6 终极奥义（{l6.durationMonths}月 · {l6.cost}万）：{l6.name}
                              </div>
                              <div className="mt-0.5 text-[#4B3626]">
                                {l6.effectSummary}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#322318] bg-[#EADBC0] px-5 py-3">
              <button
                type="button"
                onClick={() => setStartModalStep('MODE_SELECT')}
                className="comic-btn inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E0] px-4 py-2 text-xs font-black text-[#322318] hover:bg-[#F2E5C8]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                返回模式选择
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartModalStep('CLOSED');
                  onStartNew(normalizedName, 'TALENT', chosenBranch);
                }}
                className="victorian-primary-btn px-7 py-2.5 text-sm"
              >
                <Sparkles className="h-4 w-4" />
                选定【{TECH_BRANCH_META[chosenBranch].name}】· 正式启航！
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
