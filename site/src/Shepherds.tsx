import {
  type CompanionController,
  type CompanionCueBus,
  type CompanionHostPortal,
  type CompanionService,
  type TourState,
  createCompanionMemory,
  createTour,
  firstAlert,
  markTarget,
  nextInvalidControl,
  runBusy,
  runStops,
  useCompanionAnchors,
  watchFocus,
  type ShepherdStop,
} from '@ashrithhc/companion-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const STEP_LABEL = ['Welcome', 'Name', 'Finish'] as const;

const INSTALL_STOP: ShepherdStop[] = [
  { target: '#install', then: 'point', text: 'Install both packages.', scroll: 'if-needed', mark: true },
];

const SHELF_STOPS: ShepherdStop[] = [
  { target: '#spot-cloud', then: 'point', text: 'Up on the cloud.', scroll: 'if-needed' },
  { target: '#spot-top-end', then: 'point', text: 'Along the top shelf.' },
  { target: '#spot-mid-end', then: 'point', text: 'And the middle shelf.' },
];

const TABS = [
  { id: 'form', label: 'Form', path: '/demo/form' },
  { id: 'tour', label: 'Tour', path: '/demo/tour' },
  { id: 'cast', label: 'Cast', path: '/demo/cast' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function Shepherds({
  bob,
  gandalf,
  spider,
  counsel,
  bobBus,
  gandalfBus,
  spiderBus,
  memoryKey,
  bobServicesRef,
  spiderServicesRef,
  onPathname,
  onPortals,
  onDanger,
  onWaiting,
  onQuietAll,
  onMenuBump,
}: {
  bob: CompanionController;
  gandalf: CompanionController;
  spider: CompanionController;
  counsel: CompanionController;
  bobBus: CompanionCueBus;
  gandalfBus: CompanionCueBus;
  spiderBus: CompanionCueBus;
  memoryKey: string;
  bobServicesRef: { current: () => CompanionService[] };
  spiderServicesRef: { current: () => CompanionService[] };
  onPathname: (path: string) => void;
  onPortals: (portals: CompanionHostPortal[]) => void;
  onDanger: (open: boolean) => void;
  onWaiting: (count: number) => void;
  onQuietAll: (asleep: boolean) => void;
  onMenuBump: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const memory = useMemo(() => createCompanionMemory({ key: memoryKey }), [memoryKey]);
  const tourMemory = useMemo(() => createCompanionMemory({ key: `${memoryKey}.tour` }), [memoryKey]);
  const anchors = useCompanionAnchors();
  const [tab, setTab] = useState<TabId>('form');
  const [valid, setValid] = useState(false);
  const [alertOn, setAlertOn] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [danger, setDanger] = useState(false);
  const [step, setStep] = useState(1);
  const [tourState, setTourState] = useState<TourState>({ status: 'idle', index: -1, total: 4, step: null });
  const dangerStarted = useRef(false);

  const guidedTour = useMemo(
    () =>
      createTour(
        gandalf,
        gandalfBus,
        [
          {
            id: 'install',
            target: '#install',
            edge: 'top',
            align: 'end',
            scroll: 'if-needed',
            then: 'point',
            text: 'Install core + react (or @ashrithhc/companion-wc for non-React).',
          },
          {
            id: 'cloud',
            target: '#spot-cloud',
            scroll: 'if-needed',
            then: 'staffFlare',
            text: '22 built-in species share one stage with 18 locomotion modes.',
          },
          {
            id: 'form',
            target: '#field-email',
            edge: 'top',
            align: 'end',
            scroll: 'if-needed',
            then: 'point',
            text: 'Bob handles live form validation, focus following, and streaming Ask right in the corner.',
          },
          {
            id: 'how',
            target: '#how-heading',
            scroll: 'if-needed',
            then: 'cheer',
            text: 'Everything stays browser-side — host owns routes, secrets, and policy.',
          },
        ],
        {
          id: 'demo-guided',
          memory: tourMemory,
        },
      ),
    [gandalf, gandalfBus, tourMemory],
  );

  useEffect(() => guidedTour.subscribe(setTourState), [guidedTour]);

  const syncValid = () => {
    const form = formRef.current;
    if (!form) return;
    const isNowValid = form.checkValidity();
    setValid(isNowValid);
    const markedEl = form.querySelector('[data-companion-mark]');
    if (markedEl instanceof HTMLInputElement && !markedEl.validationMessage) {
      markTarget(null);
      if (isNowValid) {
        bobBus.show({ id: 'invalid', text: 'All fields look good!', tone: 'success' });
        bob.play('thumbsUp');
      } else if (bobBus.current()?.id === 'invalid') {
        bobBus.show({ id: 'invalid', text: 'Fixed! One more field left.', tone: 'info' });
      }
    }
  };

  useEffect(() => {
    syncValid();
  }, []);

  // Bob follows focus inside the form so he visibly assists right beside the active input.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    return watchFocus(form, bob, {
      ignore: (el) => !!el.closest('button, a, [role="tab"]'),
      edge: 'top',
      align: 'end',
    });
  }, [bob]);

  useEffect(() => {
    onPortals(anchors.portalDefs);
  }, [anchors.portalDefs, onPortals]);

  useEffect(() => {
    onMenuBump();
  }, [valid, alertOn, pinned, anchors.services.length, onMenuBump]);

  useEffect(() => {
    if (!dangerStarted.current) {
      dangerStarted.current = true;
      return;
    }
    onDanger(danger);
    if (!danger) {
      void counsel.goHome();
      return;
    }
    const el = document.getElementById('delete-dialog');
    if (el) void counsel.goTo(el, { hold: true, then: 'objection', scroll: 'if-needed' });
  }, [danger, counsel, onDanger]);

  const showInvalid = () => {
    const form = formRef.current;
    if (!form) return;
    const first = nextInvalidControl(form);
    if (!first) {
      markTarget(null);
      bobBus.show({ id: 'invalid', text: 'The form is valid', tone: 'success' });
      bob.play('thumbsUp');
      return;
    }
    const controls = [...form.querySelectorAll('input, select, textarea')] as HTMLInputElement[];
    const start = controls.indexOf(first as HTMLInputElement);
    const later =
      first.hasAttribute('data-companion-mark') && start >= 0
        ? controls.slice(start + 1).find((el) => !el.disabled && el.validationMessage)
        : undefined;
    const target = later ?? (first as HTMLInputElement);
    markTarget(target);
    bobBus.show({
      id: 'invalid',
      text: target.validationMessage,
      ttlMs: 0,
      tone: 'warn',
      actions: [
        {
          id: 'focus-invalid',
          label: 'Focus field',
          dismiss: false,
          onSelect: () => target.focus(),
        },
      ],
    });
    void bob.goTo(target, { hold: true, edge: 'top', align: 'end', scroll: 'if-needed', then: 'point' });
  };

  const save = async (ok: boolean) => {
    try {
      await runBusy(
        bob,
        bobBus,
        async (report) => {
          report({ label: 'Validating fields…', progress: 0.35 });
          await new Promise<void>((r) => window.setTimeout(r, 340));
          report({ label: 'Syncing note…', progress: 0.78 });
          await new Promise<void>((r) => window.setTimeout(r, 360));
          if (!ok) throw new Error('Could not save');
          return 'saved';
        },
        {
          pending: 'Saving…',
          ok: 'Saved',
          fail: 'Could not save',
          target: '#shepherd-form',
          edge: 'top',
          align: 'end',
          scroll: 'if-needed',
        },
      );
    } catch {
      // The fail sentence is already on the bus.
    }
  };

  const visitTogether = async () => {
    bobBus.show({
      id: 'collide',
      text: 'Bob and Spider share #install side-by-side without overlapping.',
      tone: 'info',
    });
    await Promise.all([
      bob.goTo('#install', { hold: true, scroll: 'if-needed', then: 'thumbsUp' }),
      spider.goTo('#install', { hold: true, then: 'point' }),
    ]);
  };

  const showError = async () => {
    const root = sectionRef.current;
    const alert = root ? firstAlert(root) : null;
    if (!alert) {
      spiderBus.show({ id: 'error', text: 'Nothing to show' });
      return;
    }
    markTarget(alert.element);
    await runStops(spider, spiderBus, [
      { target: alert.element, edge: 'top', align: 'end', scroll: 'if-needed', then: 'point', text: alert.text || 'Nothing saved yet' },
    ]);
  };

  const showStart = () =>
    runStops(spider, spiderBus, [
      { target: '#start-here', scroll: 'if-needed', mark: true, then: 'point', text: 'Add the first note' },
    ]);

  const showWaiting = async () => {
    onWaiting(3);
    bobBus.show({ id: 'waiting', text: 'Checking 3 waiting items…', ttlMs: 0, tone: 'info', progress: true });
    try {
      await bob.whileBusy(() => new Promise<void>((resolve) => window.setTimeout(resolve, 650)));
    } catch {
      // A cancelled busy spell still clears the badge below.
    }
    onWaiting(0);
    await bob.goTo('#note-1', { edge: 'top', align: 'end', scroll: 'if-needed', then: 'thumbsUp' });
    bobBus.show({ id: 'waiting', text: 'All caught up — first note is ready.', tone: 'success' });
  };

  const goStep = (n: number) => {
    const next = Math.min(3, Math.max(1, n));
    setStep(next);
    void runStops(bob, bobBus, [
      {
        target: `#step-${next}`,
        hold: true,
        scroll: 'if-needed',
        mark: true,
        then: 'point',
        text: `Step ${next} of 3 — ${STEP_LABEL[next - 1]}`,
      },
    ]);
  };

  const finishWizard = () => {
    setStep(3);
    markTarget(document.getElementById('step-3'));
    bob.remember({ label: 'Last step', target: '#step-3' });
    bobBus.show({ id: 'wizard', text: 'Step 3 of 3 — Finish (remembered for next visit)', ttlMs: 0, tone: 'success' });
    void bob.goTo('#step-3', { hold: true, scroll: 'if-needed', then: 'thumbsUp' });
  };

  const playIntro = async () => {
    const spot = memory.recall();
    if (spot?.label === 'Shelf tour') {
      spiderBus.show({ id: 'intro', text: 'You left off at Shelf tour' });
      if (spot.target) await spider.goTo(spot.target, { hold: true, scroll: 'if-needed' });
      return;
    }
    await runStops(spider, spiderBus, SHELF_STOPS);
    bob.remember({ label: 'Shelf tour', target: '#spot-mid-end' });
  };

  const pickTab = (id: TabId) => {
    const chosen = TABS.find((item) => item.id === id)!;
    setTab(id);
    onPathname(chosen.path);
    bobBus.show({ id: 'tab', text: `Switched to ${chosen.label}` });
  };

  bobServicesRef.current = () => {
    const hand: CompanionService[] = [
      {
        id: 'next-invalid',
        label: 'Next invalid field',
        keywords: ['invalid', 'form', 'email'],
        disabled: valid ? 'The form is valid' : undefined,
        onSelect: showInvalid,
      },
      {
        id: 'save',
        label: 'Save note',
        keywords: ['save'],
        onSelect: () => void save(true),
      },
      {
        id: 'fail-save',
        label: 'Fail the save',
        keywords: ['fail'],
        onSelect: () => void save(false),
      },
      {
        id: 'copy-install',
        label: 'Copy install line',
        keywords: ['copy', 'clipboard', 'install'],
        run: async () => {
          const line = document.querySelector('#install code')?.textContent?.trim();
          if (!line) throw new Error('Could not copy');
          try {
            await navigator.clipboard.writeText(line);
          } catch {
            throw new Error('Could not copy');
          }
          return 'Copied';
        },
      },
      {
        id: 'show-waiting',
        label: 'Show waiting',
        keywords: ['waiting', 'badge'],
        onSelect: () => void showWaiting(),
      },
      {
        id: 'guided-tour',
        label: 'Start guided tour (Gandalf)',
        keywords: ['guided', 'tour', 'walkthrough'],
        onSelect: () => void guidedTour.start(),
      },
      {
        id: 'visit-together',
        label: 'Send Bob + Spider to install',
        keywords: ['collide', 'cast', 'together'],
        onSelect: () => void visitTogether(),
      },
      {
        id: 'quiet-all',
        label: 'Quiet everyone',
        keywords: ['quiet'],
        onSelect: () => onQuietAll(true),
      },
      {
        id: 'wake-all',
        label: 'Wake everyone',
        keywords: ['wake'],
        onSelect: () => onQuietAll(false),
      },
    ];
    const taken = new Set(hand.map((item) => item.id));
    return [...hand, ...anchors.services.filter((item) => !taken.has(item.id))];
  };

  spiderServicesRef.current = () => {
    const hand: CompanionService[] = [
      {
        id: 'show-install',
        label: 'Show the install line',
        keywords: ['install'],
        onSelect: () => void runStops(spider, spiderBus, INSTALL_STOP),
      },
      {
        id: 'shelf-tour',
        label: 'Tour the shelves',
        keywords: ['shelf', 'tour'],
        onSelect: () => void runStops(spider, spiderBus, SHELF_STOPS),
      },
      {
        id: 'show-error',
        label: 'Show the error',
        keywords: ['error'],
        disabled: alertOn ? undefined : 'Nothing to show',
        onSelect: () => void showError(),
      },
      {
        id: 'show-start',
        label: 'Show where to start',
        keywords: ['empty', 'start'],
        onSelect: () => void showStart(),
      },
      {
        id: 'play-intro',
        label: 'Play the intro',
        keywords: ['intro'],
        onSelect: () => void playIntro(),
      },
    ];
    const taken = new Set(hand.map((item) => item.id));
    return [...hand, ...anchors.services.filter((item) => !taken.has(item.id))];
  };

  return (
    <section className="shepherds" id="shepherds" ref={sectionRef} aria-labelledby="shepherds-heading">
      <div className="shepherds-head">
        <h2 id="shepherds-heading" data-shepherd-heading>
          Try shepherds
        </h2>
        <p>
          <strong>Bob</strong> (bottom-right) stays on screen to assist with the form, saves,
          wizard, and Ask. <strong>Gandalf</strong> (top bar) leads the guided tour,{' '}
          <strong>Spider</strong> crawls landmarks, and <strong>Counsel</strong> guards delete.
        </p>
      </div>

      <div className="shepherds-tabs" role="tablist" aria-label="Shepherd scenes">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            className={tab === item.id ? 'btn btn-solid' : 'btn'}
            aria-selected={tab === item.id}
            onClick={() => pickTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="shepherds-grid">
        <form
          id="shepherd-form"
          ref={formRef}
          className="shepherd-card"
          onSubmit={(e) => e.preventDefault()}
          onInput={syncValid}
          onChange={syncValid}
        >
          <h3>Form (Bob)</h3>
          <p className="shepherd-muted">Focus an input or press a control — Bob hops right beside the field.</p>
          <label>
            Email
            <input id="field-email" name="email" type="email" required defaultValue="not-an-email" />
          </label>
          <label>
            Name
            <input id="field-name" name="name" type="text" required />
          </label>
          <div className="shepherd-actions">
            <button type="button" className="btn" onClick={showInvalid} disabled={valid}>
              Next invalid field
            </button>
            <button type="button" className="btn" onClick={() => void save(true)}>
              Save
            </button>
            <button type="button" className="btn" onClick={() => void save(false)}>
              Fail the save
            </button>
          </div>
        </form>

        <div className="shepherd-card">
          <h3>Tours &amp; landmarks (Gandalf + Spider)</h3>
          <div className="shepherd-actions">
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => void (tourState.status === 'running' ? guidedTour.skip() : guidedTour.start())}
            >
              {tourState.status === 'running'
                ? `Stop tour (${tourState.index + 1}/${tourState.total})`
                : 'Start guided tour'}
            </button>
            <button type="button" className="btn" onClick={() => void visitTogether()}>
              Send Bob + Spider
            </button>
            <button type="button" className="btn" onClick={() => void runStops(spider, spiderBus, INSTALL_STOP)}>
              Show install line
            </button>
            <button type="button" className="btn" onClick={() => void runStops(spider, spiderBus, SHELF_STOPS)}>
              Tour the shelves
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={pinned}
              onClick={() => setPinned((on) => !on)}
            >
              {pinned ? 'Unpin landmark' : 'Pin a landmark'}
            </button>
          </div>
          <p
            id="pin-landmark"
            className="pin-landmark"
            {...(pinned
              ? {
                  'data-companion-portal': 'pin',
                  'data-companion-label': 'Pinned note',
                  'data-companion-keywords': 'pin',
                }
              : {})}
          >
            {pinned ? 'Pinned note is auto-discovered on the menu.' : 'Pin this note to add a menu row.'}
          </p>
        </div>

        <div className="shepherd-card">
          <h3>Notes (Spider + Bob)</h3>
          {alertOn ? (
            <p id="save-alert" className="shepherd-alert" role="alert">
              Nothing saved yet
            </p>
          ) : (
            <p className="shepherd-muted">The alert is dismissed.</p>
          )}
          <p className="shepherd-muted">No notes yet.</p>
          <div className="shepherd-actions">
            <button type="button" id="start-here" className="btn">
              Add the first note
            </button>
            <button type="button" className="btn" onClick={() => void showError()} disabled={!alertOn}>
              Show the error
            </button>
            <button type="button" className="btn" onClick={() => void showStart()}>
              Show where to start
            </button>
            {alertOn ? (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setAlertOn(false);
                  markTarget(null);
                }}
              >
                Dismiss the alert
              </button>
            ) : null}
          </div>
          <article id="note-1" className="note-row">
            First note
          </article>
        </div>

        <div className="shepherd-card">
          <h3>Wizard (Bob)</h3>
          <ol className="wizard-steps">
            {STEP_LABEL.map((label, index) => {
              const n = index + 1;
              return (
                <li key={label} id={`step-${n}`} aria-current={step === n ? 'step' : undefined}>
                  {label}
                </li>
              );
            })}
          </ol>
          <div className="shepherd-actions">
            <button type="button" className="btn" onClick={() => goStep(step - 1)} disabled={step === 1}>
              Back
            </button>
            <button type="button" className="btn" onClick={() => goStep(step + 1)} disabled={step === 3}>
              Next
            </button>
            <button type="button" className="btn" onClick={finishWizard}>
              Finish
            </button>
            <button type="button" className="btn" onClick={() => void playIntro()}>
              Play the intro
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                memory.forget();
                tourMemory.forget();
                markTarget(null);
                bobBus.show({ id: 'forget', text: 'Forgotten.' });
              }}
            >
              Forget
            </button>
          </div>
        </div>

        <div className="shepherd-card" id="consent-card">
          <h3>Consent and quiet (Counsel)</h3>
          <p className="shepherd-muted">Counsel flies onto the dialog. Bob stays put.</p>
          <div className="shepherd-actions">
            <button type="button" className="btn" onClick={() => setDanger(true)}>
              Delete the note
            </button>
            <button type="button" className="btn" onClick={() => void showWaiting()}>
              Show waiting
            </button>
            <button type="button" className="btn" onClick={() => onQuietAll(true)}>
              Quiet everyone
            </button>
            <button type="button" className="btn" onClick={() => onQuietAll(false)}>
              Wake everyone
            </button>
          </div>
          {danger ? (
            <div id="delete-dialog" className="delete-dialog" role="dialog" aria-labelledby="delete-title">
              <h4 id="delete-title">Delete the note?</h4>
              <p>This cannot be undone.</p>
              <div className="shepherd-actions">
                <button type="button" className="btn" onClick={() => setDanger(false)}>
                  Keep it
                </button>
                <button type="button" className="btn" onClick={() => setDanger(false)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
