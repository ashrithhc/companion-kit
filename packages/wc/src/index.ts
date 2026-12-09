/**
 * Framework-agnostic Web Component (`<companion-host>`) backed by `@ashrithhc/companion-core`.
 * Usable in plain HTML, Vue, Svelte, Astro, HTMX, or Chrome extensions with zero React dependency.
 */

import {
  COMPANION_LOOK_DEFAULT,
  COMPANION_VIEWBOX,
  CompanionEngine,
  createCompanionController,
  createCompanionCueBus,
  createCompanionPrefsStore,
  createDefaultPerchDefs,
  normalizeLook,
  speciesForLook,
  type CompanionAct,
  type CompanionController,
  type CompanionCorner,
  type CompanionCue,
  type CompanionCueBus,
  type CompanionLook,
  type CompanionMotion,
  type CompanionPrefsStore,
  type TravelOpts,
} from '@ashrithhc/companion-core';

const DEFAULT_SVG_INNER = `<g class="cp-perched">
  <g class="cp-torso">
    <path class="cp-c-body" d="M47 38 C35 44 33 64 40 78 C46 90 62 92 69 80 C75 68 72 48 61 40 C57 37 51 36 47 38Z" />
    <path class="cp-c-belly" d="M40 55 C36.5 65 38.5 76 45.5 84 C51 88.5 56.5 86 55 79 C53 70 48 61 40 55Z" />
    <path class="cp-c-wing" d="M56 44 C66 45 73 57 73 70 C73 81 70 90 66 97 C61 88 55 77 52 65 C50 56 51 47 56 44Z" />
    <g class="cp-head-look"><g class="cp-head-anim">
      <circle class="cp-c-body" cx="47" cy="29" r="15" />
      <path class="cp-c-beak" d="M35 24 C27 23 22 29 23 37 C24 41 26 43 27 43 C27 40 29 37 33 36 C35 33 36 29 35 24Z" />
      <circle class="cp-c-ring" cx="42" cy="26" r="4.6" />
      <g class="cp-pupil"><circle class="cp-c-ink" cx="41.5" cy="26" r="2.6" /><circle class="cp-c-glint" cx="40.6" cy="25" r="0.9" /></g>
      <ellipse class="cp-c-body cp-lid" cx="42" cy="26" rx="4.9" ry="4.9" />
    </g></g>
  </g>
</g>`;

const WC_RIGS = new Map<string, string>();

/** Register raw inner SVG markup (100×120 viewBox, feet at 52,88) for a species id in `<companion-host>`. */
export function registerWcRig(speciesId: string, svgInnerHtml: string): void {
  if (speciesId) WC_RIGS.set(speciesId, svgInnerHtml);
}

/** Unregister raw inner SVG markup for a species id. */
export function unregisterWcRig(speciesId: string): void {
  WC_RIGS.delete(speciesId);
}

/** Resolve inner SVG markup for a given look id. */
export function resolveWcRigMarkup(look: CompanionLook): string {
  const sp = speciesForLook(look);
  return WC_RIGS.get(sp.id) ?? DEFAULT_SVG_INNER;
}

export type CompanionElementConfig = {
  look: CompanionLook;
  motion: CompanionMotion;
  corner: CompanionCorner;
  size: number;
  draggable: boolean;
  cuePlacement: 'corner' | 'companion';
  prefsKey: string;
  theme?: 'light' | 'dark' | 'auto';
  primary: boolean;
  hotkey?: string | false;
};

/** Parse `<companion-host>` attributes into a normalized config object (testable without a browser DOM). */
export function parseCompanionAttributes(attrs: Record<string, string | null | undefined>): CompanionElementConfig {
  const look = normalizeLook(attrs.look, COMPANION_LOOK_DEFAULT);
  const motion: CompanionMotion =
    attrs.motion === 'calm' || attrs.motion === 'still' ? attrs.motion : 'lively';
  const corner: CompanionCorner =
    attrs.corner === 'bl' || attrs.corner === 'tr' || attrs.corner === 'tl' ? attrs.corner : 'br';
  const parsedSize = Number(attrs.size);
  const size = Number.isFinite(parsedSize) && parsedSize > 0 ? parsedSize : 1;
  const draggable = attrs.draggable != null && attrs.draggable !== 'false';
  const cuePlacement = attrs['cue-placement'] === 'companion' ? 'companion' : 'corner';
  const prefsKey = attrs['prefs-key']?.trim() || 'companion.wc';
  const theme =
    attrs.theme === 'light' || attrs.theme === 'dark' || attrs.theme === 'auto' ? attrs.theme : undefined;
  const primary = attrs.primary != null && attrs.primary !== 'false';
  const hotkey =
    attrs.hotkey === 'false' ? false : attrs.hotkey?.trim() ? attrs.hotkey.trim() : undefined;
  return { look, motion, corner, size, draggable, cuePlacement, prefsKey, theme, primary, hotkey };
}

