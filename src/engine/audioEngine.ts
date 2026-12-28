import type { GameState } from '../types/game';

export type BgmMood =
  | 'TRIUMPHANT' // 气势如虹（奋进）
  | 'ELEGANT_1' // 一切正常 1（优雅圆舞曲）
  | 'ELEGANT_2' // 一切正常 2（优雅午后沙龙）
  | 'TENSE' // 合规或内部出问题（紧张）
  | 'MELANCHOLY' // 士气低落（哀伤）
  | 'EERIE'; // 经营负债（阴森）

export type SfxKind =
  | 'click'
  | 'flip'
  | 'stamp'
  | 'coin'
  | 'alert'
  | 'celebrate'
  | 'tab';

export const BGM_MOOD_META: Record<
  BgmMood,
  { label: string; subtitle: string; color: string }
> = {
  TRIUMPHANT: { label: '奋进进行曲', subtitle: '气势如虹', color: '#C59449' },
  ELEGANT_1: { label: '维多利亚圆舞曲', subtitle: '从容优雅', color: '#4F7768' },
  ELEGANT_2: { label: '琥珀茶室小夜曲', subtitle: '平和悠扬', color: '#5A768C' },
  TENSE: { label: '审计警钟奏鸣', subtitle: '风控紧张', color: '#B45309' },
  MELANCHOLY: { label: '微雨茶水间', subtitle: '士气低落', color: '#6E5A7A' },
  EERIE: { label: '赤字暗影低吟', subtitle: '经营负债', color: '#991B1B' },
};

const STORAGE_KEY = 'how_aethereal_audio_prefs_v1';
const BGM_AUDIO_SRC = '/audio/BGM1.mp3';

export interface AudioPrefs {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  volume: number; // 0.0 - 1.0
}

function loadPrefs(): AudioPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
      return {
        bgmEnabled: parsed.bgmEnabled ?? true,
        sfxEnabled: parsed.sfxEnabled ?? true,
        volume: typeof parsed.volume === 'number' ? parsed.volume : 0.45,
      };
    }
  } catch {
    // ignore
  }
  return { bgmEnabled: true, sfxEnabled: true, volume: 0.45 };
}

