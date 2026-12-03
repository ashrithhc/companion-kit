import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createCompanionMemory, DEFAULT_MEMORY_MAX_AGE_MS, type MemoryStorage } from '../memory.js';

function mapStorage(): MemoryStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe('companion memory', () => {
  it('remembers the last spot and recalls it', () => {
    const storage = mapStorage();
    const m = createCompanionMemory({ key: 'app.memory', storage });
    assert.equal(m.recall(), null);
    m.remember({ label: 'Invoices', href: '/invoices' }, 1000);
    m.remember({ label: 'Reports', href: '/reports', target: '#reports' }, 2000);
    assert.deepEqual(m.recall({ now: 3000 }), { label: 'Reports', href: '/reports', target: '#reports', at: 2000 });
    assert.ok(storage.data.has('app.memory'));
  });

  it('forgets old spots and on request', () => {
    const m = createCompanionMemory({ storage: mapStorage() });
    m.remember({ label: 'Old' }, 0);
    assert.equal(m.recall({ now: DEFAULT_MEMORY_MAX_AGE_MS + 1 }), null);
    assert.equal(m.recall({ now: 10, maxAgeMs: 100 })?.label, 'Old');
    m.forget();
    assert.equal(m.recall({ now: 10 }), null);
  });

  it('ignores junk, empty labels and missing storage', () => {
    const storage = mapStorage();
    storage.setItem('companion.memory', '{not json');
    const m = createCompanionMemory({ storage });
    assert.equal(m.recall(), null);
    m.remember({ label: '' });
    assert.equal(storage.getItem('companion.memory'), '{not json');
    const none = createCompanionMemory({ storage: null });
    none.remember({ label: 'x' });
    assert.equal(none.recall(), null);
  });
});
