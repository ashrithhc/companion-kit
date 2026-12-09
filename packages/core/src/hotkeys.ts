/**
 * Keyboard shortcut helpers and global registry for companion hosts & engines.
 * Bindings are always registered in the browser — no OS installers.
 */

/** Default chord: Ctrl/Cmd+Shift+M → primary companion → mirrors a click on the avatar. */
export const DEFAULT_COMPANION_HOTKEY = 'mod+shift+m';

export type HotkeyParts = {
  /** Normalized lowercase key (`m`, `enter`, `arrowup`, …). */
  key: string;
  /** True when the chord used `mod` (Ctrl on Win/Linux, Meta on macOS). */
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
};

export type HotkeyEventLike = {
  key: string;
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
};

const KEY_ALIASES: Record<string, string> = {
  esc: 'escape',
  return: 'enter',
  space: ' ',
  spacebar: ' ',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
};

/** Parse a chord like `mod+shift+m` or `ctrl+alt+k`. Returns null when empty/invalid. */
export function parseHotkey(spec: string): HotkeyParts | null {
  const raw = spec.trim().toLowerCase();
  if (!raw) return null;
  const tokens = raw.split('+').map((t) => t.trim()).filter(Boolean);
  if (!tokens.length) return null;

  let mod = false;
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let key: string | null = null;

  for (const token of tokens) {
    switch (token) {
      case 'mod':
      case 'modifier':
        mod = true;
        break;
      case 'ctrl':
      case 'control':
        ctrl = true;
        break;
      case 'meta':
      case 'cmd':
      case 'command':
      case 'win':
      case 'super':
        meta = true;
        break;
      case 'alt':
      case 'option':
        alt = true;
        break;
      case 'shift':
        shift = true;
        break;
      default:
        if (key != null) return null;
        key = KEY_ALIASES[token] ?? token;
        break;
    }
  }

  if (!key) return null;
  return { key, mod, ctrl, meta, alt, shift };
}

function normalizeEventKey(e: HotkeyEventLike): string {
  const k = (e.key ?? '').toLowerCase();
  return KEY_ALIASES[k] ?? k;
}

function normalizeEventCode(code: string | undefined): string | null {
  if (!code) return null;
  const keyMatch = /^Key([A-Z])$/.exec(code);
  if (keyMatch) return keyMatch[1]!.toLowerCase();
  const digitMatch = /^Digit([0-9])$/.exec(code);
  if (digitMatch) return digitMatch[1]!;
  return null;
}

function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const uaDataPlatform = (navigator as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData?.platform;
  const probe = `${uaDataPlatform ?? ''} ${navigator.platform ?? ''} ${navigator.userAgent ?? ''}`;
  return /mac|iphone|ipad|ipod/i.test(probe);
}

/** Whether a keyboard event matches a parsed chord. `mod` follows the platform. */
export function eventMatchesHotkey(
  e: HotkeyEventLike,
  parts: HotkeyParts,
  platformMod?: 'ctrl' | 'meta',
): boolean {
  const keyMatch = normalizeEventKey(e) === parts.key;
  const codeMatch = !keyMatch && normalizeEventCode(e.code) === parts.key;
  if (!keyMatch && !codeMatch) return false;

  const modIsMeta = platformMod === 'meta' || (platformMod == null && isApplePlatform());

  let wantCtrl = parts.ctrl;
  let wantMeta = parts.meta;
  if (parts.mod) {
    if (modIsMeta) wantMeta = true;
    else wantCtrl = true;
  }

  if (e.ctrlKey !== wantCtrl) return false;
  if (e.metaKey !== wantMeta) return false;
  if (e.altKey !== parts.alt) return false;
  if (e.shiftKey !== parts.shift) return false;
  return true;
}

/** True when focus is in an editable field — hotkeys should not fire. */
export function isEditableKeyboardTarget(target: EventTarget | null | undefined): boolean {
  if (target == null || typeof target !== 'object') return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
    getAttribute?: (n: string) => string | null;
  };
  const tag = (el.tagName ?? '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  if (typeof el.getAttribute === 'function' && el.getAttribute('contenteditable') === 'true') return true;
  return false;
}

