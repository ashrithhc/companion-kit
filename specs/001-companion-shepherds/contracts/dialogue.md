# Contract: dialogue and the demo ask

`createDialogueSkill` is unchanged. The host calls it. The menu does not.

The demo's `onAsk`:

1. Builds a skill with `enabled: true` and a transport whose `send` returns a canned string.
2. The canned string includes the pathname and at least one `serviceLabels` entry when any exist.
3. A query that contains "offline" rejects, so the failure path can be tried without a network condition.
4. `whileBusy` runs with busy gesture `work` and success gesture `cheer`.
5. The cue bus shows the reply, or the failure sentence "No reply. The line is down."
6. Optional history stores `{ role: 'user' | 'companion', content }`.
7. The transport does not call `fetch`. `endpoint` may be the hint `mock://dialogue` and is not requested.

Server cookbook request shape, implemented by the host's server, not by this repo:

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

The API key lives only on that server. `createDialogueSkill({ endpoint })` does not fetch.

Out of this contract: live GitHub GET, MCP client, Slack, calendar, two simultaneous scripted bubbles.
