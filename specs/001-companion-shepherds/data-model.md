# Data model: Companion shepherds

Field constraints live here. Tasks cite `Entity.field` instead of copying the rule.

## VisitRequest

A request the host makes to travel.

| Field | Constraint |
|---|---|
| `target` | An element or a selector string. Required for a direct visit. Ignored for a portal visit and for home. |
| `portalId` | Non-empty string. Required for a portal visit. Unknown or disabled ids finish without moving. |
| `then` | Optional gesture played on arrival. Omitted means no arrival gesture. |
| `dwellMs` | Optional number of milliseconds. Default **5000**. Used only when `hold` is not true. |
| `hold` | Optional boolean. Default **false**. When true, no return-home timer is armed. The next visit, portal visit, or return home ends it. |

## LifeNotice

Reported by the companion, not sent as a command.

| Field | Constraint |
|---|---|
| `type` | One of `arrive`, `act`, `perch`. |
| `perchId` | Non-empty string. Present for `arrive` and `perch`. |
| `act` | A one-shot gesture name. Present for `act`. Loops never produce this notice. Emitted once when the gesture finishes, or immediately when the gesture is skipped. |

A single direct visit emits `arrive` **once**, including when motion snaps.

## Cue

One sentence for one companion.

| Field | Constraint |
|---|---|
| `id` | Non-empty string. A new show with any id replaces the current sentence. |
| `text` | String shown in the bubble. A sentence that comes back from a page offering is trimmed; an empty trim is not shown. |
| `ttlMs` | Optional number. Default **6000**. **0** means the sentence stays until replaced or dismissed. |

When the host forces its own sentence, that sentence wins over the channel.

## QuietMark

| Field | Constraint |
|---|---|
| `prefsKey` | The companion's prefs key. The storage key is `` `${prefsKey}.quietUntil` ``. |
| `until` | Integer epoch milliseconds. **0** means awake. Any greater value is the wake instant. The menu's quiet control writes now plus one hour (`3600000`). |

Writing the mark dispatches a same-tab signal. It does not change saved motion.

## Landmark

Collected from an element the host rendered.

| Field | Constraint |
|---|---|
| `portalId` | Value of `data-companion-portal`, if present. Becomes a portal and a page offering. |
| `perchId` | Value of `data-companion-perch`, if present. Becomes a perch. |
| `label` | `data-companion-label` if non-empty, otherwise the id. |
| `keywords` | `data-companion-keywords` split on commas, trimmed, empty pieces dropped. |
| `home` | Boolean. True when `data-companion-home` is present on a perch. |
| `disabled` | Absent when the attribute is absent. **true** when the attribute is present and empty. The attribute's string when it is present and non-empty. |

Kit chrome (the companion control, its perches, its menu, its bubble) is not collected.

## PageOffering

| Field | Constraint |
|---|---|
| `id` | Non-empty string. |
| `label` | Non-empty string. |
| `href` | Optional. Omit when the row should only travel or only run. |
| `target` | Optional selector. |
| `portalId` | Optional. Preferred over `target` when both are set. |
| `keywords` | Optional string list. Matched with the label by the ask box. |
| `disabled` | Optional boolean or a non-empty reason string. |
| `run` | Optional function returning a promise of a string. The resolved string is trimmed before it is spoken. A rejection speaks `Error.message` when that message is non-empty, otherwise "Could not finish". When `run` is set, `onSelect` is not also called. |

## ShepherdStop

| Field | Constraint |
|---|---|
| `target` | Optional element or selector. |
| `portalId` | Optional. Used instead of `target` when set. |
| `then` | Optional arrival gesture. |
| `text` | Optional sentence, shown only after that stop's travel finishes. |
| `dwellMs` | Optional. Same default as `VisitRequest.dwellMs` when the stop does not hold. |
| `hold` | Optional boolean. Same meaning as `VisitRequest.hold`. |

A newer tour on the same companion cancels the older tour's remaining stops.

## RememberedPlace

| Field | Constraint |
|---|---|
| `label` | Non-empty string. Empty labels are not stored. |
| `href` | Optional string. |
| `target` | Optional selector string. |
| `at` | Epoch milliseconds, set when stored. |

One place per memory store. Replaced as a whole. Dropped after **7 days**. The demo turns memory on for the lead only.

## AskContext

| Field | Constraint |
|---|---|
| `query` | The typed string, passed as the first argument. |
| `mode` | `guest` or `signed-in`. |
| `pathname` | The host's current path, or null when the host passed none. |
| `species` | The companion on screen. |
| `look` | The look on screen. |
| `data` | Whatever the host passed as menu context. May be absent. |
| `serviceLabels` | Labels of the page offerings resolved for this menu open. Empty array when there are none. |

## DialogueTurn

| Field | Constraint |
|---|---|
| `role` | `user` or `companion`. |
| `content` | The line. |

The public demo builds the companion line locally from the query and `AskContext`. It does not send a network request.

## BusyLines

Sentences the save shepherd shows. The helper does not choose gestures.

| Field | Constraint |
|---|---|
| `pending` | Non-empty string, shown with no expiry while work is in flight. |
| `ok` | String shown after success. |
| `fail` | String shown after failure. |

Overlapping calls share one busy spell. Only the latest call updates the bubble after it starts.
