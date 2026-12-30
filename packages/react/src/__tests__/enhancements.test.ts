import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  COMPANION_SOUND_ACTS,
  CompanionAvatar,
  CompanionRig,
  buildSections,
  loadSpeciesRig,
  registerCompanionRig,
  registerCompanionSpecies,
  unregisterCompanionRig,
  unregisterCompanionSpecies,
} from '../index.js';

describe('custom species rigs in React', () => {
  it('renders a registered custom species rig in CompanionAvatar and CompanionRig', () => {
    registerCompanionSpecies({
      id: 'pixelBot',
      label: 'Pixel Bot',
      locomotion: 'hover',
      looks: [{ id: 'pixel-cyan', label: 'Cyan' }],
    });
    const BotRig = () => createElement('rect', { className: 'custom-bot-body', x: 30, y: 30, width: 40, height: 40 });
    registerCompanionRig('pixelBot', BotRig);

    try {
      const avatarHtml = renderToStaticMarkup(createElement(CompanionAvatar, { look: 'pixel-cyan' }));
      assert.ok(avatarHtml.includes('data-companion-species="pixelBot"'));
      assert.ok(avatarHtml.includes('custom-bot-body'));

      const rigHtml = renderToStaticMarkup(createElement(CompanionRig, { look: 'pixel-cyan' }));
      assert.ok(rigHtml.includes('data-companion-look="pixel-cyan"'));
      assert.ok(rigHtml.includes('custom-bot-body'));
    } finally {
      unregisterCompanionRig('pixelBot');
      unregisterCompanionSpecies('pixelBot');
    }
  });

  it('supports per-mount customRigs override without global registration', () => {
    registerCompanionSpecies({
      id: 'localBot',
      label: 'Local Bot',
      locomotion: 'levitate',
      looks: [{ id: 'local-gold', label: 'Gold' }],
    });
    const LocalRig = () => createElement('circle', { className: 'local-bot-orb', cx: 50, cy: 50, r: 20 });

    try {
      const html = renderToStaticMarkup(
        createElement(CompanionAvatar, { look: 'local-gold', customRigs: { localBot: LocalRig } }),
      );
      assert.ok(html.includes('local-bot-orb'));
    } finally {
      unregisterCompanionSpecies('localBot');
    }
  });
});

describe('lazy rig loading and expanded soundscape', () => {
  it('lazily loads a single species rig and returns null for built-in avatar.tsx birds', async () => {
    const dragon = await loadSpeciesRig('dragon');
    assert.equal(typeof dragon, 'function');
    const parrot = await loadSpeciesRig('parrot');
    assert.equal(parrot, null);
  });

  it('covers core feedback acts in the synthesized soundscape', () => {
    for (const act of ['cheer', 'gavel', 'hiss', 'breatheFire', 'staffFlare', 'trumpet', 'stomp'] as const) {
      assert.ok(COMPANION_SOUND_ACTS.includes(act), `expected sound for ${act}`);
    }
  });

  it('groups menu items into page, custom, places, and recent sections', () => {
    const sections = buildSections(
      [
        { id: 'p1', label: 'Inspect', section: 'page' },
        { id: 'c1', label: 'Special', section: 'Tools' },
        { id: 'g1', label: 'Home', href: '/' },
        { id: 'g2', label: 'Docs', href: '/docs' },
        { id: 'g3', label: 'Billing', href: '/billing' },
        { id: 'g4', label: 'Team', href: '/team' },
        { id: 'g5', label: 'API', href: '/api' },
        { id: 'g6', label: 'Settings', href: '/settings' },
      ],
      ['g6'],
      {
        page: 'On this page',
        places: 'Go to',
        recent: 'Recent',
        loading: 'Loading…',
        askPlaceholder: 'Ask…',
        askItem: 'Ask {name} "{q}"',
        noMatches: 'No matches',
        more: 'More',
        back: 'Back',
        avatarGroups: {},
      },
    );
    assert.deepEqual(
      sections.map((s) => s.label),
      ['On this page', 'Tools', 'Go to', 'Recent'],
    );
    assert.equal(sections[3]!.items[0]!.id, 'g6');
  });
});
