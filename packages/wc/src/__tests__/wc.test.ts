import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  parseCompanionAttributes,
  registerWcRig,
  resolveWcRigMarkup,
  unregisterWcRig,
} from '../index.js';

describe('@ashrithhc/companion-wc helpers', () => {
  it('parses element attributes into normalized config', () => {
    const cfg = parseCompanionAttributes({
      look: 'grey',
      motion: 'calm',
      corner: 'tl',
      size: '1.25',
      draggable: '',
      'cue-placement': 'companion',
      'prefs-key': 'docs.guide',
      theme: 'dark',
    });
    assert.deepEqual(cfg, {
      look: 'grey',
      motion: 'calm',
      corner: 'tl',
      size: 1.25,
      draggable: true,
      cuePlacement: 'companion',
      prefsKey: 'docs.guide',
      theme: 'dark',
      primary: false,
      hotkey: undefined,
    });
  });

  it('registers and resolves custom SVG rig markup for Web Components', () => {
    registerWcRig('parrot', '<circle class="custom-wc-parrot" cx="50" cy="50" r="20" />');
    try {
      assert.ok(resolveWcRigMarkup('leaf').includes('custom-wc-parrot'));
    } finally {
      unregisterWcRig('parrot');
    }
    assert.ok(resolveWcRigMarkup('leaf').includes('cp-perched'));
  });
});
