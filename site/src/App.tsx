import {
  type CompanionAskContext,
  type CompanionController,
  type CompanionCueBus,
  type CompanionHostPerch,
  type CompanionHostPortal,
  type CompanionLook,
  type CompanionMenuItem,
  type CompanionNotice,
  type CompanionReplyChunk,
  type CompanionService,
  type DialogueMessage,
  CompanionHost,
  createCompanionController,
  createCompanionCueBus,
  createCompanionPrefsStore,
  createDialogueSkill,
  quietCast,
  runStops,
  speciesForLook,
  speciesGreeting,
  streamDialogueReply,
  wakeCast,
} from '@ashrithhc/companion-react';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { Shepherds } from './Shepherds';

const REPO = 'https://github.com/ashrithhc/companion-kit';
const DOCS = '/companion-kit/';
const INSTALL = 'npm i @ashrithhc/companion-core @ashrithhc/companion-react';

/**
 * director: Gandalf on the top bar — catalog, cast intro, guided tour.
 * guide:    Bob in the bottom-right corner — always on screen for form, save, wizard, ask.
 * roam:     short stage routes (Spider also crawls show-me stops & landmarks).
 * rest:     sits on its shelf seat and fidgets (calm motion).
 */
type Role = 'director' | 'guide' | 'roam' | 'rest';

/** Where a seated member's home plank is drawn. */
type Row = 'top' | 'mid' | 'floor';

type Member = {
  id: string;
  name: string;
  look: CompanionLook;
  role: Role;
  dock?: 'bar' | 'corner';
  row?: Row;
  wide?: number;
  act: string;
  visits?: string[];
  homeSpot?: string;
};

const CAST: readonly Member[] = [
  // Top shelf: birds and things that float.
  { id: 'owl', name: 'Owlet', look: 'night', role: 'rest', row: 'top', act: 'Cheer' },
  { id: 'raven', name: 'Raven', look: 'ink', role: 'rest', row: 'top', act: 'Cheer' },
  { id: 'eagle', name: 'Eagle', look: 'bald', role: 'rest', row: 'top', act: 'Screech' },
  { id: 'peacock', name: 'Peacock', look: 'plume', role: 'rest', row: 'top', act: 'Fan out' },
  { id: 'bat', name: 'Bat', look: 'cave', role: 'rest', row: 'top', act: 'Cape flare' },
  { id: 'lantern', name: 'Lantern', look: 'ember', role: 'rest', row: 'top', act: 'Cheer' },
  { id: 'plane', name: 'Plane', look: 'note', role: 'rest', row: 'top', act: 'Cheer' },
  // Middle shelf: characters and objects.
  { id: 'guru', name: 'Guru', look: 'saffron', role: 'rest', row: 'mid', act: 'Cheer' },
  { id: 'hat', name: 'Wind hat', look: 'tweed', role: 'rest', row: 'mid', act: 'Cheer' },
  { id: 'lawyerHat', name: 'Counsel', look: 'brief', role: 'rest', row: 'mid', act: 'Gavel' },
  { id: 'dice', name: 'Dice', look: 'ivory', role: 'rest', row: 'mid', act: 'Cheer' },
  { id: 'cobra', name: 'Cobra', look: 'olive', role: 'rest', row: 'mid', act: 'Hiss' },
  { id: 'penguin', name: 'Penguin', look: 'tuxedo', role: 'rest', row: 'mid', act: 'Flap' },
  { id: 'assassin', name: 'Shade', look: 'shroud', role: 'rest', row: 'mid', act: 'Flip' },
  { id: 'hummingbird', name: 'Hummer', look: 'emerald', role: 'rest', row: 'mid', act: 'Cheer' },
  // Floor.
  { id: 'dragon', name: 'Dragon', look: 'soot', role: 'rest', row: 'floor', wide: 1.7, act: 'Breathe fire' },
  {
    id: 'parrot',
    name: 'Parrot',
    look: 'leaf',
    role: 'roam',
    row: 'floor',
    act: 'Cheer',
    visits: ['branch'],
  },
  { id: 'elephant', name: 'Elephant', look: 'dusty', role: 'rest', row: 'floor', wide: 2.1, act: 'Spray' },
  // On-screen shepherds & roamers.
  {
    id: 'gandalf',
    name: 'Gandalf',
    look: 'grey',
    role: 'director',
    dock: 'bar',
    act: 'Flare the staff',
  },
  {
    id: 'bob',
    name: 'Bob',
    look: 'ash',
    role: 'guide',
    dock: 'corner',
    act: 'Thumbs up',
  },
  {
    id: 'spider',
    name: 'Spider',
    look: 'plum',
    role: 'roam',
    act: 'Cheer',
    homeSpot: 'beam',
    visits: ['web'],
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    look: 'monarch',
    role: 'roam',
    act: 'Dance',
    homeSpot: 'flower-a',
    visits: ['flower-b'],
  },
];

