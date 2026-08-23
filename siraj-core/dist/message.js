"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMessageEnvelope = createMessageEnvelope;
exports.createLocalMessageBinding = createLocalMessageBinding;
exports.bindTransportReceipt = bindTransportReceipt;
const identity_1 = require("./identity");
const types_1 = require("./types");
function createMessageEnvelope(input) {
    const createdAtMs = input.createdAtMs ?? Date.now();
    const maxHops = input.maxHops ?? 0;
    if (!Number.isSafeInteger(createdAtMs) || createdAtMs <= 0)
        throw new Error("createdAtMs must be a valid Unix timestamp in milliseconds.");
    if (!Number.isInteger(maxHops) || maxHops < 0 || maxHops > 32)
        throw new Error("maxHops must be an integer from 0 to 32.");
    if (input.expiresAtMs !== undefined && input.expiresAtMs <= createdAtMs)
        throw new Error("expiresAtMs must be after createdAtMs.");
    if (!input.recipients.length)
        throw new Error("An envelope needs at least one recipient.");
    return {
        protocolVersion: types_1.SIRAJ_CORE_PROTOCOL_VERSION,
        envelopeId: (0, identity_1.assertCoreId)(input.envelopeId ?? (0, identity_1.createReferenceId)("env", createdAtMs), "envelopeId"),
        conversationId: (0, identity_1.assertCoreId)(input.conversationId, "conversationId"),
        conversationKind: input.conversationKind,
        sender: (0, identity_1.createDeviceDescriptor)(input.sender),
        recipients: input.recipients.map((recipient) => ({
            identityId: (0, identity_1.assertCoreId)(recipient.identityId, "recipient.identityId"),
            ...(recipient.deviceIds?.length ? { deviceIds: recipient.deviceIds.map((deviceId) => (0, identity_1.assertCoreId)(deviceId, "recipient.deviceId")) } : {}),
        })),
        content: {
            kind: input.content.kind,
            ...(input.content.byteLength !== undefined ? { byteLength: Math.max(0, Math.floor(input.content.byteLength)) } : {}),
            ...(input.content.payloadReference ? { payloadReference: input.content.payloadReference.slice(0, 256) } : {}),
        },
        createdAtMs,
        ...(input.expiresAtMs !== undefined ? { expiresAtMs: input.expiresAtMs } : {}),
        maxHops,
    };
}
function createLocalMessageBinding(envelope) {
    return {
        protocolVersion: envelope.protocolVersion,
        envelopeId: envelope.envelopeId,
        createdAtMs: envelope.createdAtMs,
        deliveryState: "local-only",
    };
}
function bindTransportReceipt(binding, state) {
    return { ...binding, deliveryState: state };
}
