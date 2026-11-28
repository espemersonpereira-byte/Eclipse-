/**
 * @module Audio/GothicAudioEngine
 * Six-Identity Procedural Gothic Soundtrack Synthesizer + Impactful Combat/World SFX Engine.
 *
 * Six distinct procedural dark-fantasy musical themes with automatic region switching:
 * 1. `menu`       — Requiem of Valtherion (D Harmonic Minor · Pipe Organ + Crystal Bells · ~71 BPM)
 * 2. `floresta`   — Nocturne of the Crow Woods (E Aeolian · Lute/Flute + Mist Pad + Drum · ~97 BPM)
 * 3. `castelo`    — Bloodline Sonata (D Harmonic Minor · Baroque Harpsichord + Organ Drive · ~122 BPM)
 * 4. `catacumbas` — Ossuary Lament (C# Phrygian · Hollow Crypt Bells + Sub-Drone · ~83 BPM)
 * 5. `torre`      — Clockwork Toccata (A Minor · Staccato Brass/Clavinet + Tick-Tock · ~136 BPM)
 * 6. `final`      — Symphony of the Black Sun (G Harmonic Minor · Choir Pad + Timpani · ~140 BPM)
 */

import type { EnvironmentBiome } from '../world/WorldRegistry';

export type MusicThemeId =
  | 'menu'
  | 'floresta'
  | 'castelo'
  | 'catacumbas'
  | 'torre'
  | 'final';

interface ThemeComposition {
  stepMs: number;
  melody: number[];
  counterMelody?: number[];
  chords: [number, number, number?][];
  bassPedal: number[];
  leadWave: OscillatorType;
  leadCutoffStart: number;
  leadCutoffEnd: number;
  leadDuration: number;
  leadGain: number;
  padWave: OscillatorType;
  padCutoff: number;
  padGain: number;
  bassGain: number;
  percussion: 'none' | 'forest_pulse' | 'castle_beat' | 'crypt_drip' | 'clockwork' | 'timpani';
}

