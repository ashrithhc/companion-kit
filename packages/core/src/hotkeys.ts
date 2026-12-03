/**
 * Keyboard shortcut helpers for companion hosts.
 * Bindings are always registered in the browser — no OS installers.
 */

/** Default chord: Ctrl/Cmd+Shift+M → primary companion → open services. */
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
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
  return KEY_ALIASES[k] ?? k;
}

/** Whether a keyboard event matches a parsed chord. `mod` follows the platform. */
export function eventMatchesHotkey(e: HotkeyEventLike, parts: HotkeyParts, platformMod?: 'ctrl' | 'meta'): boolean {
  if (normalizeEventKey(e) !== parts.key) return false;

  const modIsMeta =
    platformMod === 'meta' ||
    (platformMod == null && typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform));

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
  const el = target as { tagName?: string; isContentEditable?: boolean; getAttribute?: (n: string) => string | null };
  const tag = (el.tagName ?? '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  if (typeof el.getAttribute === 'function' && el.getAttribute('contenteditable') === 'true') return true;
  return false;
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
