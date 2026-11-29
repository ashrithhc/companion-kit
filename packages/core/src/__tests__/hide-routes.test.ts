import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createHideRouteMatcher,
  EXAMPLE_HIDE_ROUTE_PATTERNS,
  isCompanionHiddenRoute,
} from '../hide-routes.js';

describe('isCompanionHiddenRoute', () => {
  const hide = createHideRouteMatcher(EXAMPLE_HIDE_ROUTE_PATTERNS);

  it('hides compose and signer surfaces', () => {
    for (const path of [
      '/send',
      '/send/anything',
      '/sign',
      '/sign/abc',
      '/get-signature',
      '/get-signature/',
      '/voice/send',
      '/voice/send/x',
      '/manage/token123',
    ]) {
      assert.equal(hide(path), true, path);
      assert.equal(isCompanionHiddenRoute(path, EXAMPLE_HIDE_ROUTE_PATTERNS), true, path);
    }
  });

  it('shows browse and app chrome routes', () => {
    for (const path of [
      '/',
      '/login',
      '/signup',
      '/dashboard',
      '/faxes',
      '/settings',
      '/parrots',
      '/voice/calls',
      '/status',
      '/terms',
      '/esign-disclosure',
    ]) {
      assert.equal(hide(path), false, path);
    }
  });

  it('never hides when patterns are empty', () => {
    assert.equal(isCompanionHiddenRoute('/send', {}), false);
  });
});
