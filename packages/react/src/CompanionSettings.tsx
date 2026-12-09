'use client';

import {
  COMPANION_LOOKS,
  COMPANION_MOTIONS,
  COMPANION_QUIET_EVENT,
  COMPANION_QUIET_MS,
  companionQuietStorageKey,
  defaultLookFor,
  getSpecies,
  groupSpecies,
  readCompanionQuietUntil,
  speciesForLook,
  writeCompanionQuietUntil,
  type CompanionCorner,
  type CompanionLook,
  type CompanionPrefs,
  type CompanionPrefsStore,
  type SpeciesGroup,
  type SpeciesId,
  defaultCompanionPrefsStore,
} from '@ashrithhc/companion-core';
import { type ComponentType, useEffect, useState } from 'react';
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

const CORNERS: { id: CompanionCorner; label: string }[] = [
  { id: 'br', label: 'Bottom right' },
  { id: 'bl', label: 'Bottom left' },
  { id: 'tr', label: 'Top right' },
  { id: 'tl', label: 'Top left' },
];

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
  cornerLegend?: string;
  corners?: Partial<Record<CompanionCorner, string>>;
  soundsLegend?: string;
  soundsOn?: string;
  soundsOff?: string;
  quietButton?: string;
  wakeButton?: string;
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
  /** Show corner selector (`br`, `bl`, `tr`, `tl`). Default true. */
  showCorner = true,
  /** Show sound effects toggle. Default true. */
  showSounds = true,
  /** Show "Quiet for 1 hour" / "Wake up" button. Default true. */
  showQuiet = true,
  /** Optional custom rigs for previewing custom species. */
  customRigs,
  labels = {},
}: {
  prefsStore?: CompanionPrefsStore;
  className?: string;
  title?: string;
  description?: string;
  looks?: readonly { id: CompanionLook; label: string }[];
  species?: readonly SpeciesId[];
  showCorner?: boolean;
  showSounds?: boolean;
  showQuiet?: boolean;
  customRigs?: Record<string, ComponentType>;
  labels?: CompanionSettingsLabels;
}) {
  const [prefs, setPrefs] = useState<CompanionPrefs | null>(null);
  const [quietUntil, setQuietUntil] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setPrefs(prefsStore.get());
    return prefsStore.subscribe(setPrefs);
  }, [prefsStore]);

  useEffect(() => {
    const key = companionQuietStorageKey(prefsStore.key);
    setQuietUntil(readCompanionQuietUntil(prefsStore.key));
    const onQuiet = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string; until?: number }>).detail;
      if (detail && detail.key === key && typeof detail.until === 'number') {
        setQuietUntil(detail.until);
      }
    };
    window.addEventListener(COMPANION_QUIET_EVENT, onQuiet);
    return () => window.removeEventListener(COMPANION_QUIET_EVENT, onQuiet);
  }, [prefsStore]);

  if (!prefs) return null;

  const quiet = quietUntil > Date.now();
  const showAria = labels.showAria ?? 'Show companion';
  const statusOn = labels.statusOn ?? 'Companion is on.';
  const statusOff = labels.statusOff ?? 'Companion is hidden.';
  const lookLegend = labels.lookLegend ?? 'Look';
  const speciesLegend = labels.speciesLegend ?? 'Companion';
  const current = speciesForLook(prefs.look);
  const lookOptions = species?.length ? current.looks : looks;
  const motionLegend = labels.motionLegend ?? 'Motion';
  const cornerLegend = labels.cornerLegend ?? 'Corner';
  const soundsLegend = labels.soundsLegend ?? 'Sounds';
  const soundsOn = labels.soundsOn ?? 'Act sound effects are on.';
  const soundsOff = labels.soundsOff ?? 'Sound effects are muted.';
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
        {showQuiet ? (
          <button
            type="button"
            className="cp-settings-look"
            aria-pressed={quiet}
            onClick={() =>
              writeCompanionQuietUntil(prefsStore.key, quiet ? 0 : Date.now() + COMPANION_QUIET_MS)
            }
          >
            {quiet ? (labels.wakeButton ?? 'Wake up') : (labels.quietButton ?? 'Quiet for 1 hour')}
          </button>
        ) : null}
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
                      <CompanionAvatar
                        look={selected ? prefs.look : defaultLookFor(id)}
                        size={40}
                        customRigs={customRigs}
                      />
                      <span>{labels.speciesLabels?.[id] ?? getSpecies(id).label}</span>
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
                <CompanionAvatar look={opt.id} size={40} customRigs={customRigs} />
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
      {showCorner ? (
        <fieldset className="cp-settings-fieldset">
          <legend>{cornerLegend}</legend>
          <div className="cp-settings-motions">
            {CORNERS.map((opt) => {
              const selected = prefs.corner === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  className={`cp-settings-motion${selected ? ' cp-settings-motion-on' : ''}`}
                  onClick={() => prefsStore.set({ corner: opt.id })}
                >
                  {labels.corners?.[opt.id] ?? opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}
      {showSounds ? (
        <fieldset className="cp-settings-fieldset">
          <legend>{soundsLegend}</legend>
          <div className="cp-settings-row">
            <button
              type="button"
              role="switch"
              aria-checked={!!prefs.sounds}
              aria-label={soundsLegend}
              className={`cp-settings-switch${prefs.sounds ? ' cp-settings-switch-on' : ''}`}
              onClick={() => prefsStore.set({ sounds: !prefs.sounds })}
            >
              <span className="cp-settings-knob" aria-hidden="true" />
            </button>
            <span className="cp-settings-status">{prefs.sounds ? soundsOn : soundsOff}</span>
          </div>
        </fieldset>
      ) : null}
    </section>
  );
}
