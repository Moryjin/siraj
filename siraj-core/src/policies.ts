import type {
  DeadMansSwitchPolicy,
  PanicModePolicy,
  RelayPolicy,
} from "./types";

/**
 * Validates a relay consent policy. It does not start a relay or collect peers.
 */
export function validateRelayPolicy(policy: RelayPolicy): RelayPolicy {
  if (policy.enabled && !policy.explicitConsent)
    throw new Error("A relay cannot be enabled without explicit consent.");
  if (
    !Number.isInteger(policy.maxHops) ||
    policy.maxHops < 0 ||
    policy.maxHops > 32
  )
    throw new Error("maxHops must be an integer from 0 to 32.");
  if (
    !Number.isInteger(policy.maxEnvelopeBytes) ||
    policy.maxEnvelopeBytes < 1 ||
    policy.maxEnvelopeBytes > 10_000_000
  )
    throw new Error("maxEnvelopeBytes must be 1 to 10,000,000.");
  return { ...policy };
}

/** Stores an intent only; the host application is responsible for local enforcement. */
export function createPanicModePolicy(
  policy: PanicModePolicy,
): PanicModePolicy {
  return { enabled: policy.enabled, actions: [...new Set(policy.actions)] };
}

/** Stores a draft policy only; no timer or destructive action is scheduled by Core. */
export function createDeadMansSwitchPolicy(
  policy: DeadMansSwitchPolicy,
): DeadMansSwitchPolicy {
  if (
    policy.enabled &&
    (!Number.isSafeInteger(policy.confirmationIntervalMs) ||
      policy.confirmationIntervalMs < 24 * 60 * 60 * 1000)
  ) {
    throw new Error(
      "A dead man's switch requires a confirmation interval of at least 24 hours.",
    );
  }
  return {
    enabled: policy.enabled,
    confirmationIntervalMs: policy.confirmationIntervalMs,
    actions: [...new Set(policy.actions)],
  };
}