const ROW_LABEL: Record<Row, string> = { top: 'Top shelf', mid: 'Middle shelf', floor: 'Floor' };
const byRow = (row: Row) => CAST.filter((m) => m.row === row);

/** Draw scale for stage avatars by viewport width. */
function scaleFor(width: number): number {
  if (width < 520) return 0.58;
  if (width < 1000) return 0.74;
  return 1;
}

function useStageScale(): number {
  const [scale, setScale] = useState(() =>
    typeof window === 'undefined' ? 1 : scaleFor(window.innerWidth),
  );
  useEffect(() => {
    const onResize = () => setScale(scaleFor(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

const prefs = Object.fromEntries(
  CAST.map((m) => [
    m.id,
    createCompanionPrefsStore({
      key: `companion-kit.stage.${m.id}`,
      defaults: {
        look: m.look,
        motion: m.role === 'rest' || m.role === 'director' || m.role === 'guide' ? 'calm' : 'lively',
        corner: 'br',
        visible: true,
      },
    }),
  ]),
) as Record<string, ReturnType<typeof createCompanionPrefsStore>>;

const controllers = Object.fromEntries(
  CAST.map((m) => [m.id, createCompanionController()]),
) as Record<string, CompanionController>;

const bobBus: CompanionCueBus = createCompanionCueBus();
const gandalfBus: CompanionCueBus = createCompanionCueBus();
const spiderBus: CompanionCueBus = createCompanionCueBus();

const CAST_STOPS = [
  { target: '#spot-cloud', then: 'staffFlare' as const, text: 'Up on the cloud.', scroll: 'if-needed' as const },
  { target: '#spot-top-end', then: 'point' as const, text: 'Along the top shelf.' },
  { target: '#spot-mid-end', then: 'point' as const, text: 'And the middle shelf.' },
];

/** Wait for the signature's act-end notice. Registered before play so a snap still resolves. */
function awaitSignature(controller: CompanionController): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      off();
      window.clearTimeout(timer);
      resolve();
    };
    const off = controller.observe((notice: CompanionNotice) => {
      if (notice.type === 'act') finish();
    });
    const timer = window.setTimeout(finish, 4000);
    controller.play('signature');
  });
}

const ROAM_REST = { home: { min: 4_500, max: 9_000 }, visit: { min: 3_200, max: 6_000 } };

function perchesFor(m: Member): CompanionHostPerch[] | undefined {
  if (m.dock === 'corner') return undefined; // Uses kit corner perches so Bob stays on screen!
  if (m.dock === 'bar') return [{ id: 'home', target: '#bar-gandalf', home: true }];
  const home = m.homeSpot ? `#spot-${m.homeSpot}` : `#seat-${m.id}`;
  if (m.role === 'rest') return [{ id: 'home', target: home, home: true }];
  return [
    { id: 'home', target: home, home: true, restMs: ROAM_REST.home },
    ...(m.visits ?? []).map((v) => ({ id: v, target: `#spot-${v}`, restMs: ROAM_REST.visit })),
  ];
}

const perches = Object.fromEntries(
  CAST.flatMap((m) => {
    const defs = perchesFor(m);
    return defs ? [[m.id, defs] as const] : [];
  }),
) as Record<string, CompanionHostPerch[]>;

function openRepo() {
  window.open(REPO, '_blank', 'noopener,noreferrer');
}

function navigate(href: string) {
  if (href.startsWith('#')) {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  window.open(href, '_blank', 'noopener,noreferrer');
}

function menuFor(m: Member): CompanionMenuItem[] {
  return [
    {
      id: 'signature',
      label: m.act,
      kind: 'action',
      onSelect: () => controllers[m.id].play('signature'),
    },
    { href: DOCS, label: 'Read the docs', onSelect: () => (window.location.href = DOCS) },
    { href: REPO, label: 'Open repository', onSelect: openRepo },
  ];
}

let catalogGen = 0;

/**
 * Gandalf's menu: all 22 built-in cast members. Picking one scrolls to and flies
 * Gandalf beside that avatar on the UI, then triggers its signature action (spray,
 * dance, breatheFire, gavel, …) right on arrival.
 */
function catalogItems(): CompanionMenuItem[] {
  const cast = CAST.map((m) => {
    const species = speciesForLook(m.look);
    const away = !prefs[m.id].get().visible;
    return {
      id: `who-${m.id}`,
      label: m.name,
      hint: `${species.label} · ${m.act}`,
      kind: 'action' as const,
      disabled: away ? 'Hidden' : undefined,
      onSelect: () => {
        const ticket = ++catalogGen;
        const intro = `${m.name}, the ${species.label.toLowerCase()}. ${m.act}.`;
        if (m.id === 'gandalf') {
          controllers.gandalf.play('signature');
          gandalfBus.show({ id: 'who', text: intro });
          return;
        }
        void (async () => {
          const seatTarget =
            m.dock === 'corner'
              ? `.cp-member-${m.id}`
              : m.homeSpot
                ? `#spot-${m.homeSpot}`
                : `#seat-${m.id}`;
          const visit = controllers.gandalf.goTo(seatTarget, {
            scroll: m.dock === 'corner' ? false : 'if-needed',
            edge: 'top',
            align: 'center',
            offset: m.dock === 'corner' ? { x: -64, y: 56 } : { x: 46, y: 0 },
            dwellMs: 4500,
            then: 'point',
          });
          if (m.role === 'roam') {
            await Promise.all([visit, controllers[m.id].goHome()]);
          } else {
            await visit;
          }
          if (catalogGen !== ticket) return;
          gandalfBus.show({ id: 'who', text: intro });
          controllers[m.id].play('signature');
        })();
      },
    };
  });
  return [
    ...cast,
    { href: DOCS, label: 'Read the docs', onSelect: () => (window.location.href = DOCS) },
    { href: REPO, label: 'Open repository', onSelect: openRepo },
  ];
}

function InstallLine() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div
      className="install"
      id="install"
      data-companion-portal="install"
      data-companion-label="Install line"
      data-companion-keywords="npm"
    >
      <code>{INSTALL}</code>
      <button type="button" className="install-copy" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

/** Ids of members hidden through their menu's "hide" item. */
function useHidden(): string[] {
  const read = () => CAST.filter((m) => !prefs[m.id].get().visible).map((m) => m.id);
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    setHidden(read());
    const offs = CAST.map((m) => prefs[m.id].subscribe(() => setHidden(read())));
    return () => offs.forEach((off) => off());
  }, []);
  return hidden;
}

