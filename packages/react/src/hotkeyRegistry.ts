'use client';

/**
 * Re-exported from `@ashrithhc/companion-core` so React hosts, Web Components,
 * and vanilla `CompanionEngine` instances share one global hotkey registry.
 */
export {
  competesForDefaultHotkey,
  DEFAULT_COMPANION_HOTKEY,
  dispatchCompanionHotkey,
  pickDefaultHotkeyTarget,
  registerCompanionHotkey,
  resetCompanionHotkeysForTests,
  resolveCompanionHotkeyMount,
  type CompanionHotkeyMount,
  type HotkeyDispatchEvent,
} from '@ashrithhc/companion-core';
