import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { SESSION_TOKEN_KEY, USER_INFO_KEY } from "@/constants/oauth";

const SIRAJ_STATE_KEY = "siraj.local.state.v1";
const SIRAJ_FILE_DIRECTORIES = [
  FileSystem.cacheDirectory ? `${FileSystem.cacheDirectory}siraj/` : null,
  FileSystem.documentDirectory ? `${FileSystem.documentDirectory}siraj/` : null,
].filter((value): value is string => Boolean(value));

/**
 * يمسح ما يملكه سراج داخل صندوق التطبيق فقط. لا يستطيع التطبيق حذف نفسه
 * ولا حذف ملفات حفظها المستخدم خارج الصندوق أو بيانات خادم مستقبلي.
 */
export async function wipeSirajLocalArtifacts() {
  const removals: Promise<unknown>[] = [AsyncStorage.removeItem(SIRAJ_STATE_KEY)];

  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SIRAJ_STATE_KEY);
      window.localStorage.removeItem(USER_INFO_KEY);
      window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } else {
    removals.push(
      SecureStore.deleteItemAsync(SESSION_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_INFO_KEY),
    );
  }

  for (const directory of SIRAJ_FILE_DIRECTORIES) {
    removals.push(FileSystem.deleteAsync(directory, { idempotent: true }));
  }

  return Promise.allSettled(removals);
}
