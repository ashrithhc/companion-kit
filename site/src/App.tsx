import {
  type CompanionAskContext,
  type CompanionController,
  type CompanionCueBus,
  type CompanionHostPerch,
  type CompanionHostPortal,
  type CompanionLook,
  type CompanionMenuItem,
  type CompanionNotice,
  type CompanionService,
  type DialogueMessage,
  COMPANION_QUIET_MS,
  CompanionHost,
  createCompanionController,
  createCompanionCueBus,
  createCompanionPrefsStore,
  createDialogueSkill,
  runStops,
  speciesGreeting,
  writeCompanionQuietUntil,
} from '@ashrithhc/companion-react';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { Shepherds } from './Shepherds';

const REPO = 'https://github.com/ashrithhc/companion-kit';
const DOCS = '/companion-kit/';
const INSTALL = 'npm i @ashrithhc/companion-core @ashrithhc/companion-react';

/**
 * lead: moves around the whole stage.
 * roam: keeps to its own short route between two spots.
 * rest: sits on its seat and fidgets (calm motion).
 */
type Role = 'lead' | 'roam' | 'rest';

/** Where the member's home spot is drawn. */
type Row = 'top' | 'mid' | 'floor';

type Member = {
  id: string;
  name: string;
  look: CompanionLook;
  role: Role;
  /** Row of its seat. Roamers whose home is a stage spot (spider, butterfly) have none. */
  row?: Row;
  /** Seat width multiplier for the big ones (dragon, elephant + calf). */
  wide?: number;
  /** Button label for the species' signature act. */
  act: string;
  /** Stage spot ids this member travels to (roam / lead). */
  visits?: string[];
  /** Roamers that live on a stage spot instead of a seat. */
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
  {
    id: 'gandalf',
    name: 'Gandalf',
    look: 'grey',
    role: 'lead',
    row: 'floor',
    wide: 1.3,
    act: 'Flare the staff',
    visits: ['cloud', 'top-end', 'mid-end'],
  },
  {
    id: 'bob',
    name: 'Bob',
    look: 'ash',
    role: 'roam',
    row: 'floor',
    act: 'Thumbs up',
    visits: ['sign'],
  },
  { id: 'elephant', name: 'Elephant', look: 'dusty', role: 'rest', row: 'floor', wide: 2.1, act: 'Spray' },
  // Roamers that live on stage spots rather than seats.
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

const LEAD = CAST.find((m) => m.role === 'lead')!;
const ROW_LABEL: Record<Row, string> = { top: 'Top shelf', mid: 'Middle shelf', floor: 'Floor' };
const byRow = (row: Row) => CAST.filter((m) => m.row === row);

/** Draw scale for every avatar on the stage, by viewport width. */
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

// New keys: the old tile demo saved everyone as `lively`.
const prefs = Object.fromEntries(
  CAST.map((m) => [
    m.id,
    createCompanionPrefsStore({
      key: `companion-kit.stage.${m.id}`,
      defaults: {
        look: m.look,
        motion: m.role === 'rest' ? 'calm' : 'lively',
        corner: 'br',
        visible: true,
      },
    }),
  ]),
) as Record<string, ReturnType<typeof createCompanionPrefsStore>>;

const controllers = Object.fromEntries(
  CAST.map((m) => [m.id, createCompanionController()]),
) as Record<string, CompanionController>;

const leadBus: CompanionCueBus = createCompanionCueBus();

const CAST_STOPS = [
  { target: '#spot-cloud', then: 'staffFlare' as const, text: 'Up on the cloud.' },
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

/** Rest windows: the lead hops often; roamers take their time. */
const REST = {
  lead: { home: { min: 2_400, max: 4_800 }, visit: { min: 2_200, max: 4_200 } },
  roam: { home: { min: 4_500, max: 9_000 }, visit: { min: 3_000, max: 6_000 } },
};

function perchesFor(m: Member): CompanionHostPerch[] {
  const home = m.homeSpot ? `#spot-${m.homeSpot}` : `#seat-${m.id}`;
  if (m.role === 'rest') return [{ id: 'home', target: home, home: true }];
  const rest = REST[m.role];
  return [
    { id: 'home', target: home, home: true, restMs: rest.home },
    ...(m.visits ?? []).map((v) => ({ id: v, target: `#spot-${v}`, restMs: rest.visit })),
  ];
}

const perches = Object.fromEntries(CAST.map((m) => [m.id, perchesFor(m)])) as Record<
  string,
  CompanionHostPerch[]
>;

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

/** A seat: room above for the avatar, a plank it stands on, and a name tag. */
function Seat({ m }: { m: Member }) {
  return (
    <li className={`seat seat-${m.role}`} style={{ '--k': m.wide ?? 1 } as CSSProperties}>
      <span className="seat-pad" id={`seat-${m.id}`} aria-hidden="true" />
      <span className="seat-name">{m.name}</span>
    </li>
  );
}

/** An empty spot someone travels to. */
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
      {/* Blank tag keeps the plank level with the named seats beside it. */}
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

      {/* The spider's lane: a beam at the top, a thread down to the floor. Kept out of the shelves so wrapping never moves it. */}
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
          {row === 'floor' ? (
            <>
              <Spot id="sign" />
              <Spot id="flower-b" />
            </>
          ) : null}
        </ul>
      ))}
    </div>
  );
}

