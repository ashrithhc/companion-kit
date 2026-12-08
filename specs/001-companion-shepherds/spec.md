# Feature Specification: Companion shepherds

**Feature Branch**: `ahc/nov26`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Implement the full companion shepherds and agentic-gaps work. Visit hold is on. The public demo speaks only mock dialogue and does not call GitHub. Slices A through D are all in scope."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A visit you can wait for (Priority: P1)

A host author sends the companion to a place on the page and continues the script only after it has arrived. The companion can stay there until the host sends it onward or home, instead of wandering off on its own after a few seconds. The host can also hear when the companion lands, when a one-shot gesture finishes, and when the perch changes. A short sentence can be shown in the bubble from anywhere in the page, and it clears on its own or when dismissed. A single control can quiet every companion on the page for one hour, and wake them, without changing the motion each one has saved.

**Why this priority**: Every later shepherd is a pile of guesswork until travel can be awaited, a visit can be held, gestures can be heard, the bubble can be driven from one place, and the whole cast can be quieted together.

**Independent Test**: With one companion mounted, ask it to visit an element and hold. The sentence appears when the visit promise finishes, including when motion is reduced to a snap. It is still there after the usual few seconds. Quiet-everyone snaps the cast and stops wandering; wake restores each companion's saved motion. With nothing mounted, the same visit request finishes immediately and does not throw.

**Acceptance Scenarios**:

1. **Given** a mounted companion and ordinary motion, **When** the host asks it to visit an element and waits, **Then** the wait ends when the companion has landed, and a sentence shown at that moment is on screen at the destination.
2. **Given** a visit that is asked to hold, **When** the usual visit length passes, **Then** the companion is still at that element until the next visit or an explicit return home.
3. **Given** reduced motion or quiet, **When** the host asks for the same held visit, **Then** the companion snaps to the element, the sentence remains, and the wait still ends.
4. **Given** a one-shot gesture, **When** it finishes (or is skipped because motion is off), **Then** the host hears that it finished exactly once for that request, so a following step can start without a hand-tuned delay.
5. **Given** a cue channel bound to one companion and no separate sentence forced by the host, **When** the channel shows a sentence, **Then** the bubble shows it, the cue gesture plays, and the bubble clears when the sentence expires or is dismissed.
6. **Given** the host passes its own sentence, **When** the channel also has a sentence, **Then** the host's sentence is the one on screen.
7. **Given** several companions each with their own saved motion, **When** the person chooses "Quiet everyone", **Then** the whole cast snaps still and stops ambient wandering for one hour, and "Wake everyone" restores each saved motion. One companion's own quiet control still affects only that companion.
8. **Given** no companion is mounted, **When** the host requests a visit, a portal, or home, **Then** the request finishes immediately.

---

### User Story 2 - Shepherds point at the work (Priority: P2)

On the public demo, a person can ask the lead companion to help with the page without it ever typing or clicking. It finds the next invalid field and stays there with that field's own message and a ring. It narrates a save that succeeds or fails. It follows focus inside the try-it region and does not chase focus inside its own menu. It walks a short tour of the install line and the shelves, one sentence after each arrival. Landmarks declared on the page show up in the menu. It can show an error banner and the first action in an empty list. Counsel flies to a real delete dialog and does not press it. A three-step wizard holds on the current step, and finishing remembers one place so the next visit can offer it. One button introduces the cast: the lead walks the shelves, then the others play their signature, skipping anyone hidden.

**Why this priority**: This is the behaviour a person can see. The scriptable body in Story 1 exists so these shepherds are reliable.

**Independent Test**: Open the demo, use "Try shepherds", and run each control in ordinary motion and with reduced motion. Each control ends with the right sentence (and a ring, for the invalid field) even when travel snaps. A second "Introduce the cast" does not queue a second tour on the lead.

**Acceptance Scenarios**:

