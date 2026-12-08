import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CompanionCue, CompanionCueBus } from '@ashrithhc/companion-core';
import {
  collectCompanionAnchors,
  firstAlert,
  markTarget,
  nextInvalidControl,
  runStops,
} from '../shepherds.js';

function element(attrs: Record<string, string>, text = ''): Element {
  return {
    getAttribute: (name: string) => (name in attrs ? attrs[name] : null),
    hasAttribute: (name: string) => name in attrs,
    setAttribute(name: string, value: string) {
      attrs[name] = value;
    },
    removeAttribute(name: string) {
      delete attrs[name];
    },
    matches: () => false,
    closest: () => null,
    textContent: text,
    tagName: 'DIV',
  } as unknown as Element;
}

describe('nextInvalidControl', () => {
  it('returns the first control with a validation message and does not report validity', () => {
    let reported = false;
    const email = { disabled: false, validationMessage: 'Enter an email' };
    const name = { disabled: false, validationMessage: 'Name is required' };
    const form = {
      checkValidity() {
        return false;
      },
      reportValidity() {
        reported = true;
      },
      querySelectorAll: () => [email, name],
    };
    const found = nextInvalidControl(form as unknown as HTMLFormElement);
    assert.equal(found, email as unknown as HTMLElement);
    assert.equal(reported, false);
  });
});

describe('markTarget', () => {
  it('marks one element and clears the previous', () => {
    const attrsA: Record<string, string> = {};
    const attrsB: Record<string, string> = {};
    const a = element(attrsA);
    const b = element(attrsB);
    markTarget(a);
    assert.equal(attrsA['data-companion-mark'], '');
    markTarget(b);
    assert.equal('data-companion-mark' in attrsA, false);
    assert.equal(attrsB['data-companion-mark'], '');
    markTarget(null);
    assert.equal('data-companion-mark' in attrsB, false);
  });
});

describe('collectCompanionAnchors', () => {
  it('maps portal and perch markup and skips kit chrome', () => {
    const install = element({
      'data-companion-portal': 'install',
      'data-companion-keywords': 'npm, copy, ',
      'data-companion-disabled': '',
    });
    const seat = element({
      'data-companion-perch': 'home',
      'data-companion-home': '',
      'data-companion-label': 'Lead seat',
    });
    const named = element({
      'data-companion-portal': 'pin',
      'data-companion-label': 'Pinned note',
      'data-companion-disabled': 'Not ready',
    });
    const rail = element({ 'data-companion-perch': 'top' });
    (rail as unknown as { closest: () => Element }).closest = () => rail;
    const root = {
      querySelectorAll: () => [install, seat, named, rail],
    } as unknown as ParentNode;
    const anchors = collectCompanionAnchors(root);
    assert.deepEqual(
      anchors.services.map((s) => s.id),
      ['install', 'pin'],
    );
    assert.equal(anchors.services[0]?.label, 'install');
    assert.deepEqual(anchors.services[0]?.keywords, ['npm', 'copy']);
    assert.equal(anchors.services[0]?.disabled, true);
    assert.equal(anchors.services[1]?.label, 'Pinned note');
    assert.equal(anchors.services[1]?.disabled, 'Not ready');
    assert.equal(anchors.portalDefs.length, 2);
    assert.equal(anchors.perchDefs.length, 1);
    assert.equal(anchors.perchDefs[0]?.id, 'home');
    assert.equal(anchors.perchDefs[0]?.home, true);
  });
});

describe('firstAlert', () => {
  it('prefers text, then the validation message', () => {
    const banner = element({ role: 'alert' }, '  Nothing saved yet  ');
    const field = element({ 'aria-invalid': 'true' }, '   ');
    (field as unknown as { validationMessage: string }).validationMessage = 'Required';
    const root = {
      querySelector: (sel: string) => (sel.includes('alert') ? banner : field),
    } as unknown as ParentNode;
    assert.equal(firstAlert(root)?.text, 'Nothing saved yet');
  });
});

describe('runStops', () => {
  it('shows each sentence only after that stop arrives, and a newer tour cancels the older one', async () => {
    const pending: Array<() => void> = [];
    const travelled: string[] = [];
    const controller = {
      goTo(target: string) {
        travelled.push(target);
        return new Promise<void>((resolve) => pending.push(resolve));
      },
      portalTo() {
        return Promise.resolve();
      },
    };
    const shown: string[] = [];
    const bus = {
      show(cue: CompanionCue) {
        shown.push(cue.text);
      },
      dismiss() {},
      current: () => null,
      subscribe: () => () => {},
    } satisfies CompanionCueBus;
    const first = runStops(controller, bus, [
      { target: '#a', text: 'A' },
      { target: '#b', text: 'B' },
    ]);
    const second = runStops(controller, bus, [{ target: '#c', text: 'C' }]);
    assert.deepEqual(travelled, ['#a', '#c']);
    pending[0]?.();
    pending[1]?.();
    await first;
    await second;
    assert.deepEqual(shown, ['C']);
  });
});
