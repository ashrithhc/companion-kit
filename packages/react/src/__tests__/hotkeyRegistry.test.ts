import assert from 'node:assert/strict';
import { describe, it, beforeEach, afterEach } from 'node:test';
import { DEFAULT_COMPANION_HOTKEY } from '@ashrithhc/companion-core';
import {
  dispatchCompanionHotkey,
  registerCompanionHotkey,
  resetCompanionHotkeysForTests,
  resolveCompanionHotkeyMount,
} from '../hotkeyRegistry.js';

const modShiftM = {
  key: 'm',
  ctrlKey: true,
  metaKey: false,
  altKey: false,
  shiftKey: true,
} as const;

describe('registerCompanionHotkey', () => {
  beforeEach(() => {
    resetCompanionHotkeysForTests();
  });
  afterEach(() => {
    resetCompanionHotkeysForTests();
  });

  it('resolves the primary mount for the default chord', () => {
    registerCompanionHotkey({
      id: 'a',
      primary: false,
      defaultPerches: true,
      hotkey: undefined,
      extraChords: [],
      isLive: () => true,
      invoke: () => {},
    });
    registerCompanionHotkey({
      id: 'b',
      primary: true,
      defaultPerches: false,
      hotkey: undefined,
      extraChords: [],
      isLive: () => true,
      invoke: () => {},
    });
    assert.equal(resolveCompanionHotkeyMount(modShiftM, 'ctrl')?.id, 'b');
  });

  it('skips quiet/hidden mounts and honors hotkey false', () => {
    const calls: string[] = [];
    registerCompanionHotkey({
      id: 'guide',
      primary: true,
      defaultPerches: true,
      hotkey: false,
      extraChords: [],
      isLive: () => true,
      invoke: () => calls.push('guide'),
    });
    registerCompanionHotkey({
      id: 'helper',
      primary: false,
      defaultPerches: false,
      hotkey: false,
      extraChords: ['mod+shift+b'],
      isLive: () => true,
      invoke: () => calls.push('helper'),
    });

    assert.equal(dispatchCompanionHotkey({ ...modShiftM }, 'ctrl'), false);
    assert.deepEqual(calls, []);

    assert.equal(
      dispatchCompanionHotkey(
        { key: 'b', ctrlKey: true, metaKey: false, altKey: false, shiftKey: true },
        'ctrl',
      ),
      true,
    );
    assert.deepEqual(calls, ['helper']);
    assert.equal(DEFAULT_COMPANION_HOTKEY, 'mod+shift+m');
  });

  it('ignores editable targets and prefers defaultPerches when no primary', () => {
    const calls: string[] = [];
    registerCompanionHotkey({
      id: 'helper',
      primary: false,
      defaultPerches: false,
      hotkey: undefined,
      extraChords: [],
      isLive: () => true,
      invoke: () => calls.push('helper'),
    });
    registerCompanionHotkey({
      id: 'guide',
      primary: false,
      defaultPerches: true,
      hotkey: undefined,
      extraChords: [],
      isLive: () => true,
      invoke: () => calls.push('guide'),
    });

    assert.equal(resolveCompanionHotkeyMount(modShiftM, 'ctrl')?.id, 'guide');
    assert.equal(
      dispatchCompanionHotkey({ ...modShiftM, target: { tagName: 'INPUT' } }, 'ctrl'),
      false,
    );
    assert.deepEqual(calls, []);
    assert.equal(dispatchCompanionHotkey({ ...modShiftM }, 'ctrl'), true);
    assert.deepEqual(calls, ['guide']);
  });
});