const THEME_COMPOSITIONS: Record<MusicThemeId, ThemeComposition> = {
  // 1. MENU — Solemn Cathedral Requiem in D Harmonic Minor
  menu: {
    stepMs: 410,
    melody: [
      293.66, 0, 349.23, 440.0, 587.33, 0, 554.37, 440.0,
      466.16, 440.0, 349.23, 0, 329.63, 277.18, 293.66, 0,
      293.66, 349.23, 440.0, 523.25, 466.16, 0, 440.0, 349.23,
      329.63, 0, 277.18, 329.63, 293.66, 0, 220.0, 0,
    ],
    counterMelody: [
      587.33, 0, 0, 0, 698.46, 0, 0, 0,
      587.33, 0, 0, 0, 554.37, 0, 0, 0,
      466.16, 0, 0, 0, 523.25, 0, 0, 0,
      440.0, 0, 0, 0, 587.33, 0, 0, 0,
    ],
    chords: [
      [146.83, 220.0, 293.66],
      [146.83, 233.08, 349.23],
      [138.59, 220.0, 329.63],
      [146.83, 174.61, 293.66],
      [116.54, 174.61, 293.66],
      [130.81, 196.0, 261.63],
      [110.0, 164.81, 277.18],
      [146.83, 220.0, 293.66],
    ],
    bassPedal: [73.42, 73.42, 69.3, 73.42, 58.27, 65.41, 55.0, 73.42],
    leadWave: 'triangle',
    leadCutoffStart: 1550,
    leadCutoffEnd: 420,
    leadDuration: 0.62,
    leadGain: 0.028,
    padWave: 'triangle',
    padCutoff: 580,
    padGain: 0.022,
    bassGain: 0.052,
    percussion: 'none',
  },

  // 2. FLORESTA — Haunting Nocturnal Ballad in E Aeolian / Phrygian
  floresta: {
    stepMs: 300,
    melody: [
      329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 349.23, 329.63,
      293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 246.94, 0,
      329.63, 440.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0,
      349.23, 392.0, 329.63, 293.66, 246.94, 293.66, 329.63, 0,
    ],
    counterMelody: [
      659.25, 0, 0, 493.88, 0, 0, 523.25, 0,
      587.33, 0, 0, 440.0, 0, 0, 493.88, 0,
      659.25, 0, 0, 783.99, 0, 0, 659.25, 0,
      523.25, 0, 0, 493.88, 0, 0, 329.63, 0,
    ],
    chords: [
      [164.81, 246.94, 329.63],
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
      [123.47, 196.0, 246.94],
      [164.81, 246.94, 329.63],
      [174.61, 261.63, 349.23],
      [146.83, 220.0, 293.66],
      [164.81, 246.94, 329.63],
    ],
    bassPedal: [82.41, 65.41, 73.42, 61.74, 82.41, 87.31, 73.42, 82.41],
    leadWave: 'sine',
    leadCutoffStart: 1200,
    leadCutoffEnd: 460,
    leadDuration: 0.42,
    leadGain: 0.032,
    padWave: 'sine',
    padCutoff: 490,
    padGain: 0.02,
    bassGain: 0.048,
    percussion: 'forest_pulse',
  },

  // 3. CASTELO — Energetic Baroque Harpsichord & Cathedral Organ in D Harmonic Minor
  castelo: {
    stepMs: 245,
    melody: [
      293.66, 349.23, 440.0, 587.33, 523.25, 466.16, 440.0, 349.23,
      277.18, 329.63, 440.0, 554.37, 440.0, 329.63, 293.66, 220.0,
      233.08, 293.66, 349.23, 466.16, 440.0, 349.23, 329.63, 261.63,
      277.18, 349.23, 440.0, 554.37, 587.33, 440.0, 349.23, 293.66,
    ],
    chords: [
      [146.83, 220.0, 293.66],
      [146.83, 233.08, 349.23],
      [138.59, 220.0, 329.63],
      [146.83, 174.61, 293.66],
      [116.54, 174.61, 293.66],
      [110.0, 164.81, 261.63],
      [138.59, 196.0, 277.18],
      [146.83, 220.0, 293.66],
    ],
    bassPedal: [73.42, 73.42, 69.3, 73.42, 58.27, 55.0, 69.3, 73.42],
    leadWave: 'sawtooth',
    leadCutoffStart: 1650,
    leadCutoffEnd: 340,
    leadDuration: 0.28,
    leadGain: 0.027,
    padWave: 'triangle',
    padCutoff: 650,
    padGain: 0.022,
    bassGain: 0.055,
    percussion: 'castle_beat',
  },

  // 4. CATACUMBAS — Eerie Underground Ossuary Dirge in C# Phrygian
  catacumbas: {
    stepMs: 355,
    melody: [
      277.18, 0, 293.66, 277.18, 246.94, 0, 207.65, 0,
      293.66, 329.63, 369.99, 0, 329.63, 293.66, 277.18, 0,
      207.65, 246.94, 277.18, 0, 293.66, 277.18, 246.94, 207.65,
      185.0, 0, 207.65, 246.94, 277.18, 0, 0, 0,
    ],
    counterMelody: [
      554.37, 0, 0, 0, 0, 587.33, 0, 0,
      0, 0, 659.25, 0, 0, 0, 554.37, 0,
      0, 493.88, 0, 0, 0, 0, 415.3, 0,
      0, 0, 0, 587.33, 554.37, 0, 0, 0,
    ],
    chords: [
      [138.59, 207.65],
      [146.83, 220.0],
      [123.47, 185.0],
      [138.59, 207.65],
      [103.83, 164.81],
      [110.0, 164.81],
      [123.47, 185.0],
      [138.59, 207.65],
    ],
    bassPedal: [69.3, 73.42, 61.74, 69.3, 51.91, 55.0, 61.74, 69.3],
    leadWave: 'triangle',
    leadCutoffStart: 980,
    leadCutoffEnd: 260,
    leadDuration: 0.54,
    leadGain: 0.028,
    padWave: 'sine',
    padCutoff: 410,
    padGain: 0.024,
    bassGain: 0.058,
    percussion: 'crypt_drip',
  },

  // 5. TORRE — Relentless Clockwork Toccata in A Minor (Staccato + Tick-Tock)
  torre: {
    stepMs: 215,
    melody: [
      440.0, 329.63, 523.25, 329.63, 493.88, 329.63, 440.0, 329.63,
      392.0, 293.66, 493.88, 293.66, 440.0, 293.66, 392.0, 293.66,
      349.23, 261.63, 440.0, 261.63, 392.0, 261.63, 349.23, 261.63,
      329.63, 246.94, 415.3, 493.88, 659.25, 493.88, 415.3, 329.63,
    ],
    chords: [
      [110.0, 164.81, 220.0],
      [110.0, 164.81, 261.63],
      [98.0, 146.83, 196.0],
      [98.0, 146.83, 246.94],
      [87.31, 130.81, 174.61],
      [87.31, 130.81, 220.0],
      [82.41, 123.47, 207.65],
      [82.41, 164.81, 246.94],
    ],
    bassPedal: [55.0, 55.0, 49.0, 49.0, 43.65, 43.65, 41.2, 82.41],
    leadWave: 'square',
    leadCutoffStart: 1500,
    leadCutoffEnd: 380,
    leadDuration: 0.17,
    leadGain: 0.02,
    padWave: 'sawtooth',
    padCutoff: 520,
    padGain: 0.015,
    bassGain: 0.052,
    percussion: 'clockwork',
  },

  // 6. FINAL — Apocalyptic Eclipse Symphony in G Harmonic Minor
  final: {
    stepMs: 210,
    melody: [
      392.0, 466.16, 587.33, 622.25, 587.33, 466.16, 392.0, 369.99,
      392.0, 466.16, 587.33, 739.99, 783.99, 622.25, 587.33, 466.16,
      523.25, 622.25, 783.99, 698.46, 622.25, 587.33, 523.25, 466.16,
      440.0, 587.33, 739.99, 587.33, 783.99, 739.99, 587.33, 392.0,
    ],
    counterMelody: [
      196.0, 0, 293.66, 0, 311.13, 0, 293.66, 0,
      196.0, 0, 369.99, 0, 392.0, 0, 293.66, 0,
      261.63, 0, 311.13, 0, 392.0, 0, 311.13, 0,
      220.0, 0, 293.66, 0, 369.99, 0, 392.0, 0,
    ],
    chords: [
      [196.0, 233.08, 293.66],
      [155.56, 233.08, 311.13],
      [185.0, 220.0, 293.66],
      [196.0, 233.08, 392.0],
      [130.81, 196.0, 261.63],
      [155.56, 196.0, 311.13],
      [146.83, 220.0, 293.66],
      [185.0, 293.66, 369.99],
    ],
    bassPedal: [98.0, 77.78, 92.5, 98.0, 65.41, 77.78, 73.42, 92.5],
    leadWave: 'sawtooth',
    leadCutoffStart: 1950,
    leadCutoffEnd: 460,
    leadDuration: 0.26,
    leadGain: 0.028,
    padWave: 'sawtooth',
    padCutoff: 620,
    padGain: 0.018,
    bassGain: 0.06,
    percussion: 'timpani',
  },
};

