import { assertCoreId } from "./identity";
import type { CapabilityGrant, PluginCapability, PrivacyBudget } from "./types";

const PLUGIN_CAPABILITIES: readonly PluginCapability[] = [
  "messages.read",
  "messages.write",
  "contacts.read",
  "files.read",
  "files.write",
  "camera.capture",
  "network.transport",
];

export function createCapabilityGrant(input: CapabilityGrant): CapabilityGrant {
  if (!PLUGIN_CAPABILITIES.includes(input.capability))
    throw new Error("Unsupported plugin capability.");
  if (!input.reason.trim() || !input.scope.trim())
    throw new Error("A capability grant requires a reason and a scope.");
  if (input.expiresAtMs !== undefined && input.expiresAtMs <= input.grantedAtMs)
    throw new Error("expiresAtMs must be after grantedAtMs.");
  return {
    pluginId: assertCoreId(input.pluginId, "pluginId"),
    capability: input.capability,
    reason: input.reason.trim().slice(0, 240),
    scope: input.scope.trim().slice(0, 240),
    grantedAtMs: input.grantedAtMs,
    ...(input.expiresAtMs !== undefined
      ? { expiresAtMs: input.expiresAtMs }
      : {}),
  };
}

export function isCapabilityActive(
  grant: CapabilityGrant,
  now = Date.now(),
): boolean {
  return grant.expiresAtMs === undefined || grant.expiresAtMs > now;
}

export function createPrivacyBudget(input: PrivacyBudget): PrivacyBudget {
  if (!input.purpose.trim() || !input.scope.trim())
    throw new Error("A privacy budget needs a purpose and a scope.");
  const dataClasses = [
    ...new Set(input.dataClasses.map((item) => item.trim()).filter(Boolean)),
  ].slice(0, 12);
  if (!dataClasses.length)
    throw new Error("A privacy budget needs at least one data class.");
  return {
    featureId: assertCoreId(input.featureId, "featureId"),
    purpose: input.purpose.trim().slice(0, 240),
    dataClasses,
    scope: input.scope.trim().slice(0, 240),
    ...(input.expiresAtMs !== undefined
      ? { expiresAtMs: input.expiresAtMs }
      : {}),
  };
}