1. **Given** a form with an empty required field and one pre-filled invalid field, **When** the person chooses "Next invalid field" (button or menu), **Then** the lead goes to the first invalid control, a ring marks it, the bubble is that control's validation message, and the lead stays until the next shepherd action. A second press moves to the next invalid control. Quiet and reduced motion still show the ring and the message.
2. **Given** the same form, **When** the person saves and the work succeeds or fails, **Then** the bubble swaps from the pending sentence to the outcome sentence after a short wait, and the gesture matches success or failure. Overlapping saves share one busy spell and the bubble shows the last outcome. A valid form disables the save row and gives a reason.
3. **Given** the try-it region, **When** the person changes the Form / Tour / Cast tab, **Then** the bubble names that tab and the lead plays the route gesture. **When** they focus a field in the region, **Then** the lead flies there and holds. Focusing inside the lead's menu does not move him. After a short idle, the bubble quotes the visible section heading and the lead plays the thinking gesture instead of sleeping.
4. **Given** the lead's menu, **When** the person chooses "Show the install line" or "Tour the shelves", **Then** each stop's sentence appears after arrival, in order, with no dependence on how long the flight takes. Reduced motion still shows the sentences in order. Those rows do not navigate away.
5. **Given** landmarks marked on the stage and the install line, **When** the lead's menu opens, **Then** those landmarks appear under "On this page" without a handwritten list for them. Adding a landmark in the try-it panel adds a row; removing it drops the row the next time the menu opens.
6. **Given** an alert banner and an empty list, **When** the person chooses "Show the error" or "Show where to start", **Then** the lead flies to that node and the bubble is the banner text or the empty-list action. Dismissing the banner removes its menu row on the next open.
7. **Given** "Delete the note", **When** the dialog opens, **Then** Counsel sits on the dialog and objects, the lead does not move, and the dialog's own buttons are what confirm or cancel. Cancel sends Counsel home. The elephant's stomp is not wired to this dialog.
8. **Given** a three-step wizard, **When** the person moves next or back, **Then** the lead holds on that step and the bubble names the step. **When** they finish, **Then** one remembered place is stored. **When** they reload the demo, **Then** within a moment the recall bubble appears and the lead walks to that step if it is on the page. A forget control clears it. Playing the intro runs the shelf tour once; if that intro is already what was remembered, the bubble offers the remembered place instead of replaying.
9. **Given** the roster, **When** the person chooses "Introduce the cast", **Then** the lead visits the cloud (with a staff flare), the top-end spot, and the mid-end spot, then the roster plays signatures. Hidden members are skipped and can still be brought back. A second press cancels the lead's previous tour rather than queueing another. Sounds stay off.

---

### User Story 3 - Ask, and hear a line back (Priority: P3)

The lead's menu opens as a search box. Typing a known word runs that offering. Free text that matches nothing still has an ask row. The reply is a canned sentence that mentions the current place and a real offering on the page. Nothing leaves the browser. Copying the install line speaks "Copied", or a failure sentence if the clipboard refuses. A waiting badge shows a count the person asked to see, then the lead does the work and goes to the first result. The butterfly dances on its chord and does not open a menu. A cookbook tells a host author how to put their own server behind the same hooks.

**Why this priority**: The shepherds prove the companion can move and speak. This story is how a typed question and a finished task become a sentence, still without a network call on the public demo.

**Independent Test**: On the demo, type a known word and a nonsense word. The known word travels. The nonsense word produces a bubble that names a real on-page offering and the current place, and the page source has no model request. "Copy install line" ends in "Copied" or "Could not copy". "Show waiting" shows a badge of three, then zero, then a cheer and a trip to the first note. The butterfly chord dances and does not open a menu, including when focus is in a form field (the chord does not fire).

**Acceptance Scenarios**:

