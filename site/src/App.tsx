import {
  CompanionHost,
  CompanionRestoreChip,
  createCompanionController,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';
import { useMemo } from 'react';

const REPO = 'https://github.com/ashrithhc/companion-kit';

const parrotPrefs = createCompanionPrefsStore({
  key: 'companion-kit.pages.parrot',
  defaults: { look: 'leaf', motion: 'lively', corner: 'br', visible: true },
});

const dragonPrefs = createCompanionPrefsStore({
  key: 'companion-kit.pages.dragon',
  defaults: { look: 'soot', motion: 'lively', corner: 'br', visible: true },
});

const dragonCtl = createCompanionController();

function openRepo() {
  window.open(REPO, '_blank', 'noopener,noreferrer');
}

export function App() {
  const parrotPerches = useMemo(
    () => [
      { id: 'home', target: '#rail-parrot-home', home: true as const },
      { id: 'visit', target: '#rail-parrot-visit', restMs: { min: 2_200, max: 4_200 } },
    ],
    [],
  );

  const dragonPerches = useMemo(
    () => [
      { id: 'home', target: '#rail-dragon-home', home: true as const },
      { id: 'visit', target: '#rail-dragon-visit', restMs: { min: 2_800, max: 5_000 } },
    ],
    [],
  );

  return (
    <div className="page">
      <div className="atmosphere" aria-hidden="true">
        <div className="mist mist-a" />
        <div className="mist mist-b" />
        <div className="grain" />
      </div>

      <header className="topbar">
        <a className="topbar-brand" href="#top">
          companion-kit
        </a>
        <a className="topbar-link" href={REPO} target="_blank" rel="noreferrer">
          GitHub
        </a>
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
            <a className="cta" href={REPO} target="_blank" rel="noreferrer">
              View on GitHub
            </a>
          </div>
        </section>

        <section className="demo" id="demo" aria-labelledby="demo-heading">
          <div className="demo-copy">
            <h2 id="demo-heading">Live cast</h2>
            <p>
              Two real <code>CompanionHost</code> mounts from the kit — a light-flying parrot and a
              heavy-gliding dragon. Click either companion, or press{' '}
              <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd> for the parrot.
            </p>
          </div>

          <div className="stage">
            <article className="stage-panel" aria-label="Parrot demo stage">
              <header className="stage-meta">
                <span className="stage-name">Parrot</span>
                <span className="stage-look">Leaf · flying</span>
              </header>
              <div className="stage-floor">
                <span className="cp-rail" id="rail-parrot-home" aria-hidden="true" />
                <span className="cp-rail" id="rail-parrot-visit" aria-hidden="true" />
              </div>
            </article>

            <article className="stage-panel stage-panel-dragon" aria-label="Dragon demo stage">
              <header className="stage-meta">
                <span className="stage-name">Dragon</span>
                <span className="stage-look">Soot · heavy flight</span>
              </header>
              <div className="stage-floor">
                <span className="cp-rail" id="rail-dragon-home" aria-hidden="true" />
                <span className="cp-rail" id="rail-dragon-visit" aria-hidden="true" />
              </div>
            </article>
          </div>

          <div className="restore-row">
            <CompanionRestoreChip prefsStore={parrotPrefs} />
            <CompanionRestoreChip prefsStore={dragonPrefs} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          MIT · <a href={REPO}>ashrithhc/companion-kit</a>
        </p>
      </footer>

      <CompanionHost
        primary
        look="leaf"
        prefsStore={parrotPrefs}
        defaultPerches={false}
        perches={parrotPerches}
        mode="signed-in"
        greeting={speciesGreeting}
        kitItems={['quiet', 'home', 'hide']}
        menuLayout="sections"
        menuOverview="Showcase parrot — leaf look, light flight."
        getMenuItems={() => [
          { href: REPO, label: 'Open repository', onSelect: openRepo },
          { href: '#demo', label: 'Stay on stage' },
        ]}
        onNavigate={(href) => {
          if (href.startsWith('#')) {
            document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
            return;
          }
          window.open(href, '_blank', 'noopener,noreferrer');
        }}
        acts={{ click: 'menu+react' }}
      />

      <CompanionHost
        look="soot"
        prefsStore={dragonPrefs}
        controller={dragonCtl}
        defaultPerches={false}
        hotkey={false}
        perches={dragonPerches}
        mode="signed-in"
        className="cp-cast-dragon"
        greeting={speciesGreeting}
        kitItems={['quiet', 'home', 'hide']}
        menuLayout="sections"
        menuOverview="Showcase dragon — soot look, glide and fire."
        getMenuItems={() => [
          { href: REPO, label: 'Open repository', onSelect: openRepo },
          {
            id: 'breathe',
            label: 'Breathe fire',
            kind: 'action' as const,
            onSelect: () => dragonCtl.play('breatheFire'),
          },
        ]}
        onNavigate={(href) => {
          if (href.startsWith('#')) {
            document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
            return;
          }
          window.open(href, '_blank', 'noopener,noreferrer');
        }}
        acts={{ click: 'menu+react' }}
      />
    </div>
  );
}
