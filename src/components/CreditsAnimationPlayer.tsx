import { useEffect, useRef, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';

interface CreditSlide {
  src: string;
  tag: string;
  title: string;
}

const CREDIT_SLIDES: CreditSlide[] = [
  // 突发事件精选
  { src: '/images/events/evt_boss_changed.jpg', tag: '突发事件', title: '上面儿换人啦' },
  { src: '/images/events/evt_summit_allin.jpg', tag: '突发事件', title: '昨夜一场峰会，今早 All-in 新风口' },
  { src: '/images/events/evt_hk_typhoon8.jpg', tag: '香港风云', title: '八号风球停工应急' },
  { src: '/images/events/evt_hk_icac.jpg', tag: '香港风云', title: '廉政公署合规协查' },
  { src: '/images/events/evt_hk_itib_fund.jpg', tag: '香港风云', title: '科创局专项资助落地' },
  { src: '/images/events/evt_colorful_black.jpg', tag: '职场名场面', title: '五彩斑斓的黑' },
  { src: '/images/events/evt_partner_ghosting.jpg', tag: '职场名场面', title: '验收前夜友商失联' },
  // 荣誉成就精选
  { src: '/images/achievements/ach_double_hundred.jpg', tag: '荣誉成就', title: '怎么做的业务 · 双百满分' },
  { src: '/images/achievements/ach_six_fdes.jpg', tag: '荣誉成就', title: '组织变革基本落实' },
  { src: '/images/achievements/ach_three_inhouse.jpg', tag: '荣誉成就', title: '自主可控 · 自研攻坚' },
  { src: '/images/achievements/ach_trainee_academy.jpg', tag: '荣誉成就', title: '培训班开张' },
  { src: '/images/achievements/ach_full_bonus.jpg', tag: '荣誉成就', title: '不过了？· 壕发年终奖' },
  { src: '/images/achievements/ach_use_overtime.jpg', tag: '荣誉成就', title: '现在都挺卷的' },
  { src: '/images/achievements/ach_fire_all_starters.jpg', tag: '荣誉成就', title: '剩下的路我一人走' },
  // 运营天赋与结局画卷精选
  { src: '/images/talents/talent_ops_master.jpg', tag: '运营天赋', title: '运营大师 · 羽扇轻摇' },
  { src: '/images/talents/talent_dark_merchant.jpg', tag: '运营天赋', title: '暗黑商人 · 资本暗流' },
  { src: '/images/talents/talent_super_leader.jpg', tag: '运营天赋', title: '超人领袖 · 亲自下场' },
  { src: '/images/endings/end_steady_craft.jpg', tag: '通关结局', title: '小而美工坊 · 稳健长青' },
  { src: '/images/endings/end_tech_titan.jpg', tag: '通关结局', title: '行业独角兽 · 商业霸主' },
  { src: '/images/endings/end_dark_enterprise.jpg', tag: '隐藏结局', title: '黑暗企业 · 公海赌王帝国' },
  { src: '/images/endings/end_ipo_bell.jpg', tag: '传奇结局', title: '主板上市 · 荣耀敲钟！' },
  { src: '/images/achievements/ach_platinum_aethereal.jpg', tag: '白金殿堂', title: '何以美好 · 全成就达成' },
];

const MIKE_ROLES: { role: string; name: string }[] = [
  { role: '游戏总监', name: 'Mike Zhao' },
  { role: '创意总监', name: 'Mike Zhao' },
  { role: '系统策划', name: 'Mike Zhao' },
  { role: '技术总监', name: 'Mike Zhao' },
  { role: '美术总监', name: 'Mike Zhao' },
  { role: '网络部署', name: 'Mike Zhao' },
];

const ANTIGRAVITY_ROLES: { role: string; name: string }[] = [
  { role: '制作人', name: 'Antigravity' },
  { role: '叙事设计师', name: 'Antigravity' },
  { role: '技术总监', name: 'Antigravity' },
  { role: '插画师', name: 'Antigravity' },
  { role: '角色设计', name: 'Antigravity' },
  { role: '动画师', name: 'Antigravity' },
  { role: '作曲', name: 'Antigravity' },
  { role: '测试员', name: 'Antigravity' },
];

const SPECIAL_THANKS = ['Peter', 'CoCo', 'Leona', 'Rona', 'William'];

/** 滚动阶段时长（秒） + 最终单独定格「总制作人：Mike Zhao」时长（秒） */
const SCROLL_DURATION_SEC = 38;
const FINALE_HOLD_SEC = 7;
const TOTAL_DURATION_SEC = SCROLL_DURATION_SEC + FINALE_HOLD_SEC;

interface CreditsAnimationPlayerProps {
  active: boolean;
}

export function CreditsAnimationPlayer({
  active,
}: CreditsAnimationPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  // 切换页签或关闭弹窗时自动暂停
  useEffect(() => {
    if (!active) {
      setPlaying(false);
      lastTsRef.current = null;
    }
  }, [active]);

  // 60fps 丝滑动画驱动（手机/平板/PC 全端流畅）
  useEffect(() => {
    if (!playing) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTsRef.current = null;
      return;
    }

    const tick = (ts: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
      }
      const dt = Math.min(0.1, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      setElapsedSec((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setPlaying(false);
          return TOTAL_DURATION_SEC;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [playing]);

  const progressPct = Math.min(100, (elapsedSec / TOTAL_DURATION_SEC) * 100);
  const scrollRatio = Math.min(1, elapsedSec / SCROLL_DURATION_SEC);
  const inFinale = elapsedSec >= SCROLL_DURATION_SEC - 1.2;
  const finaleOpacity = inFinale
    ? Math.min(1, (elapsedSec - (SCROLL_DURATION_SEC - 1.2)) / 1.8)
    : 0;

  // 左侧轮播当前与下一张截图索引
  const slideDuration = TOTAL_DURATION_SEC / CREDIT_SLIDES.length;
  const slideIdx = Math.min(
    CREDIT_SLIDES.length - 1,
    Math.floor(elapsedSec / slideDuration),
  );
  const currentSlide = CREDIT_SLIDES[slideIdx];
  const slideLocalT = (elapsedSec % slideDuration) / slideDuration;

  const handleTogglePlay = () => {
    audioEngine.playSfx('click');
    if (playing) {
      setPlaying(false);
    } else {
      if (elapsedSec >= TOTAL_DURATION_SEC - 0.1) {
        setElapsedSec(0);
      }
      setPlaying(true);
    }
  };

  const handleRestart = () => {
    audioEngine.playSfx('click');
    setPlaying(false);
    setElapsedSec(0);
  };

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#0B0A09] shadow-[5px_5px_0px_#322318]">
      {/* Top Cinema Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#C59449]/60 bg-[#2A1B10] px-4 py-3 text-[#FAF3E0] sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Sparkles className="h-5 w-5 shrink-0 text-[#F2C96B]" />
          <div className="min-w-0">
            <h3 className="font-storybook text-sm font-black leading-snug text-[#F7DF9C] sm:text-base">
              《何以美好》结尾制作组演职员表 · Ending Credits
            </h3>
            <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#D9C39A]">
              左屏巡礼事件 / 成就 / 结局名场面 · 右屏黑底白字缓缓致敬全体制作组与初始五位元老
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-[#C59449] bg-[#3D2614] px-3 py-0.5 text-[10px] font-black text-amber-200">
          60FPS · 全端流畅
        </span>
      </div>

      {/* 16:9 Split-Screen Stage */}
      <div
        onClick={handleTogglePlay}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTogglePlay();
          }
        }}
        aria-label={playing ? '点击暂停制作组动画' : '点击播放制作组动画'}
        className="group relative aspect-video w-full cursor-pointer overflow-hidden bg-black select-none"
      >
        <div className="grid h-full w-full grid-cols-12">
          {/* LEFT 7 COLS: Event / Achievement / Ending Artwork Showcase */}
          <div className="relative col-span-7 h-full overflow-hidden border-r border-amber-300/20 bg-[#120C08]">
            <img
              key={currentSlide.src}
              src={currentSlide.src}
              alt={currentSlide.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-out"
              style={{
                transform: `scale(${1.02 + slideLocalT * 0.08})`,
                opacity: elapsedSec === 0 && !playing ? 0.65 : 0.96,
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/35" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/65" />

            {/* Subtle Vintage Caption Pill */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block rounded-full border border-amber-300/60 bg-black/75 px-2 py-0.5 text-[9px] font-black tracking-wider text-amber-200 sm:text-[10px]">
                  {currentSlide.tag}
                </span>
                <div className="font-storybook mt-1 truncate text-xs font-black text-[#FAF3E0] drop-shadow sm:text-sm">
                  {currentSlide.title}
                </div>
              </div>
              <span className="shrink-0 font-mono text-[10px] font-bold text-amber-200/70">
                {String(slideIdx + 1).padStart(2, '0')} / {CREDIT_SLIDES.length}
              </span>
            </div>
          </div>

          {/* RIGHT 5 COLS: Pure Black Background + White/Gold Slowly Scrolling Credits */}
          <div className="relative col-span-5 h-full overflow-hidden bg-black px-3 text-center text-white sm:px-5">
            {/* Top & Bottom Soft Fade Masks */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-black to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-black to-transparent" />

            {/* Scrolling Credits Column */}
            <div
              className="absolute inset-x-3 sm:inset-x-5"
              style={{
                top: '100%',
                transform: `translateY(${-scrollRatio * 116}%)`,
                opacity: inFinale ? Math.max(0, 1 - finaleOpacity * 1.4) : 1,
                willChange: 'transform',
              }}
            >
              <div className="space-y-4 pb-12 sm:space-y-5">
                <div className="pb-2">
                  <div className="font-octo-latin text-[9px] tracking-[0.28em] text-amber-300/80 uppercase sm:text-[10px]">
                    HOW AETHEREAL WORKS
                  </div>
                  <div className="font-storybook mt-0.5 text-sm font-black tracking-[0.2em] text-white sm:text-base">
                    何以美好 · 制作组
                  </div>
                  <div className="mx-auto mt-1.5 h-[1px] w-14 bg-amber-300/60" />
                </div>

                {/* Mike Zhao Roles */}
                <div className="space-y-2">
                  {MIKE_ROLES.map((item) => (
                    <div key={item.role} className="leading-tight">
                      <div className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                        {item.role}
                      </div>
                      <div className="mt-0.5 text-xs font-black tracking-wider text-white sm:text-sm">
                        {item.name}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mx-auto h-[1px] w-10 bg-zinc-700" />

                {/* Antigravity Roles */}
                <div className="space-y-2">
                  {ANTIGRAVITY_ROLES.map((item, idx) => (
                    <div key={`${item.role}-${idx}`} className="leading-tight">
                      <div className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                        {item.role}
                      </div>
                      <div className="mt-0.5 text-xs font-black tracking-wider text-white sm:text-sm">
                        {item.name}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mx-auto h-[1px] w-10 bg-zinc-700" />

                {/* Special Thanks: 5 Founding Employees */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[9px] font-black tracking-[0.24em] text-amber-300/90 uppercase sm:text-[10px]">
                    特别鸣谢 · SPECIAL THANKS
                  </div>
                  <div className="space-y-1">
                    {SPECIAL_THANKS.map((person) => (
                      <div
                        key={person}
                        className="text-xs font-black tracking-widest text-white sm:text-sm"
                      >
                        {person}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Finale Solo Card: 总制作人 Mike Zhao */}
            {finaleOpacity > 0.01 && (
              <div
                className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-3 text-center"
                style={{ opacity: finaleOpacity }}
              >
                <div className="mb-2 h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                <div className="text-[10px] font-bold tracking-[0.28em] text-amber-300 sm:text-xs">
                  总制作人
                </div>
                <div className="font-octo-latin mt-1.5 text-lg font-black tracking-[0.16em] text-white drop-shadow-[0_0_16px_rgba(242,201,107,0.55)] sm:text-2xl">
                  Mike Zhao
                </div>
                <div className="mt-2 h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                <div className="mt-3 text-[9px] font-bold tracking-[0.22em] text-zinc-400 sm:text-[10px]">
                  感谢游玩《何以美好》
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Centered Play Button & Label (hidden while playing; click again to pause) */}
        {!playing && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/55 p-4 text-center backdrop-blur-[1px]">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#F2C96B] bg-[#322318]/92 text-[#F7DF9C] shadow-[0_0_28px_rgba(242,201,107,0.5)] transition group-hover:scale-110 group-hover:bg-[#D97724] group-hover:text-white sm:h-20 sm:w-20">
              <Play className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" />
            </span>
            <span className="mt-3 rounded-full border border-amber-300/75 bg-[#1D120A]/90 px-4 py-1.5 font-storybook text-xs font-black tracking-widest text-amber-100 shadow-lg sm:px-5 sm:text-sm">
              {elapsedSec > 0 && elapsedSec < TOTAL_DURATION_SEC - 0.1
                ? '点击继续播放制作组动画'
                : elapsedSec >= TOTAL_DURATION_SEC - 0.1
                  ? '点击重播制作组动画'
                  : '点击播放结尾制作组动画（45s）'}
            </span>
          </div>
        )}

        {/* Bottom Progress Bar */}
        {progressPct > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1 bg-black/60">
            <div
              className="h-full bg-gradient-to-r from-[#D97724] via-[#F2C96B] to-[#FFF3C4]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Footer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F5EAD2] px-5 py-3 text-xs font-bold text-[#5C4532]">
        <span>
          🎬 制作组鸣谢：Mike Zhao · Antigravity · 特别鸣谢 Peter / CoCo / Leona / Rona / William
          {playing ? '（轻点画面可暂停播放）' : ''}
        </span>
        {(playing || elapsedSec > 0) && (
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-full border border-[#322318]/40 bg-white px-3 py-1 text-[11px] font-black text-[#322318] hover:bg-[#EADBC0] cursor-pointer"
          >
            重置到开头
          </button>
        )}
      </div>
    </div>
  );
}
