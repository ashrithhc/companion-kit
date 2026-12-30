/**
 * Optional dialogue skill & structured companion directives (framework-agnostic).
 * Not enabled by default; hosts opt in and supply a transport. Secrets and `fetch`
 * stay on the host.
 */

import type { CompanionAct } from './acts.js';
import type { CompanionController, CompanionTarget, TravelScrollMode } from './controller.js';
import type { CompanionCueAction, CompanionCueBus, CompanionCueTone } from './cue.js';
import type { PerchAlign, PerchEdge } from './perches.js';
import type { PortalId } from './portals.js';
import { markTarget } from './shepherds.js';

export type DialogueMessage = {
  role: 'user' | 'companion';
  content: string;
};

/**
 * Structured reply a host's AI backend can return to choreograph the companion's
 * body alongside its spoken sentence (still zero auto-clicking or DOM scraping).
 */
export type CompanionReply = {
  text: string;
  act?: CompanionAct | 'react' | 'none';
  goTo?: CompanionTarget;
  portalId?: PortalId;
  edge?: PerchEdge;
  align?: PerchAlign;
  scroll?: TravelScrollMode;
  mark?: boolean;
  hold?: boolean;
  tone?: CompanionCueTone;
  /** Optional quick follow-up prompts shown as clickable chips on the bubble. */
  followUps?: string[];
};

export type CompanionReplyChunk = string | Partial<CompanionReply>;

export type DialogueTransport = {
  send(message: string, history?: DialogueMessage[]): Promise<string | CompanionReply>;
  /** Optional token/chunk stream for progressive replies. */
  stream?(message: string, history?: DialogueMessage[]): AsyncIterable<CompanionReplyChunk>;
};

export type DialogueSkillOptions = {
  /** Must be explicitly true — default is off. */
  enabled?: boolean;
  /** Optional endpoint hint for hosts that wire their own fetch. */
  endpoint?: string;
  transport?: DialogueTransport;
};

export type DialogueSkill = {
  readonly enabled: boolean;
  readonly endpoint?: string;
  /** Ask and receive plain text (coerces structured replies to `.text` for backwards compat). */
  ask(message: string, history?: DialogueMessage[]): Promise<string>;
  /** Ask and receive the full normalized `CompanionReply` directive. */
  askStructured(message: string, history?: DialogueMessage[]): Promise<CompanionReply>;
  /** Stream chunks when the transport implements `stream`, else falls back to a single chunk from `send`. */
  stream(message: string, history?: DialogueMessage[]): AsyncIterable<CompanionReplyChunk>;
};

/** Normalize a plain string or structured reply into a `CompanionReply`. */
export function normalizeCompanionReply(raw: string | CompanionReply): CompanionReply {
  if (typeof raw === 'string') return { text: raw };
  return { ...raw, text: String(raw.text ?? '') };
}

/**
 * Create a dialogue skill handle. When `enabled` is false (default), `ask`
 * rejects — the companion UI never calls this unless the host wires it.
 */
export function createDialogueSkill(options: DialogueSkillOptions = {}): DialogueSkill {
  const enabled = options.enabled === true;
  const endpoint = options.endpoint;
  const transport = options.transport;

  const ensureReady = (): DialogueTransport => {
    if (!enabled) {
      throw new Error('Companion dialogue skill is disabled (opt in with enabled: true).');
    }
    if (!transport) {
      throw new Error('Companion dialogue skill has no transport. Pass transport.send.');
    }
    return transport;
  };

  return {
    enabled,
    endpoint,
    async ask(message, history) {
      const t = ensureReady();
      const raw = await t.send(message, history);
      return normalizeCompanionReply(raw).text;
    },
    async askStructured(message, history) {
      const t = ensureReady();
      const raw = await t.send(message, history);
      return normalizeCompanionReply(raw);
    },
    async *stream(message, history) {
      const t = ensureReady();
      if (t.stream) {
        for await (const chunk of t.stream(message, history)) yield chunk;
        return;
      }
      yield await t.send(message, history);
    },
  };
}

export type ExecuteReplyOptions = {
  cueId?: string;
  ttlMs?: number;
  /** Called when the user clicks one of `reply.followUps` chips. */
  onFollowUp?: (prompt: string) => void;
};

function buildFollowUpActions(
  followUps: string[] | undefined,
  onFollowUp: ((prompt: string) => void) | undefined,
): CompanionCueAction[] | undefined {
  if (!followUps?.length || !onFollowUp) return undefined;
  return followUps.slice(0, 3).map((prompt, i) => ({
    id: `followup-${i}`,
    label: prompt,
    dismiss: true,
    onSelect: () => onFollowUp(prompt),
  }));
}

