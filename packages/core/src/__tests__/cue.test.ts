import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createCompanionCueBus } from '../cue.js';

describe('createCompanionCueBus', () => {
  it('shows and dismisses a cue', () => {
    const bus = createCompanionCueBus();
    const seen: (string | null)[] = [];
    bus.subscribe((c) => seen.push(c?.text ?? null));
    bus.show({ id: 'a', text: 'Hello', ttlMs: 0 });
    assert.equal(bus.current()?.text, 'Hello');
    bus.dismiss();
    assert.equal(bus.current(), null);
    assert.ok(seen.includes('Hello'));
    assert.equal(seen[seen.length - 1], null);
  });

  it('replaces the previous cue', () => {
    const bus = createCompanionCueBus();
    bus.show({ id: 'a', text: 'One', ttlMs: 0 });
    bus.show({ id: 'b', text: 'Two', ttlMs: 0 });
    assert.equal(bus.current()?.id, 'b');
  });
});
