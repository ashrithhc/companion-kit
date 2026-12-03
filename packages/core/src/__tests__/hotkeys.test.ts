import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  competesForDefaultHotkey,
  DEFAULT_COMPANION_HOTKEY,
  eventMatchesHotkey,
  isEditableKeyboardTarget,
  parseHotkey,
  pickDefaultHotkeyTarget,
} from '../hotkeys.js';

describe('parseHotkey', () => {
  it('parses the kit default', () => {
    assert.deepEqual(parseHotkey(DEFAULT_COMPANION_HOTKEY), {
      key: 'm',
      mod: true,
      ctrl: false,
      meta: false,
      alt: false,
      shift: true,
    });
  });

  it('accepts aliases and rejects empty / double-key specs', () => {
    assert.equal(parseHotkey('cmd+shift+k')?.meta, true);
    assert.equal(parseHotkey('control+alt+enter')?.key, 'enter');
    assert.equal(parseHotkey('  '), null);
    assert.equal(parseHotkey('mod+a+b'), null);
  });
});

describe('eventMatchesHotkey', () => {
  const parts = parseHotkey('mod+shift+m')!;

  it('matches Ctrl+Shift+M on non-Mac and Meta+Shift+M on Mac', () => {
    assert.equal(
      eventMatchesHotkey(
        { key: 'M', ctrlKey: true, metaKey: false, altKey: false, shiftKey: true },
        parts,
        'ctrl',
      ),
      true,
    );
    assert.equal(
      eventMatchesHotkey(
        { key: 'm', ctrlKey: false, metaKey: true, altKey: false, shiftKey: true },
        parts,
        'meta',
      ),
      true,
    );
    assert.equal(
      eventMatchesHotkey(
        { key: 'm', ctrlKey: true, metaKey: false, altKey: false, shiftKey: false },
        parts,
        'ctrl',
      ),
      false,
    );
  });

  it('matches explicit ctrl/meta chords without mod', () => {
    const ctrl = parseHotkey('ctrl+k')!;
    assert.equal(
      eventMatchesHotkey({ key: 'k', ctrlKey: true, metaKey: false, altKey: false, shiftKey: false }, ctrl, 'meta'),
      true,
    );
  });
});

describe('isEditableKeyboardTarget', () => {
  it('detects input, textarea, select, and contenteditable', () => {
    assert.equal(isEditableKeyboardTarget({ tagName: 'INPUT' }), true);
    assert.equal(isEditableKeyboardTarget({ tagName: 'TEXTAREA' }), true);
    assert.equal(isEditableKeyboardTarget({ tagName: 'SELECT' }), true);
    assert.equal(isEditableKeyboardTarget({ tagName: 'DIV', isContentEditable: true }), true);
    assert.equal(
      isEditableKeyboardTarget({
        tagName: 'DIV',
        getAttribute: (n: string) => (n === 'contenteditable' ? 'true' : null),
      }),
      true,
    );
    assert.equal(isEditableKeyboardTarget({ tagName: 'BUTTON' }), false);
    assert.equal(isEditableKeyboardTarget(null), false);
  });
});

describe('pickDefaultHotkeyTarget', () => {
  it('opts out with hotkey false and prefers primary then defaultPerches', () => {
    assert.equal(competesForDefaultHotkey(false), false);
    assert.equal(competesForDefaultHotkey(undefined), true);
    assert.equal(competesForDefaultHotkey(DEFAULT_COMPANION_HOTKEY), true);
    assert.equal(competesForDefaultHotkey('mod+shift+x'), false);

    const mounts = [
      { id: 'a', hotkey: false as const, defaultPerches: true },
      { id: 'b', defaultPerches: false },
      { id: 'c', defaultPerches: true },
      { id: 'd', primary: true, defaultPerches: false },
    ];
    assert.equal(pickDefaultHotkeyTarget(mounts)?.id, 'd');
    assert.equal(pickDefaultHotkeyTarget(mounts.filter((m) => m.id !== 'd'))?.id, 'c');
    assert.equal(pickDefaultHotkeyTarget([{ id: 'x', hotkey: false as const }]), null);
  });
});
