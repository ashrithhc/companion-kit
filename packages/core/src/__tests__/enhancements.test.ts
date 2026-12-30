import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  claimPerchSlot,
  computePerchPoint,
  createCompanionController,
  createCompanionCueBus,
  createCompanionMemory,
  createDialogueSkill,
  createTour,
  executeCompanionReply,
  getSpecies,
  isCompanionLook,
  isCustomSpecies,
  isRectInViewport,
  listCompanionSpecies,
  normalizeLook,
  perchSlotOffset,
  pickNextPerch,
  quietCast,
  readCompanionQuietUntil,
  registerCompanionSpecies,
  releasePerchSlot,
  speciesForLook,
  streamDialogueReply,
  unregisterCompanionSpecies,
  wakeCast,
} from '../index.js';

describe('custom species SDK', () => {
  it('registers, resolves, normalizes, and unregisters custom species and looks', () => {
    registerCompanionSpecies({
      id: 'sparkBot',
      label: 'Spark Bot',
      group: 'objects',
      locomotion: 'hover',
      looks: [
        { id: 'cobalt-bot', label: 'Cobalt' },
        { id: 'amber-bot', label: 'Amber' },
      ],
      signature: 'cheer',
    });

    try {
      assert.equal(isCustomSpecies('sparkBot'), true);
      assert.equal(getSpecies('sparkBot').label, 'Spark Bot');
      assert.equal(speciesForLook('cobalt-bot').id, 'sparkBot');
      assert.equal(isCompanionLook('amber-bot'), true);
      assert.equal(normalizeLook('cobalt-bot'), 'cobalt-bot');
      assert.ok(listCompanionSpecies().some((s) => s.id === 'sparkBot'));
    } finally {
      unregisterCompanionSpecies('sparkBot');
    }

    assert.equal(isCustomSpecies('sparkBot'), false);
    assert.equal(isCompanionLook('cobalt-bot'), false);
    assert.equal(normalizeLook('cobalt-bot'), 'leaf');
  });
});

describe('perch geometry and viewport filtering', () => {
  it('computes edge, align, and offset anchors', () => {
    const rect = { left: 100, top: 200, width: 200, height: 80 };
    assert.deepEqual(computePerchPoint(rect), { x: 200, y: 201 });
    assert.deepEqual(computePerchPoint(rect, { edge: 'top', align: 'end' }), { x: 276, y: 201 });
    assert.deepEqual(computePerchPoint(rect, { edge: 'bottom', align: 'start' }), { x: 124, y: 280 });
    assert.deepEqual(computePerchPoint(rect, { edge: 'right', align: 'center', offset: { x: 8, y: -4 } }), {
      x: 308,
      y: 236,
    });
  });

  it('skips off-screen perches when onlyOnScreen is enabled', () => {
    const mk = (top: number) =>
      ({
        getBoundingClientRect: () => ({ left: 10, top, width: 50, height: 20 }),
      }) as unknown as HTMLElement;
    const registry = {
      homeId: 'home',
      ids: ['home', 'off', 'on'],
      byId: {
        home: { id: 'home', home: true, element: mk(700) },
        off: { id: 'off', home: false, element: mk(2000) },
        on: { id: 'on', home: false, element: mk(150) },
      },
    };
    assert.equal(isRectInViewport({ left: 10, top: 2000, width: 50, height: 20 }, { width: 1000, height: 800 }), false);
    assert.equal(
      pickNextPerch('home', registry, 0.01, { onlyOnScreen: true, viewport: { width: 1000, height: 800 } }),
      'on',
    );
  });
});

describe('cast helpers and perch collision avoidance', () => {
  it('spreads multiple companions sharing a DOM element symmetrically', () => {
    const el = {} as Element;
    const a = {};
    const b = {};
    const c = {};
    claimPerchSlot(a, el);
    assert.equal(perchSlotOffset(a, el), 0);
    claimPerchSlot(b, el);
    assert.equal(perchSlotOffset(a, el, 40), -20);
    assert.equal(perchSlotOffset(b, el, 40), 20);
    claimPerchSlot(c, el);
    assert.equal(perchSlotOffset(a, el, 40), -40);
    assert.equal(perchSlotOffset(b, el, 40), 0);
    assert.equal(perchSlotOffset(c, el, 40), 40);
    releasePerchSlot(b);
    assert.equal(perchSlotOffset(a, el, 40), -20);
    assert.equal(perchSlotOffset(c, el, 40), 20);
    releasePerchSlot(a);
    releasePerchSlot(c);
  });

  it('quiets and wakes a cast of keys without overwriting motion', () => {
    const saved = new Map<string, string>();
    const storage = {
      getItem: (k: string) => saved.get(k) ?? null,
      setItem: (k: string, v: string) => {
        saved.set(k, v);
      },
    };
    quietCast(['a.prefs', 'b.prefs'], 60_000, storage);
    assert.ok(readCompanionQuietUntil('a.prefs', storage) > Date.now());
    assert.ok(readCompanionQuietUntil('b.prefs', storage) > Date.now());
    wakeCast(['a.prefs', 'b.prefs'], storage);
    assert.equal(readCompanionQuietUntil('a.prefs', storage), 0);
    assert.equal(readCompanionQuietUntil('b.prefs', storage), 0);
  });
});