const BaseHTMLElement: typeof HTMLElement =
  typeof HTMLElement !== 'undefined' ? HTMLElement : (class {} as unknown as typeof HTMLElement);

export class CompanionHostElement extends BaseHTMLElement {
  static observedAttributes = [
    'look',
    'motion',
    'corner',
    'size',
    'draggable',
    'cue-placement',
    'prefs-key',
    'theme',
    'primary',
    'hotkey',
  ];

  readonly controller: CompanionController = createCompanionController();
  readonly cueBus: CompanionCueBus = createCompanionCueBus();
  prefsStore: CompanionPrefsStore = createCompanionPrefsStore({ key: 'companion.wc' });
  engine: CompanionEngine | null = null;

  private homeEl: HTMLDivElement | null = null;
  private topEl: HTMLDivElement | null = null;
  private birdEl: HTMLButtonElement | null = null;
  private cueEl: HTMLDivElement | null = null;
  private unsubController: (() => void) | null = null;
  private unsubCue: (() => void) | null = null;
  private config: CompanionElementConfig = parseCompanionAttributes({});

  connectedCallback(): void {
    this.syncConfig();
    this.mountChrome();
  }

  disconnectedCallback(): void {
    this.unmountChrome();
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) return;
    this.syncConfig();
    if (!this.engine) {
      this.mountChrome();
      return;
    }
    this.engine.setMotion(this.config.motion);
    this.engine.setCorner(this.config.corner);
    this.engine.setSpecies(speciesForLook(this.config.look).id);
    this.engine.setHotkeys({
      primary: this.config.primary,
      hotkey: this.config.hotkey,
      defaultPerches: true,
    });
    if (this.birdEl) {
      this.birdEl.style.setProperty('--cp-size', String(this.config.size));
      this.birdEl.dataset.draggable = this.config.draggable ? 'true' : '';
      const svg = this.birdEl.querySelector('svg');
      if (svg) {
        svg.setAttribute('data-companion-look', this.config.look);
        svg.setAttribute('data-companion-species', speciesForLook(this.config.look).id);
        const actGroup = svg.querySelector('.cp-act');
        if (actGroup) actGroup.innerHTML = resolveWcRigMarkup(this.config.look);
      }
      this.engine.refresh();
    }
  }

  play(act: CompanionAct | 'react'): void {
    this.controller.play(act);
  }

  goTo(target: Element | string, opts?: TravelOpts): Promise<void> {
    return this.controller.goTo(target, opts);
  }

  goHome(): Promise<void> {
    return this.controller.goHome();
  }

  say(text: string, opts?: Omit<CompanionCue, 'id' | 'text'> & { id?: string }): void {
    this.cueBus.show({ id: opts?.id ?? 'wc', text, ...opts });
  }

  private syncConfig(): void {
    const attrs: Record<string, string | null> = {};
    for (const name of CompanionHostElement.observedAttributes) {
      attrs[name] = this.getAttribute(name);
    }
    this.config = parseCompanionAttributes(attrs);
    if (this.prefsStore.key !== this.config.prefsKey) {
      this.prefsStore = createCompanionPrefsStore({ key: this.config.prefsKey });
    }
  }

  private mountChrome(): void {
    this.unmountChrome();
    const { corner, look, motion, size, draggable } = this.config;
    const species = speciesForLook(look).id;

    const home = document.createElement('div');
    home.className = `cp-perch cp-perch-home cp-perch-${corner}`;
    home.setAttribute('aria-hidden', 'true');

    const top = document.createElement('div');
    top.className = `cp-perch cp-perch-top cp-perch-${corner}`;
    top.setAttribute('aria-hidden', 'true');

    const bird = document.createElement('button');
    bird.type = 'button';
    bird.className = 'cp-companion';
    bird.setAttribute('aria-label', 'Companion');
    bird.setAttribute('data-companion-dock', '');
    if (draggable) bird.dataset.draggable = 'true';
    if (size !== 1) bird.style.setProperty('--cp-size', String(size));

    bird.innerHTML = `<span class="cp-halo" aria-hidden="true"></span>
      <svg viewBox="0 0 ${COMPANION_VIEWBOX.w} ${COMPANION_VIEWBOX.h}" class="cp-svg" data-companion-look="${look}" data-companion-species="${species}" aria-hidden="true">
        <g class="cp-bird"><g class="cp-act">${resolveWcRigMarkup(look)}</g></g>
      </svg>`;

    bird.addEventListener('click', () => {
      this.engine?.react();
      this.dispatchEvent(new CustomEvent('companion:click', { bubbles: true }));
    });

    this.append(home, top, bird);
    this.homeEl = home;
    this.topEl = top;
    this.birdEl = bird;

    const rig = bird.querySelector('.cp-bird') as SVGGElement;
    this.engine = new CompanionEngine(
      { bird, rig, perches: { home, top } },
      {
        corner,
        motion,
        species,
        perchDefs: createDefaultPerchDefs(),
        primary: this.config.primary,
        hotkey: this.config.hotkey,
        defaultPerches: true,
        onSettle: () => this.positionCue(),
        onArrive: (perchId) => {
          this.controller.notify({ type: 'arrive', perchId });
          this.dispatchEvent(new CustomEvent('companion:arrive', { detail: { perchId }, bubbles: true }));
        },
        onActEnd: (act) => {
          this.controller.notify({ type: 'act', act });
          this.dispatchEvent(new CustomEvent('companion:act', { detail: { act }, bubbles: true }));
        },
        onPerch: (perchId) => {
          this.controller.notify({ type: 'perch', perchId });
          this.dispatchEvent(new CustomEvent('companion:perch', { detail: { perchId }, bubbles: true }));
        },
      },
    );

    this.unsubController = this.controller.subscribe((cmd) => {
      const eng = this.engine;
      if (!eng) return;
      if (cmd.type === 'play') {
        if (cmd.act === 'react') eng.react();
        else eng.play(cmd.act);
      } else if (cmd.type === 'stop') {
        eng.stopAct();
      } else if (cmd.type === 'goTo') {
        const el = typeof cmd.target === 'string' ? document.querySelector(cmd.target) : cmd.target;
        if (el instanceof HTMLElement) return eng.goTo(el, cmd);
      } else if (cmd.type === 'portalTo') {
        return eng.portalTo(cmd.id, cmd);
      } else if (cmd.type === 'home') {
        return eng.goHome();
      }
    });

    this.unsubCue = this.cueBus.subscribe((cue) => this.renderCue(cue));
  }

  private renderCue(cue: CompanionCue | null): void {
    if (this.cueEl) {
      this.cueEl.remove();
      this.cueEl = null;
    }
    if (!cue) return;
    const div = document.createElement('div');
    div.className = this.config.cuePlacement === 'companion' ? 'cp-cue cp-cue-anchored' : 'cp-cue';
    div.setAttribute('role', 'status');
    if (cue.tone) div.dataset.tone = cue.tone;
    if (this.config.theme) div.dataset.companionTheme = this.config.theme;

    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'cp-cue-dismiss';
    dismiss.setAttribute('aria-label', 'Dismiss');
    dismiss.textContent = '×';
    dismiss.addEventListener('click', () => this.cueBus.dismiss());

    const body = document.createElement('span');
    body.className = 'cp-cue-body';
    body.style.paddingRight = '14px';
    body.textContent = cue.text;

    div.append(dismiss, body);

    if (cue.actions?.length) {
      const row = document.createElement('div');
      row.className = 'cp-cue-actions';
      for (const action of cue.actions) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cp-cue-action';
        btn.textContent = action.label;
        btn.addEventListener('click', () => {
          action.onSelect();
          if (action.dismiss !== false) this.cueBus.dismiss();
        });
        row.append(btn);
      }
      div.append(row);
    }

    this.append(div);
    this.cueEl = div;
    this.positionCue();
  }

  private positionCue(): void {
    const el = this.cueEl;
    if (!el) return;
    const { corner, cuePlacement } = this.config;
    if (cuePlacement === 'companion' && this.engine) {
      const { box } = this.engine.anchor();
      const w = el.offsetWidth || 240;
      const h = el.offsetHeight || 52;
      const top = Math.max(8, box.top - h - 8);
      const left = Math.max(8, Math.min(box.right - w, window.innerWidth - w - 8));
      el.style.top = `${top}px`;
      el.style.left = `${left}px`;
      el.style.bottom = '';
      el.style.right = '';
    } else {
      el.style.bottom = corner === 'br' || corner === 'bl' ? '5.5rem' : '';
      el.style.top = corner === 'tr' || corner === 'tl' ? '9.5rem' : '';
      el.style.right = corner === 'br' || corner === 'tr' ? '1.25rem' : '';
      el.style.left = corner === 'bl' || corner === 'tl' ? '1.25rem' : '';
    }
  }

  private unmountChrome(): void {
    this.unsubController?.();
    this.unsubController = null;
    this.unsubCue?.();
    this.unsubCue = null;
    this.engine?.destroy();
    this.engine = null;
    this.homeEl?.remove();
    this.topEl?.remove();
    this.birdEl?.remove();
    this.cueEl?.remove();
    this.homeEl = null;
    this.topEl = null;
    this.birdEl = null;
    this.cueEl = null;
  }
}

/** Register `<companion-host>` (or a custom tag name) in `customElements`. Safe to call multiple times. */
export function defineCompanionElement(tagName = 'companion-host'): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, CompanionHostElement);
  }
}
