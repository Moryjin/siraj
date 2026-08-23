import { type CoreMessageBinding, type MessageEnvelope, type RecipientDescriptor } from "./types";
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
export declare function createMessageEnvelope(input: CreateEnvelopeInput): MessageEnvelope;
export declare function createLocalMessageBinding(envelope: MessageEnvelope): CoreMessageBinding;
export declare function bindTransportReceipt(binding: CoreMessageBinding, state: Exclude<CoreMessageBinding["deliveryState"], "local-only">): CoreMessageBinding;
