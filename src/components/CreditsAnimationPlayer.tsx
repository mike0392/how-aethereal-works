import { useEffect, useRef, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { useLanguage } from '../i18n';

/**
 * 精选 9 张最具代表性的事件 / 成就 / 结局手绘原画（每张缓动展示约 5 秒，沉稳大气）
 */
const CREDIT_SLIDES: string[] = [
  'images/events/evt_boss_changed.webp',
  'images/events/evt_hk_typhoon8.webp',
  'images/events/evt_hk_icac.webp',
  'images/achievements/ach_double_hundred.webp',
  'images/achievements/ach_six_fdes.webp',
  'images/achievements/ach_full_bonus.webp',
  'images/talents/talent_ops_master.webp',
  'images/endings/end_ipo_bell.webp',
  'images/achievements/ach_platinum_aethereal.webp',
];

const MIKE_ROLES: { roleZh: string; roleEn: string; name: string }[] = [
  { roleZh: '游戏总监', roleEn: 'Game Director', name: 'Mike Zhao' },
  { roleZh: '创意总监', roleEn: 'Creative Director', name: 'Mike Zhao' },
  { roleZh: '系统策划', roleEn: 'Systems Designer', name: 'Mike Zhao' },
  { roleZh: '技术总监', roleEn: 'Technical Director', name: 'Mike Zhao' },
  { roleZh: '美术总监', roleEn: 'Art Director', name: 'Mike Zhao' },
  { roleZh: '网络部署', roleEn: 'Network Deployment', name: 'Mike Zhao' },
];

const ANTIGRAVITY_ROLES: { roleZh: string; roleEn: string; name: string }[] = [
  { roleZh: '制作人', roleEn: 'Producer', name: 'Antigravity' },
  { roleZh: '叙事设计师', roleEn: 'Narrative Designer', name: 'Antigravity' },
  { roleZh: '技术总监', roleEn: 'Technical Director', name: 'Antigravity' },
  { roleZh: '插画师', roleEn: 'Illustrator', name: 'Antigravity' },
  { roleZh: '角色设计', roleEn: 'Character Design', name: 'Antigravity' },
  { roleZh: '动画师', roleEn: 'Animator', name: 'Antigravity' },
  { roleZh: '作曲', roleEn: 'Composer', name: 'Antigravity' },
  { roleZh: '测试员', roleEn: 'QA Tester', name: 'Antigravity' },
];

const SPECIAL_THANKS = ['Peter', 'CoCo', 'Leona', 'Rona', 'William'];

/** 滚动阶段时长（秒） + 最终单独定格「总制作人：Mike Zhao」时长（秒） */
const SCROLL_DURATION_SEC = 38;
const FINALE_HOLD_SEC = 7;
const TOTAL_DURATION_SEC = SCROLL_DURATION_SEC + FINALE_HOLD_SEC;

/**
 * 四幕式电影片尾交响合成器（D 小调起承转合 · 同步 45s 画面时间轴）：
 * - 0s–11s  [序幕 · 低沉]：低音提琴 + 暗色调圆号铺底 + 柔和低频定音鼓，沉稳凝重
 * - 11s–25s [展开 · 宏大]：弦乐群奏渐次进入、低通滤波器缓慢打开、八度圆号上扬
 * - 25s–36.5s [高潮 · 史诗]：全编齐奏（亚低音 + 浑厚铜管 + 高音小提琴八度主旋律 + 庄严钟声泛音 + 澎湃定音鼓）
 * - 36.5s–45s [终章 · 沉稳快收]：精准配合「总制作人：Mike Zhao」字幕，奏响一记温暖厚重的 D 大调终止和弦，随即迅速归于静谧收束
 */
class EdSolemnMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private timerId: number | null = null;
  private stepIdx = 0;
  private running = false;
  private currentSec = 0;
  private finaleCadencePlayed = false;

  // 8 小节电影史诗和声进行（每拍 0.85s ≈ 70 BPM，每和弦 4 拍 ≈ 3.4s）
  // Dm -> Bbmaj7 -> Gm7 -> A7 -> Fmaj7 -> C/E -> Bb -> A7sus4
  private readonly chords: {
    bass: number;
    pad: number[];
    melody: number[];
    highMelody: number[];
  }[] = [
    {
      bass: 73.42,
      pad: [146.83, 174.61, 220.0],
      melody: [293.66, 0, 329.63, 349.23],
      highMelody: [587.33, 0, 659.25, 698.46],
    },
    {
      bass: 58.27,
      pad: [116.54, 174.61, 220.0],
      melody: [349.23, 329.63, 293.66, 261.63],
      highMelody: [698.46, 659.25, 587.33, 523.25],
    },
    {
      bass: 98.0,
      pad: [146.83, 196.0, 233.08],
      melody: [293.66, 0, 261.63, 220.0],
      highMelody: [587.33, 0, 523.25, 440.0],
    },
    {
      bass: 55.0,
      pad: [110.0, 164.81, 220.0],
      melody: [220.0, 246.94, 277.18, 293.66],
      highMelody: [440.0, 493.88, 554.37, 587.33],
    },
    {
      bass: 87.31,
      pad: [130.81, 174.61, 220.0],
      melody: [349.23, 0, 392.0, 440.0],
      highMelody: [698.46, 0, 783.99, 880.0],
    },
    {
      bass: 82.41,
      pad: [130.81, 164.81, 196.0],
      melody: [392.0, 349.23, 329.63, 293.66],
      highMelody: [783.99, 698.46, 659.25, 587.33],
    },
    {
      bass: 58.27,
      pad: [116.54, 146.83, 174.61, 233.08],
      melody: [349.23, 392.0, 440.0, 392.0],
      highMelody: [698.46, 783.99, 880.0, 783.99],
    },
    {
      bass: 55.0,
      pad: [110.0, 164.81, 220.0, 277.18],
      melody: [329.63, 0, 349.23, 329.63],
      highMelody: [659.25, 0, 698.46, 659.25],
    },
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

      // 宽阔音乐厅混响延迟
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.38;
      const fbGain = this.ctx.createGain();
      fbGain.gain.value = 0.3;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1150;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.38;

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

  public syncTime(sec: number): void {
    this.currentSec = sec;
  }

  public start(resetPosition = false, startAtSec = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (resetPosition) {
      this.stepIdx = 0;
      this.currentSec = 0;
      this.finaleCadencePlayed = false;
    } else {
      this.currentSec = startAtSec;
      this.stepIdx = Math.floor(startAtSec / 0.85);
      this.finaleCadencePlayed = startAtSec >= SCROLL_DURATION_SEC - 0.8;
    }
    if (this.running) return;
    this.running = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now,
    );
    this.masterGain.gain.exponentialRampToValueAtTime(0.34, now + 1.0);

    const beatMs = 850; // ~70 BPM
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
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now,
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    }
  }

  public reset(): void {
    this.pause();
    this.stepIdx = 0;
    this.currentSec = 0;
    this.finaleCadencePlayed = false;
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
    const beatSec = 0.85;
    const t = this.currentSec;

    // 第四幕（36.6s 起，总制作人 Mike Zhao 字幕渐显）：高潮戛然收敛，奏响沉稳厚重的终章和弦并快速淡出收场
    if (t >= SCROLL_DURATION_SEC - 1.4) {
      if (!this.finaleCadencePlayed) {
        this.finaleCadencePlayed = true;
        this.triggerFinaleResolution(now);
      }
      this.stepIdx += 1;
      return;
    }

    // 计算四幕动态力度与明亮度（0~11s 低沉 → 11~25s 宏大展开 → 25~36.6s 高潮）
    let intensity = 0.55;
    let brightness = 460;
    let act: 1 | 2 | 3 = 1;
    if (t < 11) {
      const p = t / 11;
      intensity = 0.5 + p * 0.2;
      brightness = 420 + p * 260;
      act = 1;
    } else if (t < 25) {
      const p = (t - 11) / 14;
      intensity = 0.72 + p * 0.3;
      brightness = 720 + p * 780;
      act = 2;
    } else {
      const p = Math.min(1, (t - 25) / 11.5);
      intensity = 1.05 + p * 0.22;
      brightness = 1650 + p * 650;
      act = 3;
    }

    const barIdx = Math.floor(this.stepIdx / 4) % this.chords.length;
    const beatInBar = this.stepIdx % 4;
    const chord = this.chords[barIdx];

    if (beatInBar === 0) {
      this.triggerDeepBass(chord.bass, now, beatSec * 3.9, 0.34 * intensity);
      this.triggerTimpani(chord.bass, now, 0.24 * intensity);
      for (const freq of chord.pad) {
        this.triggerHornPad(
          freq,
          now,
          beatSec * 3.85,
          0.095 * intensity,
          brightness,
        );
      }
      // 展开与高潮：加入庄严钟声泛音点亮空间感
      if (act >= 2) {
        this.triggerBellChime(
          chord.highMelody[0] || chord.pad[chord.pad.length - 1] * 2,
          now,
          act === 3 ? 0.11 : 0.055,
        );
      }
    }

    // 律动定音鼓：序幕克制，展开加第 3 拍，高潮双拍推进
    if (beatInBar === 2) {
      this.triggerTimpani(chord.bass * 1.5, now, 0.15 * intensity);
    }
    if (act === 3 && (beatInBar === 1 || beatInBar === 3)) {
      this.triggerTimpani(chord.bass * 1.25, now, 0.12 * intensity);
    }

    // 中音大提琴/圆号主旋律
    const melFreq = chord.melody[beatInBar];
    if (melFreq > 0) {
      const dur = beatInBar === 0 ? beatSec * 1.85 : beatSec * 1.1;
      this.triggerCelloMelody(
        melFreq,
        now,
        dur,
        0.13 * intensity,
        brightness * 1.15,
      );
    }

    // 展开后段与高潮：叠加高八度史诗弦乐齐奏，托起宏大情绪
    const highFreq = chord.highMelody[beatInBar];
    if (highFreq > 0 && (act === 3 || (act === 2 && t >= 17))) {
      const highGain = act === 3 ? 0.105 * intensity : 0.052 * intensity;
      this.triggerSoaringStrings(
        highFreq,
        now,
        beatSec * 1.5,
        highGain,
        brightness * 1.35,
      );
    }

    this.stepIdx += 1;
  }

  /** 终章终止式：配合「总制作人：Mike Zhao」字幕，厚重庄严一击后迅速收束至寂静 */
  private triggerFinaleResolution(start: number): void {
    if (!this.ctx || !this.masterGain) return;
    // 沉稳 D 大调皮卡迪终止和弦（D2 + A2 + D3 + F#3 + A3），庄重温暖且余韵利落
    this.triggerDeepBass(73.42, start, 4.6, 0.42);
    this.triggerTimpani(73.42, start, 0.34);
    const resolveChord = [146.83, 185.0, 220.0, 293.66]; // D3, F#3, A3, D4
    for (const freq of resolveChord) {
      this.triggerHornPad(freq, start, 4.4, 0.11, 760);
    }
    this.triggerBellChime(587.33, start + 0.05, 0.09);

    // 约 4.5 秒内快速沉稳收尾淡出（留出最后 1.5s 静谧余韵）
    this.masterGain.gain.cancelScheduledValues(start);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      start,
    );
    this.masterGain.gain.linearRampToValueAtTime(0.36, start + 0.45);
    this.masterGain.gain.exponentialRampToValueAtTime(0.11, start + 2.6);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, start + 5.2);
  }

  private triggerDeepBass(
    freq: number,
    start: number,
    dur: number,
    peak = 0.34,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, start);
    filter.Q.value = 1.1;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.28);
    gain.gain.setValueAtTime(peak * 0.88, start + Math.max(0.4, dur - 0.5));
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

  private triggerHornPad(
    freq: number,
    start: number,
    dur: number,
    peak = 0.1,
    cutoff = 620,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.0035, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.8, start);
    filter.frequency.linearRampToValueAtTime(cutoff * 1.15, start + dur * 0.45);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.65, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.55);
    gain.gain.setValueAtTime(peak * 0.86, start + Math.max(0.6, dur - 0.65));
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

  private triggerCelloMelody(
    freq: number,
    start: number,
    dur: number,
    peak = 0.14,
    cutoff = 860,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, start);
    filter.Q.value = 1.5;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private triggerSoaringStrings(
    freq: number,
    start: number,
    dur: number,
    peak = 0.09,
    cutoff = 1900,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq * 1.004, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, start);
    filter.Q.value = 0.9;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.22);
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

  private triggerBellChime(freq: number, start: number, peak = 0.08): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + 2.25);
  }

  private triggerTimpani(freq: number, start: number, peak = 0.26): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const base = Math.max(46, Math.min(95, freq));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * 1.45, start);
    osc.frequency.exponentialRampToValueAtTime(base, start + 0.14);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(165, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + 1.1);
  }
}

