import type { DeviceDescriptor, IdentityDescriptor } from "./types";

const ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{1,127}$/;

/** Validates an application-owned identifier without treating it as a credential. */
export function assertCoreId(value: string, field = "id"): string {
  if (!ID_PATTERN.test(value)) {
    throw new Error(
      `${field} must be 2–128 characters using letters, numbers, '.', '_', ':', or '-'.`,
    );
  }
  return value;
}

export function createIdentityDescriptor(
  input: IdentityDescriptor,
): IdentityDescriptor {
  return {
    identityId: assertCoreId(input.identityId, "identityId"),
    ...(input.label?.trim() ? { label: input.label.trim().slice(0, 120) } : {}),
  };
}

export function createDeviceDescriptor(
  input: DeviceDescriptor,
): DeviceDescriptor {
  return {
    deviceId: assertCoreId(input.deviceId, "deviceId"),
    identityId: assertCoreId(input.identityId, "identityId"),
    verification: input.verification,
  };
}

/**
 * Creates an identifier suitable for local prototypes and test fixtures.
 * It is not cryptographically random and must not be used as a secret or key.
 */
export function createReferenceId(prefix: string, now = Date.now()): string {
  const safePrefix =
    prefix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "siraj";
  return `${safePrefix}-${now.toString(36)}-${Math.floor(Math.random() * 1_000_000).toString(36)}`;
}