function Seat({ m }: { m: Member }) {
  return (
    <li className={`seat seat-${m.role}`} style={{ '--k': m.wide ?? 1 } as CSSProperties}>
      <span className="seat-pad" id={`seat-${m.id}`} aria-hidden="true" />
      <span className="seat-name">{m.name}</span>
    </li>
  );
}

function Spot({ id, label, portal }: { id: string; label?: string; portal?: boolean }) {
  const name = label ?? id;
  return (
    <li className={`seat seat-spot spot-${id}`}>
      <span
        className="seat-pad"
        id={`spot-${id}`}
        aria-hidden="true"
        {...(portal
          ? {
              'data-companion-portal': id,
              'data-companion-label': name,
              'data-companion-keywords': id,
            }
          : {})}
      />
      <span className="seat-name" aria-hidden="true">
        {label ?? '\u00a0'}
      </span>
    </li>
  );
}

function Stage({ scale }: { scale: number }) {
  return (
    <div className="stage" style={{ '--s': scale } as CSSProperties}>
      <div className="stage-sky" aria-hidden="true">
        <span className="sky-branch">
          <span className="sky-pad" id="spot-branch" />
        </span>
        <span className="sky-cloud">
          <span
            className="sky-pad"
            id="spot-cloud"
            data-companion-portal="cloud"
            data-companion-label="Cloud"
            data-companion-keywords="cloud"
          />
        </span>
      </div>

      <div className="lane" aria-hidden="true">
        <span className="sky-pad lane-beam" id="spot-beam" />
        <span className="lane-thread" />
        <span className="lane-web" id="spot-web" />
      </div>

      {(['top', 'mid', 'floor'] as const).map((row) => (
        <ul key={row} className={`shelf shelf-${row}`} aria-label={ROW_LABEL[row]}>
          {row === 'floor' ? <Spot id="flower-a" /> : null}
          {byRow(row).map((m) => (
            <Seat key={m.id} m={m} />
          ))}
          {row === 'top' ? <Spot id="top-end" label="Top end" portal /> : null}
          {row === 'mid' ? <Spot id="mid-end" label="Middle end" portal /> : null}
          {row === 'floor' ? <Spot id="flower-b" /> : null}
        </ul>
      ))}
    </div>
  );
}