1. **Given** the lead menu in ask layout, **When** the person types a word a service claims (such as "install") and confirms, **Then** that service runs. **When** they type a word nobody claims, **Then** the ask row remains and the free text is handled as a question. Typing still plays the listening gesture.
2. **Given** a question, **When** the mock reply is built, **Then** the host receives the question plus where the person is, who the companion is, how it looks, the menu's extra context, and the service labels currently shown. A handler that only accepts the question still works.
3. **Given** the mock reply, **When** it succeeds, **Then** the lead works while it is in flight, the bubble is the reply, and a success gesture plays. The reply mentions a service label that is actually on the page. **When** the transport fails, **Then** the error gesture plays and the bubble is a failure sentence. No request is sent to a model.
4. **Given** "Copy install line", **When** the clipboard accepts the text, **Then** the bubble says "Copied". **When** it refuses, **Then** the error gesture plays and the bubble says the failure sentence. The companion does not pretend to type the command.
5. **Given** "Show waiting", **When** the person starts it, **Then** the badge reads three waiting, the lead works only because the demo started that work, then the count returns to zero, the lead cheers, and travels to the first note. The kit does not poll. Changing the count refreshes badges on an open menu.
6. **Given** the butterfly, **When** the person presses the butterfly chord outside a text field, **Then** it dances and does not open a menu. **When** focus is in an editable field, **Then** the chord does not fire. The lead's chord still opens the lead menu.
7. **Given** the server cookbook, **When** a host author follows it, **Then** they can describe the dialogue request their own server must accept, how a public code host could later fill a badge (not in this demo), how tools fold into existing page offerings, and the four hooks an inbox would use. The cookbook does not add a client for those systems to the kit.

---

### User Story 4 - A catalog on the public docs (Priority: P4)

Someone reading the docs home can see what to call, with one example each for mounting, page offerings, the ask layout, busy work, a held visit, the cue channel, memory, shepherds, an opt-in dialogue transport, and the rule that companions do not share one provider. A catalog lists every public surface and what still happens when motion is off or the companion is quiet. Shepherd recipes and the server cookbook are pages on the site, not only source links pinned to a working branch.

**Why this priority**: The behaviour is invisible to someone on the docs home if the only copy lives in side documents that the site does not render, or if source links point at the wrong branch.

**Independent Test**: Build the site and open the docs home, the demo, and the three new doc pages. The docs home contains "What you call" and links that stay on the site for the catalog, shepherds, and server cookbook. Source links that remain point at the default branch.

**Acceptance Scenarios**:

1. **Given** the rendered docs home, **When** a reader looks for how to integrate, **Then** they find "What you call", the non-goals (no router, no secrets, no page reading, no second tool menu, no tool-protocol client), and links to the catalog, shepherds, server cookbook, and the existing topic docs.
2. **Given** the catalog, **When** a reader picks five public surfaces, **Then** each appears with what it does and what still happens when the companion is still or quiet, and each can be found on the demo or, if it is server-only, in the cookbook.
3. **Given** the shepherd doc, **When** a reader looks up a helper, **Then** it has a heading, and each recipe names the demo control that proves it.
4. **Given** a local site build, **When** the reader opens the docs home, the demo, the catalog, the shepherd doc, and the server cookbook, **Then** each page loads. "Try it" on the home page still reaches the demo. Reduced motion on the demo leaves the new controls usable.
5. **Given** a source link that the docs home still sends to the repository, **When** the reader follows it, **Then** it is not pinned to the working branch used for this feature.

---

### Edge Cases

