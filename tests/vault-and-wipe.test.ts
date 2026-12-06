import { describe, expect, it, vi } from "vitest";

import {
  createPinLockoutGuard,
  hashVaultSecret,
  verifyVaultSecret,
} from "../lib/vault-crypto";

const asyncStorageRemove = vi.fn<(...args: unknown[]) => Promise<void>>(
  async () => undefined,
);
const secureStoreDelete = vi.fn<(...args: unknown[]) => Promise<void>>(
  async () => undefined,
);
const fileSystemDelete = vi.fn<(...args: unknown[]) => Promise<void>>(
  async () => undefined,
);

vi.mock("react-native", () => ({
  Platform: { OS: "android" },
}));

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: { removeItem: (...args: unknown[]) => asyncStorageRemove(...args) },
}));

vi.mock("expo-secure-store", () => ({
  deleteItemAsync: (...args: unknown[]) => secureStoreDelete(...args),
  getItemAsync: vi.fn(async () => null),
  setItemAsync: vi.fn(async () => undefined),
}));

vi.mock("expo-file-system/legacy", () => ({
  cacheDirectory: "file:///cache/",
  documentDirectory: "file:///docs/",
  deleteAsync: (...args: unknown[]) => fileSystemDelete(...args),
}));

vi.mock("@/constants/oauth", () => ({
  SESSION_TOKEN_KEY: "app_session_token",
  USER_INFO_KEY: "manus-runtime-user-info",
}));

describe("تشفير الخزينة المحلية وقفل المحاولات", () => {
  it("يحفظ الرمز بملح وتجزئة ولا يخزّنه كنص صريح ويتحقق منه بدقة", () => {
    const hashA = hashVaultSecret("482910");
    const hashB = hashVaultSecret("482910");

    expect(hashA).not.toContain("482910");
    expect(hashA).not.toBe(hashB);
    expect(hashA.startsWith("v1$")).toBe(true);

    expect(verifyVaultSecret("482910", hashA)).toEqual({
      valid: true,
      needsUpgrade: false,
    });
    expect(verifyVaultSecret("000000", hashA)).toEqual({
      valid: false,
      needsUpgrade: false,
    });
  });

  it("يدعم الترقية الشفافة للرموز النصية القديمة عند أول تحقق ناجح", () => {
    expect(verifyVaultSecret("1234", "1234")).toEqual({
      valid: true,
      needsUpgrade: true,
    });
    expect(verifyVaultSecret("9999", "1234")).toEqual({
      valid: false,
      needsUpgrade: false,
    });
  });

  it("يفرض فترة انتظار بعد خمس محاولات خاطئة ويعيد التصفير بعد النجاح", () => {
    const guard = createPinLockoutGuard({ maxAttempts: 5, cooldownMs: 30_000 });
    const start = 1_000_000;

    for (let i = 0; i < 4; i += 1) {
      expect(guard.recordFailure(start + i)).toEqual({
        locked: false,
        remainingMs: 0,
        attemptsLeft: 4 - i,
      });
    }

    const lockedState = guard.recordFailure(start + 4);
    expect(lockedState.locked).toBe(true);
    expect(lockedState.remainingMs).toBe(30_000);

    expect(guard.getLockStatus(start + 10_000)).toEqual({
      locked: true,
      remainingMs: 20_004,
    });
    expect(guard.getLockStatus(start + 30_005)).toEqual({
      locked: false,
      remainingMs: 0,
    });

    guard.recordSuccess();
    expect(guard.recordFailure(start + 40_000).attemptsLeft).toBe(4);
  });
});

describe("المسح الطارئ للبيانات المحلية", () => {
  it("يمسح مجلد الغرفة المحلية ومفاتيح الخزينة بجانب حالة التطبيق والجلسة", async () => {
    asyncStorageRemove.mockClear();
    secureStoreDelete.mockClear();
    fileSystemDelete.mockClear();

    const { wipeSirajLocalArtifacts } = await import("../lib/emergency-wipe");
    await wipeSirajLocalArtifacts();

    expect(asyncStorageRemove).toHaveBeenCalledWith("siraj.local.state.v1");
    expect(secureStoreDelete).toHaveBeenCalledWith("app_session_token");
    expect(secureStoreDelete).toHaveBeenCalledWith("manus-runtime-user-info");
    expect(secureStoreDelete).toHaveBeenCalledWith("siraj.private.vault.pin");
    expect(secureStoreDelete).toHaveBeenCalledWith(
      "siraj.account.email.credential",
    );

    expect(fileSystemDelete).toHaveBeenCalledWith("file:///cache/siraj/", {
      idempotent: true,
    });
    expect(fileSystemDelete).toHaveBeenCalledWith(
      "file:///cache/siraj-local/",
      { idempotent: true },
    );
    expect(fileSystemDelete).toHaveBeenCalledWith("file:///docs/siraj/", {
      idempotent: true,
    });
  });
});
