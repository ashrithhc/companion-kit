# Server integration

companion-kit stays in the browser. Secrets stay on a server you run. This page is the contract for that server. The packages do not fetch, and `createDialogueSkill({ endpoint })` does not request the endpoint.

`/demo/` proves the browser half with a canned transport. View source on that page: no API key and no `fetch` in the ask path.

## Dialogue

The host calls `createDialogueSkill`. The menu does not.

```ts
const skill = createDialogueSkill({
  enabled: true,
  endpoint: '/v1/companion/chat',
  transport: {
    async send(message, history) {
      const res = await fetch('/v1/companion/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          message,
          history,
          pathname: ctx.pathname,
          species: ctx.species,
          look: ctx.look,
          menuContext: ctx.data ?? {},
          serviceLabels: ctx.serviceLabels,
        }),
      });
      if (!res.ok) throw new Error('No reply. The line is down.');
      const body = await res.json();
      return String(body.reply ?? '');
    },
  },
});
```

`onAsk` receives `(query, ctx)`. `ctx` is `CompanionAskContext`:

| Field | Meaning |
|---|---|
| `query` | The typed string. It is the first argument, not a field on `ctx`. |
| `mode` | `guest` or `signed-in`. |
| `pathname` | The host's path, or null. |
| `species` / `look` | Who is on screen. |
| `data` | Whatever you passed as `menuContext`. |
| `serviceLabels` | Labels of the page offerings resolved for this menu open. |

POST body a host's server should accept:

```json
{
  "message": "string",
  "history": [{ "role": "user | companion", "content": "string" }],
  "pathname": "string | null",
  "species": "string",
  "look": "string",
  "menuContext": {},
  "serviceLabels": ["string"]
}
```

Put the model API key only on that server. The browser calls your route.

Speak the reply on the cue bus inside `whileBusy`. The demo uses busy `work` and success `cheer`:

```ts
const reply = await controller.whileBusy(() => skill.ask(query, history), {
  busy: 'work',
  success: 'cheer',
});
bus.show({ id: 'ask', text: reply });
```

On failure the demo says `No reply. The line is down.` History roles are `user` and `companion` only. A query that contains `offline` rejects so the failure path can be tried with no network.

The demo's canned line includes the pathname and one real service label. It does not send the page's text unless you copy that text into `message`.

## A spoken service

`run` returns the sentence. The host travels first when `portalId` or `target` is set, then `fulfillServiceRun`, then shows the trimmed string. `onSelect` is not also called.

```ts
{
  id: 'copy-install',
  label: 'Copy install line',
  keywords: ['copy', 'clipboard'],
  run: async () => {
    await navigator.clipboard.writeText(install);
    return 'Copied';
  },
}
```

Rejection speaks `Error.message` when that message is non-empty, otherwise `Could not finish`. Demo: **Copy install line** → `Copied`, or `Could not copy` when the clipboard refuses. The avatar does not type the command.

Omit `href` when the row should only travel or only run.

## Waiting

`waitingCount` is a badge. It does not start work and the kit does not poll. The host sets the number, bumps `menuKey` if open rows show counts, and starts `whileBusy` itself.

Demo: Gandalf starts at 3 (`Open companion menu, 3 waiting for you`). **Show waiting** runs a short busy spell, sets the count to 0, cheers, and goes to `#note-1`.

A public GitHub GET can fill that number later. It is not in this demo. It rate-limits, and private repos or any write belong on your server.

## MCP, Slack, calendar

Not in the packages.

- MCP: your session lists tools. Map each to a `CompanionService` (`keywords` from the description, `run` returns the first line). No MCP client here, and no second menu.
- Slack or calendar: the same four hooks — `waitingCount`, `cueText` or a cue bus, `whileBusy`, and `goTo`.

## What the demo refuses

No request to `api.github.com`. No model URL. Two scripted speakers at once are not on the page. See [feature-catalog.md](feature-catalog.md) and [shepherds.md](shepherds.md).
