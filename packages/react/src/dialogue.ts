/**
 * Optional dialogue skill — API stub only.
 * Not enabled by default; hosts must opt in and provide a transport.
 */

export type DialogueMessage = {
  role: 'user' | 'companion';
  content: string;
};

export type DialogueTransport = {
  send(message: string, history?: DialogueMessage[]): Promise<string>;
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
  ask(message: string, history?: DialogueMessage[]): Promise<string>;
};

/**
 * Create a dialogue skill handle. When `enabled` is false (default), `ask`
 * rejects — the companion UI never calls this unless the host wires it.
 */
export function createDialogueSkill(options: DialogueSkillOptions = {}): DialogueSkill {
  const enabled = options.enabled === true;
  const endpoint = options.endpoint;
  const transport = options.transport;

  return {
    enabled,
    endpoint,
    async ask(message, history) {
      if (!enabled) {
        throw new Error('Companion dialogue skill is disabled (opt in with enabled: true).');
      }
      if (!transport) {
        throw new Error('Companion dialogue skill has no transport. Pass transport.send.');
      }
      return transport.send(message, history);
    },
  };
}
