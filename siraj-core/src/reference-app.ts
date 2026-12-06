import { createMessageEnvelope, createLocalMessageBinding } from "./message";
import type { CoreMessageBinding, MessageEnvelope } from "./types";

export type CreateReferenceMessageInput = {
  conversationId: string;
  recipientIdentityId: string;
  senderIdentityId: string;
  senderDeviceId: string;
  content: MessageEnvelope["content"];
  expiresAtMs?: number;
};

/**
 * Convenience bridge used by the Siraj reference app. It stores only message
 * metadata in the host application; text and media stay in that application.
 */
export function createReferenceMessageBinding(
  input: CreateReferenceMessageInput,
): CoreMessageBinding {
  const envelope = createMessageEnvelope({
    conversationId: input.conversationId,
    conversationKind: "direct",
    sender: {
      identityId: input.senderIdentityId,
      deviceId: input.senderDeviceId,
      verification: "unknown",
    },
    recipients: [{ identityId: input.recipientIdentityId }],
    content: input.content,
    ...(input.expiresAtMs ? { expiresAtMs: input.expiresAtMs } : {}),
  });
  return createLocalMessageBinding(envelope);
}