export class GothicAudioEngine {
  private static ctx: AudioContext | null = null;
  private static musicBus: GainNode | null = null;
  private static isMuted = false;
  private static musicInterval: number | null = null;
  private static isMusicPlaying = false;
  private static activeTheme: MusicThemeId = 'menu';
  private static stepIndex = 0;
  private static audioFailed = false;
  private static unlockListenerBound = false;

  private static bindGestureUnlock(): void {
    if (this.unlockListenerBound || typeof window === 'undefined') return;
    this.unlockListenerBound = true;

    const unlock = () => {
      if (this.audioFailed) return;
      try {
        if (!this.ctx) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
            this.musicBus = this.ctx.createGain();
            this.musicBus.gain.setValueAtTime(1, this.ctx.currentTime);
            this.musicBus.connect(this.ctx.destination);
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch {
        this.audioFailed = true;
        this.ctx = null;
        this.musicBus = null;
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private static getRunningContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.audioFailed) return null;
    this.bindGestureUnlock();
    if (!this.ctx || this.ctx.state !== 'running') {
      return null;
    }
    if (!this.musicBus) {
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.setValueAtTime(1, this.ctx.currentTime);
      this.musicBus.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private static playTone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    peakGain: number,
    useLinearRamp = false
  ): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      if (useLinearRamp) {
        osc.frequency.linearRampToValueAtTime(endFreq, now + durationSec);
      } else {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), now + durationSec);
      }

      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec + 0.01);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore transient audio device errors
    }
  }

  public static setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.stopMusic();
    } else {
      this.startThemeLoop(this.activeTheme);
    }
  }

  public static getMuted(): boolean {
    return this.isMuted;
  }

  public static getActiveTheme(): MusicThemeId {
    return this.activeTheme;
  }

  /**
   * Maps any stage biome + stage number to its dedicated procedural musical identity.
   */
  public static getThemeForBiome(
    biome: EnvironmentBiome,
    stageNumber?: number
  ): MusicThemeId {
    if (stageNumber !== undefined && stageNumber >= 43) {
      return 'final';
    }
    switch (biome) {
      case 'crow_forest':
      case 'ashen_swamp':
        return 'floresta';
      case 'outer_gates':
      case 'castle_nave':
      case 'blood_gardens':
        return 'castelo';
      case 'obsidian_catacombs':
      case 'abyssal_dungeons':
      case 'frozen_peaks':
        return 'catacumbas';
      case 'clockwork_tower':
        return 'torre';
      case 'throne_halls':
      case 'eclipse_spire':
        return 'final';
      default:
        return 'castelo';
    }
  }

  /**
   * Automatically switches soundtrack when entering a different region with a smooth gain transition.
   */
  public static setMusicForBiome(biome: EnvironmentBiome, stageNumber?: number): void {
    const nextTheme = this.getThemeForBiome(biome, stageNumber);
    this.setMusicTheme(nextTheme);
  }

  public static setMusicTheme(theme: MusicThemeId): void {
    const isSame = this.activeTheme === theme;
    this.activeTheme = theme;

    if (this.isMuted) {
      return;
    }

    if (isSame && this.isMusicPlaying) {
      return;
    }

    // Smoothly dip the music bus briefly when changing regional themes
    if (this.ctx && this.musicBus && this.ctx.state === 'running') {
      const now = this.ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, now);
      this.musicBus.gain.linearRampToValueAtTime(0.18, now + 0.14);
      this.musicBus.gain.linearRampToValueAtTime(1.0, now + 0.42);
    }

    this.stopMusic();
    this.stepIndex = 0;
    this.startThemeLoop(theme);
  }

  public static startGothicTheme(): void {
    if (this.isMuted || this.isMusicPlaying) return;
    this.startThemeLoop(this.activeTheme);
  }

  private static startThemeLoop(theme: MusicThemeId): void {
    if (this.isMuted) return;
    this.bindGestureUnlock();

    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }

    const comp = THEME_COMPOSITIONS[theme];
    this.isMusicPlaying = true;

    this.musicInterval = window.setInterval(() => {
      if (this.isMuted || !this.isMusicPlaying) return;
      const audioCtx = this.getRunningContext();
      if (!audioCtx || !this.musicBus) return;

      try {
        const now = audioCtx.currentTime;
        const step = this.stepIndex % comp.melody.length;
        const noteFreq = comp.melody[step];

        // 1. Primary Lead Voice (Harpsichord / Lute / Bell / Clavinet / Strings)
        if (noteFreq > 0) {
          const leadOsc = audioCtx.createOscillator();
          const leadGain = audioCtx.createGain();
          const leadFilter = audioCtx.createBiquadFilter();

          leadOsc.type = comp.leadWave;
          leadOsc.frequency.setValueAtTime(noteFreq, now);

          leadFilter.type = 'lowpass';
          leadFilter.frequency.setValueAtTime(comp.leadCutoffStart, now);
          leadFilter.frequency.exponentialRampToValueAtTime(
            Math.max(120, comp.leadCutoffEnd),
            now + comp.leadDuration
          );

          leadGain.gain.setValueAtTime(0.0008, now);
          leadGain.gain.linearRampToValueAtTime(comp.leadGain, now + 0.015);
          leadGain.gain.exponentialRampToValueAtTime(0.0006, now + comp.leadDuration);

          leadOsc.connect(leadFilter);
          leadFilter.connect(leadGain);
          leadGain.connect(this.musicBus);

          leadOsc.start(now);
          leadOsc.stop(now + comp.leadDuration + 0.03);
        }

        // 2. Optional Counter-Melody / Bell Shimmer / Choir Counterpoint
        if (comp.counterMelody) {
          const counterFreq = comp.counterMelody[step];
          if (counterFreq > 0) {
            const cOsc = audioCtx.createOscillator();
            const cGain = audioCtx.createGain();
            cOsc.type = theme === 'final' ? 'triangle' : 'sine';
            cOsc.frequency.setValueAtTime(counterFreq, now);

            const dur = theme === 'menu' || theme === 'catacumbas' ? 0.85 : 0.36;
            cGain.gain.setValueAtTime(0.0006, now);
            cGain.gain.linearRampToValueAtTime(0.016, now + 0.025);
            cGain.gain.exponentialRampToValueAtTime(0.0005, now + dur);

            cOsc.connect(cGain);
            cGain.connect(this.musicBus);
            cOsc.start(now);
            cOsc.stop(now + dur + 0.03);
          }
        }

        // 3. Sustained Harmonic Organ / Choir / Forest Pad & Deep Bass Pedal every 4 steps
        if (step % 4 === 0) {
          const chordIdx = Math.floor(step / 4) % comp.chords.length;
          const chordFreqs = comp.chords[chordIdx];
          const chordDur = (comp.stepMs * 4) / 1000 + 0.14;

          for (const freq of chordFreqs) {
            if (!freq) continue;
            const padOsc = audioCtx.createOscillator();
            const padGain = audioCtx.createGain();
            const padFilter = audioCtx.createBiquadFilter();

            padOsc.type = comp.padWave;
            padOsc.frequency.setValueAtTime(freq, now);

            padFilter.type = 'lowpass';
            padFilter.frequency.setValueAtTime(comp.padCutoff, now);

            padGain.gain.setValueAtTime(0.0008, now);
            padGain.gain.linearRampToValueAtTime(comp.padGain, now + 0.14);
            padGain.gain.exponentialRampToValueAtTime(0.0008, now + chordDur);

            padOsc.connect(padFilter);
            padFilter.connect(padGain);
            padGain.connect(this.musicBus);

            padOsc.start(now);
            padOsc.stop(now + chordDur + 0.04);
          }

          // Deep Bass Pedal
          const bassFreq = comp.bassPedal[chordIdx % comp.bassPedal.length];
          const bassOsc = audioCtx.createOscillator();
          const bassGain = audioCtx.createGain();
          const bassFilter = audioCtx.createBiquadFilter();

          bassOsc.type = theme === 'torre' || theme === 'final' ? 'triangle' : 'sine';
          bassOsc.frequency.setValueAtTime(bassFreq, now);

          bassFilter.type = 'lowpass';
          bassFilter.frequency.setValueAtTime(210, now);

          bassGain.gain.setValueAtTime(0.0008, now);
          bassGain.gain.linearRampToValueAtTime(comp.bassGain, now + 0.06);
          bassGain.gain.exponentialRampToValueAtTime(0.0008, now + chordDur);

          bassOsc.connect(bassFilter);
          bassFilter.connect(bassGain);
          bassGain.connect(this.musicBus);

          bassOsc.start(now);
          bassOsc.stop(now + chordDur + 0.04);
        }

        // 4. Regional Rhythmic / Atmospheric Percussion Layer
        this.triggerThemePercussion(audioCtx, this.musicBus, comp.percussion, step, now);

        this.stepIndex += 1;
      } catch {
        // Ignore transient audio device errors
      }
    }, comp.stepMs);
  }

  private static triggerThemePercussion(
    ctx: AudioContext,
    bus: GainNode,
    kind: ThemeComposition['percussion'],
    step: number,
    now: number
  ): void {
    if (kind === 'none') return;

    if (kind === 'clockwork') {
      // Crisp alternating high/low mechanical escapement tick-tock every step
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const isAccent = step % 2 === 0;
      osc.frequency.setValueAtTime(isAccent ? 1480 : 1080, now);
      osc.frequency.exponentialRampToValueAtTime(isAccent ? 620 : 480, now + 0.032);
      gain.gain.setValueAtTime(isAccent ? 0.014 : 0.009, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.036);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.04);
      return;
    }

    if (kind === 'forest_pulse' && (step % 4 === 0 || step % 8 === 6)) {
      // Soft hollow nocturnal frame drum
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.16);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (kind === 'castle_beat' && step % 2 === 0) {
      // Subtle driving baroque low pulse on downbeats, muted click on offbeats
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const isDown = step % 4 === 0;
      osc.type = isDown ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isDown ? 105 : 240, now);
      osc.frequency.exponentialRampToValueAtTime(isDown ? 46 : 95, now + 0.09);
      gain.gain.setValueAtTime(isDown ? 0.03 : 0.011, now);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.1);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.11);
      return;
    }

    if (kind === 'crypt_drip' && (step % 8 === 3 || step % 16 === 11)) {
      // Subtle echoing subterranean resonance ping
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1120, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.11);
      gain.gain.setValueAtTime(0.009, now);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.13);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.14);
      return;
    }

    if (kind === 'timpani' && (step % 4 === 0 || step % 4 === 2 || step % 8 === 7)) {
      // Urgent boss/throne war timpani strike
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const accent = step % 4 === 0;
      osc.frequency.setValueAtTime(accent ? 132 : 98, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
      gain.gain.setValueAtTime(accent ? 0.042 : 0.024, now);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.18);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.19);
    }
  }

  public static stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public static playSwordSlash(): void {
    this.playTone('sawtooth', 540, 115, 0.14, 0.08);
    this.playTone('triangle', 980, 320, 0.09, 0.035);
  }

  public static playWhipCrack(): void {
    this.playTone('square', 920, 185, 0.11, 0.082);
  }

  public static playArcaneCast(): void {
    this.playTone('sine', 340, 720, 0.18, 0.075);
  }

  public static playThunderClap(): void {
    this.playTone('sawtooth', 92, 36, 0.55, 0.06);
  }

  public static playJump(): void {
    this.playTone('triangle', 155, 340, 0.12, 0.06);
  }

  public static playShadowDodge(): void {
    this.playTone('sine', 290, 75, 0.22, 0.09);
  }

  public static playEnemyHit(isKill = false): void {
    this.playTone(
      'square',
      isKill ? 240 : 180,
      isKill ? 48 : 72,
      isKill ? 0.28 : 0.14,
      0.09
    );
  }

  public static playPlayerHurt(): void {
    this.playTone('sawtooth', 140, 65, 0.24, 0.11, true);
  }

  public static playPotionDrink(): void {
    this.playTone('sine', 330, 660, 0.22, 0.085);
  }

  public static playWeaponEquip(): void {
    this.playTone('triangle', 420, 840, 0.16, 0.085);
  }

  public static playSanctuarySave(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const freqs = [293.66, 440.0, 698.46];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);

        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.08 + 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.0);
      });
    } catch {
      // Ignore transient audio device errors
    }
  }

  public static playDoorUnlock(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const snapOsc = ctx.createOscillator();
      const snapGain = ctx.createGain();
      snapOsc.type = 'sawtooth';
      snapOsc.frequency.setValueAtTime(520, now);
      snapOsc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      snapGain.gain.setValueAtTime(0.08, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      snapOsc.connect(snapGain);
      snapGain.connect(ctx.destination);
      snapOsc.start(now);
      snapOsc.stop(now + 0.17);

      const runes = [349.23, 440.0, 587.33, 880.0];
      runes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + 0.09 + idx * 0.075;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.68);
      });
    } catch {
      // Ignore transient audio errors
    }
  }

  public static playDoorOpen(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const rumble = ctx.createOscillator();
      const rumbleFilter = ctx.createBiquadFilter();
      const rumbleGain = ctx.createGain();
      rumble.type = 'sawtooth';
      rumble.frequency.setValueAtTime(76, now);
      rumble.frequency.linearRampToValueAtTime(48, now + 0.72);
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(210, now);
      rumbleGain.gain.setValueAtTime(0.001, now);
      rumbleGain.gain.linearRampToValueAtTime(0.095, now + 0.12);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      rumble.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      rumble.start(now);
      rumble.stop(now + 0.8);

      const creak = ctx.createOscillator();
      const creakGain = ctx.createGain();
      creak.type = 'triangle';
      creak.frequency.setValueAtTime(195, now + 0.1);
      creak.frequency.exponentialRampToValueAtTime(320, now + 0.52);
      creakGain.gain.setValueAtTime(0.001, now + 0.1);
      creakGain.gain.linearRampToValueAtTime(0.035, now + 0.2);
      creakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      creak.connect(creakGain);
      creakGain.connect(ctx.destination);
      creak.start(now + 0.1);
      creak.stop(now + 0.58);
    } catch {
      // Ignore transient audio errors
    }
  }

  public static playStageVictory(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [
        { f: 293.66, t: 0.0, d: 0.22 },
        { f: 349.23, t: 0.16, d: 0.22 },
        { f: 440.0, t: 0.32, d: 0.26 },
        { f: 587.33, t: 0.52, d: 0.95 },
        { f: 739.99, t: 0.54, d: 0.95 },
      ];
      notes.forEach(({ f, t, d }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + t);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now + t);
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(0.068, now + t + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + t + d);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t);
        osc.stop(now + t + d + 0.03);
      });
    } catch {
      // Ignore transient audio errors
    }
  }

  public static playEclipsePulse(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 1.25);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + 1.25);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.3);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.35);
    } catch {
      // Ignore transient audio errors
    }
  }

  public static playHeavyScytheSlash(): void {
    this.playTone('sawtooth', 260, 62, 0.24, 0.095);
    this.playTone('triangle', 420, 140, 0.16, 0.055);
  }

  public static playDaggerFlurry(): void {
    this.playTone('triangle', 1240, 480, 0.07, 0.065);
    window.setTimeout(() => {
      this.playTone('triangle', 1420, 560, 0.065, 0.055);
    }, 55);
  }

  public static playArmorClang(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const freqs = [980, 1480, 2120];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.13);
        gain.gain.setValueAtTime(0.032 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      });
    } catch {
      // Ignore transient audio errors
    }
  }

  public static playSpellCrimsonWave(): void {
    this.playTone('sawtooth', 220, 490, 0.26, 0.075);
    this.playTone('triangle', 587, 293, 0.28, 0.06);
  }

  public static playSpellSilverDaggers(): void {
    [0, 45, 90].forEach((delay, i) => {
      window.setTimeout(() => {
        this.playTone('triangle', 1100 + i * 160, 420, 0.09, 0.055);
      }, delay);
    });
  }

  public static playSpellAbyssalSpear(): void {
    this.playTone('sine', 280, 920, 0.28, 0.075);
    this.playTone('triangle', 165, 330, 0.34, 0.065);
  }

  public static playBossRoar(pitchScale = 1): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const freqs = [73.42 * pitchScale, 110.0 * pitchScale, 146.83 * pitchScale];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f * 1.08, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 1.15);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(160, now + 1.15);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.085 : 0.045, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.2);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.24);
      });
    } catch {
      // Ignore transient audio errors
    }
  }

  public static playBossDefeatFanfare(): void {
    if (this.isMuted) return;
    const ctx = this.getRunningContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      this.playTone('sawtooth', 120, 34, 0.85, 0.09);
      const chord = [
        { f: 146.83, t: 0.25, d: 1.3 },
        { f: 220.0, t: 0.35, d: 1.25 },
        { f: 293.66, t: 0.48, d: 1.2 },
        { f: 369.99, t: 0.62, d: 1.25 },
        { f: 587.33, t: 0.78, d: 1.35 },
      ];
      chord.forEach(({ f, t, d }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + t);
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(0.055, now + t + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + t + d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t);
        osc.stop(now + t + d + 0.04);
      });
    } catch {
      // Ignore transient audio errors
    }
  }
}
