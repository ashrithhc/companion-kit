import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  competesForDefaultHotkey,
  DEFAULT_COMPANION_HOTKEY,
  dispatchCompanionHotkey,
  eventMatchesHotkey,
  isEditableKeyboardTarget,
  parseHotkey,
  pickDefaultHotkeyTarget,
  resetCompanionHotkeysForTests,
} from '../hotkeys.js';
import { CompanionEngine } from '../engine.js';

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

describe('core CompanionEngine hotkey click mirror', () => {
  it('matches by e.code fallback and allows toggling from .cp-menu-ask', () => {
    const parts = parseHotkey(DEFAULT_COMPANION_HOTKEY)!;
    assert.equal(
      eventMatchesHotkey(
        { key: 'µ', code: 'KeyM', ctrlKey: false, metaKey: true, altKey: false, shiftKey: true },
        parts,
        'meta',
      ),
      true,
    );

    resetCompanionHotkeysForTests();
    const prevWin = globalThis.window;
    const prevDoc = globalThis.document;
    const prevCancel = globalThis.cancelAnimationFrame;
    globalThis.cancelAnimationFrame = () => {};
    const clicks: string[] = [];
    const focuses: string[] = [];
    const mkEl = (id: string) =>
      ({
        style: { setProperty() {}, transform: '', transition: '' },
        dataset: {},
        classList: { add() {}, remove() {}, toggle() { return false; }, contains() { return false; } },
        getBoundingClientRect: () => ({ left: 40, top: 40, width: 50, height: 20, right: 90, bottom: 60, x: 40, y: 40 }),
        offsetWidth: 64,
        offsetHeight: 77,
        focus: () => focuses.push(id),
        click: () => clicks.push(id),
      }) as unknown as HTMLElement;

    globalThis.window = {
      addEventListener() {},
      removeEventListener() {},
      innerWidth: 1200,
      innerHeight: 800,
    } as unknown as Window & typeof globalThis;
    globalThis.document = {
      addEventListener() {},
      removeEventListener() {},
      visibilityState: 'visible',
      documentElement: { clientWidth: 1200 },
    } as unknown as Document;

    const secondary = new CompanionEngine(
      { bird: mkEl('secondary'), rig: mkEl('rig2') as unknown as SVGGElement, perches: { home: mkEl('h2') } },
      { corner: 'br', motion: 'still', defaultPerches: false },
    );
    const primary = new CompanionEngine(
      { bird: mkEl('primary'), rig: mkEl('rig1') as unknown as SVGGElement, perches: { home: mkEl('h1') } },
      { corner: 'br', motion: 'still', primary: true, defaultPerches: true },
    );

    try {
      // Cmd+Shift+M on Mac mirrors focus + click on primary companion.
      assert.equal(
        dispatchCompanionHotkey(
          { key: 'M', code: 'KeyM', ctrlKey: false, metaKey: true, altKey: false, shiftKey: true },
          'meta',
        ),
        true,
      );
      assert.deepEqual(focuses, ['primary']);
      assert.deepEqual(clicks, ['primary']);

      // Regular <input> still blocks the chord.
      assert.equal(
        dispatchCompanionHotkey(
          {
            key: 'M',
            code: 'KeyM',
            ctrlKey: false,
            metaKey: true,
            altKey: false,
            shiftKey: true,
            target: { tagName: 'INPUT', className: 'form-field' } as unknown as EventTarget,
          },
          'meta',
        ),
        false,
      );
      assert.deepEqual(clicks, ['primary']);

      // Companion's own ask input (.cp-menu-ask) allows toggling closed via the same chord.
      assert.equal(
        dispatchCompanionHotkey(
          {
            key: 'M',
            code: 'KeyM',
            ctrlKey: false,
            metaKey: true,
            altKey: false,
            shiftKey: true,
            target: { tagName: 'INPUT', className: 'cp-menu-ask' } as unknown as EventTarget,
          },
          'meta',
        ),
        true,
      );
      assert.deepEqual(clicks, ['primary', 'primary']);
    } finally {
      primary.destroy();
      secondary.destroy();
      resetCompanionHotkeysForTests();
      globalThis.window = prevWin;
      globalThis.document = prevDoc;
      globalThis.cancelAnimationFrame = prevCancel;
    }
  });
});
