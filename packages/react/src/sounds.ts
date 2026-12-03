/**
 * Opt-in act sounds (`CompanionHost sounds`), synthesised with Web Audio so the
 * kit ships no audio files. Quiet, short and only for a few loud acts.
 */

import type { OneShotAct } from '@ashrithhc/companion-core';

type Tone = { type: OscillatorType; from: number; to: number; ms: number; gain: number; delay?: number };

const SOUNDS: Partial<Record<OneShotAct, Tone[]>> = {
  // Elephant trumpet: a bright, rising-then-falling brass blare.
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
