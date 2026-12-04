import {
  type CompanionController,
  type CompanionLook,
  type CompanionMenuItem,
  CompanionHost,
  CompanionRestoreChip,
  createCompanionController,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';
import { useState } from 'react';

const REPO = 'https://github.com/ashrithhc/companion-kit';
const DOCS = '/companion-kit/';
const INSTALL = 'npm i @ashrithhc/companion-core @ashrithhc/companion-react';

type CastId = 'gandalf' | 'parrot' | 'owl' | 'spider' | 'bob' | 'dragon' | 'elephant';

type CastMember = {
  id: CastId;
  name: string;
  look: CompanionLook;
  /** How it gets around, in a few words. */
  moves: string;
  blurb: string;
  /** Button label for the species' signature act. */
  act: string;
  primary?: boolean;
  className?: string;
};

/** Order matches the grid: Gandalf's big tile first, the two large animals last. */
const CAST: readonly CastMember[] = [
  {
    id: 'gandalf',
    name: 'Gandalf',
    look: 'grey',
    moves: 'Rides a cloud',
    blurb:
      'The lead guide. He drifts between perches on a small cloud, greets you when you arrive, and lights his staff when a task finishes.',
    act: 'Flare the staff',
    primary: true,
    className: 'cp-cast-hero',
  },
  {
    id: 'parrot',
    name: 'Parrot',
    look: 'leaf',
    moves: 'Flies',
    blurb: 'Quick and chatty. Takes the shortest line to wherever it is needed.',
    act: 'Cheer',
  },
  {
    id: 'owl',
    name: 'Owlet',
    look: 'night',
    moves: 'Flies',
    blurb: 'Prefers high perches and quiet pages. Blinks a lot.',
    act: 'Cheer',
  },
  {
    id: 'spider',
    name: 'Spider',
    look: 'plum',
    moves: 'Rappels on a thread',
    blurb: 'Never flies. Drops down on silk and climbs back up.',
    act: 'Cheer',
  },
  {
    id: 'bob',
    name: 'Bob',
    look: 'ash',
    moves: 'Walks and jumps',
    blurb: 'A small, steady helper who gives a thumbs up when things go right.',
    act: 'Thumbs up',
  },
  {
    id: 'dragon',
    name: 'Dragon',
    look: 'soot',
    moves: 'Heavy flight',
    blurb: 'Big wings, slow turns, and a short burst of fire on request.',
    act: 'Breathe fire',
    className: 'cp-cast-lg',
  },
  {
    id: 'elephant',
    name: 'Elephant',
    look: 'dusty',
    moves: 'Walks, calf follows',
    blurb: 'Plods from perch to perch with a calf close behind. Sprays water when cheered on.',
    act: 'Spray',
    className: 'cp-cast-lg',
  },
];

const prefs = Object.fromEntries(
  CAST.map((m) => [
    m.id,
    createCompanionPrefsStore({
      key: `companion-kit.pages.${m.id}`,
      defaults: { look: m.look, motion: 'lively', corner: 'br', visible: true },
    }),
  ]),
) as Record<CastId, ReturnType<typeof createCompanionPrefsStore>>;

const controllers = Object.fromEntries(
  CAST.map((m) => [m.id, createCompanionController()]),
) as Record<CastId, CompanionController>;

/** Each companion only perches inside its own tile. */
const perches = Object.fromEntries(
  CAST.map((m) => [
    m.id,
    [
      { id: 'home', target: `#perch-${m.id}-home`, home: true as const },
      { id: 'visit', target: `#perch-${m.id}-visit`, restMs: { min: 2_800, max: 5_200 } },
    ],
  ]),
) as Record<CastId, { id: string; target: string; home?: true }[]>;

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

function menuFor(m: CastMember): CompanionMenuItem[] {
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
    <div className="install">
      <code>{INSTALL}</code>
      <button type="button" className="install-copy" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

export function App() {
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
            <h2 id="cast-heading">Meet the cast</h2>
            <p>
              Every companion below is live. Watch them move around their own space, click one to
              open its menu, or use the button to see its signature move.
            </p>
          </div>

          <ul className="grid">
            {CAST.map((m) => (
              <li key={m.id} className={`tile tile-${m.id}`}>
                <span className="perch perch-visit" id={`perch-${m.id}-visit`} aria-hidden="true" />
                <span className="perch perch-home" id={`perch-${m.id}-home`} aria-hidden="true" />
                <div className="tile-text">
                  <p className="tile-moves">{m.moves}</p>
                  <h3>{m.name}</h3>
                  <p className="tile-blurb">{m.blurb}</p>
                </div>
                <button
                  type="button"
                  className="tile-act"
                  onClick={() => controllers[m.id].play('signature')}
                >
                  {m.act}
                </button>
              </li>
            ))}
          </ul>

          <div className="restore-row">
            {CAST.map((m) => (
              <CompanionRestoreChip key={m.id} prefsStore={prefs[m.id]} />
            ))}
          </div>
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

      {CAST.map((m) => (
        <CompanionHost
          key={m.id}
          primary={m.primary}
          look={m.look}
          prefsStore={prefs[m.id]}
          controller={controllers[m.id]}
          defaultPerches={false}
          hotkey={m.primary ? undefined : false}
          perches={perches[m.id]}
          mode="signed-in"
          className={m.className}
          greeting={speciesGreeting}
          kitItems={['quiet', 'home', 'hide']}
          menuLayout="sections"
          menuOverview={`${m.name}. ${m.moves}.`}
          getMenuItems={() => menuFor(m)}
          onNavigate={navigate}
          acts={{ click: 'menu+react' }}
        />
      ))}
    </div>
  );
}
