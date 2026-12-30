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

  it('updates active cue in place with kind=update and preserves metadata', () => {
    const bus = createCompanionCueBus();
    const events: string[] = [];
    bus.subscribe((cue, meta) => {
      if (cue) events.push(`${meta?.kind}:${cue.text}`);
    });
    bus.show({ id: 'stream', text: 'Hel', ttlMs: 0, progress: true });
    assert.equal(bus.update('other', { text: 'Nope' }), false);
    assert.equal(bus.update('stream', { text: 'Hello world', progress: 0.5, tone: 'info' }), true);
    assert.equal(bus.current()?.text, 'Hello world');
    assert.equal(bus.current()?.progress, 0.5);
    assert.equal(bus.current()?.tone, 'info');
    assert.deepEqual(events, ['show:Hel', 'update:Hello world']);
  });

  it('queues cues when queue: true and advances on dismiss', () => {
    const bus = createCompanionCueBus();
    bus.show({ id: 'first', text: 'First', ttlMs: 0 });
    bus.show({ id: 'second', text: 'Second', ttlMs: 0, queue: true });
    bus.show({ id: 'third', text: 'Third', ttlMs: 0, queue: true });
    assert.equal(bus.current()?.id, 'first');
    assert.equal(bus.queueLength(), 2);

    bus.dismiss();
    assert.equal(bus.current()?.id, 'second');
    assert.equal(bus.queueLength(), 1);

    bus.clearQueue();
    assert.equal(bus.queueLength(), 0);
    bus.dismiss();
    assert.equal(bus.current(), null);
  });
});
