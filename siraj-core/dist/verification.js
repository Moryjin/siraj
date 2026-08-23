"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createIdentityVerification = createIdentityVerification;
exports.markIdentityChanged = markIdentityChanged;
const identity_1 = require("./identity");
function createIdentityVerification(identityId, state = "unknown", evidence = [], updatedAtMs = Date.now()) {
    if (!Number.isSafeInteger(updatedAtMs) || updatedAtMs <= 0)
        throw new Error("updatedAtMs must be a valid Unix timestamp in milliseconds.");
    return {
        identityId: (0, identity_1.assertCoreId)(identityId, "identityId"),
        state,
        evidence: evidence.map((item) => ({
            kind: item.kind,
            observedAtMs: item.observedAtMs,
            ...(item.reference ? { reference: item.reference.slice(0, 256) } : {}),
        })),
        updatedAtMs,
    };
}
/** Marks an observed identity-key change; a host must ask the user to verify it again. */
function markIdentityChanged(previous, changedAtMs = Date.now()) {
    return createIdentityVerification(previous.identityId, "identity-changed", previous.evidence, changedAtMs);
}
