import type { DeadMansSwitchPolicy, PanicModePolicy, RelayPolicy } from "./types";
/**
 * Validates a relay consent policy. It does not start a relay or collect peers.
 */
export declare function validateRelayPolicy(policy: RelayPolicy): RelayPolicy;
/** Stores an intent only; the host application is responsible for local enforcement. */
export declare function createPanicModePolicy(policy: PanicModePolicy): PanicModePolicy;
/** Stores a draft policy only; no timer or destructive action is scheduled by Core. */
export declare function createDeadMansSwitchPolicy(policy: DeadMansSwitchPolicy): DeadMansSwitchPolicy;
