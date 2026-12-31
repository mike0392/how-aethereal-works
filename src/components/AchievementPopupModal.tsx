import { useEffect } from 'react';
import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import {
  type AchievementDef,
  type AchievementTier,
} from '../data/achievements';
import { audioEngine } from '../engine/audioEngine';
import { useLanguage } from '../i18n';
import {
  getAchievementCategoryLocalized,
  getAchievementLocalized,
  getAchievementTierLocalized,
} from '../i18n/localize';

interface AchievementMedalBadgeProps {
  tier: AchievementTier;
  motif: string;
  size?: 'sm' | 'md' | 'lg';
  unlocked?: boolean;
}

/**
 * 维多利亚古铜/白银/黄金/白金皇冠浮雕奖章 SVG 组件
 */
export function AchievementMedalBadge({
  tier,
  motif,
  size = 'md',
  unlocked = true,
}: AchievementMedalBadgeProps) {
  const dims =
    size === 'lg'
      ? 'h-24 w-24'
      : size === 'sm'
        ? 'h-11 w-11'
        : 'h-16 w-16';
  const emojiSize =
    size === 'lg'
      ? 'text-3xl'
      : size === 'sm'
        ? 'text-base'
        : 'text-2xl';

  const palette: Record<
    AchievementTier,
    {
      outer1: string;
      outer2: string;
      inner1: string;
      inner2: string;
      stroke: string;
      ribbon1: string;
      ribbon2: string;
      glow: string;
    }
  > = {
    BRONZE: {
      outer1: '#D99A6C',
      outer2: '#7A431D',
      inner1: '#F7E3CE',
      inner2: '#B87344',
      stroke: '#3D2210',
      ribbon1: '#9B2C2C',
      ribbon2: '#6B1D1D',
      glow: 'drop-shadow(0 4px 10px rgba(184,115,68,0.45))',
    },
    SILVER: {
      outer1: '#F1F5F9',
      outer2: '#64748B',
      inner1: '#FFFFFF',
      inner2: '#94A3B8',
      stroke: '#1E293B',
      ribbon1: '#3A5A78',
      ribbon2: '#22394D',
      glow: 'drop-shadow(0 4px 12px rgba(148,163,184,0.55))',
    },
    GOLD: {
      outer1: '#FFF3B0',
      outer2: '#B4690E',
      inner1: '#FFFBEB',
      inner2: '#E5A93C',
      stroke: '#4A2B08',
      ribbon1: '#9B2C2C',
      ribbon2: '#7A1E1A',
      glow: 'drop-shadow(0 4px 16px rgba(242,201,107,0.72))',
    },
    PLATINUM: {
      outer1: '#FFFFFF',
      outer2: '#F59E0B',
      inner1: '#EEF2FF',
      inner2: '#FDE68A',
      stroke: '#312E81',
      ribbon1: '#4338CA',
      ribbon2: '#0F766E',
      glow: 'drop-shadow(0 0 18px rgba(251,191,36,0.9))',
    },
  };

  const p = palette[tier];
  const gradId = `medal_${tier}_${size}_${unlocked ? 'u' : 'l'}`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${dims} ${
        unlocked ? '' : 'grayscale opacity-55'
      }`}
      style={{ filter: unlocked ? p.glow : undefined }}
    >
      <svg viewBox="0 0 100 112" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${gradId}_out`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.outer1} />
            <stop offset="100%" stopColor={p.outer2} />
          </linearGradient>
          <radialGradient id={`${gradId}_in`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={p.inner1} />
            <stop offset="100%" stopColor={p.inner2} />
          </radialGradient>
        </defs>

        {/* Bottom Ribbon Tails */}
        <path
          d="M30 74 L22 108 L37 98 L46 108 L50 78 Z"
          fill={p.ribbon1}
          stroke={p.stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M70 74 L78 108 L63 98 L54 108 L50 78 Z"
          fill={p.ribbon2}
          stroke={p.stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Scalloped Victorian Medal Rim */}
        <circle
          cx="50"
          cy="48"
          r="39"
          fill={`url(#${gradId}_out)`}
          stroke={p.stroke}
          strokeWidth="3"
        />
        <circle
          cx="50"
          cy="48"
          r="33"
          fill="none"
          stroke={p.stroke}
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        <circle
          cx="50"
          cy="48"
          r="29"
          fill={`url(#${gradId}_in)`}
          stroke={p.stroke}
          strokeWidth="2"
        />

        {/* Top Crown / Star Accent for Gold & Platinum */}
        {(tier === 'GOLD' || tier === 'PLATINUM') && (
          <path
            d="M37 14 L43 4 L50 11 L57 4 L63 14 Z"
            fill={tier === 'PLATINUM' ? '#FDE68A' : '#F2C96B'}
            stroke={p.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}
      </svg>

      <span
        className={`pointer-events-none absolute ${emojiSize} leading-none`}
        style={{ top: '42%', transform: 'translateY(-50%)' }}
      >
        {unlocked ? motif : '🔒'}
      </span>
    </div>
  );
}

const SPARKLE_CONFETTI = [
  { left: '8%', delay: '0s', color: '#F2C96B' },
  { left: '16%', delay: '0.25s', color: '#D97724' },
  { left: '24%', delay: '0.5s', color: '#2E6B5E' },
  { left: '34%', delay: '0.15s', color: '#FDE68A' },
  { left: '46%', delay: '0.4s', color: '#9B2C2C' },
  { left: '58%', delay: '0.1s', color: '#F2C96B' },
  { left: '68%', delay: '0.35s', color: '#3A637B' },
  { left: '78%', delay: '0.2s', color: '#D97724' },
  { left: '88%', delay: '0.45s', color: '#FDE68A' },
  { left: '93%', delay: '0.3s', color: '#2E6B5E' },
];

interface AchievementPopupModalProps {
  achievement: AchievementDef | null;
  remainingInQueue: number;
  unlockedCountAfter: number;
  totalCount: number;
  onConfirm: (achievementId: AchievementDef['id']) => void;
}

const PLATINUM_STARS = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 17 + 4) % 94}%`,
  top: `${42 + ((i * 23) % 52)}%`,
  delay: `${((i * 0.31) % 4.5).toFixed(2)}s`,
  size: i % 3 === 0 ? 15 : i % 2 === 0 ? 11 : 8,
  glyph: i % 3 === 0 ? '✦' : '✧',
}));

const PLATINUM_CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 11 + 2) % 96}%`,
  delay: `${((i * 0.14) % 2.4).toFixed(2)}s`,
  color: ['#FFF8DC', '#F6D57A', '#E5A93C', '#FDE68A', '#D97724', '#FFFFFF'][
    i % 6
  ],
}));

