'use client';

import {
  competesForDefaultHotkey,
  DEFAULT_COMPANION_HOTKEY,
  eventMatchesHotkey,
  type HotkeyEventLike,
  isEditableKeyboardTarget,
  parseHotkey,
  pickDefaultHotkeyTarget,
} from '@ashrithhc/companion-core';

export type CompanionHotkeyMount = {
  /** Stable id for this mount (React useId). */
  id: string;
  primary: boolean;
  defaultPerches: boolean;
  hotkey: string | false | undefined;
  /**
   * Extra chords from the `hotkeys` map (values). Keys are host-defined
   * (id / species / look); only the chord values are registered.
   */
  extraChords: string[];
  /** When false, the chord is ignored (quiet / hidden / not visible). */
  isLive: () => boolean;
  /** Default action or host `onHotkey` override. */
  invoke: () => void;
};

type ChordOwner = { mountId: string; source: 'hotkey' | 'hotkeys' };

const mounts = new Map<string, CompanionHotkeyMount>();
/** Explicit chord → last registrant (custom `hotkey` / `hotkeys` map). */
const chordOwners = new Map<string, ChordOwner>();
let listenerCount = 0;
let removeListener: (() => void) | null = null;

function isDev(): boolean {
  return typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production';
}

function normalizeChord(spec: string): string | null {
  const parts = parseHotkey(spec);
  if (!parts) return null;
  const bits: string[] = [];
  if (parts.mod) bits.push('mod');
  if (parts.ctrl) bits.push('ctrl');
  if (parts.meta) bits.push('meta');
  if (parts.alt) bits.push('alt');
  if (parts.shift) bits.push('shift');
  bits.push(parts.key);
  return bits.join('+');
}

function claimChord(chord: string, mountId: string, source: ChordOwner['source']) {
  const prev = chordOwners.get(chord);
  if (prev && prev.mountId !== mountId && isDev()) {
    console.warn(
      `[companion] hotkey "${chord}" reassigned from mount ${prev.mountId} to ${mountId} (last registered wins)`,
    );
  }
  chordOwners.set(chord, { mountId, source });
}

function rebuildChordOwners() {
  chordOwners.clear();
  for (const mount of mounts.values()) {
    // Custom `hotkey` strings that are not the kit default compete via claim.
    // Default / omitted still go through pickDefaultHotkeyTarget (primary wins).
    if (typeof mount.hotkey === 'string' && !competesForDefaultHotkey(mount.hotkey)) {
      const n = normalizeChord(mount.hotkey);
      if (n) claimChord(n, mount.id, 'hotkey');
    }
    for (const raw of mount.extraChords) {
      const n = normalizeChord(raw);
      if (n) claimChord(n, mount.id, 'hotkeys');
    }
  }
}

/** Resolve which mount owns a key event (does not check isLive). */
export function resolveCompanionHotkeyMount(
  e: HotkeyEventLike,
  platformMod?: 'ctrl' | 'meta',
): CompanionHotkeyMount | null {
  for (const [chord, owner] of chordOwners) {
    const parts = parseHotkey(chord);
    if (!parts || !eventMatchesHotkey(e, parts, platformMod)) continue;
    const mount = mounts.get(owner.mountId);
    if (mount) return mount;
  }

  const defParts = parseHotkey(DEFAULT_COMPANION_HOTKEY);
  if (defParts && eventMatchesHotkey(e, defParts, platformMod)) {
    return pickDefaultHotkeyTarget([...mounts.values()]);
  }

  return null;
}

type HotkeyDispatchEvent = HotkeyEventLike & {
  target?: EventTarget | null;
  defaultPrevented?: boolean;
  repeat?: boolean;
  preventDefault?: () => void;
};

/** Shared handler used by the window listener and tests. Returns true when handled. */
export function dispatchCompanionHotkey(
  e: HotkeyDispatchEvent,
  platformMod?: 'ctrl' | 'meta',
): boolean {
  if (e.defaultPrevented || e.repeat) return false;
  if (isEditableKeyboardTarget(e.target ?? null)) return false;
  const mount = resolveCompanionHotkeyMount(e, platformMod);
  if (!mount || !mount.isLive()) return false;
  e.preventDefault?.();
  mount.invoke();
  return true;
}

function onKeyDown(e: KeyboardEvent) {
  dispatchCompanionHotkey(e);
}

function ensureListener() {
  if (typeof window === 'undefined') return;
  if (listenerCount === 0) {
    window.addEventListener('keydown', onKeyDown);
    removeListener = () => window.removeEventListener('keydown', onKeyDown);
  }
  listenerCount += 1;
}

function releaseListener() {
  listenerCount = Math.max(0, listenerCount - 1);
  if (listenerCount === 0 && removeListener) {
    removeListener();
    removeListener = null;
  }
}

/** Register a mount; returns unregister. Safe to call on every prop refresh via replace. */
export function registerCompanionHotkey(mount: CompanionHotkeyMount): () => void {
  mounts.set(mount.id, mount);
  rebuildChordOwners();
  ensureListener();
  return () => {
    mounts.delete(mount.id);
    rebuildChordOwners();
    releaseListener();
  };
}

/** Test helper: clear all mounts and the window listener. */
export function resetCompanionHotkeysForTests() {
  mounts.clear();
  chordOwners.clear();
  listenerCount = 0;
  if (removeListener) {
    removeListener();
    removeListener = null;
  }
}

export { competesForDefaultHotkey, DEFAULT_COMPANION_HOTKEY, pickDefaultHotkeyTarget };
