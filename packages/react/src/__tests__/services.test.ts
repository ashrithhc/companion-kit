import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { goToCompanionService, servicesToMenuItems, type CompanionService } from '../services.js';

describe('servicesToMenuItems', () => {
  it('maps services into the page section with travel fields', () => {
    const services: CompanionService[] = [
      { id: 'map', label: 'Map', href: '/philosophy/ethics/map', keywords: ['atlas'] },
      { id: 'compose', label: 'Compose', target: '#compose', portalId: 'dock' },
    ];
    const items = servicesToMenuItems(services);
    assert.equal(items.length, 2);
    assert.equal(items[0].section, 'page');
    assert.equal(items[0].href, '/philosophy/ethics/map');
    assert.deepEqual(items[0].keywords, ['atlas']);
    assert.equal(items[1].target, '#compose');
    assert.equal(items[1].portalId, 'dock');
  });
});

describe('goToCompanionService', () => {
  it('prefers portal, then target, then href navigate', () => {
    const calls: string[] = [];
    const controller = {
      portalTo(id: string) {
        calls.push(`portal:${id}`);
      },
      goTo(target: string) {
        calls.push(`goTo:${target}`);
      },
    };
    goToCompanionService(
      { id: 'a', label: 'A', portalId: 'dock', target: '#x', href: '/a' },
      { controller, navigate: (h) => calls.push(`nav:${h}`) },
    );
    assert.deepEqual(calls, ['portal:dock', 'nav:/a']);

    calls.length = 0;
    goToCompanionService(
      { id: 'b', label: 'B', target: '#y', href: '/b' },
      { controller, navigate: (h) => calls.push(`nav:${h}`) },
    );
    assert.deepEqual(calls, ['goTo:#y', 'nav:/b']);

    calls.length = 0;
    goToCompanionService(
      { id: 'c', label: 'C', href: '/c', onSelect: () => calls.push('select') },
      { navigate: (h) => calls.push(`nav:${h}`) },
    );
    assert.deepEqual(calls, ['select']);
  });
});
