/**
 * @module Audio/GothicAudioEngine
 * Continuous Vampiric & Dark Gothic Background Music Synthesizer + Combat/Item SFX Engine.
 * Composes a multi-layered dark baroque symphony in D Harmonic Minor (Cathedral Pipe Organ +
 * Haunting Harpsichord Arpeggios + Deep Crypt Bass Pedal) that plays continuously across
 * menus and gameplay once unlocked by any user interaction.
 */

export class GothicAudioEngine {
  private static ctx: AudioContext | null = null;
  private static isMuted = false;
  private static musicInterval: number | null = null;
  private static isMusicPlaying = false;
  private static stepIndex = 0;
  private static audioFailed = false;
  private static unlockListenerBound = false;

  // 32-step Vampiric Baroque Harpsichord Melody in D Harmonic Minor (D, E, F, G, A, Bb, C#)
  private static readonly VAMPIRIC_MELODY = [
    // Phrase I: Nocturne of the Blood Moon
    293.66, 349.23, 440.0, 587.33, 523.25, 466.16, 440.0, 349.23,
    277.18, 329.63, 440.0, 554.37, 440.0, 329.63, 293.66, 220.0,
    // Phrase II: Cathedral of Shadows
    233.08, 293.66, 349.23, 466.16, 440.0, 349.23, 329.63, 261.63,
    277.18, 349.23, 440.0, 554.37, 587.33, 440.0, 349.23, 293.66,
  ];

  // Sustained Gothic Pipe Organ Dyads (played every 4 steps)
  private static readonly ORGAN_CHORDS: [number, number][] = [
    [146.83, 220.0],  // Dm (D3 + A3)
    [146.83, 233.08], // Dm6/Bb (D3 + Bb3)
    [138.59, 220.0],  // A7/C# (C#3 + A3)
    [146.83, 174.61], // Dm (D3 + F3)
    [116.54, 174.61], // BbMaj (Bb2 + F3)
    [110.0, 164.81],  // A5 (A2 + E3)
    [138.59, 196.0],  // C#dim7 (C#3 + G3)
    [146.83, 220.0],  // Dm (D3 + A3)
  ];

  // Deep Crypt Bass Pedal (played every 4 steps)
  private static readonly BASS_PEDAL = [
    73.42, 73.42, 69.3, 73.42,
    58.27, 55.0, 69.3, 73.42,
  ];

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
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch {
        this.audioFailed = true;
        this.ctx = null;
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
      this.startGothicTheme();
    }
  }

  public static getMuted(): boolean {
    return this.isMuted;
  }

  public static startGothicTheme(): void {
    if (this.isMuted || this.isMusicPlaying) return;
    this.bindGestureUnlock();

    this.isMusicPlaying = true;

    this.musicInterval = window.setInterval(() => {
      if (this.isMuted || !this.isMusicPlaying) return;
      const audioCtx = this.getRunningContext();
      if (!audioCtx) return;

      try {
        const now = audioCtx.currentTime;
        const step = this.stepIndex % this.VAMPIRIC_MELODY.length;
        const noteFreq = this.VAMPIRIC_MELODY[step];

        // 1. Dark Harpsichord / Gothic Pluck Arpeggio
        const pluckOsc = audioCtx.createOscillator();
        const pluckGain = audioCtx.createGain();
        const pluckFilter = audioCtx.createBiquadFilter();

        pluckOsc.type = 'sawtooth';
        pluckOsc.frequency.setValueAtTime(noteFreq, now);

        pluckFilter.type = 'lowpass';
        pluckFilter.frequency.setValueAtTime(1350, now);
        pluckFilter.frequency.exponentialRampToValueAtTime(310, now + 0.32);

        pluckGain.gain.setValueAtTime(0.001, now);
        pluckGain.gain.linearRampToValueAtTime(0.028, now + 0.012);
        pluckGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

        pluckOsc.connect(pluckFilter);
        pluckFilter.connect(pluckGain);
        pluckGain.connect(audioCtx.destination);

        pluckOsc.start(now);
        pluckOsc.stop(now + 0.38);

        // 2. Cathedral Pipe Organ Pad & Deep Crypt Bass every 4 steps
        if (step % 4 === 0) {
          const chordIdx = Math.floor(step / 4) % this.ORGAN_CHORDS.length;
          const [organLow, organHigh] = this.ORGAN_CHORDS[chordIdx];

          for (const freq of [organLow, organHigh]) {
            const organOsc = audioCtx.createOscillator();
            const organGain = audioCtx.createGain();
            const organFilter = audioCtx.createBiquadFilter();

            organOsc.type = 'triangle';
            organOsc.frequency.setValueAtTime(freq, now);

            organFilter.type = 'lowpass';
            organFilter.frequency.setValueAtTime(620, now);

            organGain.gain.setValueAtTime(0.001, now);
            organGain.gain.linearRampToValueAtTime(0.024, now + 0.18);
            organGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

            organOsc.connect(organFilter);
            organFilter.connect(organGain);
            organGain.connect(audioCtx.destination);

            organOsc.start(now);
            organOsc.stop(now + 1.38);
          }

          // Deep Bass Pedal
          const bassFreq = this.BASS_PEDAL[chordIdx % this.BASS_PEDAL.length];
          const bassOsc = audioCtx.createOscillator();
          const bassGain = audioCtx.createGain();
          const bassFilter = audioCtx.createBiquadFilter();

          bassOsc.type = 'sine';
          bassOsc.frequency.setValueAtTime(bassFreq, now);

          bassFilter.type = 'lowpass';
          bassFilter.frequency.setValueAtTime(190, now);

          bassGain.gain.setValueAtTime(0.001, now);
          bassGain.gain.linearRampToValueAtTime(0.055, now + 0.09);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

          bassOsc.connect(bassFilter);
          bassFilter.connect(bassGain);
          bassGain.connect(audioCtx.destination);

          bassOsc.start(now);
          bassOsc.stop(now + 1.4);
        }

        this.stepIndex += 1;
      } catch {
        // Ignore transient audio device errors
      }
    }, 320);
  }

  public static stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public static playSwordSlash(): void {
    this.playTone('sawtooth', 520, 115, 0.14, 0.08);
  }

  public static playWhipCrack(): void {
    this.playTone('square', 880, 190, 0.11, 0.085);
  }

  public static playArcaneCast(): void {
    this.playTone('sine', 340, 680, 0.18, 0.075);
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
    this.playTone('square', isKill ? 240 : 180, isKill ? 48 : 72, isKill ? 0.28 : 0.14, 0.09);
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
      // Metallic chain snap + ascending gothic rune resonance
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
      // Heavy stone & wrought-iron cathedral portal grinding open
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

      // Subtle iron hinge creak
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
      // Noble Dark-Baroque Triumph Fanfare (D minor -> D major Picardy Third resolution)
      const notes = [
        { f: 293.66, t: 0.0, d: 0.22 },
        { f: 349.23, t: 0.16, d: 0.22 },
        { f: 440.0, t: 0.32, d: 0.26 },
        { f: 587.33, t: 0.52, d: 0.95 },
        { f: 739.99, t: 0.54, d: 0.95 }, // F#5 noble Picardy resolution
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
      // Low cathedral brass horn + guttural dark resonance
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
      // Dramatic umbral collapse rumble
      this.playTone('sawtooth', 120, 34, 0.85, 0.09);
      // Majestic cathedral resolution chord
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
