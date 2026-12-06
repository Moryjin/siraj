import {
  assertCoreId,
  createDeviceDescriptor,
  createReferenceId,
} from "./identity";
import {
  SIRAJ_CORE_PROTOCOL_VERSION,
  type CoreMessageBinding,
  type MessageEnvelope,
  type RecipientDescriptor,
} from "./types";

export type CreateEnvelopeInput = {
  envelopeId?: string;
  conversationId: string;
  conversationKind: MessageEnvelope["conversationKind"];
  sender: MessageEnvelope["sender"];
  recipients: RecipientDescriptor[];
  content: MessageEnvelope["content"];
  createdAtMs?: number;
  expiresAtMs?: number;
  maxHops?: number;
};

export function createMessageEnvelope(
  input: CreateEnvelopeInput,
): MessageEnvelope {
  const createdAtMs = input.createdAtMs ?? Date.now();
  const maxHops = input.maxHops ?? 0;
  if (!Number.isSafeInteger(createdAtMs) || createdAtMs <= 0)
    throw new Error(
      "createdAtMs must be a valid Unix timestamp in milliseconds.",
    );
  if (!Number.isInteger(maxHops) || maxHops < 0 || maxHops > 32)
    throw new Error("maxHops must be an integer from 0 to 32.");
  if (input.expiresAtMs !== undefined && input.expiresAtMs <= createdAtMs)
    throw new Error("expiresAtMs must be after createdAtMs.");
  if (!input.recipients.length)
    throw new Error("An envelope needs at least one recipient.");

  return {
    protocolVersion: SIRAJ_CORE_PROTOCOL_VERSION,
    envelopeId: assertCoreId(
      input.envelopeId ?? createReferenceId("env", createdAtMs),
      "envelopeId",
    ),
    conversationId: assertCoreId(input.conversationId, "conversationId"),
    conversationKind: input.conversationKind,
    sender: createDeviceDescriptor(input.sender),
    recipients: input.recipients.map((recipient) => ({
      identityId: assertCoreId(recipient.identityId, "recipient.identityId"),
      ...(recipient.deviceIds?.length
        ? {
            deviceIds: recipient.deviceIds.map((deviceId) =>
              assertCoreId(deviceId, "recipient.deviceId"),
            ),
          }
        : {}),
    })),
    content: {
      kind: input.content.kind,
      ...(input.content.byteLength !== undefined
        ? { byteLength: Math.max(0, Math.floor(input.content.byteLength)) }
        : {}),
      ...(input.content.payloadReference
        ? { payloadReference: input.content.payloadReference.slice(0, 256) }
        : {}),
    },
    createdAtMs,
    ...(input.expiresAtMs !== undefined
      ? { expiresAtMs: input.expiresAtMs }
      : {}),
    maxHops,
  };
}

export function createLocalMessageBinding(
  envelope: MessageEnvelope,
): CoreMessageBinding {
  return {
    protocolVersion: envelope.protocolVersion,
    envelopeId: envelope.envelopeId,
    createdAtMs: envelope.createdAtMs,
    deliveryState: "local-only",
  };
}

export function bindTransportReceipt(
  binding: CoreMessageBinding,
  state: Exclude<CoreMessageBinding["deliveryState"], "local-only">,
): CoreMessageBinding {
  return { ...binding, deliveryState: state };
}
