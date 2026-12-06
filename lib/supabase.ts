import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { hasSupabaseConfig } from "@/lib/supabase-config";

const RUNTIME_CONFIG_KEY = "siraj.runtime.supabase.v1";

/**
 * Public client-safe credentials for Siraj's free community Supabase backend.
 * All database tables are locked behind strict PostgreSQL Row-Level Security (RLS).
 * Users may still override this at runtime in Settings -> Devices & Data.
 */
const DEFAULT_SIRAJ_SUPABASE_URL = "https://ujrstuexttuanfrjhrkw.supabase.co";
const DEFAULT_SIRAJ_SUPABASE_KEY =
  "sb_publishable_FJKc3FmXqiNoj21MDfBzxQ_FRbS6nKq";

type RuntimeSupabaseConfig = {
  url: string;
  anonKey: string;
};

const envUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() || DEFAULT_SIRAJ_SUPABASE_URL;
const envAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  DEFAULT_SIRAJ_SUPABASE_KEY;

function buildClient(url: string, anonKey: string): SupabaseClient | null {
  if (!hasSupabaseConfig(url, anonKey)) return null;
  return createClient(url, anonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

let activeUrl = hasSupabaseConfig(envUrl, envAnonKey) ? envUrl : "";
let activeAnonKey = hasSupabaseConfig(envUrl, envAnonKey) ? envAnonKey : "";
let activeClient: SupabaseClient | null = buildClient(activeUrl, activeAnonKey);
let activeSource: "env" | "runtime" | "none" = activeClient ? "env" : "none";

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export let isSupabaseConfigured = Boolean(activeClient);
export let supabase: SupabaseClient | null = activeClient;

function applyActiveConfig(
  url: string,
  anonKey: string,
  source: "env" | "runtime" | "none",
) {
  activeUrl = url;
  activeAnonKey = anonKey;
  activeClient = buildClient(url, anonKey);
  activeSource = activeClient ? source : "none";
  supabase = activeClient;
  isSupabaseConfigured = Boolean(activeClient);
  notifyListeners();
}

export function getSupabaseClient(): SupabaseClient | null {
  return activeClient;
}

export function getSupabaseStatus() {
  return {
    configured: Boolean(activeClient),
    source: activeSource,
    url: activeUrl,
  };
}

export async function hydrateRuntimeSupabaseConfig(): Promise<boolean> {
  try {
    const raw =
      Platform.OS === "web"
        ? await AsyncStorage.getItem(RUNTIME_CONFIG_KEY)
        : await SecureStore.getItemAsync(RUNTIME_CONFIG_KEY);
    if (!raw) return Boolean(activeClient);
    const parsed = JSON.parse(raw) as Partial<RuntimeSupabaseConfig>;
    const url = parsed.url?.trim() ?? "";
    const anonKey = parsed.anonKey?.trim() ?? "";
    if (hasSupabaseConfig(url, anonKey)) {
      applyActiveConfig(url, anonKey, "runtime");
      return true;
    }
  } catch {
    // Ignore unreadable runtime config and keep default cloud config.
  }
  return Boolean(activeClient);
}

export async function saveRuntimeSupabaseConfig(
  rawUrl: string,
  rawAnonKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const url = rawUrl.trim().replace(/\/+$/, "");
  const anonKey = rawAnonKey.trim();
  if (!hasSupabaseConfig(url, anonKey)) {
    return {
      ok: false,
      error: "أدخل رابط Supabase HTTPS صحيحاً ومفتاح Anon/Publishable صالحاً.",
    };
  }
  const serialized = JSON.stringify({ url, anonKey });
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(RUNTIME_CONFIG_KEY, serialized);
  } else {
    await SecureStore.setItemAsync(RUNTIME_CONFIG_KEY, serialized);
  }
  applyActiveConfig(url, anonKey, "runtime");
  return { ok: true };
}

export async function clearRuntimeSupabaseConfig(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      await AsyncStorage.removeItem(RUNTIME_CONFIG_KEY);
    } else {
      await SecureStore.deleteItemAsync(RUNTIME_CONFIG_KEY);
    }
  } catch {
    // Ignore storage cleanup error.
  }
  if (hasSupabaseConfig(envUrl, envAnonKey)) {
    applyActiveConfig(envUrl, envAnonKey, "env");
  } else {
    applyActiveConfig("", "", "none");
  }
}

export function useSupabaseStatus() {
  const [status, setStatus] = useState(getSupabaseStatus);

  useEffect(() => {
    const onUpdate = () => setStatus(getSupabaseStatus());
    listeners.add(onUpdate);
    void hydrateRuntimeSupabaseConfig();
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  return {
    ...status,
    client: activeClient,
  };
}
