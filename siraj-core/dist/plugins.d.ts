import type { CapabilityGrant, PrivacyBudget } from "./types";
export declare function createCapabilityGrant(input: CapabilityGrant): CapabilityGrant;
export declare function isCapabilityActive(grant: CapabilityGrant, now?: number): boolean;
export declare function createPrivacyBudget(input: PrivacyBudget): PrivacyBudget;
