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

/** MIDI 音高转频率 */
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface TrackScore {
  bpm: number;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  filterCutoff: number;
  leadNotes: (number | null)[]; // 8分/4分音符序列
  bassNotes: (number | null)[]; // 与 leadNotes 等长
}

/** 6 首维多利亚室内乐风格原创旋律乐谱（Web Audio API 温暖滤波合成） */
const TRACK_SCORES: Record<BgmMood, TrackScore> = {
  // 1. 气势如虹（奋进）：C大调明快号角与弦乐行进
  TRIUMPHANT: {
    bpm: 126,
    leadWave: 'triangle',
    bassWave: 'sine',
    filterCutoff: 2400,
    leadNotes: [
      72, 76, 79, 84, 83, 79, 76, 79,
      77, 81, 84, 86, 84, 79, 76, null,
      74, 77, 81, 86, 84, 83, 79, 76,
      79, 83, 86, 88, 84, null, 79, null,
    ],
    bassNotes: [
      48, 55, 60, 55, 48, 55, 60, 55,
      53, 60, 65, 60, 48, 55, 60, 55,
      50, 57, 62, 57, 55, 62, 67, 62,
      55, 59, 62, 59, 48, 55, 60, 48,
    ],
  },
  // 2. 一切正常 1（优雅圆舞曲）：F大调 3/4 沙龙八音盒
  ELEGANT_1: {
    bpm: 102,
    leadWave: 'sine',
    bassWave: 'triangle',
    filterCutoff: 1900,
    leadNotes: [
      69, null, 72, 77, null, 76, 74, null, 72, 69, null, null,
      70, null, 74, 79, null, 77, 76, null, 74, 72, null, null,
      77, null, 76, 74, null, 72, 70, null, 69, 67, null, null,
      69, null, 72, 74, null, 76, 77, null, null, 72, null, null,
    ],
    bassNotes: [
      53, 60, 65, 53, 60, 65, 50, 57, 62, 50, 57, 62,
      46, 53, 58, 46, 53, 58, 48, 55, 60, 48, 55, 60,
      53, 60, 65, 57, 64, 69, 46, 53, 58, 48, 55, 60,
      50, 57, 62, 48, 55, 60, 53, 60, 65, 53, null, null,
    ],
  },
  // 3. 一切正常 2（优雅午后茶室）：D大调轻盈羽管键琴感分解和弦
  ELEGANT_2: {
    bpm: 96,
    leadWave: 'triangle',
    bassWave: 'sine',
    filterCutoff: 1800,
    leadNotes: [
      74, 78, 81, 78, 76, 78, 74, null,
      71, 74, 79, 78, 76, null, 73, null,
      74, 76, 78, 81, 83, 81, 78, 76,
      74, 73, 71, 73, 74, null, null, null,
    ],
    bassNotes: [
      50, 57, 62, 57, 45, 52, 57, 52,
      47, 54, 59, 54, 49, 57, 61, 57,
      50, 57, 62, 57, 55, 62, 67, 62,
      50, 57, 55, 57, 50, 57, 62, null,
    ],
  },
  // 4. 合规或内部出问题（紧张）：D小调紧迫拨弦钟摆感
  TENSE: {
    bpm: 132,
    leadWave: 'sawtooth',
    bassWave: 'triangle',
    filterCutoff: 1150,
    leadNotes: [
      62, null, 65, 69, 70, null, 69, 65,
      62, null, 68, 69, 67, null, 65, 64,
      62, 65, 69, 70, 74, null, 73, null,
      70, 69, 67, 65, 64, null, 61, null,
    ],
    bassNotes: [
      38, 45, 38, 45, 38, 45, 41, 45,
      38, 45, 38, 45, 39, 46, 37, 45,
      38, 45, 41, 45, 46, 50, 45, 49,
      43, 46, 41, 45, 40, 45, 37, 45,
    ],
  },
  // 5. 士气低落（哀伤）：A小调缓板钢琴雨夜独白
  MELANCHOLY: {
    bpm: 72,
    leadWave: 'sine',
    bassWave: 'sine',
    filterCutoff: 1400,
    leadNotes: [
      69, null, 72, null, 71, null, 69, 67,
      64, null, null, null, 67, null, 64, null,
      65, null, 69, null, 67, null, 64, 62,
      64, null, null, null, 60, null, null, null,
    ],
    bassNotes: [
      45, 52, 57, null, 43, 50, 55, null,
      41, 48, 53, null, 40, 47, 52, null,
      41, 48, 53, null, 43, 50, 55, null,
      45, 52, 57, null, 45, 52, null, null,
    ],
  },
  // 6. 经营负债（阴森）：C#减和弦与低频长音压迫感
  EERIE: {
    bpm: 66,
    leadWave: 'sine',
    bassWave: 'sawtooth',
    filterCutoff: 780,
    leadNotes: [
      61, null, null, 64, 67, null, null, 66,
      61, null, 60, null, null, null, 58, null,
      61, null, 67, null, 70, null, 67, 64,
      61, null, null, 60, 55, null, null, null,
    ],
    bassNotes: [
      37, null, null, null, 43, null, null, null,
      36, null, null, null, 37, null, null, null,
      37, null, null, null, 42, null, null, null,
      36, null, null, null, 31, null, null, null,
    ],
  },
};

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
  private stepIndex = 0;
  private timerId: number | null = null;
  private customAudioEl: HTMLAudioElement | null = null;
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

  /** 在用户首次点击页面时唤醒音频上下文并启动 BGM */
  public unlockAndStart() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.prefs.bgmEnabled && this.timerId === null && !this.customAudioEl) {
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
    if (this.currentMood === mood && (this.timerId !== null || !this.prefs.bgmEnabled)) {
      return;
    }
    this.currentMood = mood;
    this.stepIndex = 0;
    if (this.prefs.bgmEnabled) {
      this.stopLoop();
      this.startLoop();
    }
    this.notify();
  }

  private stopLoop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl = null;
    }
  }

  private startLoop() {
    this.stopLoop();
    if (!this.prefs.bgmEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const score = TRACK_SCORES[this.currentMood];
    const stepMs = Math.round((60 / score.bpm / 2) * 1000); // 八分音符步长

    const playStep = () => {
      if (!this.prefs.bgmEnabled || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const now = this.ctx.currentTime;
      const idx = this.stepIndex % score.leadNotes.length;
      const leadMidi = score.leadNotes[idx];
      const bassMidi = score.bassNotes[idx];
      const dur = (stepMs / 1000) * 1.45;
      const masterGain = this.prefs.volume * 0.14;

      if (leadMidi !== null) {
        this.scheduleNote(
          midiToFreq(leadMidi),
          score.leadWave,
          now,
          dur,
          masterGain,
          score.filterCutoff,
        );
      }
      if (bassMidi !== null) {
        this.scheduleNote(
          midiToFreq(bassMidi),
          score.bassWave,
          now,
          dur * 1.25,
          masterGain * 0.72,
          Math.min(900, score.filterCutoff * 0.65),
        );
      }
      this.stepIndex++;
    };

    playStep();
    this.timerId = window.setInterval(playStep, stepMs);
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
