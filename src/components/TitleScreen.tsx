import { Compass, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { GameState } from '../types/game';

interface TitleScreenProps {
  savedState: GameState;
  hasProgress: boolean;
  onContinue: () => void;
  onStartNew: () => void;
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

/**
 * 7 位主角在 16:9 主视觉图中的精确坐标，用于若隐若现的职业英文简称浮现动画
 */
const HERO_ROLE_TAGS: {
  code: string;
  left: string;
  top: string;
  delay: string;
  duration: string;
  accent?: string;
}[] = [
  { code: 'SI_ENG', left: '13.2%', top: '63.2%', delay: '0.0s', duration: '6.4s' },
  {
    code: 'SEC',
    left: '24.8%',
    top: '63.8%',
    delay: '1.1s',
    duration: '6.8s',
    accent: 'text-rose-200',
  },
  { code: 'DEV', left: '36.2%', top: '62.8%', delay: '2.2s', duration: '6.2s' },
  {
    code: 'FDE',
    left: '49.8%',
    top: '63.8%',
    delay: '0.5s',
    duration: '7.0s',
    accent: 'text-amber-200',
  },
  { code: 'PMO', left: '62.6%', top: '62.8%', delay: '1.7s', duration: '6.5s' },
  { code: 'FIN', left: '76.2%', top: '63.2%', delay: '2.8s', duration: '6.6s' },
  { code: 'BD', left: '88.5%', top: '63.5%', delay: '3.6s', duration: '6.3s' },
];

export function TitleScreen({
  savedState,
  hasProgress,
  onContinue,
  onStartNew,
}: TitleScreenProps) {
  const displayTurn = Math.min(savedState.turn, savedState.maxTurns);
  const fiscalYear = Math.ceil(displayTurn / 12);

  const handleNewGameClick = () => {
    if (
      hasProgress &&
      !window.confirm('当前已有进行中的存档，确定开启全新征程并覆盖旧进度吗？')
    ) {
      return;
    }
    onStartNew();
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0a0f1c] text-amber-50 select-none">
      {/* Pixel-Locked 16:9 Stage (Artwork + SEC Red Eye Gleam + Ethereal Role Abbreviations) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="title-stage-16x9 animate-stage-breathe">
          <img
            src="/images/title-bg.jpg"
            alt="《何以美好》HOW AETHEREAL WORKS 七人职场群像主视觉"
            className="h-full w-full object-fill opacity-95"
          />

          {/* SEC Cybersecurity Character — Intermittent Crimson Red-Eye Gleam & Rising Red Wisp */}
          <div
            className="pointer-events-none absolute"
            style={{ left: '27.0%', top: '42.6%' }}
            aria-hidden="true"
          >
            {/* Sharp Crimson Eye Glint + Cross Flare */}
            <div className="sec-eye-glint relative">
              {/* Outer crimson aura */}
              <div
                className="h-5 w-5 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,235,238,0.98) 0%, rgba(255,32,64,0.92) 34%, rgba(220,18,48,0.35) 68%, transparent 100%)',
                  boxShadow:
                    '0 0 14px 4px rgba(255, 24, 58, 0.85), 0 0 26px 8px rgba(200, 12, 42, 0.45)',
                }}
              />
              {/* Horizontal anime glint beam */}
              <div
                className="absolute top-1/2 left-1/2 h-[2px] w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,48,78,0.9) 35%, #fff5f5 50%, rgba(255,48,78,0.9) 65%, transparent 100%)',
                }}
              />
              {/* Vertical slender flare */}
              <div
                className="absolute top-1/2 left-1/2 h-5 w-[1.5px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(255,48,78,0.85) 38%, #ffffff 50%, rgba(255,48,78,0.85) 62%, transparent 100%)',
                }}
              />
            </div>

            {/* Slender rising wisp of crimson light (一缕红光) */}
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

          {/* 7 Ethereal Breathing Profession Abbreviations Underneath Each Hero */}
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
                  className={`font-octo-latin text-[11px] font-extrabold tracking-[0.26em] sm:text-xs ${
                    tag.accent ?? 'text-amber-100/95'
                  }`}
                  style={{
                    textShadow:
                      '0 2px 10px rgba(0,0,0,0.98), 0 0 12px rgba(245,186,86,0.55)',
                    paddingLeft: '0.26em',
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

        {/* Dramatic Chiaroscuro Twilight & Amber Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(245, 179, 86, 0.06) 0%, rgba(9, 14, 28, 0.34) 55%, rgba(6, 10, 20, 0.88) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[48%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(7, 11, 22, 0) 0%, rgba(7, 11, 22, 0.62) 44%, rgba(6, 9, 18, 0.96) 100%)',
          }}
        />

        {/* Floating Lantern Embers */}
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

      {/* Top Bar: Left Subtle Crest + Right Natural Dark-Gold Aethereal Company Logo */}
      <div className="relative z-10 flex items-start justify-between px-5 pt-4 sm:px-9 sm:pt-6">
        <div className="mt-1.5 flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-amber-200/75 uppercase">
          <Compass className="h-4 w-4 text-amber-300/90" />
          <span className="hidden sm:inline">24 MONTHS · 2 FISCAL YEARS CHRONICLE</span>
        </div>

        {/* Company Logo — Black-Gold Feathered Integration in Upper-Right */}
        <div
          className="relative flex items-center justify-center rounded-xl px-4 py-2"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(7, 11, 20, 0.78) 0%, rgba(7, 11, 20, 0.42) 60%, rgba(7, 11, 20, 0) 100%)',
          }}
        >
          <img
            src="/images/aethereal-logo-gold.png"
            alt="Aethereal®"
            className="h-7 w-auto object-contain opacity-92 transition-opacity duration-300 hover:opacity-100 sm:h-9"
            style={{
              filter:
                'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 12px rgba(236, 186, 94, 0.35))',
            }}
          />
        </div>
      </div>

      {/* Lower-Center Monumental Octopath II Title Lockup & Menu */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pb-7 pt-36 text-center sm:pt-52">
        <div className="relative flex flex-col items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -top-9 h-40 w-40 opacity-22 sm:h-48 sm:w-48"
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

          {/* Subtitle */}
          <div className="mb-1.5 flex items-center gap-3 text-xs font-bold tracking-[0.34em] text-amber-200/90 uppercase sm:text-sm">
            <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-amber-300/80 sm:w-14" />
            <span>职场经营卡牌史诗</span>
            <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-amber-300/80 sm:w-14" />
          </div>

          {/* Primary Monumental Chinese Title */}
          <h1
            className="font-octo-serif text-5xl font-black tracking-[0.26em] text-transparent sm:text-7xl"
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

          {/* Octopath-style Gold Hairlines + Embossed English Title */}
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

          <p className="mt-2.5 max-w-xl text-xs font-medium tracking-wider text-amber-100/80 sm:text-sm">
            顶住内审风暴与甲方梦游 · 统筹职场七大英杰 · 带领科技子公司跨越两年荣光
          </p>
        </div>

        {/* AAA Start Menu Actions */}
        <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
          {hasProgress ? (
            <>
              <button
                type="button"
                onClick={onContinue}
                className="octo-menu-btn group flex flex-1 cursor-pointer flex-col items-center justify-center rounded-md px-6 py-3.5 text-amber-100"
              >
                <span className="font-octo-serif flex items-center gap-2 text-base font-black tracking-[0.18em] text-amber-200 group-hover:text-white">
                  <Play className="h-4 w-4 fill-amber-300 text-amber-300" />
                  继续征程
                </span>
                <span className="mt-0.5 text-[11px] font-bold text-amber-200/75">
                  FY{fiscalYear} · 第 {displayTurn}/{savedState.maxTurns} 月 · 现金{' '}
                  {savedState.metrics.cash}万
                </span>
              </button>

              <button
                type="button"
                onClick={handleNewGameClick}
                className="octo-menu-btn group flex cursor-pointer items-center justify-center gap-2 rounded-md px-5 py-3.5 text-amber-100/90"
              >
                <RotateCcw className="h-4 w-4 text-amber-300" />
                <span className="font-octo-serif text-sm font-black tracking-[0.16em] group-hover:text-white">
                  开启新局
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartNew}
              className="octo-menu-btn group flex w-full max-w-xs cursor-pointer items-center justify-center gap-2.5 rounded-md px-8 py-4 text-amber-100"
            >
              <Sparkles className="h-5 w-5 text-amber-300 transition-transform group-hover:scale-110" />
              <span className="font-octo-serif text-lg font-black tracking-[0.22em] text-amber-100 group-hover:text-white">
                踏上征程
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Atmospheric Chronicle Strip */}
      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 border-t border-amber-200/15 bg-[#070b15]/80 px-4 py-2.5 text-[11px] font-semibold tracking-wider text-amber-100/60">
        <span>SI_ENG · SEC · DEV · FDE · PMO · FIN · BD</span>
        <span className="hidden sm:inline">◆</span>
        <span>自研 / 外包管理双轨竞标</span>
        <span className="hidden sm:inline">◆</span>
        <span>月度损益报表 · 审计清算 · 岁末年终奖</span>
      </footer>
    </div>
  );
}
