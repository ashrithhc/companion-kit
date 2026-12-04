import {
  type CompanionLook,
  type CompanionMenuItem,
  CompanionHost,
  CompanionRestoreChip,
  createCompanionController,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';
import { useMemo } from 'react';

const REPO = 'https://github.com/ashrithhc/companion-kit';
const DOCS = '/companion-kit/';

type CastId = 'gandalf' | 'parrot' | 'dragon' | 'elephant' | 'owl' | 'spider' | 'bob';

type CastMember = {
  id: CastId;
  name: string;
  look: CompanionLook;
  note: string;
  primary?: boolean;
  className?: string;
};

/** Seven live hosts — Gandalf (wizard / grey) is primary. */
const CAST: readonly CastMember[] = [
  { id: 'gandalf', name: 'Gandalf', look: 'grey', note: 'Wizard · cloud ride', primary: true },
  { id: 'parrot', name: 'Parrot', look: 'leaf', note: 'Leaf · flying' },
  { id: 'dragon', name: 'Dragon', look: 'soot', note: 'Soot · heavy flight', className: 'cp-cast-lg' },
  { id: 'elephant', name: 'Elephant', look: 'dusty', note: 'Dusty · calf follows', className: 'cp-cast-lg' },
  { id: 'owl', name: 'Owlet', look: 'night', note: 'Night · flying' },
  { id: 'spider', name: 'Spider', look: 'plum', note: 'Plum · rappel' },
  { id: 'bob', name: 'Bob', look: 'ash', note: 'Ash · walk / jump' },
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

const dragonCtl = createCompanionController();
const wizardCtl = createCompanionController();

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
  const items: CompanionMenuItem[] = [
    { href: REPO, label: 'Open repository', onSelect: openRepo },
    { href: '#demo', label: 'Stay on stage' },
  ];
  if (m.id === 'dragon') {
    items.push({
      id: 'breathe',
      label: 'Breathe fire',
      kind: 'action',
      onSelect: () => dragonCtl.play('breatheFire'),
    });
  }
  if (m.id === 'gandalf') {
    items.push({
      id: 'flare',
      label: 'Staff flare',
      kind: 'action',
      onSelect: () => wizardCtl.play('staffFlare'),
    });
  }
  return items;
}

function stagePerches(id: CastId) {
  return [
    { id: 'home', target: `#rail-${id}-home`, home: true as const },
    { id: 'visit', target: `#rail-${id}-visit`, restMs: { min: 2_400, max: 4_800 } },
  ];
}

export function App() {
  const perches = useMemo(() => {
    const map = {} as Record<CastId, ReturnType<typeof stagePerches>>;
    for (const m of CAST) map[m.id] = stagePerches(m.id);
    return map;
  }, []);

  return (
    <div className="page">
      <div className="atmosphere" aria-hidden="true">
        <div className="mist mist-a" />
        <div className="mist mist-b" />
        <div className="grain" />
      </div>

      <header className="topbar">
        <a className="topbar-brand" href={DOCS}>
          companion-kit
        </a>
        <nav className="topbar-nav">
          <a className="topbar-link" href={DOCS}>
            Docs
          </a>
          <a className="topbar-link" href={REPO} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
      </header>

      <main>
        <section className="hero" id="top">
          <p className="brand">companion-kit</p>
          <h1>Corner guides that fly, perch, and talk in your app’s voice.</h1>
          <p className="lede">
            A reusable companion framework — flight engine, SVG looks, and an injectable action menu —
            ready to drop into any React host.
          </p>
          <div className="cta-row">
            <a className="cta cta-secondary" href={DOCS}>
              Docs
            </a>
            <a className="cta" href={REPO} target="_blank" rel="noreferrer">
              View on GitHub
            </a>
          </div>
        </section>

        <section className="demo" id="demo" aria-labelledby="demo-heading">
          <div className="demo-copy">
            <h2 id="demo-heading">Companions</h2>
            <p>
              Gandalf leads the cast. Click any companion for its menu — the elephant brings a calf
              along.
            </p>
          </div>

          <div className="stage-arena" aria-label="Companion stage">
            {CAST.map((m) => (
              <span
                key={`${m.id}-home`}
                className={`cp-rail rail-${m.id}-home`}
                id={`rail-${m.id}-home`}
                aria-hidden="true"
              />
            ))}
            {CAST.map((m) => (
              <span
                key={`${m.id}-visit`}
                className={`cp-rail rail-${m.id}-visit`}
                id={`rail-${m.id}-visit`}
                aria-hidden="true"
              />
            ))}
          </div>

          <ul className="cast-legend">
            {CAST.map((m) => (
              <li key={m.id}>
                <span className="cast-name">{m.name}</span>
                <span className="cast-note">{m.note}</span>
              </li>
            ))}
          </ul>

          <div className="restore-row">
            {CAST.map((m) => (
              <CompanionRestoreChip key={m.id} prefsStore={prefs[m.id]} />
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          MIT · <a href={REPO}>ashrithhc/companion-kit</a>
        </p>
      </footer>

      {CAST.map((m) => (
        <CompanionHost
          key={m.id}
          primary={m.primary}
          look={m.look}
          prefsStore={prefs[m.id]}
          controller={m.id === 'dragon' ? dragonCtl : m.id === 'gandalf' ? wizardCtl : undefined}
          defaultPerches={false}
          hotkey={m.primary ? undefined : false}
          perches={perches[m.id]}
          mode="signed-in"
          className={m.className}
          greeting={speciesGreeting}
          kitItems={['quiet', 'home', 'hide']}
          menuLayout="sections"
          menuOverview={`${m.name} — ${m.note}.`}
          getMenuItems={() => menuFor(m)}
          onNavigate={navigate}
          acts={{ click: 'menu+react' }}
        />
      ))}
    </div>
  );
}
