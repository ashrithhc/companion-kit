'use client';

import type {
  BirdAnchor,
  CompanionCorner,
  CompanionLook,
  DialogueMessage,
  SpeciesGroup,
  SpeciesId,
} from '@ashrithhc/companion-core';
import { defaultLookFor, getSpecies, groupSpecies } from '@ashrithhc/companion-core';
import {
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { type CompanionMenuItem, menuItemKey } from './actions.js';
import { CompanionAvatar } from './avatar.js';

export type CompanionMenuLayout = 'sections' | 'ask' | 'ring';

export type CompanionLinkRenderProps = {
  href: string;
  children: ReactNode;
  className?: string;
  role?: string;
  tabIndex?: number;
  onClick?: () => void;
  onMouseEnter?: () => void;
};

/** Kit-provided controls at the foot of the menu. */
export type KitEntry = {
  id: 'avatar' | 'quiet' | 'home' | 'hide';
  label: string;
  checked?: boolean;
  onSelect: () => void;
};

export type CompanionMenuLabels = {
  /** Section headings. */
  page?: string;
  places?: string;
  recent?: string;
  loading?: string;
  /** Ask bar placeholder. */
  askPlaceholder?: string;
  /** Ask fallback; `{name}` is the avatar, `{q}` the query. */
  askItem?: string;
  noMatches?: string;
  more?: string;
  back?: string;
  /** Avatar picker group headings (Birds, Creatures, Characters, Objects). */
  avatarGroups?: Partial<Record<SpeciesGroup, string>>;
};

const DEFAULT_LABELS: Required<CompanionMenuLabels> = {
  page: 'On this page',
  places: 'Go to',
  recent: 'Recent',
  loading: 'Loading…',
  askPlaceholder: 'Ask or jump to…',
  askItem: 'Ask {name} “{q}”',
  noMatches: 'No matches',
  more: 'More',
  back: 'Back',
  avatarGroups: {},
};

export const MENU_WIDTH = 248;

type Row =
  | { kind: 'heading'; label: string; key: string }
  | { kind: 'item'; item: CompanionMenuItem; key: string; index: number }
  | { kind: 'note'; text: string; key: string };

type Actionable = { key: string; run: () => void; disabled?: boolean };

/** Order items into sections; frequent places move into "Recent" on long menus. */
export function buildSections(
  items: CompanionMenuItem[],
  recentIds: string[],
  labels: Required<CompanionMenuLabels>,
): { label: string; items: CompanionMenuItem[] }[] {
  const page: CompanionMenuItem[] = [];
  const places: CompanionMenuItem[] = [];
  const custom = new Map<string, CompanionMenuItem[]>();
  for (const item of items) {
    const section = item.section ?? 'places';
    if (section === 'page') page.push(item);
    else if (section === 'places') places.push(item);
    else custom.set(section, [...(custom.get(section) ?? []), item]);
  }
  let recent: CompanionMenuItem[] = [];
  if (places.length > 5 && recentIds.length) {
    recent = recentIds
      .map((id) => places.find((p) => (p.id ?? p.href) === id))
      .filter((p): p is CompanionMenuItem => !!p)
      .slice(0, 3);
  }
  const rest = places.filter((p) => !recent.includes(p));
  return [
    { label: labels.page, items: page },
    ...[...custom.entries()].map(([label, list]) => ({ label, items: list })),
    { label: labels.places, items: rest },
    { label: labels.recent, items: recent },
  ].filter((s) => s.items.length > 0);
}

function matches(item: CompanionMenuItem, q: string): boolean {
  const hay = [item.label, item.hint, item.group, item.section, ...(item.keywords ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

function ItemBody({ item }: { item: CompanionMenuItem }) {
  const icon =
    item.icon == null ? null : typeof item.icon === 'string' ? (
      <span className="cp-menu-icon" aria-hidden="true">
        {item.icon}
      </span>
    ) : (
      <span className="cp-menu-icon" aria-hidden="true">
        {item.icon}
      </span>
    );
  const reason = typeof item.disabled === 'string' ? item.disabled : null;
  return (
    <>
      <span className="cp-menu-item-main">
        {icon}
        <span className="cp-menu-text">
          <span>
            {item.group ? <span className="cp-sr-only">{item.group}: </span> : null}
            {item.label}
          </span>
          {item.hint || reason ? <span className="cp-menu-hint">{reason ?? item.hint}</span> : null}
        </span>
      </span>
      {item.kind === 'toggle' && item.checked ? (
        <span className="cp-menu-check" aria-hidden="true">
          ✓
        </span>
      ) : null}
      {item.shortcut ? <span className="cp-menu-shortcut">{item.shortcut}</span> : null}
      {item.badge != null && item.badge !== 0 && item.badge !== '' ? (
        <span className="cp-menu-badge">{item.badge}</span>
      ) : null}
    </>
  );
}

/** Ring item positions, fanned from the companion into the page. */
function ringPositions(anchor: BirdAnchor, corner: CompanionCorner, n: number): { left: number; top: number }[] {
  const { box } = anchor;
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height * 0.45;
  const r = 185;
  const isTop = corner === 'tr' || corner === 'tl';
  const isLeft = corner === 'bl' || corner === 'tl';
  const from = isTop ? -90 : 90;
  const to = isLeft ? 0 : isTop ? -180 : 180;
  return Array.from({ length: n }, (_, i) => {
    const deg = n === 1 ? from : from + ((to - from) * i) / (n - 1);
    const a = (deg * Math.PI) / 180;
    const left = cx + Math.cos(a) * r - 36;
    const top = cy - Math.sin(a) * r - 22;
    return {
      left: Math.max(8, Math.min(left, window.innerWidth - 80)),
      top: Math.max(8, Math.min(top, window.innerHeight - 72)),
    };
  });
}

export function CompanionMenu({
  id,
  menuRef,
  layout,
  items,
  greeting,
  overview,
  kit,
  recentIds,
  pos,
  anchor,
  corner,
  species,
  look,
  avatarChoices,
  onPickAvatar,
  onAsk,
  onTyping,
  onSelect,
  onReposition,
  onClose,
  renderLink,
  labels: labelsProp,
  ariaLabel = 'Companion shortcuts',
  conversation,
  onClearConversation,
  customRigs,
  theme,
}: {
  id: string;
  menuRef: RefObject<HTMLDivElement | null>;
  layout: CompanionMenuLayout;
  /** null while async items load. */
  items: CompanionMenuItem[] | null;
  greeting?: string | null;
  overview?: string | null;
  kit: KitEntry[];
  recentIds: string[];
  pos: { top: number; left: number } | null;
  anchor: BirdAnchor | null;
  corner: CompanionCorner;
  species: SpeciesId;
  look: CompanionLook;
  avatarChoices: readonly SpeciesId[];
  onPickAvatar: (id: SpeciesId) => void;
  onAsk?: (query: string) => void;
  onTyping: (typing: boolean) => void;
  onSelect: (item: CompanionMenuItem) => void;
  onReposition: () => void;
  /** Tab leaves the menu: close it. */
  onClose: () => void;
  renderLink: (props: CompanionLinkRenderProps) => ReactNode;
  labels?: CompanionMenuLabels;
  ariaLabel?: string;
  conversation?: readonly DialogueMessage[];
  onClearConversation?: () => void;
  customRigs?: Record<string, ComponentType>;
  theme?: 'light' | 'dark' | 'auto';
}) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  // Avatar picker: grouped, and keyboard order follows the grouped layout.
  const avatarGroups = groupSpecies(avatarChoices);
  const avatarOrder = avatarGroups.flatMap((g) => g.ids);
  const [view, setView] = useState<'main' | 'avatars' | 'list'>('main');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  /** Bumped by keyboard moves (and hover outside the ask bar) to move focus. */
  const [focusTick, setFocusTick] = useState(0);
  const go = (i: number) => {
    setActive(i);
    setFocusTick((t) => t + 1);
  };
  const hover = (i: number) => {
    setActive(i);
    if (document.activeElement !== askRef.current) setFocusTick((t) => t + 1);
  };
  const refs = useRef<(HTMLElement | null)[]>([]);
  const askRef = useRef<HTMLInputElement>(null);
  const ring = layout === 'ring' && view === 'main';
  const asking = layout === 'ask' && view === 'main' && query.trim().length > 0;
  const name = getSpecies(species).label;

  useEffect(() => {
    setActive(0);
    onReposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  useEffect(() => {
    onReposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, conversation?.length]);

  useEffect(() => () => onTyping(false), [onTyping]);

  const sections = useMemo(
    () => buildSections(items ?? [], recentIds, labels),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, recentIds, labels.page, labels.places, labels.recent],
  );

  // Build the rows to draw and the flat list of focusable actions.
  const rows: Row[] = [];
  const actions: Actionable[] = [];
  const pushItem = (item: CompanionMenuItem, i: number) => {
    const key = menuItemKey(item, i);
    rows.push({ kind: 'item', item, key, index: actions.length });
    actions.push({ key, run: () => onSelect(item), disabled: !!item.disabled });
  };
  if (view === 'main' && !asking && !ring) {
    if (items == null) rows.push({ kind: 'note', text: labels.loading, key: 'loading' });
    const withHeadings = sections.length > 1;
    sections.forEach((s) => {
      if (withHeadings) rows.push({ kind: 'heading', label: s.label, key: `h-${s.label}` });
      s.items.forEach(pushItem);
    });
  } else if (view === 'list') {
    sections.forEach((s) => {
      if (sections.length > 1) rows.push({ kind: 'heading', label: s.label, key: `h-${s.label}` });
      s.items.forEach(pushItem);
    });
  } else if (asking) {
    const q = query.trim();
    const found = (items ?? []).filter((it) => matches(it, q));
    found.forEach(pushItem);
    if (onAsk) {
      const ask: CompanionMenuItem = {
        id: '__ask',
        label: labels.askItem.replace('{name}', name).replace('{q}', q),
        icon: '?',
        onSelect: () => onAsk(q),
        act: 'none',
      };
      pushItem(ask, found.length);
    } else if (!found.length) rows.push({ kind: 'note', text: labels.noMatches, key: 'none' });
  }

  // Ring: first few actions + More.
  const ringItems: { key: string; label: string; icon: ReactNode; run: () => void }[] = [];
  if (ring) {
    const ordered = sections.flatMap((s) => s.items);
    ordered.slice(0, 4).forEach((item, i) => {
      ringItems.push({
        key: menuItemKey(item, i),
        label: item.label,
        icon: item.icon ?? item.label.slice(0, 1).toUpperCase(),
        run: () => onSelect(item),
      });
    });
    ringItems.push({ key: '__more', label: labels.more, icon: '…', run: () => setView('list') });
    ringItems.forEach((r) => actions.push({ key: r.key, run: r.run }));
  }

  const kitStart = actions.length;
  const showKit = view !== 'avatars' && !ring;
  if (showKit) {
    kit.forEach((k) =>
      actions.push({ key: `kit-${k.id}`, run: k.id === 'avatar' ? () => setView('avatars') : k.onSelect }),
    );
  }

  const avatarStart = actions.length;
  if (view === 'avatars') {
    avatarOrder.forEach((sp) => actions.push({ key: `av-${sp}`, run: () => onPickAvatar(sp) }));
    actions.push({ key: 'av-back', run: () => setView('main') });
  }

  const count = actions.length;
  useEffect(() => {
    if (active < 0) return;
    refs.current[active]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTick, view, pos == null, anchor == null, ring]);

  useEffect(() => {
    if (layout === 'ask' && view === 'main') {
      setActive(-1);
      askRef.current?.focus();
    }
  }, [layout, view, pos == null]);

  const move = (d: number) => {
    setActive((i) => (count ? ((((i < 0 ? -1 : i) + d) % count) + count) % count : 0));
    setFocusTick((t) => t + 1);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'Tab') {
      onClose();
      return;
    }
    if (e.target === askRef.current) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        go(0);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        // Only a real match or the ask row; never a kit control such as Hide.
        const first = kitStart > 0 ? actions[0] : undefined;
        if (first && !first.disabled) first.run();
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (layout === 'ask' && view === 'main' && active === 0) {
        setActive(-1);
        askRef.current?.focus();
      } else move(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(count - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const a = actions[active];
      if (a && !a.disabled) a.run();
    }
  };

  const setRef = (i: number) => (el: HTMLElement | null) => {
    refs.current[i] = el;
  };
  const cls = (i: number) => (active === i ? 'cp-menu-item cp-menu-item-active' : 'cp-menu-item');

  if (ring) {
    const spots = anchor ? ringPositions(anchor, corner, ringItems.length) : [];
    return (
      <div
        ref={menuRef}
        id={id}
        role="menu"
        aria-label={ariaLabel}
        className="cp-ring"
        data-companion-theme={theme}
        onKeyDown={onKeyDown}
      >
        {ringItems.map((r, i) => (
          <button
            key={r.key}
            ref={setRef(i)}
            type="button"
            role="menuitem"
            tabIndex={active === i ? 0 : -1}
            className="cp-ring-item"
            style={
              spots[i]
                ? { left: spots[i].left, top: spots[i].top, animationDelay: `${i * 30}ms` }
                : { visibility: 'hidden' }
            }
            onClick={r.run}
            onMouseEnter={() => hover(i)}
          >
            <span className="cp-ring-dot" aria-hidden="true">
              {r.icon}
            </span>
            <span className="cp-ring-label">{r.label}</span>
          </button>
        ))}
      </div>
    );
  }

  const recentTurns = layout === 'ask' && view === 'main' && conversation?.length ? conversation.slice(-6) : null;

  return (
    <div
      ref={menuRef}
      className="cp-menu"
      data-companion-theme={theme}
      style={
        pos
          ? { position: 'fixed', zIndex: 46, width: MENU_WIDTH, top: pos.top, left: pos.left }
          : { position: 'fixed', zIndex: 46, width: MENU_WIDTH, visibility: 'hidden', top: 0, left: 0 }
      }
      onKeyDown={onKeyDown}
    >
      {view === 'avatars' ? (
        <div id={id} role="menu" aria-label={ariaLabel}>
          <div className="cp-menu-avatars">
            {avatarGroups.flatMap((g) => [
              avatarGroups.length > 1 ? (
                <div key={`g-${g.id}`} role="presentation" className="cp-menu-avatar-group">
                  {labels.avatarGroups?.[g.id] ?? g.label}
                </div>
              ) : null,
              ...g.ids.map((sp) => {
                const idx = avatarStart + avatarOrder.indexOf(sp);
                const on = sp === species;
                return (
                  <button
                    key={sp}
                    ref={setRef(idx)}
                    type="button"
                    role="menuitemradio"
                    aria-checked={on}
                    tabIndex={active === idx ? 0 : -1}
                    className={cls(idx)}
                    onClick={() => onPickAvatar(sp)}
                    onMouseEnter={() => hover(idx)}
                  >
                    <CompanionAvatar look={on ? look : defaultLookFor(sp)} size={36} customRigs={customRigs} />
                    <span>{getSpecies(sp).label}</span>
                  </button>
                );
              }),
            ])}
          </div>
          <div className="cp-menu-sep" role="separator" />
          <button
            ref={setRef(count - 1)}
            type="button"
            role="menuitem"
            tabIndex={active === count - 1 ? 0 : -1}
            className={cls(count - 1)}
            onClick={() => setView('main')}
            onMouseEnter={() => hover(count - 1)}
          >
            {labels.back}
          </button>
        </div>
      ) : (
        <>
          {greeting ? <p className="cp-menu-greeting">{greeting}</p> : null}
          {overview ? <p className="cp-menu-overview">{overview}</p> : null}
          {recentTurns ? (
            <>
              <div className="cp-menu-thread" role="log" aria-label="Recent conversation">
                {recentTurns.map((turn, idx) => (
                  <div
                    key={`${turn.role}-${idx}`}
                    className={`cp-menu-turn cp-menu-turn-${turn.role}`}
                  >
                    {turn.content}
                  </div>
                ))}
              </div>
              {onClearConversation ? (
                <div className="cp-menu-thread-foot">
                  <button
                    type="button"
                    className="cp-menu-thread-clear"
                    onClick={onClearConversation}
                  >
                    Clear thread
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
          {layout === 'ask' && view === 'main' ? (
            <input
              ref={askRef}
              className="cp-menu-ask"
              type="text"
              value={query}
              placeholder={labels.askPlaceholder}
              aria-label={labels.askPlaceholder}
              onChange={(e) => {
                setQuery(e.target.value);
                onTyping(e.target.value.trim().length > 0);
              }}
              onFocus={() => setActive(-1)}
              aria-controls={id}
            />
          ) : null}
          {greeting || overview || layout === 'ask' ? <div className="cp-menu-sep" aria-hidden="true" /> : null}
          <div id={id} role="menu" aria-label={ariaLabel}>
          {rows.map((row) => {
            if (row.kind === 'heading') {
              return (
                <p key={row.key} className="cp-menu-heading" role="presentation">
                  {row.label}
                </p>
              );
            }
            if (row.kind === 'note') {
              return (
                <p key={row.key} className="cp-menu-loading" role="presentation">
                  {row.text}
                </p>
              );
            }
            const { item, index: i } = row;
            const disabled = !!item.disabled;
            const body = <ItemBody item={item} />;
            if (item.href && !item.onSelect && !disabled) {
              return (
                <div key={row.key} ref={setRef(i) as (el: HTMLDivElement | null) => void}>
                  {renderLink({
                    href: item.href,
                    role: 'menuitem',
                    tabIndex: active === i ? 0 : -1,
                    className: cls(i),
                    onClick: () => onSelect(item),
                    onMouseEnter: () => hover(i),
                    children: body,
                  })}
                </div>
              );
            }
            return (
              <button
                key={row.key}
                ref={setRef(i)}
                type="button"
                role={item.kind === 'toggle' ? 'menuitemcheckbox' : 'menuitem'}
                aria-checked={item.kind === 'toggle' ? !!item.checked : undefined}
                aria-disabled={disabled || undefined}
                tabIndex={active === i ? 0 : -1}
                className={cls(i)}
                onClick={() => {
                  if (!disabled) onSelect(item);
                }}
                onMouseEnter={() => hover(i)}
              >
                {body}
              </button>
            );
          })}
          {showKit && kit.length ? (
            <>
              <div className="cp-menu-sep" role="separator" />
              <div className={kit.length > 1 ? 'cp-menu-kit' : undefined}>
                {kit.map((k, j) => {
                  const idx = kitStart + j;
                  return (
                    <button
                      key={k.id}
                      ref={setRef(idx)}
                      type="button"
                      role={k.id === 'quiet' ? 'menuitemcheckbox' : 'menuitem'}
                      aria-checked={k.id === 'quiet' ? !!k.checked : undefined}
                      tabIndex={active === idx ? 0 : -1}
                      className={cls(idx)}
                      onClick={() => (k.id === 'avatar' ? setView('avatars') : k.onSelect())}
                      onMouseEnter={() => hover(idx)}
                    >
                      {k.label}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
          </div>
        </>
      )}
    </div>
  );
}