function Roster({ hidden, onIntroduce }: { hidden: string[]; onIntroduce: () => void }) {
  const groups: { role: Role; title: string; note: string }[] = [
    { role: 'guide', title: 'On the page', note: 'Bob stays in the bottom-right corner for forms, saves, wizard, and ask (draggable)' },
    { role: 'director', title: 'On the bar', note: 'Gandalf sits on the top bar for the cast catalog, cast intro, and guided tour' },
    { role: 'roam', title: 'On the move', note: 'Spider handles landmarks & show-me stops; Parrot and Butterfly roam the stage' },
    { role: 'rest', title: 'Resting', note: 'Sit, blink, fidget — Counsel handles consent dialogs' },
  ];
  const restoreAll = () => hidden.forEach((id) => prefs[id].set({ visible: true }));
  return (
    <div className="roster">
      <div className="roster-bar">
        <button type="button" className="btn" onClick={onIntroduce}>
          Introduce the cast
        </button>
        <p className="roster-chord">
          Bob opens on Ctrl/Cmd+Shift+M. Butterfly dances on Ctrl/Cmd+Shift+B (ignored while typing in a field).
        </p>
      </div>
      {groups.map((g) => (
        <div key={g.role} className={`roster-group roster-${g.role}`}>
          <p className="roster-title">
            <span className="roster-dot" aria-hidden="true" />
            {g.title}
            <span className="roster-note">{g.note}</span>
          </p>
          <ul className="roster-chips">
            {CAST.filter((m) => m.role === g.role).map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className="chip"
                  disabled={hidden.includes(m.id)}
                  onClick={() => controllers[m.id].play('signature')}
                  title={`${m.name}: ${m.act}`}
                >
                  <span className="chip-name">{m.name}</span>
                  <span className="chip-act">{m.act}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {hidden.length > 0 ? (
        <button type="button" className="btn restore-all" onClick={restoreAll}>
          Bring back {hidden.length} hidden
        </button>
      ) : null}
    </div>
  );
}

export function App() {
  const scale = useStageScale();
  const hidden = useHidden();
  const [pathname, setPathname] = useState('/demo/form');
  const [waiting, setWaiting] = useState(3);
  const [menuKey, setMenuKey] = useState(0);
  const [portals, setPortals] = useState<CompanionHostPortal[]>([]);
  const [counselCue, setCounselCue] = useState<string | null>(null);
  const [conversation, setConversation] = useState<DialogueMessage[]>([]);
  const bobServicesRef = useRef<() => CompanionService[]>(() => []);
  const spiderServicesRef = useRef<() => CompanionService[]>(() => []);
  const askHistory = useRef<DialogueMessage[]>([]);
  const introGen = useRef(0);

  const bumpMenu = useCallback(() => setMenuKey((n) => n + 1), []);
  const takePortals = useCallback((next: CompanionHostPortal[]) => {
    setPortals((prev) => {
      const same =
        prev.length === next.length &&
        prev.every(
          (item, i) =>
            item.id === next[i]?.id && item.target === next[i]?.target && item.enabled === next[i]?.enabled,
        );
      return same ? prev : next;
    });
  }, []);
  const onDanger = useCallback((open: boolean) => {
    setCounselCue(open ? 'This cannot be undone.' : null);
  }, []);
  const onWaiting = useCallback((count: number) => {
    setWaiting(count);
    setMenuKey((n) => n + 1);
  }, []);
  const onQuietAll = useCallback((asleep: boolean) => {
    const stores = CAST.map((member) => prefs[member.id]);
    if (asleep) quietCast(stores);
    else wakeCast(stores);
  }, []);

  const introduce = () => {
    const ticket = ++introGen.current;
    const visible = CAST.filter((member) => !hidden.includes(member.id));
    void (async () => {
      await runStops(controllers.gandalf, gandalfBus, CAST_STOPS);
      if (introGen.current !== ticket) return;
      for (let i = 0; i < visible.length; i += 4) {
        if (introGen.current !== ticket) return;
        await Promise.all(visible.slice(i, i + 4).map((member) => awaitSignature(controllers[member.id])));
      }
      if (introGen.current === ticket) void controllers.gandalf.goHome();
    })();
  };

  const onAsk = (query: string, ctx: CompanionAskContext) => {
    const lower = query.toLowerCase();
    const skill = createDialogueSkill({
      enabled: true,
      endpoint: 'mock://dialogue',
      transport: {
        async send(message) {
          if (message.toLowerCase().includes('offline')) throw new Error('offline');
          const label = ctx.serviceLabels.find((item) => item.length > 0) ?? 'Next invalid field';
          return `${ctx.pathname ?? '/demo'}: ${label}. You asked “${message}”.`;
        },
        async *stream(message): AsyncIterable<CompanionReplyChunk> {
          if (message.toLowerCase().includes('offline')) throw new Error('offline');
          const label = ctx.serviceLabels.find((item) => item.length > 0) ?? 'Next invalid field';
          const wantsInstall = lower.includes('install') || lower.includes('npm');
          const wantsForm = lower.includes('form') || lower.includes('email') || lower.includes('error');
          const wantsDelete = lower.includes('delete') || lower.includes('danger');
          const tokens = wantsInstall
            ? ['Install both packages ', 'right here ', 'via npm.']
            : wantsForm
              ? ['Check the Email field ', '— Bob perches clear ', 'of the label.']
              : wantsDelete
                ? ['Counsel handles ', 'destructive confirm ', 'dialogs down here.']
                : [`${ctx.pathname ?? '/demo'}: `, `${label}. `, `You asked “${message}”.`];
          for (const token of tokens) {
            await new Promise((r) => window.setTimeout(r, 100));
            yield token;
          }
          if (wantsInstall) {
            yield {
              goTo: '#install',
              mark: true,
              act: 'point',
              scroll: 'if-needed',
              followUps: ['Check form error', 'Who handles delete?'],
            };
          } else if (wantsForm) {
            yield {
              goTo: '#field-email',
              edge: 'top',
              align: 'end',
              mark: true,
              hold: true,
              act: 'point',
              scroll: 'if-needed',
              followUps: ['Install command'],
            };
          } else if (wantsDelete) {
            yield {
              goTo: '#consent-card',
              edge: 'top',
              align: 'end',
              mark: true,
              act: 'point',
              scroll: 'if-needed',
              followUps: ['Check form error'],
            };
          } else {
            yield {
              followUps: ['Check form error', 'Install command'],
            };
          }
        },
      },
    });
    void (async () => {
      askHistory.current = [...askHistory.current, { role: 'user', content: query }];
      setConversation([...askHistory.current]);
      try {
        const reply = await streamDialogueReply(
          skill.stream(query, askHistory.current),
          controllers.bob,
          bobBus,
          {
            busy: 'work',
            success: 'thumbsUp',
            error: 'shrug',
            pendingText: 'Checking…',
            onFollowUp: (nextPrompt) => onAsk(nextPrompt, ctx),
          },
        );
        askHistory.current = [...askHistory.current, { role: 'companion', content: reply.text }];
        setConversation([...askHistory.current]);
      } catch {
        bobBus.show({ id: 'ask', text: 'No reply. The line is down.', tone: 'error' });
      }
    })();
  };

  // Render on-screen shepherds last so they always draw over seated cast members during travel.
  const orderedCast = [
    ...CAST.filter((m) => m.id !== 'spider' && m.id !== 'gandalf' && m.id !== 'bob'),
    CAST.find((m) => m.id === 'spider')!,
    CAST.find((m) => m.id === 'gandalf')!,
    CAST.find((m) => m.id === 'bob')!,
  ];

  return (
    <div className="page">
      <header className="topbar">
        <a className="wordmark" href={DOCS}>
          companion-kit
        </a>
        <div className="topbar-right">
          <span className="bar-perch" id="bar-gandalf" aria-hidden="true" />
          <nav className="topnav" aria-label="Site">
            <a href={DOCS}>Docs</a>
            <a href={REPO} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>Little guides that live in the corner of your app.</h1>
          <div className="hero-side">
            <p className="lede">
              companion-kit gives a React app a small animated character. It flies or walks
              between spots on the page, reacts when clicked, and opens a menu you fill with your
              own actions.
            </p>
            <InstallLine />
            <div className="hero-links">
              <a className="btn btn-solid" href={DOCS}>
                Read the docs
              </a>
              <a className="btn" href={REPO} target="_blank" rel="noreferrer">
                View source
              </a>
            </div>
          </div>
        </section>

        <section className="cast" id="cast" aria-labelledby="cast-heading">
          <div className="cast-head">
            <h2 id="cast-heading">{CAST.length} companions, one stage</h2>
            <p>
              <strong>Bob</strong> stays in the bottom-right corner as your on-screen form and ask
              shepherd. <strong>Gandalf</strong> sits on the top bar with the cast catalog and
              guided tour. <strong>Spider</strong> crawls page landmarks, and <strong>Counsel</strong>{' '}
              guards destructive dialogs.
            </p>
          </div>

          <Stage scale={scale} />
          <Roster hidden={hidden} onIntroduce={introduce} />
          <Shepherds
            bob={controllers.bob}
            gandalf={controllers.gandalf}
            spider={controllers.spider}
            counsel={controllers.lawyerHat}
            bobBus={bobBus}
            gandalfBus={gandalfBus}
            spiderBus={spiderBus}
            memoryKey={`${prefs.bob.key}.memory`}
            bobServicesRef={bobServicesRef}
            spiderServicesRef={spiderServicesRef}
            onPathname={setPathname}
            onPortals={takePortals}
            onDanger={onDanger}
            onWaiting={onWaiting}
            onQuietAll={onQuietAll}
            onMenuBump={bumpMenu}
          />
        </section>

        <section className="how" aria-labelledby="how-heading">
          <h2 id="how-heading">What you get</h2>
          <dl>
            <div>
              <dt>A flight engine</dt>
              <dd>
                Point it at elements on your page. It plans the trip, lands on the target, and
                comes home when the user scrolls away.
              </dd>
            </div>
            <div>
              <dt>Looks you can swap</dt>
              <dd>
                Every character is plain SVG with colour themes. Users pick one and the choice
                is saved for their next visit.
              </dd>
            </div>
            <div>
              <dt>A menu you control</dt>
              <dd>
                Pass in your own links and actions. The companion shows them in a tidy popover
                with quiet, home, and hide built in.
              </dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className="footer">
        <p>
          MIT licensed. Source on <a href={REPO}>GitHub</a>.
        </p>
      </footer>

      {orderedCast.map((m) => {
        const isBob = m.id === 'bob';
        const isGandalf = m.id === 'gandalf';
        const isSpider = m.id === 'spider';
        const isCounsel = m.id === 'lawyerHat';
        return (
          <CompanionHost
            key={m.id}
            primary={isBob}
            look={m.look}
            size={isBob ? 1 : isGandalf ? Math.max(0.82, scale * 0.92) : scale}
            prefsStore={prefs[m.id]}
            controller={controllers[m.id]}
            defaultPerches={isBob}
            hotkey={isBob ? undefined : false}
            hotkeys={m.id === 'butterfly' ? { monarch: 'mod+shift+b' } : undefined}
            onHotkey={m.id === 'butterfly' ? () => controllers.butterfly.play('dance') : undefined}
            perches={perches[m.id]}
            portals={isBob || isSpider ? portals : undefined}
            mode="signed-in"
            className={
              isBob || isGandalf ? `cp-lead cp-member-${m.id}` : `cp-member-${m.id}`
            }
            greeting={speciesGreeting}
            kitItems={isBob ? ['avatar', 'quiet', 'home', 'hide'] : ['quiet', 'home', 'hide']}
            menuLayout={isBob ? 'ask' : 'sections'}
            menuOverview={
              isBob
                ? 'Bob — on-screen guide for forms, saves, wizard, and ask. Drag him to any corner.'
                : isGandalf
                  ? 'Gandalf — cast director & 22-avatar catalog.'
                  : `${m.name}. ${m.act}.`
            }
            menuKey={isBob || isSpider || isGandalf ? menuKey : undefined}
            pathname={isBob ? pathname : undefined}
            getMenuItems={() => (isGandalf ? catalogItems() : menuFor(m))}
            getServices={
              isBob
                ? () => bobServicesRef.current()
                : isSpider
                  ? () => spiderServicesRef.current()
                  : undefined
            }
            onNavigate={navigate}
            onAsk={isBob ? onAsk : undefined}
            conversation={isBob ? conversation : undefined}
            onClearConversation={
              isBob
                ? () => {
                    askHistory.current = [];
                    setConversation([]);
                  }
                : undefined
            }
            cueBus={isBob ? bobBus : isGandalf ? gandalfBus : isSpider ? spiderBus : undefined}
            cueText={isCounsel ? counselCue : undefined}
            cuePlacement={isBob || isGandalf || isSpider || isCounsel ? 'companion' : 'corner'}
            draggable={isBob || isGandalf}
            memory={isBob ? true : undefined}
            waitingCount={isBob ? waiting : undefined}
            idleMs={isBob ? 20_000 : undefined}
            onIdle={
              isBob
                ? () => {
                    const text = document.querySelector('[data-shepherd-heading]')?.textContent?.trim();
                    if (text) bobBus.show({ id: 'idle', text });
                  }
                : undefined
            }
            acts={
              isBob
                ? {
                    click: 'menu+react',
                    route: 'think',
                    idle: 'think',
                    busy: 'work',
                    success: 'thumbsUp',
                    error: 'shrug',
                    cue: 'none',
                  }
                : isGandalf
                  ? {
                      click: 'menu+react',
                      busy: 'work',
                      success: 'staffFlare',
                      cue: 'none',
                    }
                  : { click: 'menu+react' }
            }
          />
        );
      })}
    </div>
  );
}
