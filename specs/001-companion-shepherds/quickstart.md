# Quickstart: companion shepherds

Local proof for this feature. Do not push and do not open a pull request.

## Prerequisites

- Repo root, branch `ahc/nov26`
- Node and npm (workspace already installed)

## Automated

```bash
npm test
npm run typecheck
```

Expected: both exit 0. Tests cover awaitable travel with a fake subscriber, hold (no return-home timer), one arrival when motion is `still`, the quiet storage key and same-tab write, landmark collection, and a service `run` that trims its sentence.

## Site

```bash
npm run build:site
mkdir -p /tmp/pages && ln -sfn "$PWD/site/dist" /tmp/pages/companion-kit
python3 -m http.server 4173 --directory /tmp/pages
```

The demo's scripts use the Pages prefix `/companion-kit/`. Open:

- `http://127.0.0.1:4173/companion-kit/` — docs home includes "What you call"
- `http://127.0.0.1:4173/companion-kit/demo/` — cast, "Introduce the cast", "Try shepherds"
- `http://127.0.0.1:4173/companion-kit/docs/feature-catalog/`
- `http://127.0.0.1:4173/companion-kit/docs/shepherds/`
- `http://127.0.0.1:4173/companion-kit/docs/server-integration/`

"Open the demo" on the docs home goes to `/companion-kit/demo/`.

## Demo script

1. **Next invalid field** — bubble is the field's validation message, ring on, lead stays past five seconds.
2. **Save** — "Saving…" then "Saved". **Fail the save** — "Could not save".
3. Tabs **Form / Tour / Cast** — bubble names the tab.
4. Lead menu, type `install`, confirm — travels to the install line. Type `zzzz` — mock reply names a real offering. Type `offline` — failure sentence.
5. **Copy install line** — bubble "Copied" (or "Could not copy" if the clipboard refuses).
6. **Show waiting** — badge 3, then 0, then the first note.
7. **Introduce the cast** — lead walks cloud, top end, mid end; hidden chips are skipped. Press again to cancel the lead's tour.
8. **Quiet everyone** / **Wake everyone** — whole cast snaps, then each member's saved motion returns.
9. Butterfly chord (Ctrl/Cmd+Shift+B) outside a field dances and does not open a menu. The same chord while typing in the form does nothing.

Reduced motion: repeat 1, 4, and 7. Sentences stay in order. Controls stay usable.

## Not in this pass

No request to `api.github.com`. No model URL. Two scripted speakers at once are not on the page.
