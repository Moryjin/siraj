"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCapabilityGrant = createCapabilityGrant;
exports.isCapabilityActive = isCapabilityActive;
exports.createPrivacyBudget = createPrivacyBudget;
const identity_1 = require("./identity");
const PLUGIN_CAPABILITIES = [
    "messages.read",
    "messages.write",
    "contacts.read",
    "files.read",
    "files.write",
    "camera.capture",
    "network.transport",
];
function createCapabilityGrant(input) {
    if (!PLUGIN_CAPABILITIES.includes(input.capability))
        throw new Error("Unsupported plugin capability.");
    if (!input.reason.trim() || !input.scope.trim())
        throw new Error("A capability grant requires a reason and a scope.");
    if (input.expiresAtMs !== undefined && input.expiresAtMs <= input.grantedAtMs)
        throw new Error("expiresAtMs must be after grantedAtMs.");
    return {
        pluginId: (0, identity_1.assertCoreId)(input.pluginId, "pluginId"),
        capability: input.capability,
        reason: input.reason.trim().slice(0, 240),
        scope: input.scope.trim().slice(0, 240),
        grantedAtMs: input.grantedAtMs,
        ...(input.expiresAtMs !== undefined ? { expiresAtMs: input.expiresAtMs } : {}),
    };
}
function isCapabilityActive(grant, now = Date.now()) {
    return grant.expiresAtMs === undefined || grant.expiresAtMs > now;
}
function createPrivacyBudget(input) {
    if (!input.purpose.trim() || !input.scope.trim())
        throw new Error("A privacy budget needs a purpose and a scope.");
    const dataClasses = [...new Set(input.dataClasses.map((item) => item.trim()).filter(Boolean))].slice(0, 12);
    if (!dataClasses.length)
        throw new Error("A privacy budget needs at least one data class.");
    return {
        featureId: (0, identity_1.assertCoreId)(input.featureId, "featureId"),
        purpose: input.purpose.trim().slice(0, 240),
        dataClasses,
        scope: input.scope.trim().slice(0, 240),
        ...(input.expiresAtMs !== undefined ? { expiresAtMs: input.expiresAtMs } : {}),
    };
}
