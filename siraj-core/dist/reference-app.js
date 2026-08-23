"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReferenceMessageBinding = createReferenceMessageBinding;
const message_1 = require("./message");
/**
 * Convenience bridge used by the Siraj reference app. It stores only message
 * metadata in the host application; text and media stay in that application.
 */
function createReferenceMessageBinding(input) {
    const envelope = (0, message_1.createMessageEnvelope)({
        conversationId: input.conversationId,
        conversationKind: "direct",
        sender: { identityId: input.senderIdentityId, deviceId: input.senderDeviceId, verification: "unknown" },
        recipients: [{ identityId: input.recipientIdentityId }],
        content: input.content,
        ...(input.expiresAtMs ? { expiresAtMs: input.expiresAtMs } : {}),
    });
    return (0, message_1.createLocalMessageBinding)(envelope);
}