function savePrefs(prefs: AudioPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

/** 根据当前公司经营状态自动选择最贴合的 BGM 情景 */
export function selectMoodForState(state: GameState | null): BgmMood {
  if (!state) return 'ELEGANT_1';

  // 1. 经营负债（最优先触发阴森配乐）
  if (state.metrics.cash < 0 || state.negativeCashStreak > 0 || state.ending === 'BANKRUPT') {
    return 'EERIE';
  }
  // 2. 合规或内部考核出问题（紧张配乐）
  if (
    state.metrics.compliance < 55 ||
    state.metrics.kpi < 55 ||
    state.auditRisks.length >= 3 ||
    state.ending === 'AUDIT_MELTDOWN' ||
    state.ending === 'KPI_DISMISSED'
  ) {
    return 'TENSE';
  }
  // 3. 士气低落（哀伤配乐）
  if (state.metrics.morale < 45) {
    return 'MELANCHOLY';
  }
  // 4. 气势如虹（奋进配乐）
  if (
    (state.ending &&
      !['BANKRUPT', 'KPI_DISMISSED', 'AUDIT_MELTDOWN'].includes(state.ending)) ||
    (state.metrics.cash >= 260 &&
      state.metrics.morale >= 75 &&
      state.metrics.kpi >= 72) ||
    state.companyScaleTier === 3
  ) {
    return 'TRIUMPHANT';
  }
  // 5. 一切正常：两首优雅曲目随回合轮播
  return state.turn % 2 === 1 ? 'ELEGANT_1' : 'ELEGANT_2';
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private prefs: AudioPrefs = loadPrefs();
  private currentMood: BgmMood = 'ELEGANT_1';
  private customAudioEl: HTMLAudioElement | null = null;
  private visibilityBound = false;
  private listeners = new Set<() => void>();

  public getPrefs(): AudioPrefs {
    return { ...this.prefs };
  }

  public getCurrentMood(): BgmMood {
    return this.currentMood;
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.customAudioEl) {
      const audio = new Audio(BGM_AUDIO_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.prefs.volume * 0.65;
      this.customAudioEl = audio;
    }
    if (!this.visibilityBound && typeof document !== 'undefined') {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (this.customAudioEl && !this.customAudioEl.paused) {
            this.customAudioEl.pause();
          }
        } else if (this.prefs.bgmEnabled) {
          this.startLoop();
        }
      });
    }
    return this.customAudioEl;
  }

  /** 在用户首次点击页面时唤醒音频上下文并启动 BGM1.mp3 循环播放 */
  public unlockAndStart() {
    this.ensureContext();
    if (this.prefs.bgmEnabled) {
      this.startLoop();
    }
  }

  public setBgmEnabled(enabled: boolean) {
    this.prefs.bgmEnabled = enabled;
    savePrefs(this.prefs);
    if (!enabled) {
      this.stopLoop();
    } else {
      this.ensureContext();
      this.startLoop();
    }
    this.notify();
  }

  public setSfxEnabled(enabled: boolean) {
    this.prefs.sfxEnabled = enabled;
    savePrefs(this.prefs);
    this.notify();
  }

  public setVolume(vol: number) {
    this.prefs.volume = Math.max(0.05, Math.min(1, vol));
    savePrefs(this.prefs);
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.prefs.volume * 0.65;
    }
    this.notify();
  }

  public setMood(mood: BgmMood) {
    if (this.currentMood === mood) return;
    this.currentMood = mood;
    // 单曲 BGM1.mp3 全程无缝循环，不因状态切换而打断或重头播放
    this.notify();
  }

  private stopLoop() {
    if (this.customAudioEl && !this.customAudioEl.paused) {
      this.customAudioEl.pause();
    }
  }

  private startLoop() {
    if (!this.prefs.bgmEnabled) return;
    const audio = this.ensureBgmAudio();
    if (!audio) return;
    audio.volume = this.prefs.volume * 0.65;
    if (audio.paused) {
      audio.play().catch(() => {
        // 浏览器尚未解锁手势时忽略报错，待首次点击 unlockAndStart() 起播
      });
    }
  }

  private scheduleNote(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peakGain: number,
    cutoff: number,
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  /** 清脆温润的桌游/手账交互音效 */
  public playSfx(kind: SfxKind) {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.prefs.volume * 0.22;

    switch (kind) {
      case 'click':
        this.scheduleNote(520, 'triangle', now, 0.06, vol * 0.7, 1800);
        break;
      case 'tab':
        this.scheduleNote(440, 'sine', now, 0.07, vol * 0.65, 1600);
        this.scheduleNote(587, 'sine', now + 0.035, 0.08, vol * 0.5, 1600);
        break;
      case 'flip':
        this.scheduleNote(320, 'triangle', now, 0.06, vol * 0.7, 1500);
        this.scheduleNote(540, 'triangle', now + 0.05, 0.09, vol * 0.75, 2200);
        break;
      case 'stamp':
        this.scheduleNote(140, 'triangle', now, 0.14, vol * 1.1, 600);
        this.scheduleNote(92, 'sine', now + 0.02, 0.16, vol * 0.9, 400);
        break;
      case 'coin':
        this.scheduleNote(880, 'sine', now, 0.1, vol * 0.75, 3200);
        this.scheduleNote(1174, 'sine', now + 0.07, 0.18, vol * 0.85, 3600);
        break;
      case 'alert':
        this.scheduleNote(330, 'sawtooth', now, 0.14, vol * 0.6, 1100);
        this.scheduleNote(293, 'sawtooth', now + 0.13, 0.22, vol * 0.6, 950);
        break;
      case 'celebrate':
        [523, 659, 784, 1046].forEach((freq, i) => {
          this.scheduleNote(freq, 'triangle', now + i * 0.09, 0.28, vol * 0.85, 2800);
        });
        break;
    }
  }
}

export const audioEngine = new AudioEngine();
