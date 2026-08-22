import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const PIN_KEY = "siraj.private.vault.pin";
const EMAIL_CREDENTIAL_KEY = "siraj.account.email.credential";

export async function saveVaultPin(pin: string) {
  if (Platform.OS === "web") {
    globalThis.sessionStorage?.setItem(PIN_KEY, pin);
    return;
  }
  await SecureStore.setItemAsync(PIN_KEY, pin);
}

export async function hasVaultPin() {
  if (Platform.OS === "web") return Boolean(globalThis.sessionStorage?.getItem(PIN_KEY));
  return Boolean(await SecureStore.getItemAsync(PIN_KEY));
}

export async function verifyVaultPin(pin: string) {
  if (Platform.OS === "web") return globalThis.sessionStorage?.getItem(PIN_KEY) === pin;
  return (await SecureStore.getItemAsync(PIN_KEY)) === pin;
}

type StoredEmailCredential = { email: string; password: string };
export async function saveEmailCredential(email: string, password: string) {
  const value = JSON.stringify({ email: email.trim().toLowerCase(), password } satisfies StoredEmailCredential);
  if (Platform.OS === "web") { globalThis.sessionStorage?.setItem(EMAIL_CREDENTIAL_KEY, value); return; }
  await SecureStore.setItemAsync(EMAIL_CREDENTIAL_KEY, value);
}
export async function verifyEmailCredential(email: string, password: string) {
  const raw = Platform.OS === "web" ? globalThis.sessionStorage?.getItem(EMAIL_CREDENTIAL_KEY) : await SecureStore.getItemAsync(EMAIL_CREDENTIAL_KEY);
  if (!raw) return false;
  try { const credential = JSON.parse(raw) as StoredEmailCredential; return credential.email === email.trim().toLowerCase() && credential.password === password; } catch { return false; }
}
export async function hasEmailCredential() {
  if (Platform.OS === "web") return Boolean(globalThis.sessionStorage?.getItem(EMAIL_CREDENTIAL_KEY));
  return Boolean(await SecureStore.getItemAsync(EMAIL_CREDENTIAL_KEY));
}
