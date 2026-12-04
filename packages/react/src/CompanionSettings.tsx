'use client';

import {
  COMPANION_LOOKS,
  COMPANION_MOTIONS,
  COMPANION_SPECIES,
  defaultLookFor,
  speciesForLook,
  type CompanionLook,
  type SpeciesId,
  type SpeciesGroup,
  groupSpecies,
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

export type CompanionSettingsLabels = {
  showAria?: string;
  statusOn?: string;
  statusOff?: string;
  lookLegend?: string;
  /** Legend for the avatar picker (only shown when `species` is passed). */
  speciesLegend?: string;
  /** Optional overrides for the avatar picker's group headings. */
  speciesGroups?: Partial<Record<SpeciesGroup, string>>;
  /** Optional overrides for species labels by id. */
  speciesLabels?: Partial<Record<SpeciesId, string>>;
  /** Optional overrides for look labels by id. */
  lookLabels?: Partial<Record<CompanionLook, string>>;
  motionLegend?: string;
  reducedMotionNote?: string;
  /** Optional overrides for motion option labels/hints by id. */
  motions?: Partial<Record<'lively' | 'calm' | 'still', { label?: string; hint?: string }>>;
};

/** Headless-ish settings block; host supplies layout chrome via className. */
export function CompanionSettingsSection({
  prefsStore = defaultCompanionPrefsStore,
  className = 'cp-settings',
  title = 'Companion',
  description = 'A small guide in the corner with shortcuts. Saved in this browser for now.',
  /** Restrict look picker (e.g. OWL_LOOKS for owl hosts). Defaults to the bird looks. */
  looks = COMPANION_LOOKS,
  /**
   * Offer these avatars (e.g. COMPANION_SPECIES_IDS). When set, Settings shows
   * an avatar picker and then the chosen avatar's looks; `looks` is ignored.
   */
  species,
  labels = {},
}: {
  prefsStore?: CompanionPrefsStore;
  className?: string;
  title?: string;
  description?: string;
  looks?: readonly { id: CompanionLook; label: string }[];
  species?: readonly SpeciesId[];
  labels?: CompanionSettingsLabels;
}) {
  const [prefs, setPrefs] = useState<CompanionPrefs | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  useEffect(() => {
    setPrefs(prefsStore.get());
    return prefsStore.subscribe(setPrefs);
  }, [prefsStore]);
  if (!prefs) return null;

  const showAria = labels.showAria ?? 'Show companion';
  const statusOn = labels.statusOn ?? 'Companion is on.';
  const statusOff = labels.statusOff ?? 'Companion is hidden.';
  const lookLegend = labels.lookLegend ?? 'Look';
  const speciesLegend = labels.speciesLegend ?? 'Companion';
  const current = speciesForLook(prefs.look);
  const lookOptions = species?.length ? current.looks : looks;
  const motionLegend = labels.motionLegend ?? 'Motion';
  const reducedNote =
    labels.reducedMotionNote ?? ' Your device asks for reduced motion, so it stays still anyway.';

  return (
    <section className={className}>
      <h2 className="cp-settings-title">{title}</h2>
      <p className="cp-settings-desc">{description}</p>
      <div className="cp-settings-row">
        <button
          type="button"
          role="switch"
          aria-checked={prefs.visible}
          aria-label={showAria}
          className={`cp-settings-switch${prefs.visible ? ' cp-settings-switch-on' : ''}`}
          onClick={() => prefsStore.set({ visible: !prefs.visible })}
        >
          <span className="cp-settings-knob" aria-hidden="true" />
        </button>
        <span className="cp-settings-status">{prefs.visible ? statusOn : statusOff}</span>
      </div>
      {species?.length ? (
        <fieldset className="cp-settings-fieldset">
          <legend>{speciesLegend}</legend>
          {groupSpecies(species).map((g, _i, groups) => (
            <div key={g.id} className="cp-settings-group">
              {groups.length > 1 ? (
                <p className="cp-settings-group-title">{labels.speciesGroups?.[g.id] ?? g.label}</p>
              ) : null}
              <div className="cp-settings-looks">
                {g.ids.map((id) => {
                  const selected = current.id === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={selected}
                      className={`cp-settings-look${selected ? ' cp-settings-look-on' : ''}`}
                      onClick={() => {
                        if (!selected) prefsStore.set({ look: defaultLookFor(id) });
                      }}
                    >
                      <CompanionAvatar look={selected ? prefs.look : defaultLookFor(id)} size={40} />
                      <span>{labels.speciesLabels?.[id] ?? COMPANION_SPECIES[id].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </fieldset>
      ) : null}
      <fieldset className="cp-settings-fieldset">
        <legend>{lookLegend}</legend>
        <div className="cp-settings-looks">
          {lookOptions.map((opt) => {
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
                <span>{labels.lookLabels?.[opt.id] ?? opt.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="cp-settings-fieldset">
        <legend>{motionLegend}</legend>
        <div className="cp-settings-motions">
          {COMPANION_MOTIONS.map((opt) => {
            const selected = prefs.motion === opt.id;
            const label = labels.motions?.[opt.id]?.label ?? opt.label;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                className={`cp-settings-motion${selected ? ' cp-settings-motion-on' : ''}`}
                onClick={() => prefsStore.set({ motion: opt.id })}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p className="cp-settings-hint">
          {labels.motions?.[prefs.motion]?.hint ??
            COMPANION_MOTIONS.find((m) => m.id === prefs.motion)?.hint}
          {reducedMotion && prefs.motion !== 'still' ? reducedNote : ''}
        </p>
      </fieldset>
    </section>
  );
}
