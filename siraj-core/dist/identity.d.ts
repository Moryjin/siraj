import type { DeviceDescriptor, IdentityDescriptor } from "./types";
/** Validates an application-owned identifier without treating it as a credential. */
export declare function assertCoreId(value: string, field?: string): string;
export declare function createIdentityDescriptor(input: IdentityDescriptor): IdentityDescriptor;
export declare function createDeviceDescriptor(input: DeviceDescriptor): DeviceDescriptor;
/**
 * Creates an identifier suitable for local prototypes and test fixtures.
 * It is not cryptographically random and must not be used as a secret or key.
 */
export declare function createReferenceId(prefix: string, now?: number): string;
