import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildPortalRegistry, getPortal } from '../portals.js';

describe('companion portals', () => {
  it('registers only portals with live elements that are enabled', () => {
    const a = { tagName: 'DIV' } as unknown as HTMLElement;
    const b = { tagName: 'DIV' } as unknown as HTMLElement;
    const reg = buildPortalRegistry(
      [
        { id: 'dock', pair: 'hero' },
        { id: 'hero', enabled: false },
        { id: 'missing' },
      ],
      { dock: a, hero: b },
    );
    assert.deepEqual(reg.ids, ['dock']);
    assert.equal(getPortal(reg, 'dock')?.element, a);
    assert.equal(getPortal(reg, 'dock')?.pair, 'hero');
    assert.equal(getPortal(reg, 'hero'), null);
    assert.equal(getPortal(reg, 'missing'), null);
  });
});