function Roster({ hidden, onIntroduce }: { hidden: string[]; onIntroduce: () => void }) {
  const groups: { role: Role; title: string; note: string }[] = [
    { role: 'lead', title: 'Lead', note: 'Moves around the whole stage' },
    { role: 'roam', title: 'On the move', note: 'Each keeps to one short route' },
    { role: 'rest', title: 'Resting', note: 'Sit, blink and fidget' },
  ];
  const restoreAll = () => hidden.forEach((id) => prefs[id].set({ visible: true }));
  return (
    <div className="roster">
      <div className="roster-bar">
        <button type="button" className="btn" onClick={onIntroduce}>
          Introduce the cast
        </button>
        <p className="roster-chord">
          Butterfly dances on Ctrl/Cmd+Shift+B, and that chord does nothing while typing in a field.
          Gandalf still opens on Ctrl/Cmd+Shift+M.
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
  const servicesRef = useRef<() => CompanionService[]>(() => []);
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
    const until = asleep ? Date.now() + COMPANION_QUIET_MS : 0;
    for (const member of CAST) writeCompanionQuietUntil(prefs[member.id].key, until);
  }, []);

  const introduce = () => {
    const ticket = ++introGen.current;
    const visible = CAST.filter((member) => !hidden.includes(member.id));
    void (async () => {
      await runStops(controllers.gandalf, leadBus, CAST_STOPS);
      if (introGen.current !== ticket) return;
      for (let i = 0; i < visible.length; i += 4) {
        if (introGen.current !== ticket) return;
        await Promise.all(visible.slice(i, i + 4).map((member) => awaitSignature(controllers[member.id])));
      }
    })();
  };

  const onAsk = (query: string, ctx: CompanionAskContext) => {
    const skill = createDialogueSkill({
      enabled: true,
      endpoint: 'mock://dialogue',
      transport: {
        async send(message) {
          if (message.toLowerCase().includes('offline')) throw new Error('offline');
          const label = ctx.serviceLabels.find((item) => item.length > 0) ?? 'Show the install line';
          return `${ctx.pathname ?? '/demo'}: ${label}. You asked “${message}”.`;
        },
      },
    });
    void (async () => {
      askHistory.current = [...askHistory.current, { role: 'user', content: query }];
      try {
        const reply = await controllers.gandalf.whileBusy(() => skill.ask(query, askHistory.current), {
          busy: 'work',
          success: 'cheer',
        });
        askHistory.current = [...askHistory.current, { role: 'companion', content: reply }];
        leadBus.show({ id: 'ask', text: reply });
      } catch {
        leadBus.show({ id: 'ask', text: 'No reply. The line is down.' });
      }
    })();
  };

  return (
    <div className="page">
      <header className="topbar">
        <a className="wordmark" href={DOCS}>
          companion-kit
        </a>
        <nav className="topnav" aria-label="Site">
          <a href={DOCS}>Docs</a>
          <a href={REPO} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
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
              {LEAD.name} leads and hops all over the stage. A few others keep to short routes
              of their own, and the rest sit on the shelves. Tap any of them to open its menu.
            </p>
          </div>

          <Stage scale={scale} />
          <Roster hidden={hidden} onIntroduce={introduce} />
          <Shepherds
            controller={controllers.gandalf}
            counsel={controllers.lawyerHat}
            bus={leadBus}
            memoryKey={`${prefs.gandalf.key}.memory`}
            servicesRef={servicesRef}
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

      {/* The lead renders last so it draws over the rest while it travels. */}
      {[...CAST.filter((m) => m.role !== 'lead'), LEAD].map((m) => {
        const lead = m.role === 'lead';
        return (
          <CompanionHost
            key={m.id}
            primary={lead}
            look={m.look}
            size={lead ? scale * 1.25 : scale}
            prefsStore={prefs[m.id]}
            controller={controllers[m.id]}
            defaultPerches={false}
            hotkey={lead ? undefined : false}
            hotkeys={m.id === 'butterfly' ? { monarch: 'mod+shift+b' } : undefined}
            onHotkey={m.id === 'butterfly' ? () => controllers.butterfly.play('dance') : undefined}
            perches={perches[m.id]}
            portals={lead ? portals : undefined}
            mode="signed-in"
            className={lead ? 'cp-lead' : undefined}
            greeting={speciesGreeting}
            kitItems={['quiet', 'home', 'hide']}
            menuLayout={lead ? 'ask' : 'sections'}
            menuOverview={`${m.name}. ${m.act}.`}
            menuKey={lead ? menuKey : undefined}
            pathname={lead ? pathname : undefined}
            getMenuItems={() => menuFor(m)}
            getServices={lead ? () => servicesRef.current() : undefined}
            onNavigate={navigate}
            onAsk={lead ? onAsk : undefined}
            cueBus={lead ? leadBus : undefined}
            cueText={m.id === 'lawyerHat' ? counselCue : undefined}
            memory={lead ? true : undefined}
            waitingCount={lead ? waiting : undefined}
            idleMs={lead ? 20_000 : undefined}
            onIdle={
              lead
                ? () => {
                    const text = document.querySelector('[data-shepherd-heading]')?.textContent?.trim();
                    if (text) leadBus.show({ id: 'idle', text });
                  }
                : undefined
            }
            acts={
              lead
                ? {
                    click: 'menu+react',
                    route: 'think',
                    idle: 'think',
                    busy: 'pace',
                    success: 'cheer',
                    error: 'shake',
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
