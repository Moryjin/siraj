import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

import {
  type BackupParseResult,
  parseSirajBackup,
  serializeSirajBackup,
  type SirajBackupStats,
} from "./local-backup";
import type { SirajState } from "./store/types";

export async function exportSirajBackupToDevice(
  state: SirajState,
): Promise<{ ok: true; fileName: string; stats: SirajBackupStats } | { ok: false; error: string }> {
  const envelope = serializeSirajBackup(state);
  const dateStamp = new Date(envelope.exportedAt).toISOString().slice(0, 10);
  const fileName = `siraj-backup-${dateStamp}.json`;
  const content = JSON.stringify(envelope, null, 2);

  if (Platform.OS === "web") {
    try {
      const blob = new Blob([content], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      anchor.click();
      URL.revokeObjectURL(url);
      return { ok: true, fileName, stats: envelope.stats };
    } catch {
      return { ok: false, error: "تعذر تنزيل النسخة الاحتياطية في المتصفح." };
    }
  }

  const baseDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!baseDir) {
    return { ok: false, error: "تعذر الوصول إلى مساحة التخزين المحلية." };
  }

  const fileUri = `${baseDir}${fileName}`;
  await FileSystem.writeAsStringAsync(fileUri, content, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "application/json",
      dialogTitle: "حفظ نسخة سراج الاحتياطية",
    });
  }

  return { ok: true, fileName, stats: envelope.stats };
}

export async function importSirajBackupFromDevice(): Promise<
  BackupParseResult | { ok: false; cancelled: true; error: "" }
> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "text/plain", "*/*"],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]?.uri) {
    return { ok: false, cancelled: true, error: "" };
  }

  try {
    const uri = result.assets[0].uri;
    const raw =
      Platform.OS === "web"
        ? await fetch(uri).then((response) => response.text())
        : await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.UTF8,
          });
    return parseSirajBackup(raw);
  } catch {
    return { ok: false, error: "تعذر قراءة ملف النسخة الاحتياطية." };
  }
}