export function AchievementPopupModal({
  achievement,
  remainingInQueue,
  unlockedCountAfter,
  totalCount,
  onConfirm,
}: AchievementPopupModalProps) {
  const { lang, isEn, t } = useLanguage();
  useEffect(() => {
    if (!achievement) return;
    audioEngine.playSfx('celebrate');
    if (achievement.tier === 'PLATINUM' && typeof window !== 'undefined') {
      // 白金大满贯专属交响凯旋和弦
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const now = ctx.currentTime;
          const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0, 1174.66];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = idx < 3 ? 'triangle' : 'sine';
            const t0 = now + idx * 0.085;
            osc.frequency.setValueAtTime(freq, t0);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.linearRampToValueAtTime(idx < 3 ? 0.11 : 0.075, t0 + 0.06);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 2.5);
          });
          window.setTimeout(() => {
            void ctx.close();
          }, 3400);
        }
      } catch {
        // 忽略受限环境下的 Web Audio 异常
      }
    }
  }, [achievement?.id]);

  if (!achievement) return null;

  const localized = getAchievementLocalized(achievement, lang);
  const tierMeta = getAchievementTierLocalized(achievement.tier, lang);
  const categoryLabel = getAchievementCategoryLocalized(achievement.category, lang);
  const isPlatinum = achievement.tier === 'PLATINUM';
  const confettiList = isPlatinum ? PLATINUM_CONFETTI : SPARKLE_CONFETTI;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-3 backdrop-blur-sm sm:p-5 ${
        isPlatinum
          ? 'bg-[radial-gradient(circle_at_center,rgba(82,52,14,0.86)_0%,rgba(12,8,4,0.94)_72%)]'
          : 'bg-[#120A05]/82'
      }`}
    >
      {/* 白金专属：背后缓慢旋转的万丈圣光 + 漫天上升金色繁星 */}
      {isPlatinum && (
        <>
          <div className="platinum-sunburst" aria-hidden="true" />
          <div
            className="pointer-events-none fixed inset-0 overflow-hidden"
            aria-hidden="true"
          >
            {PLATINUM_STARS.map((s, idx) => (
              <span
                key={idx}
                className="platinum-star-particle text-[#FFF3C4] drop-shadow-[0_0_8px_rgba(246,213,122,0.95)]"
                style={{
                  left: s.left,
                  top: s.top,
                  animationDelay: s.delay,
                  fontSize: `${s.size}px`,
                }}
              >
                {s.glyph}
              </span>
            ))}
          </div>
        </>
      )}

      <div
        className={`storybook-panel animate-pop-in relative w-full max-w-xl overflow-hidden ${
          isPlatinum
            ? 'platinum-modal-glow border-[#F6D57A]'
            : 'shadow-[8px_8px_0px_#1A1008]'
        }`}
      >
        {/* Falling Celebration Confetti Overlay */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {confettiList.map((c, idx) => (
            <span
              key={idx}
              className="confetti-piece h-3 w-2 rounded-xs opacity-90"
              style={{
                left: c.left,
                animationDelay: c.delay,
                backgroundColor: c.color,
              }}
            />
          ))}
        </div>

        {/* Top Metallic Ribbon Header */}
        <div
          className={`relative z-20 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#322318] bg-gradient-to-r px-5 py-3 text-[#FFFDF5] ${tierMeta.ribbonBg}`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 animate-pulse text-amber-200" />
            <div>
              <div className="text-[10px] font-black tracking-[0.22em] text-amber-100/95 uppercase">
                {isPlatinum
                  ? 'PLATINUM ACHIEVEMENT'
                  : t('ACHIEVEMENT UNLOCKED · 达成新成就', 'ACHIEVEMENT UNLOCKED')}
              </div>
              <div className="font-storybook text-sm font-black tracking-wide sm:text-base">
                {isPlatinum
                  ? isEn
                    ? `Platinum Achievement: ${localized.title}`
                    : `白金成就：${localized.title}`
                  : `${tierMeta.label} · ${categoryLabel}`}
              </div>
            </div>
          </div>

          <span className="rounded-full border border-amber-200/70 bg-[#1B110A]/75 px-3 py-0.5 text-[11px] font-black text-amber-200">
            {isEn
              ? `Collected ${unlockedCountAfter} / ${totalCount}`
              : `收录后 ${unlockedCountAfter} / ${totalCount}`}
          </span>
        </div>

        {/* Main Card Content */}
        <div className="relative z-20 space-y-4 bg-[#FAF3E0] p-5">
          {/* Medium Hand-Drawn Illustration + Medal Overlay */}
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#21150D] shadow-[4px_4px_0px_#322318]">
            <img
              loading="lazy"
              decoding="async"
              src={achievement.artwork}
              alt={achievement.title}
              onError={(e) => {
                const el = e.currentTarget;
                if (!el.dataset.fb) {
                  el.dataset.fb = '1';
                  el.src = 'images/actions/default.webp';
                }
              }}
              className="aspect-[16/9] max-h-60 w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1008]/85 via-transparent to-[#1A1008]/20" />
            {isPlatinum && (
              <div className="platinum-art-sheen" aria-hidden="true" />
            )}

            {/* Tier Pill Top-Left (non-platinum only; platinum header already states 白金成就：何以美好) */}
            {!isPlatinum && (
              <div className="absolute left-3 top-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-black shadow-md ${tierMeta.badgeClass}`}
                >
                  <Award className="h-3.5 w-3.5" />
                  {tierMeta.label}
                </span>
              </div>
            )}

            {/* Ornate Medal Emblem Floating Bottom-Right */}
            <div className="absolute -bottom-2 right-3 drop-shadow-xl">
              <AchievementMedalBadge
                tier={achievement.tier}
                motif={achievement.medalMotif}
                size="lg"
                unlocked
              />
            </div>

            {/* Achievement Title Over Bottom-Left (non-platinum only to avoid duplicating title) */}
            {!isPlatinum && (
              <div className="absolute bottom-3 left-3.5 right-28">
                <h2 className="font-storybook text-xl font-black tracking-wide text-[#FFF8E6] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-2xl">
                  {isEn ? localized.title : `「${localized.title}」`}
                </h2>
              </div>
            )}
          </div>

          {/* Unlock Condition Box */}
          <div
            className={`rounded-xl border-2 px-4 py-3 ${
              isPlatinum
                ? 'border-[#D49B2A] bg-gradient-to-br from-[#FFFDF2] via-[#FDF3D7] to-[#F6E2B0] shadow-[inset_0_0_20px_rgba(246,213,122,0.35)]'
                : 'border-[#C59449] bg-[#F5EAD2]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-black text-[#8B4A1B]">
              <CheckCircle2 className="h-4 w-4 text-[#2E6B5E]" />
              {t('达成条件', 'Unlock Condition')}
            </div>
            <div className="mt-1 text-sm font-black text-[#322318]">
              {localized.condition}
            </div>
            <p
              className={`mt-1.5 border-t border-dashed border-[#322318]/20 pt-2 whitespace-pre-line leading-relaxed ${
                isPlatinum
                  ? 'font-storybook text-center text-sm font-black tracking-wider text-[#6B3E0B]'
                  : 'text-xs font-bold text-[#5C4532]'
              }`}
            >
              {isPlatinum ? localized.flavor : isEn ? `"${localized.flavor}"` : `“${localized.flavor}”`}
            </p>
          </div>

          {/* Confirm & Collect Footer */}
          <div
            className={`flex flex-wrap items-center gap-3 pt-1 ${
              remainingInQueue > 0 ? 'justify-between' : 'justify-end'
            }`}
          >
            {remainingInQueue > 0 && (
              <span className="text-[11px] font-black text-[#7A614A]">
                {isEn
                  ? `✨ ${remainingInQueue} more achievement(s) awaiting reveal`
                  : `✨ 确认后将继续揭晓其余 ${remainingInQueue} 项新成就`}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('stamp');
                onConfirm(achievement.id);
              }}
              className="victorian-primary-btn px-7 py-2.5 text-sm sm:text-base"
            >
              <CheckCircle2 className="h-4 w-4" />
              {t('确认并收录勋章', 'Claim & Collect Medal')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