describe('createTour', () => {
  it('advances step-by-step via cue actions, supports back/skip, and resumes from memory', async () => {
    const controller = createCompanionController();
    const visited: string[] = [];
    controller.subscribe((cmd) => {
      if (cmd.type === 'goTo') visited.push(String(cmd.target));
    });
    const bus = createCompanionCueBus();
    const store = new Map<string, string>();
    const memory = createCompanionMemory({
      key: 'tour.mem',
      storage: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => void store.set(k, v),
        removeItem: (k) => void store.delete(k),
      },
    });

    let completed = false;
    const tour = createTour(
      controller,
      bus,
      [
        { target: '#a', text: 'First step', mark: false },
        { target: '#b', text: 'Second step', mark: false },
      ],
      { id: 'intro', memory, onComplete: () => (completed = true) },
    );

    await tour.start();
    assert.equal(tour.state().index, 0);
    assert.ok(bus.current()?.text.includes('First step'));
    assert.equal(bus.current()?.progress, 0.5);
    assert.ok(bus.current()?.actions?.some((a) => a.label === 'Next'));

    // Next step via action button
    const nextBtn = bus.current()!.actions!.find((a) => a.id === 'next')!;
    nextBtn.onSelect();
    await new Promise((r) => setTimeout(r, 5));
    assert.equal(tour.state().index, 1);
    assert.ok(bus.current()?.text.includes('Second step'));

    // Pause and resume from memory on a new tour instance
    tour.pause();
    const tour2 = createTour(
      controller,
      bus,
      [
        { target: '#a', text: 'First step', mark: false },
        { target: '#b', text: 'Second step', mark: false },
      ],
      { id: 'intro', memory, onComplete: () => (completed = true) },
    );
    const resumed = await tour2.resume();
    assert.equal(resumed, true);
    assert.equal(tour2.state().index, 1);

    // Finish
    const doneBtn = bus.current()!.actions!.find((a) => a.id === 'finish')!;
    doneBtn.onSelect();
    assert.equal(completed, true);
    assert.equal(tour2.state().status, 'completed');
    assert.deepEqual(visited, ['#a', '#b', '#b']);
  });
});

describe('structured dialogue and streaming', () => {
  it('executes structured CompanionReply directives and follow-ups', async () => {
    const controller = createCompanionController();
    const seen: string[] = [];
    controller.subscribe((cmd) => {
      if (cmd.type === 'goTo') seen.push(`goTo:${String(cmd.target)}:${cmd.then ?? ''}`);
      if (cmd.type === 'play') seen.push(`play:${cmd.act}`);
    });
    const bus = createCompanionCueBus();
    const followUpsClicked: string[] = [];

    await executeCompanionReply(
      {
        text: 'Check this field.',
        goTo: '#email',
        act: 'point',
        followUps: ['Show next'],
      },
      controller,
      bus,
      { onFollowUp: (q) => followUpsClicked.push(q) },
    );

    assert.deepEqual(seen, ['goTo:#email:point']);
    assert.equal(bus.current()?.text, 'Check this field.');
    bus.current()?.actions?.[0]?.onSelect();
    assert.deepEqual(followUpsClicked, ['Show next']);
  });

  it('streams chunks into a single cue via update() without re-triggering show', async () => {
    const controller = createCompanionController();
    const bus = createCompanionCueBus();
    const kinds: string[] = [];
    bus.subscribe((cue, meta) => {
      if (cue) kinds.push(`${meta?.kind}:${cue.text}`);
    });

    const skill = createDialogueSkill({
      enabled: true,
      transport: {
        async send() {
          return 'fallback';
        },
        async *stream() {
          yield 'Hello ';
          yield 'stream!';
          yield { followUps: ['More?'] };
        },
      },
    });

    const reply = await streamDialogueReply(skill.stream('hi'), controller, bus, {
      onFollowUp: () => {},
    });
    assert.equal(reply.text, 'Hello stream!');
    assert.equal(bus.current()?.text, 'Hello stream!');
    assert.equal(bus.current()?.actions?.[0]?.label, 'More?');
    // First chunk shows; subsequent chunks + completion update in place.
    assert.equal(kinds[0], 'show:Hello ');
    assert.ok(kinds.slice(1).every((k) => k.startsWith('update:')));
  });

  it('emits busy progress status via whileBusy report callback', async () => {
    const controller = createCompanionController();
    const statuses: (string | null)[] = [];
    controller.observe((n) => {
      if (n.type === 'status') statuses.push(n.status?.label ?? null);
    });
    await controller.whileBusy(async (report) => {
      report({ label: 'Step 1', progress: 0.3 });
      report({ label: 'Step 2', progress: 0.8 });
    });
    assert.deepEqual(statuses, ['Step 1', 'Step 2', null]);
  });
});
