/**
 * Opt-in act sounds (`CompanionHost sounds` or user `prefs.sounds`), synthesised
 * with Web Audio so the kit ships no audio files. Short, gentle tones.
 */

import type { OneShotAct } from '@ashrithhc/companion-core';

type Tone = { type: OscillatorType; from: number; to: number; ms: number; gain: number; delay?: number };

const SOUNDS: Partial<Record<OneShotAct, Tone[]>> = {
  // Elephant trumpet: bright rising-then-falling brass blare.
  trumpet: [
    { type: 'sawtooth', from: 320, to: 620, ms: 260, gain: 0.07 },
    { type: 'sawtooth', from: 620, to: 470, ms: 520, gain: 0.07, delay: 240 },
    { type: 'square', from: 310, to: 235, ms: 520, gain: 0.025, delay: 240 },
  ],
  roar: [{ type: 'sawtooth', from: 140, to: 70, ms: 700, gain: 0.08 }],
  screech: [{ type: 'square', from: 1400, to: 900, ms: 380, gain: 0.035 }],
  staffFlare: [
    { type: 'sine', from: 880, to: 1320, ms: 300, gain: 0.05 },
    { type: 'sine', from: 1320, to: 1760, ms: 380, gain: 0.04, delay: 160 },
  ],
  capeFlare: [{ type: 'triangle', from: 220, to: 90, ms: 260, gain: 0.05 }],
  stomp: [{ type: 'sine', from: 90, to: 40, ms: 260, gain: 0.12 }],
  // Expanded subtle soundscape across acts.
  cheer: [
    { type: 'sine', from: 523, to: 659, ms: 140, gain: 0.045 },
    { type: 'sine', from: 659, to: 784, ms: 180, gain: 0.05, delay: 110 },
  ],
  happyFlap: [
    { type: 'triangle', from: 440, to: 660, ms: 120, gain: 0.04 },
    { type: 'triangle', from: 587, to: 880, ms: 160, gain: 0.045, delay: 110 },
  ],
  dance: [
    { type: 'triangle', from: 392, to: 494, ms: 130, gain: 0.04 },
    { type: 'triangle', from: 494, to: 587, ms: 130, gain: 0.04, delay: 130 },
    { type: 'triangle', from: 587, to: 523, ms: 160, gain: 0.04, delay: 260 },
  ],
  flip: [{ type: 'sine', from: 300, to: 760, ms: 220, gain: 0.04 }],
  nod: [{ type: 'sine', from: 440, to: 520, ms: 110, gain: 0.03 }],
  shake: [
    { type: 'triangle', from: 240, to: 180, ms: 140, gain: 0.045 },
    { type: 'triangle', from: 190, to: 140, ms: 160, gain: 0.045, delay: 130 },
  ],
  point: [{ type: 'sine', from: 660, to: 740, ms: 100, gain: 0.03 }],
  bow: [{ type: 'sine', from: 392, to: 330, ms: 220, gain: 0.035 }],
  gavel: [
    { type: 'square', from: 160, to: 70, ms: 110, gain: 0.07 },
    { type: 'square', from: 150, to: 65, ms: 110, gain: 0.06, delay: 150 },
  ],
  objection: [
    { type: 'sawtooth', from: 520, to: 780, ms: 180, gain: 0.045 },
  ],
  hiss: [
    { type: 'sawtooth', from: 2200, to: 1400, ms: 280, gain: 0.02 },
  ],
  breatheFire: [
    { type: 'sawtooth', from: 190, to: 95, ms: 420, gain: 0.055 },
    { type: 'triangle', from: 420, to: 180, ms: 380, gain: 0.03, delay: 60 },
  ],
  fan: [
    { type: 'sine', from: 587, to: 880, ms: 240, gain: 0.035 },
    { type: 'sine', from: 740, to: 1175, ms: 240, gain: 0.03, delay: 90 },
  ],
  spray: [
    { type: 'triangle', from: 900, to: 1600, ms: 220, gain: 0.03 },
  ],
  thumbsUp: [
    { type: 'sine', from: 523, to: 784, ms: 160, gain: 0.04 },
  ],
  recall: [
    { type: 'sine', from: 659, to: 523, ms: 140, gain: 0.035 },
    { type: 'sine', from: 523, to: 659, ms: 160, gain: 0.04, delay: 120 },
  ],
};

/** Acts that have a sound. */
export const COMPANION_SOUND_ACTS = Object.keys(SOUNDS) as OneShotAct[];

let ctx: AudioContext | null = null;

/** Play an act's sound, if it has one. Safe to call anywhere (no-op without Web Audio). */
export function playCompanionSound(act: OneShotAct): void {
  const tones = SOUNDS[act];
  if (!tones || typeof window === 'undefined') return;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  try {
    ctx ??= new Ctor();
    if (ctx.state !== 'running') {
      // No user gesture yet: wake it for next time, but never queue tones on a frozen clock.
      ctx.resume().catch(() => {});
      return;
    }
    const now = ctx.currentTime;
    for (const t of tones) {
      const start = now + (t.delay ?? 0) / 1000;
      const end = start + t.ms / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = t.type;
      osc.frequency.setValueAtTime(t.from, start);
      osc.frequency.exponentialRampToValueAtTime(t.to, end);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(t.gain, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(end + 0.02);
    }
  } catch {
    // Audio blocked (no user gesture yet, or unsupported): stay silent.
  }
}
