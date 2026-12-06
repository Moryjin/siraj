import { assertCoreId } from "./identity";
import type {
  IdentityVerification,
  VerificationEvidence,
  VerificationState,
} from "./types";

export function createIdentityVerification(
  identityId: string,
  state: VerificationState = "unknown",
  evidence: VerificationEvidence[] = [],
  updatedAtMs = Date.now(),
): IdentityVerification {
  if (!Number.isSafeInteger(updatedAtMs) || updatedAtMs <= 0)
    throw new Error(
      "updatedAtMs must be a valid Unix timestamp in milliseconds.",
    );
  return {
    identityId: assertCoreId(identityId, "identityId"),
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
export function markIdentityChanged(
  previous: IdentityVerification,
  changedAtMs = Date.now(),
): IdentityVerification {
  return createIdentityVerification(
    previous.identityId,
    "identity-changed",
    previous.evidence,
    changedAtMs,
  );
}
