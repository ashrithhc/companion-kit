import {
  type CompanionController,
  type CompanionCueBus,
  type CompanionHostPortal,
  type CompanionService,
  collectCompanionAnchors,
  createCompanionMemory,
  firstAlert,
  markTarget,
  nextInvalidControl,
  runBusy,
  runStops,
  watchFocus,
  type ShepherdStop,
} from '@ashrithhc/companion-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const STEP_LABEL = ['Welcome', 'Name', 'Finish'] as const;

const INSTALL_STOP: ShepherdStop[] = [
  { target: '#install', then: 'point', text: 'Install both packages.' },
];

const SHELF_STOPS: ShepherdStop[] = [
  { target: '#spot-cloud', then: 'staffFlare', text: 'Up on the cloud.' },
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
  controller,
  counsel,
  bus,
  memoryKey,
  servicesRef,
  onPathname,
  onPortals,
  onDanger,
  onWaiting,
  onQuietAll,
  onMenuBump,
}: {
  controller: CompanionController;
  counsel: CompanionController;
  bus: CompanionCueBus;
  memoryKey: string;
  servicesRef: { current: () => CompanionService[] };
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
  const [tab, setTab] = useState<TabId>('form');
  const [valid, setValid] = useState(false);
  const [alertOn, setAlertOn] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [danger, setDanger] = useState(false);
  const [step, setStep] = useState(1);
  const dangerStarted = useRef(false);

  const syncValid = () => setValid(!!formRef.current?.checkValidity());

  useEffect(() => {
    syncValid();
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    return watchFocus(root, controller, {
      ignore: (el) => !!el.closest('button, a, [role="tab"]'),
    });
  }, [controller]);

  useLayoutEffect(() => {
    onPortals(collectCompanionAnchors(document.body).portalDefs);
  }, [pinned, alertOn, onPortals]);

  useEffect(() => {
    onMenuBump();
  }, [valid, alertOn, pinned, onMenuBump]);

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
    if (el) void counsel.goTo(el, { hold: true, then: 'objection' });
  }, [danger, counsel, onDanger]);

  const showInvalid = () => {
    const form = formRef.current;
    if (!form) return;
    const first = nextInvalidControl(form);
    if (!first) {
      markTarget(null);
      bus.show({ id: 'invalid', text: 'The form is valid', ttlMs: 0 });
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
    bus.show({ id: 'invalid', text: target.validationMessage, ttlMs: 0 });
    void controller.goTo(target, { hold: true });
  };

  const save = async (ok: boolean) => {
    try {
      await runBusy(
        controller,
        bus,
        () =>
          new Promise<string>((resolve, reject) => {
            window.setTimeout(() => (ok ? resolve('saved') : reject(new Error('Could not save'))), 600);
          }),
        { pending: 'Saving…', ok: 'Saved', fail: 'Could not save' },
      );
    } catch {
      // The fail sentence is already on the bus.
    }
  };

  const showError = async () => {
    const root = sectionRef.current;
    const alert = root ? firstAlert(root) : null;
    if (!alert) {
      bus.show({ id: 'error', text: 'Nothing to show' });
      return;
    }
    await runStops(controller, bus, [{ target: alert.element, then: 'point', text: alert.text || 'Nothing saved yet' }]);
  };

  const showStart = () =>
    runStops(controller, bus, [{ target: '#start-here', then: 'point', text: 'Add the first note' }]);

  const showWaiting = async () => {
    onWaiting(3);
    try {
      await controller.whileBusy(() => new Promise<void>((resolve) => window.setTimeout(resolve, 600)));
    } catch {
      // A cancelled busy spell still clears the badge below.
    }
    onWaiting(0);
    await controller.goTo('#note-1', { then: 'point' });
  };

  const goStep = (n: number) => {
    const next = Math.min(3, Math.max(1, n));
    setStep(next);
    void runStops(controller, bus, [
      { target: `#step-${next}`, hold: true, text: `Step ${next} of 3 — ${STEP_LABEL[next - 1]}` },
    ]);
  };

  const finishWizard = () => {
    setStep(3);
    controller.remember({ label: 'Last step', target: '#step-3' });
    bus.show({ id: 'wizard', text: 'Step 3 of 3 — Finish', ttlMs: 0 });
    void controller.goTo('#step-3', { hold: true });
  };

  const playIntro = async () => {
    const spot = memory.recall();
    if (spot?.label === 'Shelf tour') {
      bus.show({ id: 'intro', text: 'You left off at Shelf tour' });
      if (spot.target) await controller.goTo(spot.target, { hold: true });
      return;
    }
    await runStops(controller, bus, SHELF_STOPS);
    controller.remember({ label: 'Shelf tour', target: '#spot-mid-end' });
  };

  const pickTab = (id: TabId) => {
    const chosen = TABS.find((item) => item.id === id)!;
    setTab(id);
    onPathname(chosen.path);
    bus.show({ id: 'tab', text: chosen.label });
  };

  servicesRef.current = () => {
    const hand: CompanionService[] = [
      {
        id: 'show-install',
        label: 'Show the install line',
        keywords: ['install'],
        onSelect: () => void runStops(controller, bus, INSTALL_STOP),
      },
      {
        id: 'shelf-tour',
        label: 'Tour the shelves',
        keywords: ['shelf', 'tour'],
        onSelect: () => void runStops(controller, bus, SHELF_STOPS),
      },
      {
        id: 'next-invalid',
        label: 'Next invalid field',
        keywords: ['invalid', 'form'],
        disabled: valid ? 'The form is valid' : undefined,
        onSelect: showInvalid,
      },
      {
        id: 'save',
        label: 'Save',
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
        id: 'copy-install',
        label: 'Copy install line',
        keywords: ['copy', 'clipboard'],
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
        keywords: ['waiting'],
        onSelect: () => void showWaiting(),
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
      {
        id: 'play-intro',
        label: 'Play the intro',
        keywords: ['intro'],
        onSelect: () => void playIntro(),
      },
    ];
    const anchors = collectCompanionAnchors(document.body);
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
          Gandalf is the only one with this menu. Open him and type a word, or press a control
          below. The others keep their own menus.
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
          onChange={syncValid}
        >
          <h3>Form</h3>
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
          <h3>Tour and landmarks</h3>
          <div className="shepherd-actions">
            <button type="button" className="btn" onClick={() => void runStops(controller, bus, INSTALL_STOP)}>
              Show the install line
            </button>
            <button type="button" className="btn" onClick={() => void runStops(controller, bus, SHELF_STOPS)}>
              Tour the shelves
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={pinned}
              onClick={() => setPinned((on) => !on)}
            >
              {pinned ? 'Unpin the landmark' : 'Pin a landmark'}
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
            {pinned ? 'Pinned note is on the menu.' : 'Pin this note to add a menu row.'}
          </p>
        </div>

        <div className="shepherd-card">
          <h3>Notes</h3>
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
              <button type="button" className="btn" onClick={() => setAlertOn(false)}>
                Dismiss the alert
              </button>
            ) : null}
          </div>
          <article id="note-1" className="note-row">
            First note
          </article>
        </div>

        <div className="shepherd-card">
          <h3>Wizard</h3>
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
                bus.show({ id: 'forget', text: 'Forgotten.' });
              }}
            >
              Forget
            </button>
          </div>
        </div>

        <div className="shepherd-card">
          <h3>Consent and quiet</h3>
          <p className="shepherd-muted">Counsel walks to the dialog. Gandalf stays where he is.</p>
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
