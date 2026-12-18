import { useEffect, useState } from 'react';
import type { NpcAvatarType, StaffRole } from '../types/game';

interface ComicStampProps {
  text: string;
  tone?: 'red' | 'green' | 'amber' | 'blue' | 'violet';
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

const STAMP_TONE_CLASSES: Record<
  NonNullable<ComicStampProps['tone']>,
  string
> = {
  red: 'border-[#9B2C2C] text-[#9B2C2C] bg-[#FDF2EE]/95',
  green: 'border-[#2E6B5E] text-[#2E6B5E] bg-[#EEF6F2]/95',
  amber: 'border-[#B45309] text-[#92400E] bg-[#FEF6E4]/95',
  blue: 'border-[#3A637B] text-[#3A637B] bg-[#EEF4F7]/95',
  violet: 'border-[#6E4F7D] text-[#6E4F7D] bg-[#F5F0F8]/95',
};

const STAMP_SIZE_CLASSES: Record<
  NonNullable<ComicStampProps['size']>,
  string
> = {
  sm: 'text-[10px] px-2 py-0.5',
  md: 'text-xs px-3 py-0.5',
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
    <div className="scroll-divider my-2.5">
      {label ? (
        <span className="font-storybook text-[11px] font-bold tracking-[0.2em] text-[#7D572A]">
          ❖ {label} ❖
        </span>
      ) : (
        <span className="h-1.5 w-1.5 rotate-45 bg-[#C59449]" />
      )}
    </div>
  );
}

const ROLE_PORTRAIT_FALLBACK: Record<StaffRole, string> = {
  BD: '/images/portraits/char_02.jpg',
  DEV: '/images/portraits/char_04.jpg',
  SI_ENG: '/images/portraits/char_05.jpg',
  SEC: '/images/portraits/char_15.jpg',
  PMO: '/images/portraits/char_01.jpg',
  FIN: '/images/portraits/char_03.jpg',
  FDE: '/images/portraits/char_18.jpg',
};

/** 12 类事件 NPC 头像映射到 36 个高清手绘角色池 */
const NPC_PORTRAIT_MAP: Record<NpcAvatarType, string> = {
  leader: '/images/portraits/char_25.jpg',
  partner: '/images/portraits/char_26.jpg',
  auditor: '/images/portraits/char_19.jpg',
  client: '/images/portraits/char_27.jpg',
  engineer: '/images/portraits/char_11.jpg',
  vendor: '/images/portraits/char_29.jpg',
  hr: '/images/portraits/char_30.jpg',
  sec: '/images/portraits/char_22.jpg',
  icac: '/images/portraits/char_19.jpg',
  labour: '/images/portraits/char_20.jpg',
  itib: '/images/portraits/char_21.jpg',
  ird: '/images/portraits/char_23.jpg',
};

export function getStaffPortraitSrc(role: StaffRole, avatarIndex?: number): string {
  if (avatarIndex && avatarIndex >= 1 && avatarIndex <= 36) {
    return `/images/portraits/char_${String(avatarIndex).padStart(2, '0')}.jpg`;
  }
  return ROLE_PORTRAIT_FALLBACK[role];
}

/** 维多利亚古铜金画框 · 36 角色手绘水彩员工头像 */
export function StaffComicAvatar({
  role,
  avatarIndex,
  size = 48,
}: {
  role: StaffRole;
  avatarIndex?: number;
  size?: number;
}) {
  const isFde = role === 'FDE';
  const primarySrc = getStaffPortraitSrc(role, avatarIndex);
  const [imgSrc, setImgSrc] = useState(primarySrc);

  useEffect(() => {
    setImgSrc(primarySrc);
  }, [primarySrc]);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-xl bg-[#2A1E15] ${
        isFde ? 'octo-portrait-fde' : 'octo-portrait-frame'
      }`}
    >
      <img
        src={imgSrc}
        alt={role}
        onError={() => {
          const fallback = ROLE_PORTRAIT_FALLBACK[role];
          if (imgSrc !== fallback) setImgSrc(fallback);
        }}
        className="h-full w-full object-cover object-top"
      />
      {isFde && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-amber-200/80"
        />
      )}
    </div>
  );
}

/** 维多利亚古铜金画框 · 事件 NPC 头像 */
export function NpcComicAvatar({
  type,
  size = 76,
}: {
  type: NpcAvatarType;
  size?: number;
}) {
  const primarySrc = NPC_PORTRAIT_MAP[type] ?? '/images/portraits/char_25.jpg';
  const [imgSrc, setImgSrc] = useState(primarySrc);

  useEffect(() => {
    setImgSrc(primarySrc);
  }, [primarySrc]);

  return (
    <div
      style={{ width: size, height: size }}
      className="octo-portrait-frame relative shrink-0 overflow-hidden rounded-xl bg-[#2A1E15]"
    >
      <img
        src={imgSrc}
        alt={type}
        onError={() => {
          if (imgSrc !== '/images/portraits/char_25.jpg') {
            setImgSrc('/images/portraits/char_25.jpg');
          }
        }}
        className="h-full w-full object-cover object-top"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#322318]/25 via-transparent to-amber-200/10"
      />
    </div>
  );
}
