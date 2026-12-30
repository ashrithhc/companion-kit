import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COMPANION_PREFS_DEFAULTS } from '../types.js';
import {
  COMPANION_QUIET_EVENT,
  companionQuietStorageKey,
  parseCompanionPrefs,
  readCompanionQuietUntil,
  writeCompanionQuietUntil,
} from '../prefs.js';

describe('parseCompanionPrefs', () => {
  it('defaults to visible, bottom-right, leaf, lively', () => {
    assert.deepEqual(parseCompanionPrefs(null), COMPANION_PREFS_DEFAULTS);
    assert.deepEqual(parseCompanionPrefs('junk'), COMPANION_PREFS_DEFAULTS);
    assert.deepEqual(COMPANION_PREFS_DEFAULTS, { visible: true, corner: 'br', look: 'leaf', motion: 'lively' });
  });

  it('maps the old photo picks onto the vector looks', () => {
    assert.equal(parseCompanionPrefs({ avatar: 'b' }).look, 'leaf');
    assert.equal(parseCompanionPrefs({ avatar: 'd' }).look, 'midnight');
    assert.equal(parseCompanionPrefs({ look: 'midnight', avatar: 'b' }).look, 'midnight');
  });

  it('keeps valid values and drops unknown ones', () => {
    assert.deepEqual(parseCompanionPrefs({ visible: false, corner: 'bl', look: 'midnight', motion: 'still' }), {
      visible: false,
      corner: 'bl',
      look: 'midnight',
      motion: 'still',
    });
    assert.equal(parseCompanionPrefs({ motion: 'hyper' }).motion, 'lively');
    assert.equal(parseCompanionPrefs({ corner: 'tr' }).corner, 'tr');
    assert.equal(parseCompanionPrefs({ corner: 'tl' }).corner, 'tl');
    assert.equal(parseCompanionPrefs({ corner: 'center' }).corner, 'br');
    assert.equal(parseCompanionPrefs({ look: 'rainbow' }).look, 'leaf');
    assert.equal(parseCompanionPrefs({ sounds: true }).sounds, true);
    assert.equal(parseCompanionPrefs({ sounds: 'loud' }).sounds, undefined);
  });

  it('accepts owl looks and host defaults', () => {
    assert.equal(parseCompanionPrefs({ look: 'night' }).look, 'night');
    assert.equal(parseCompanionPrefs({ look: 'lapis' }).look, 'lapis');
    assert.equal(parseCompanionPrefs({ look: 'lamp' }).look, 'lamp');
    assert.equal(parseCompanionPrefs(null, { look: 'night', motion: 'calm' }).look, 'night');
    assert.equal(parseCompanionPrefs(null, { look: 'night', motion: 'calm' }).motion, 'calm');
    assert.equal(parseCompanionPrefs({ look: 'rainbow' }, { look: 'night' }).look, 'night');
  });
});

describe('quiet mark', () => {
  it('stores the wake instant beside the prefs key and signals the same tab', () => {
    const saved = new Map<string, string>();
    const storage = {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => {
        saved.set(key, value);
      },
    };
    const events: CustomEvent[] = [];
    const previous = globalThis.window;
    globalThis.window = {
      dispatchEvent(event: Event) {
        events.push(event as CustomEvent);
        return true;
      },
    } as unknown as Window & typeof globalThis;

    try {
      assert.equal(companionQuietStorageKey('app.companion'), 'app.companion.quietUntil');
      assert.equal(readCompanionQuietUntil('app.companion', storage), 0);
      writeCompanionQuietUntil('app.companion', 42, storage);
      assert.equal(readCompanionQuietUntil('app.companion', storage), 42);
      assert.equal(saved.get('app.companion.quietUntil'), '42');
      assert.equal(events.length, 1);
      assert.equal(events[0]?.type, COMPANION_QUIET_EVENT);
      assert.deepEqual(events[0]?.detail, { key: 'app.companion.quietUntil', until: 42 });
      writeCompanionQuietUntil('app.companion', 0, storage);
      assert.equal(readCompanionQuietUntil('app.companion', storage), 0);
    } finally {
      globalThis.window = previous;
    }
  });
});
