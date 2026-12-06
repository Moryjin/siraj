import {
  createReferenceMessageBinding,
  type ContentKind,
  type CoreMessageBinding,
} from "../siraj-core/src";

export type CreateChatCoreBindingInput = {
  chatId: string;
  senderIdentityId?: string;
  mediaType?: "image" | "video" | "audio";
  text?: string;
  expiresAtMs?: number;
};

/**
 * Normalizes any app-level handle or identifier (e.g. "@lina" or localized names)
 * into a valid Siraj Core identifier (2–128 chars, starting with ASCII alphanumeric).
 */
export function sanitizeCoreId(
  raw: string | undefined,
  fallback: string,
): string {
  const stripped = (raw ?? "")
    .trim()
    .replace(/^@+/, "")
    .replace(/[^a-zA-Z0-9._:-]+/g, "-")
    .replace(/^[^a-zA-Z0-9]+/, "")
    .slice(0, 128);

  return stripped.length >= 2 ? stripped : fallback;
}

/**
 * Maps the reference application's local chat shape onto Siraj Core metadata.
 * It deliberately does not pass text, media URIs, credentials, or key material
 * into Core at this stage.
 */
export function createChatCoreBinding(
  input: CreateChatCoreBindingInput,
): CoreMessageBinding {
  const contentKind: ContentKind = input.mediaType ?? "text";
  const byteLength = input.text
    ? new TextEncoder().encode(input.text).byteLength
    : undefined;
  const conversationId = sanitizeCoreId(input.chatId, "local-chat");
  const senderIdentityId = sanitizeCoreId(input.senderIdentityId, "local-user");

  return createReferenceMessageBinding({
    conversationId,
    recipientIdentityId: conversationId,
    senderIdentityId,
    senderDeviceId: "reference-device",
    content: {
      kind: contentKind,
      ...(byteLength !== undefined ? { byteLength } : {}),
    },
    ...(input.expiresAtMs ? { expiresAtMs: input.expiresAtMs } : {}),
  });
}
