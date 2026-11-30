import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COMPANION_PREFS_DEFAULTS } from '../types.js';
import { parseCompanionPrefs } from '../prefs.js';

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
    assert.equal(parseCompanionPrefs({ corner: 'tr' }).corner, 'br');
    assert.equal(parseCompanionPrefs({ look: 'rainbow' }).look, 'leaf');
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
