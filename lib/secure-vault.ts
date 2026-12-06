import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import {
  EMAIL_CREDENTIAL_KEY,
  VAULT_PIN_KEY,
  createPinLockoutGuard,
  hashVaultSecret,
  verifyVaultSecret,
} from "@/lib/vault-crypto";

export { EMAIL_CREDENTIAL_KEY, VAULT_PIN_KEY };

export const vaultPinLockout = createPinLockoutGuard({
  maxAttempts: 5,
  cooldownMs: 30_000,
});

async function writeSecret(key: string, value: string) {
  if (Platform.OS === "web") {
    globalThis.sessionStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function readSecret(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return globalThis.sessionStorage?.getItem(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteSecret(key: string) {
  if (Platform.OS === "web") {
    globalThis.sessionStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function saveVaultPin(pin: string) {
  await writeSecret(VAULT_PIN_KEY, hashVaultSecret(pin));
  vaultPinLockout.recordSuccess();
}

export async function hasVaultPin() {
  return Boolean(await readSecret(VAULT_PIN_KEY));
}

export async function verifyVaultPin(pin: string) {
  const stored = await readSecret(VAULT_PIN_KEY);
  if (!stored) return false;
  const result = verifyVaultSecret(pin, stored);
  if (result.valid && result.needsUpgrade) {
    await saveVaultPin(pin);
  }
  return result.valid;
}

type StoredEmailCredential = {
  email: string;
  passwordHash?: string;
  password?: string;
};

export async function saveEmailCredential(email: string, password: string) {
  const value = JSON.stringify({
    email: email.trim().toLowerCase(),
    passwordHash: hashVaultSecret(password),
  } satisfies StoredEmailCredential);
  await writeSecret(EMAIL_CREDENTIAL_KEY, value);
}

export async function verifyEmailCredential(email: string, password: string) {
  const raw = await readSecret(EMAIL_CREDENTIAL_KEY);
  if (!raw) return false;
  try {
    const credential = JSON.parse(raw) as StoredEmailCredential;
    const normalizedEmail = email.trim().toLowerCase();
    if (credential.email !== normalizedEmail) return false;
    const storedSecret = credential.passwordHash ?? credential.password;
    if (!storedSecret) return false;
    const result = verifyVaultSecret(password, storedSecret);
    if (result.valid && (result.needsUpgrade || !credential.passwordHash)) {
      await saveEmailCredential(normalizedEmail, password);
    }
    return result.valid;
  } catch {
    return false;
  }
}

export async function hasEmailCredential() {
  return Boolean(await readSecret(EMAIL_CREDENTIAL_KEY));
}

export async function clearVaultSecrets() {
  vaultPinLockout.recordSuccess();
  await Promise.allSettled([
    deleteSecret(VAULT_PIN_KEY),
    deleteSecret(EMAIL_CREDENTIAL_KEY),
  ]);
}