- A visit request with no mounted companion finishes immediately.
- A new visit on the same companion cancels the previous one; the old script does not continue into a second tour.
- Hold does not change the default for ordinary visits: they still end on their own after the usual few seconds.
- Reduced motion, still motion, and quiet skip gestures and snap travel. The sentence and the mark ring still carry the meaning.
- Overlapping busy work shares one loop and ends when the last one settles. The bubble shows the latest outcome.
- Two companions never share one cue channel on the demo. One shared channel is one bubble.
- The recall sentence waits while another bubble is up.
- Focusing the companion's own menu or an editable control inside it does not steal a focus shepherd.
- A service row with no address does not navigate. Travel-only rows omit a destination address.
- Memory stores one place, replaced each time, and drops it after seven days. A wizard finish and an intro tour share that single place.
- Hidden cast members are skipped by the introduction and can still be restored.
- Clipboard denial and a failed mock reply produce an error gesture and a failure sentence, not a hang.
- The ask row is present whenever asking is enabled, even when some rows match.
- An ask handler written to accept only the question keeps working.
- The kit does not fetch, hold secrets, read the page on its own, click, or type. Perception and policy stay with the host.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The host MUST be able to wait until a visit, a portal visit, or a return home has finished. With no companion mounted, that wait ends immediately.
- **FR-002**: A visit MUST be able to hold until the next visit, portal visit, or return home. Ordinary visits MUST still end on their own after the usual few seconds.
- **FR-003**: The host MUST be able to listen, separately from the commands it sends, for arrival, for a one-shot gesture finishing, and for a perch change. A visit emits arrival once, including when motion snaps. A skipped one-shot still reports that it finished so a script does not stall.
- **FR-004**: A host MUST be able to bind one cue channel to one companion. Showing a sentence on that channel drives the bubble and the cue gesture when the host has not forced its own sentence. A forced sentence wins. Dismissing the bubble dismisses the channel. The sentence clears when its time is up.
- **FR-005**: Quiet MUST be a one-hour, per-companion pause that other controls on the same page can set and clear, including companions that are already showing. It MUST NOT overwrite the companion's saved motion. Waking clears it.
- **FR-006**: Asking MUST pass the question and, as a second argument, where the person is, which companion, how it looks, the menu's extra context, and the service labels currently shown.
- **FR-007**: A page offering MUST be able to return the sentence it speaks. The companion does the busy work, then shows the trimmed sentence. A failure plays the error gesture and the bubble can show the failure sentence. An offering that only handles selection, with no spoken result, MUST keep working.
- **FR-008**: The host MUST be able to collect landmarks from markup it already rendered: portals, perches, labels, keywords, a home perch, and a disabled reason. Missing labels fall back to the landmark's name. The motion engine MUST NOT scan the page itself.
- **FR-009**: Shepherds MUST be helpers the host calls. They MUST NOT mount a second companion, scan the page from inside the motion engine, or type into fields. The mark ring outlines one element at a time and does not click or steal focus. A stomp, if the host allows page touch, only jiggles the perch.
- **FR-010**: The form shepherd MUST move to the first control that fails validation after a silent validity check, hold there, show that control's validation message, and mark it. It MUST NOT raise the browser's validation popup.
- **FR-011**: The save shepherd MUST show a pending sentence, then a success or failure sentence, using the companion's existing busy work. The helper supplies the three sentences.
- **FR-012**: The focus shepherd MUST follow focus inside a region the host names, hold on the focused element, and ignore the companion menu. Route changes and idle heading text stay the host's to phrase.
- **FR-013**: A stop tour MUST wait for each arrival before showing that stop's sentence. Same-page stops travel without navigating away.
- **FR-014**: The demo MUST show the shepherd recipes on one "Try shepherds" region under the roster: form, save, focus and route, tours, landmarks, error and empty state, consent, and wizard. "Introduce the cast" sits on the roster. Only the lead's menu gains the extra offerings, ask layout, memory, cue channel, and waiting badge. Other companions keep their signature, docs, and repository actions. The cast MUST NOT be wrapped in a single shared provider.
- **FR-015**: The demo ask bar MUST answer with a canned line from the question and the ask context. It MUST NOT call a model or a code host. A failed transport shows an error gesture and a failure sentence. A short history of the person's lines and the companion's lines MAY live in the demo.
- **FR-016**: The demo MUST copy the install line through the spoken-result offering, show a waiting badge only when the person asks, and map the butterfly chord to a dance that replaces opening the menu. Editable fields still swallow chords.
- **FR-017**: Docs MUST include a feature catalog, shepherd recipes with copy-paste host examples, and a server cookbook. The cookbook states that the dialogue request body carries the message, history, place, companion, look, menu context, and service labels; the secret stays on the host's server; the kit's dialogue helper does not fetch. Code-host, tool-protocol, and inbox integrations are described as host work and are not built here.
- **FR-018**: The docs home MUST include "What you call" and MUST state the non-goals. The built site MUST serve the catalog, shepherd doc, and server cookbook as their own pages, and MUST keep the demo reachable from the home page. Remaining source links MUST target the default branch.
- **FR-019**: Package entry docs MUST list the new exports briefly and still point readers at the repository docs.
- **FR-020**: Every shepherd, in every motion mode, MUST still make sense as a snap plus a bubble. The sentence is the feature when gestures and flight are skipped.