/**
 * Execute a structured `CompanionReply`: optionally marks and travels to a target/portal,
 * plays any directive act, and shows the reply (with optional follow-up chips) on the cue bus.
 */
export async function executeCompanionReply(
  raw: string | CompanionReply,
  controller: Pick<CompanionController, 'goTo' | 'portalTo' | 'play'>,
  bus: CompanionCueBus | null | undefined,
  opts: ExecuteReplyOptions = {},
): Promise<CompanionReply> {
  const reply = normalizeCompanionReply(raw);
  const travelOpts = {
    edge: reply.edge,
    align: reply.align,
    scroll: reply.scroll ?? ('if-needed' as const),
    hold: reply.hold,
    then: reply.act && reply.act !== 'none' && reply.act !== 'react' ? reply.act : undefined,
  };

  if (reply.mark && reply.goTo) {
    const el =
      typeof reply.goTo === 'string' && typeof document !== 'undefined'
        ? document.querySelector(reply.goTo)
        : reply.goTo instanceof Element
          ? reply.goTo
          : null;
    markTarget(el);
  }

  let traveled = false;
  if (reply.portalId) {
    traveled = true;
    await controller.portalTo(reply.portalId, travelOpts);
  } else if (reply.goTo) {
    traveled = true;
    await controller.goTo(reply.goTo, travelOpts);
  }

  if (!traveled && reply.act && reply.act !== 'none') {
    controller.play(reply.act);
  }

  if (bus && reply.text.trim()) {
    const actions = buildFollowUpActions(reply.followUps, opts.onFollowUp);
    bus.show({
      id: opts.cueId ?? 'ask',
      text: reply.text.trim(),
      ttlMs: opts.ttlMs ?? (actions?.length ? 0 : undefined),
      tone: reply.tone,
      actions,
    });
  }

  return reply;
}

export type StreamReplyOptions = ExecuteReplyOptions & {
  busy?: CompanionAct | 'none';
  success?: CompanionAct | 'react' | 'none';
  error?: CompanionAct | 'react' | 'none';
  /** Pending placeholder shown before the first token arrives. */
  pendingText?: string;
};

/**
 * Stream a `DialogueSkill.stream()` response into a single cue bubble using `bus.update()`
 * (so the `cue` gesture doesn't replay on every token), then execute any spatial directives
 * carried by the stream chunks once complete.
 */
export async function streamDialogueReply(
  chunks: AsyncIterable<CompanionReplyChunk>,
  controller: Pick<CompanionController, 'whileBusy' | 'goTo' | 'portalTo' | 'play'>,
  bus: CompanionCueBus | null | undefined,
  opts: StreamReplyOptions = {},
): Promise<CompanionReply> {
  const cueId = opts.cueId ?? 'ask';
  let text = '';
  let directive: Partial<CompanionReply> = {};

  if (bus && opts.pendingText) {
    bus.show({ id: cueId, text: opts.pendingText, ttlMs: 0, tone: 'info', progress: true });
  }

  await controller.whileBusy(
    async () => {
      for await (const chunk of chunks) {
        if (typeof chunk === 'string') {
          text += chunk;
        } else {
          if (typeof chunk.text === 'string') text += chunk.text;
          const { text: _ignored, ...rest } = chunk;
          directive = { ...directive, ...rest };
        }
        if (bus && text.trim()) {
          if (!bus.update(cueId, { text, progress: true })) {
            bus.show({ id: cueId, text, ttlMs: 0, progress: true });
          }
        }
      }
    },
    {
      busy: opts.busy ?? 'work',
      success: opts.success ?? 'cheer',
      error: opts.error ?? 'shake',
    },
  );

  const finalReply: CompanionReply = { ...directive, text: text.trim() };
  const hasTravel = !!(finalReply.portalId || finalReply.goTo);
  const actions = buildFollowUpActions(finalReply.followUps, opts.onFollowUp);

  if (hasTravel || finalReply.mark || (finalReply.act && finalReply.act !== 'none')) {
    await executeCompanionReply(finalReply, controller, bus, {
      cueId,
      ttlMs: opts.ttlMs,
      onFollowUp: opts.onFollowUp,
    });
  } else if (bus && finalReply.text) {
    const ttlMs = opts.ttlMs ?? (actions?.length ? 0 : 6000);
    if (!bus.update(cueId, { text: finalReply.text, progress: false, tone: finalReply.tone, actions, ttlMs })) {
      bus.show({ id: cueId, text: finalReply.text, tone: finalReply.tone, actions, ttlMs });
    }
  }

  return finalReply;
}