function isCompanionAskInput(target: EventTarget | null | undefined): boolean {
  if (target == null || typeof target !== 'object') return false;
  const el = target as { classList?: { contains?: (c: string) => boolean }; className?: string };
  if (el.classList?.contains?.('cp-menu-ask')) return true;
  return typeof el.className === 'string' && el.className.split(/\s+/).includes('cp-menu-ask');
}

/**
 * Among mounts competing for the default chord: primary wins, else first with
 * kit corner rails (`defaultPerches`), else first registered.
 */
export type HotkeyMountCandidate = {
  primary?: boolean;
  defaultPerches?: boolean;
  /** `false` opts out; a custom string only claims that chord; omit/default competes. */
  hotkey?: string | false;
};

export function competesForDefaultHotkey(hotkey: string | false | undefined): boolean {
  if (hotkey === false) return false;
  if (hotkey == null) return true;
  const parsed = parseHotkey(hotkey);
  const def = parseHotkey(DEFAULT_COMPANION_HOTKEY);
  if (!parsed || !def) return false;
  return (
    parsed.key === def.key &&
    parsed.mod === def.mod &&
    parsed.ctrl === def.ctrl &&
    parsed.meta === def.meta &&
    parsed.alt === def.alt &&
    parsed.shift === def.shift
  );
}

export function pickDefaultHotkeyTarget<T extends HotkeyMountCandidate>(mounts: readonly T[]): T | null {
  const eligible = mounts.filter((m) => competesForDefaultHotkey(m.hotkey));
  if (!eligible.length) return null;
  const primary = eligible.find((m) => m.primary);
  if (primary) return primary;
  const withRails = eligible.find((m) => m.defaultPerches !== false);
  if (withRails) return withRails;
  return eligible[0] ?? null;
}

// ---- Global browser hotkey registry (shared across core engines, React, and WC) ----

export type CompanionHotkeyMount = {
  /** Stable id for this mount/engine. */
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
  /** Default click mirror or host `onHotkey` override. */
  invoke: () => void;
};

export type HotkeyDispatchEvent = HotkeyEventLike & {
  target?: EventTarget | null;
  defaultPrevented?: boolean;
  repeat?: boolean;
  preventDefault?: () => void;
};

type ChordOwner = { mountId: string; source: 'hotkey' | 'hotkeys' };

const registeredMounts = new Map<string, CompanionHotkeyMount>();
const chordOwners = new Map<string, ChordOwner>();
let listenerCount = 0;
let removeListener: (() => void) | null = null;

function isDev(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    typeof (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process !== 'undefined' &&
    (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV !== 'production'
  );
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
  for (const mount of registeredMounts.values()) {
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
    const mount = registeredMounts.get(owner.mountId);
    if (mount) return mount;
  }

  const defParts = parseHotkey(DEFAULT_COMPANION_HOTKEY);
  if (defParts && eventMatchesHotkey(e, defParts, platformMod)) {
    return pickDefaultHotkeyTarget([...registeredMounts.values()]);
  }

  return null;
}

/** Shared handler used by the capture-phase window listener and tests. Returns true when handled. */
export function dispatchCompanionHotkey(
  e: HotkeyDispatchEvent,
  platformMod?: 'ctrl' | 'meta',
): boolean {
  if (e.defaultPrevented || e.repeat) return false;
  const target = e.target ?? null;
  if (isEditableKeyboardTarget(target) && !isCompanionAskInput(target)) return false;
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
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  if (listenerCount === 0) {
    // Capture phase so host stopPropagation does not swallow companion chords.
    window.addEventListener('keydown', onKeyDown, true);
    removeListener = () => window.removeEventListener('keydown', onKeyDown, true);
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

/** Register a mount or engine for global keyboard shortcuts; returns unregister. */
export function registerCompanionHotkey(mount: CompanionHotkeyMount): () => void {
  registeredMounts.set(mount.id, mount);
  rebuildChordOwners();
  ensureListener();
  return () => {
    registeredMounts.delete(mount.id);
    rebuildChordOwners();
    releaseListener();
  };
}

/** Test helper: clear all registered mounts and remove the window listener. */
export function resetCompanionHotkeysForTests(): void {
  registeredMounts.clear();
  chordOwners.clear();
  listenerCount = 0;
  if (removeListener) {
    removeListener();
    removeListener = null;
  }
}
