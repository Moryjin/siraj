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
export declare function createReferenceMessageBinding(input: CreateReferenceMessageInput): CoreMessageBinding;
