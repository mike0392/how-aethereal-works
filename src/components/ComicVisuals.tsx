import type { NpcAvatarType, StaffRole } from '../types/game';

interface ComicStampProps {
  text: string;
  tone?: 'red' | 'green' | 'amber' | 'blue' | 'violet';
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

const STAMP_TONE_CLASSES: Record<NonNullable<ComicStampProps['tone']>, string> = {
  red: 'border-red-800 text-red-800 bg-red-50/90',
  green: 'border-emerald-800 text-emerald-800 bg-emerald-50/90',
  amber: 'border-amber-800 text-amber-900 bg-amber-50/90',
  blue: 'border-blue-800 text-blue-800 bg-blue-50/90',
  violet: 'border-violet-800 text-violet-800 bg-violet-50/90',
};

const STAMP_SIZE_CLASSES: Record<NonNullable<ComicStampProps['size']>, string> = {
  sm: 'text-[10px] px-1.5 py-0.5',
  md: 'text-xs px-2.5 py-0.5',
  lg: 'text-base px-4 py-1',
};

export function ComicStamp({
  text,
  tone = 'red',
  size = 'md',
  animate = false,
  className = '',
}: ComicStampProps) {
  return (
    <span
      className={`comic-stamp ${STAMP_TONE_CLASSES[tone]} ${STAMP_SIZE_CLASSES[size]} ${
        animate ? 'animate-stamp' : ''
      } ${className}`}
    >
      {text}
    </span>
  );
}

export function ScrollDivider({ label }: { label?: string }) {
  return (
    <div className="scroll-divider my-2">
      {label ? (
        <span className="font-octo-serif text-[11px] font-bold tracking-[0.22em] text-amber-900/75">
          ◆ {label} ◆
        </span>
      ) : (
        <span className="h-1.5 w-1.5 rotate-45 bg-amber-700/60" />
      )}
    </div>
  );
}

const ROLE_PORTRAIT_MAP: Record<StaffRole, string> = {
  BD: '/images/portraits/bd.jpg',
  DEV: '/images/portraits/dev.jpg',
  SI_ENG: '/images/portraits/si_eng.jpg',
  SEC: '/images/portraits/sec.jpg',
  PMO: '/images/portraits/pmo.jpg',
  FIN: '/images/portraits/fin.jpg',
  FDE: '/images/portraits/fde.jpg',
};

const NPC_PORTRAIT_MAP: Record<NpcAvatarType, string> = {
  leader: '/images/portraits/boss.jpg',
  partner: '/images/portraits/bd.jpg',
  auditor: '/images/portraits/pmo.jpg',
  client: '/images/portraits/boss.jpg',
  engineer: '/images/portraits/dev.jpg',
  vendor: '/images/portraits/si_eng.jpg',
  hr: '/images/portraits/fin.jpg',
  sec: '/images/portraits/sec.jpg',
};

/** 八方旅人 2 手绘水彩风员工头像 */
export function StaffComicAvatar({
  role,
  size = 46,
}: {
  role: StaffRole;
  size?: number;
}) {
  const isFde = role === 'FDE';
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-lg bg-[#161c2a] ${
        isFde ? 'octo-portrait-fde' : 'octo-portrait-frame'
      }`}
    >
      <img
        src={ROLE_PORTRAIT_MAP[role]}
        alt={role}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {isFde && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-amber-200/70"
        />
      )}
    </div>
  );
}

/** 八方旅人 2 手绘水彩风事件 NPC 头像 */
export function NpcComicAvatar({
  type,
  size = 84,
}: {
  type: NpcAvatarType;
  size?: number;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className="octo-portrait-frame relative shrink-0 overflow-hidden rounded-lg bg-[#161c2a]"
    >
      <img
        src={NPC_PORTRAIT_MAP[type]}
        alt={type}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-amber-200/10"
      />
    </div>
  );
}
