/**
 * Optional dialogue skill & structured companion directives.
 * Implemented in `@ashrithhc/companion-core` and re-exported here for React hosts.
 */

export {
  createDialogueSkill,
  executeCompanionReply,
  normalizeCompanionReply,
  streamDialogueReply,
  type CompanionReply,
  type CompanionReplyChunk,
  type DialogueMessage,
  type DialogueSkill,
  type DialogueSkillOptions,
  type DialogueTransport,
  type ExecuteReplyOptions,
  type StreamReplyOptions,
} from '@ashrithhc/companion-core';
