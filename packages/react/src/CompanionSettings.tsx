'use client';

import {
  COMPANION_LOOKS,
  COMPANION_MOTIONS,
  type CompanionLook,
  type CompanionPrefs,
  type CompanionPrefsStore,
  defaultCompanionPrefsStore,
} from '@ashrithhc/companion-core';
import { useEffect, useState } from 'react';
import { CompanionAvatar } from './avatar.js';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  return reduced;
}

/** Headless-ish settings block; host supplies layout chrome via className. */
export function CompanionSettingsSection({
  prefsStore = defaultCompanionPrefsStore,
  className = 'cp-settings',
  title = 'Companion',
  description = 'A small guide in the corner with shortcuts. Saved in this browser for now.',
  /** Restrict look picker (e.g. OWL_LOOKS for Bhavishya). Defaults to all kit looks. */
  looks = COMPANION_LOOKS,
}: {
  prefsStore?: CompanionPrefsStore;
  className?: string;
  title?: string;
  description?: string;
  looks?: readonly { id: CompanionLook; label: string }[];
}) {
  const [prefs, setPrefs] = useState<CompanionPrefs | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  useEffect(() => {
    setPrefs(prefsStore.get());
    return prefsStore.subscribe(setPrefs);
  }, [prefsStore]);
  if (!prefs) return null;

  return (
    <section className={className}>
      <h2 className="cp-settings-title">{title}</h2>
      <p className="cp-settings-desc">{description}</p>
      <div className="cp-settings-row">
        <button
          type="button"
          role="switch"
          aria-checked={prefs.visible}
          aria-label="Show companion"
          className={`cp-settings-switch${prefs.visible ? ' cp-settings-switch-on' : ''}`}
          onClick={() => prefsStore.set({ visible: !prefs.visible })}
        >
          <span className="cp-settings-knob" aria-hidden="true" />
        </button>
        <span className="cp-settings-status">
          {prefs.visible ? 'Companion is on.' : 'Companion is hidden.'}
        </span>
      </div>
      <fieldset className="cp-settings-fieldset">
        <legend>Look</legend>
        <div className="cp-settings-looks">
          {looks.map((opt) => {
            const selected = prefs.look === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                className={`cp-settings-look${selected ? ' cp-settings-look-on' : ''}`}
                onClick={() => prefsStore.set({ look: opt.id })}
              >
                <CompanionAvatar look={opt.id} size={40} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="cp-settings-fieldset">
        <legend>Motion</legend>
        <div className="cp-settings-motions">
          {COMPANION_MOTIONS.map((opt) => {
            const selected = prefs.motion === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                className={`cp-settings-motion${selected ? ' cp-settings-motion-on' : ''}`}
                onClick={() => prefsStore.set({ motion: opt.id })}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="cp-settings-hint">
          {COMPANION_MOTIONS.find((m) => m.id === prefs.motion)?.hint}
          {reducedMotion && prefs.motion !== 'still'
            ? ' Your device asks for reduced motion, so it stays still anyway.'
            : ''}
        </p>
      </fieldset>
    </section>
  );
}