interface CreditsAnimationPlayerProps {
  active: boolean;
}

export function CreditsAnimationPlayer({
  active,
}: CreditsAnimationPlayerProps) {
  const { t } = useLanguage();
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
        edMusicRef.current?.syncTime(next);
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
      getMusic().start(shouldReset, shouldReset ? 0 : elapsedSec);
      setPlaying(true);
    }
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
        aria-label={t(
          playing ? '点击暂停 ED' : '点击播放 ED',
          playing ? 'Click to pause ED' : 'Click to play ED',
        )}
        className="group relative aspect-video w-full cursor-pointer overflow-hidden bg-black select-none"
      >
        <div className="grid h-full w-full grid-cols-12">
          {/* LEFT 7 COLS: Clean Artwork Showcase (Slow Transition, No Text Overlay) */}
          <div className="relative col-span-7 h-full overflow-hidden border-r border-amber-300/20 bg-[#120C08]">
            <img
              key={currentSlideSrc}
              src={currentSlideSrc}
              alt={t('ED 插画', 'ED Artwork')}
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
                    {t('何以美好 · 制作组', 'PRODUCTION CREDITS')}
                  </div>
                  <div className="mx-auto mt-1.5 h-[1px] w-14 bg-amber-300/60" />
                </div>

                {/* Mike Zhao Roles */}
                <div className="space-y-2">
                  {MIKE_ROLES.map((item) => (
                    <div key={item.roleZh} className="leading-tight">
                      <div className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                        {t(item.roleZh, item.roleEn)}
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
                    <div key={`${item.roleZh}-${idx}`} className="leading-tight">
                      <div className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                        {t(item.roleZh, item.roleEn)}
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
                    {t('特别鸣谢 · SPECIAL THANKS', 'SPECIAL THANKS')}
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
                  {t('总制作人', 'Executive Producer')}
                </div>
                <div className="font-octo-latin mt-1.5 text-lg font-black tracking-[0.16em] text-white drop-shadow-[0_0_16px_rgba(242,201,107,0.55)] sm:text-2xl">
                  Mike Zhao
                </div>
                <div className="mt-2 h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                <div className="mt-3 text-[9px] font-bold tracking-[0.22em] text-zinc-400 sm:text-[10px]">
                  {t('感谢游玩《何以美好》', 'Thank you for playing HOW AETHEREAL WORKS')}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Centered Play Button only (hidden while playing; click again to pause) */}
        {!playing && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#F2C96B] bg-[#322318]/92 text-[#F7DF9C] shadow-[0_0_28px_rgba(242,201,107,0.5)] transition group-hover:scale-110 group-hover:bg-[#D97724] group-hover:text-white sm:h-20 sm:w-20">
              <Play className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" />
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
    </div>
  );
}
