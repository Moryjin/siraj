import { createReferenceMessageBinding, type ContentKind, type CoreMessageBinding } from "@/siraj-core/src";

export type CreateChatCoreBindingInput = {
  chatId: string;
  senderIdentityId?: string;
  mediaType?: "image" | "video" | "audio";
  text?: string;
  expiresAtMs?: number;
};

/**
 * Maps the reference application's local chat shape onto Siraj Core metadata.
 * It deliberately does not pass text, media URIs, credentials, or key material
 * into Core at this stage.
 */
export function createChatCoreBinding(input: CreateChatCoreBindingInput): CoreMessageBinding {
  const contentKind: ContentKind = input.mediaType ?? "text";
  const byteLength = input.text ? new TextEncoder().encode(input.text).byteLength : undefined;
  return createReferenceMessageBinding({
    conversationId: input.chatId,
    recipientIdentityId: input.chatId,
    senderIdentityId: input.senderIdentityId || "local-user",
    senderDeviceId: "reference-device",
    content: { kind: contentKind, ...(byteLength !== undefined ? { byteLength } : {}) },
    ...(input.expiresAtMs ? { expiresAtMs: input.expiresAtMs } : {}),
  });
}
