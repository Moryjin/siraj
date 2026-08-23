import type { IdentityVerification, VerificationEvidence, VerificationState } from "./types";
export declare function createIdentityVerification(identityId: string, state?: VerificationState, evidence?: VerificationEvidence[], updatedAtMs?: number): IdentityVerification;
/** Marks an observed identity-key change; a host must ask the user to verify it again. */
export declare function markIdentityChanged(previous: IdentityVerification, changedAtMs?: number): IdentityVerification;