### Key Entities

- **Visit**: A request to go to an element, open a named portal, or return home. It can hold. It can play one gesture on arrival. Ordinary visits end on their own.
- **Life notice**: A fact the companion reports outward: arrived, a one-shot finished, or the perch changed.
- **Cue**: One sentence for one companion's bubble. A new sentence replaces the previous. It expires unless the host asks it not to.
- **Quiet mark**: The moment a companion should wake, stored beside that companion's preferences. Zero means awake.
- **Landmark**: A portal or perch the host marked on an element, plus an optional label, keywords, home flag, and disabled reason.
- **Page offering**: A row the person can choose. It may travel, navigate, run custom behaviour, or return a sentence. It may be disabled with a reason, and it may carry extra words for search.
- **Shepherd stop**: One stop on a tour: where to go, an optional gesture, a sentence, how long to stay, and whether to hold.
- **Remembered place**: One label, an optional address, and an optional element, kept for seven days and replaced as a whole.
- **Ask context**: The question's surroundings: place, companion, look, menu context, and the service labels currently shown.
- **Dialogue turn**: A line from the person or from the companion. The public demo invents the companion's line locally.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A host can chain three visits so each sentence appears only after that arrival, in order, in both ordinary motion and reduced motion, without inserting a delay based on flight length.
- **SC-002**: A held visit is still in place five seconds after arrival, and the next visit or a return home ends it.
- **SC-003**: "Quiet everyone" affects every companion on the demo within one interaction, and "Wake everyone" restores each companion's own saved motion. One companion's menu quiet still affects only that companion.
- **SC-004**: On the demo, a person can complete each shepherd control and see the matching sentence. With motion reduced, those controls remain usable and the sentences still appear in order.
- **SC-005**: An unknown ask on the demo returns a reply within the page that names the current place and at least one offering actually listed there, and the demo performs no model request and no code-host request.
- **SC-006**: "Copy install line" ends in either "Copied" or a visible failure sentence. "Show waiting" moves from three waiting to none, then to the first note.
- **SC-007**: A reader of the built site can open the docs home, the demo, the catalog, the shepherd doc, and the server cookbook. The docs home's "What you call" section is present. Source links that remain are not pinned to this feature's working branch.
- **SC-008**: A host author can wire a server from the cookbook alone, naming the fields of the dialogue request, without reading the dialogue helper's source.

## Assumptions

- The usual unheld visit still lasts about five seconds. Hold is opt-in.
- Quiet lasts one hour, matching the existing per-companion quiet control.
- The public demo's dialogue is mock-only. No live code-host request is added.
- Two speakers with two bubbles at once (a lead line and a second companion's line about the same memory) are described as future work and are not part of this release. The demo stays one speaking voice besides Counsel's consent appearance.
- Memory stays a single place. The demo turns it on for the lead only.
- The stage introduction lives in the demo, not as a new cast type in the kit.
- Mark rings ship. They outline; they do not click.
- Species that already remap busy, success, and error gestures keep those remaps when the host does not override them. The demo pins the lead's save story to the kit's plain busy, success, and error gestures so the save is readable, and the shepherd doc shows the species remap separately.
- Idle on the demo uses a short idle (about twenty seconds), not the default three minutes, so the heading sentence can be checked.
- Recall on a full reload of the demo should offer the remembered place again. A single page session should not nag on every remount.
- "Default branch" for remaining source links means `main`.
- Automated tests cover the kit contracts (awaitable travel, hold, arrival while snapped, quiet signal, landmark collection, spoken service results). The demo is the proof for the recipes.
- Existing callers that ignore the new second ask argument, or that do not wait for travel, keep working.

## Out of scope

- A cast helper type, a memory trail, a second follower, a companion-owned router, or a second menu for tools.
- A live code-host badge, a model endpoint, a tool-protocol client, Slack, or calendar.
- Any highlight that clicks or types into the page.
- Sharing one provider across the demo cast.
- Two simultaneous scripted speakers.
