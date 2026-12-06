import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { SESSION_TOKEN_KEY, USER_INFO_KEY } from "@/constants/oauth";
import { LOCAL_ROOM_CACHE_SUBDIR } from "./local-room-protocol";
import { EMAIL_CREDENTIAL_KEY, VAULT_PIN_KEY } from "./vault-crypto";

const SIRAJ_STATE_KEY = "siraj.local.state.v1";
const RUNTIME_SUPABASE_KEY = "siraj.runtime.supabase.v1";

function getSirajFileDirectories(): string[] {
  return [
    FileSystem.cacheDirectory ? `${FileSystem.cacheDirectory}siraj/` : null,
    FileSystem.cacheDirectory
      ? `${FileSystem.cacheDirectory}${LOCAL_ROOM_CACHE_SUBDIR}`
      : null,
    FileSystem.documentDirectory
      ? `${FileSystem.documentDirectory}siraj/`
      : null,
  ].filter((value): value is string => Boolean(value));
}

/**
 * يمسح ما يملكه سراج داخل صندوق التطبيق فقط (الحالة، الجلسات، الخزينة، وملفات الغرفة المحلية).
 * لا يستطيع التطبيق حذف نفسه ولا حذف ملفات حفظها المستخدم خارج الصندوق أو بيانات خادم مستقبلي.
 */
export async function wipeSirajLocalArtifacts() {
  const removals: Promise<unknown>[] = [
    AsyncStorage.removeItem(SIRAJ_STATE_KEY),
    AsyncStorage.removeItem(RUNTIME_SUPABASE_KEY),
  ];

  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SIRAJ_STATE_KEY);
      window.localStorage.removeItem(USER_INFO_KEY);
      window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
      window.sessionStorage.removeItem(VAULT_PIN_KEY);
      window.sessionStorage.removeItem(EMAIL_CREDENTIAL_KEY);
    }
  } else {
    removals.push(
      SecureStore.deleteItemAsync(SESSION_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_INFO_KEY),
      SecureStore.deleteItemAsync(VAULT_PIN_KEY),
      SecureStore.deleteItemAsync(EMAIL_CREDENTIAL_KEY),
      SecureStore.deleteItemAsync(RUNTIME_SUPABASE_KEY),
    );
  }

  for (const directory of getSirajFileDirectories()) {
    removals.push(FileSystem.deleteAsync(directory, { idempotent: true }));
  }

  return Promise.allSettled(removals);
}
