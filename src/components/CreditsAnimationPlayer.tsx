import { useEffect, useRef, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';

/**
 * 精选 9 张最具代表性的事件 / 成就 / 结局手绘原画（每张缓动展示约 5 秒，沉稳大气）
 */
const CREDIT_SLIDES: string[] = [
  '/images/events/evt_boss_changed.webp',
  '/images/events/evt_hk_typhoon8.webp',
  '/images/events/evt_hk_icac.webp',
  '/images/achievements/ach_double_hundred.webp',
  '/images/achievements/ach_six_fdes.webp',
  '/images/achievements/ach_full_bonus.webp',
  '/images/talents/talent_ops_master.webp',
  '/images/endings/end_ipo_bell.webp',
  '/images/achievements/ach_platinum_aethereal.webp',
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

/**
 * 沉稳厚重的电影片尾管弦乐合成器（D 小调庄严慢板 · 低音提琴 + 圆号铜管铺底 + 抒情大提琴主旋律 + 柔和定音鼓）
 * 纯 Web Audio 合成，手机/平板/PC 零加载延迟，点击播放手势内同步启动。
 */
class EdSolemnMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private timerId: number | null = null;
  private stepIdx = 0;
  private running = false;

  // 8 小节庄严厚重和声进行（每步 1 拍 ≈ 0.9s，约 66 BPM，每和弦 4 拍）
  // Dm -> Bbmaj7 -> Gm7 -> A7sus4/A7 -> F -> C/E -> Bb -> A7/Dm
  private readonly chords: { bass: number; pad: number[]; melody: number[] }[] = [
    { bass: 73.42, pad: [146.83, 174.61, 220.0], melody: [293.66, 0, 329.63, 349.23] }, // Dm (D2 / D3-F3-A3)
    { bass: 58.27, pad: [116.54, 174.61, 220.0], melody: [329.63, 0, 293.66, 261.63] }, // Bbmaj7
    { bass: 98.0, pad: [146.83, 196.0, 233.08], melody: [293.66, 0, 261.63, 220.0] },   // Gm7
    { bass: 55.0, pad: [110.0, 164.81, 220.0], melody: [220.0, 0, 0, 246.94] },          // A5 / A
    { bass: 87.31, pad: [130.81, 174.61, 220.0], melody: [261.63, 0, 293.66, 329.63] }, // F
    { bass: 82.41, pad: [130.81, 164.81, 196.0], melody: [329.63, 0, 293.66, 261.63] }, // C/E
    { bass: 58.27, pad: [116.54, 146.83, 174.61], melody: [233.08, 0, 261.63, 220.0] }, // Bb
    { bass: 55.0, pad: [110.0, 146.83, 174.61], melody: [196.0, 0, 174.61, 146.83] },   // Dm/A -> D
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // 柔和大厅混响感（低通反馈延迟）
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.36;
      const fbGain = this.ctx.createGain();
      fbGain.gain.value = 0.28;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 900;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.35;

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.delayNode);
      this.delayNode.connect(wetFilter);
      wetFilter.connect(fbGain);
      fbGain.connect(this.delayNode);
      wetFilter.connect(wetGain);
      wetGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(resetPosition = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (resetPosition) {
      this.stepIdx = 0;
    }
    if (this.running) return;
    this.running = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.32, now + 1.2);

    const beatMs = 920; // ~65 BPM 沉稳庄重节奏
    this.playStep();
    this.timerId = window.setInterval(() => {
      this.playStep();
    }, beatMs);
  }

  public pause(): void {
    if (!this.running) return;
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public reset(): void {
    this.pause();
    this.stepIdx = 0;
  }

  public dispose(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
    }
  }

  private playStep(): void {
    if (!this.ctx || !this.masterGain || !this.running) return;
    const now = this.ctx.currentTime;
    const beatSec = 0.92;
    const barIdx = Math.floor(this.stepIdx / 4) % this.chords.length;
    const beatInBar = this.stepIdx % 4;
    const chord = this.chords[barIdx];

    // 每小节第一拍：厚重低音提琴 + 温暖铜管/圆号和弦铺底 + 柔和定音鼓
    if (beatInBar === 0) {
      this.triggerDeepBass(chord.bass, now, beatSec * 3.9);
      this.triggerTimpani(chord.bass, now);
      for (const freq of chord.pad) {
        this.triggerHornPad(freq, now, beatSec * 3.85);
      }
    }

    // 第 3 拍轻微低音脉冲，增强沉稳律动感
    if (beatInBar === 2) {
      this.triggerTimpani(chord.bass * 1.5, now, 0.14);
    }

    // 抒情大提琴/圆号中音主旋律
    const melFreq = chord.melody[beatInBar];
    if (melFreq > 0) {
      const dur = beatInBar === 0 ? beatSec * 1.9 : beatSec * 1.15;
      this.triggerCelloMelody(melFreq, now, dur);
    }

    this.stepIdx += 1;
  }

  private triggerDeepBass(freq: number, start: number, dur: number): void {
    if (!this.ctx || !this.masterGain) return;
    // 双层低音：Sawtooth 低通 + Sine 亚低音，塑造厚重浑厚底座
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, start);
    filter.Q.value = 1.1;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.36, start + 0.32);
    gain.gain.setValueAtTime(0.32, start + dur - 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
  }

  private triggerHornPad(freq: number, start: number, dur: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.003, start); // 轻微失谐营造弦乐铜管群奏厚度

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, start);
    filter.frequency.linearRampToValueAtTime(640, start + dur * 0.45);
    filter.frequency.linearRampToValueAtTime(380, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.65);
    gain.gain.setValueAtTime(0.095, start + dur - 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
  }

  private triggerCelloMelody(freq: number, start: number, dur: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, start);
    filter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.15, start + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private triggerTimpani(freq: number, start: number, peak = 0.28): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const base = Math.max(46, Math.min(95, freq));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * 1.45, start);
    osc.frequency.exponentialRampToValueAtTime(base, start + 0.14);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + 1.15);
  }
}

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
  const edMusicRef = useRef<EdSolemnMusicEngine | null>(null);

  const getMusic = () => {
    if (!edMusicRef.current) {
      edMusicRef.current = new EdSolemnMusicEngine();
    }
    return edMusicRef.current;
  };

  // 组件卸载时彻底释放片尾音乐引擎
  useEffect(() => {
    return () => {
      edMusicRef.current?.dispose();
      edMusicRef.current = null;
    };
  }, []);

  // 切换页签或关闭弹窗时自动暂停画面与片尾音乐
  useEffect(() => {
    if (!active) {
      setPlaying(false);
      lastTsRef.current = null;
      edMusicRef.current?.pause();
    }
  }, [active]);

  // 60fps 丝滑动画驱动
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
          edMusicRef.current?.pause();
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

  // 左侧精简插图缓慢轮播（每张约 5 秒）
  const slideDuration = TOTAL_DURATION_SEC / CREDIT_SLIDES.length;
  const slideIdx = Math.min(
    CREDIT_SLIDES.length - 1,
    Math.floor(elapsedSec / slideDuration),
  );
  const currentSlideSrc = CREDIT_SLIDES[slideIdx];
  const slideLocalT = (elapsedSec % slideDuration) / slideDuration;

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
      edMusicRef.current?.pause();
    } else {
      // 播放 ED 专属沉稳配乐时暂停大厅常规 BGM，避免双音轨冲突
      if (audioEngine.getPrefs().bgmEnabled) {
        audioEngine.setBgmEnabled(false);
      }
      const shouldReset = elapsedSec >= TOTAL_DURATION_SEC - 0.1;
      if (shouldReset) {
        setElapsedSec(0);
      }
      getMusic().start(shouldReset);
      setPlaying(true);
    }
  };

  const handleRestart = () => {
    setPlaying(false);
    setElapsedSec(0);
    edMusicRef.current?.reset();
  };

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-[#322318] bg-[#0B0A09] shadow-[5px_5px_0px_#322318]">
      {/* Top Cinema Header: ED only */}
      <div className="flex items-center gap-2 border-b-2 border-[#C59449]/60 bg-[#2A1B10] px-4 py-2.5 text-[#FAF3E0] sm:px-5">
        <Sparkles className="h-4 w-4 shrink-0 text-[#F2C96B]" />
        <h3 className="font-octo-latin text-base font-black tracking-[0.2em] text-[#F7DF9C]">
          ED
        </h3>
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
        aria-label={playing ? '点击暂停 ED' : '点击播放 ED'}
        className="group relative aspect-video w-full cursor-pointer overflow-hidden bg-black select-none"
      >
        <div className="grid h-full w-full grid-cols-12">
          {/* LEFT 7 COLS: Clean Artwork Showcase (Slow Transition, No Text Overlay) */}
          <div className="relative col-span-7 h-full overflow-hidden border-r border-amber-300/20 bg-[#120C08]">
            <img
              key={currentSlideSrc}
              src={currentSlideSrc}
              alt="ED 插画"
              className="h-full w-full object-cover transition-opacity duration-1000 ease-in-out"
              style={{
                transform: `scale(${1.02 + slideLocalT * 0.06})`,
                opacity: elapsedSec === 0 && !playing ? 0.65 : 0.96,
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/60" />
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
                ? '点击继续播放 ED'
                : elapsedSec >= TOTAL_DURATION_SEC - 0.1
                  ? '点击重播 ED'
                  : '点击播放 ED'}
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

      {/* Minimal Footer Controls */}
      {(playing || elapsedSec > 0) && (
        <div className="flex items-center justify-end bg-[#F5EAD2] px-4 py-2">
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-full border border-[#322318]/40 bg-white px-3 py-1 text-[11px] font-black text-[#322318] hover:bg-[#EADBC0] cursor-pointer"
          >
            重置到开头
          </button>
        </div>
      )}
    </div>
  );
}
