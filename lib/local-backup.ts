import { CURRENT_SCHEMA_VERSION, starterState } from "./store/defaults";
import { purgeLegacyDemoData } from "./store/reducers";
import type { SirajState } from "./store/types";

export type SirajBackupStats = {
  chats: number;
  messages: number;
  groups: number;
  posts: number;
};

export type SirajBackupEnvelope = {
  format: "siraj-backup";
  version: number;
  exportedAt: number;
  stats: SirajBackupStats;
  checksum: string;
  data: Omit<SirajState, "activeCall" | "floatingChatId">;
};

export type BackupParseResult =
  | { ok: true; state: SirajState; stats: SirajBackupStats; exportedAt: number }
  | { ok: false; error: string };

/**
 * Deterministic 64-bit FNV-1a hex digest that runs identically across
 * React Native (Hermes), Node/Vitest, and Web without native crypto deps.
 */
export function computeBackupChecksum(payload: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i += 1) {
    const code = payload.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= code + ((i + 1) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}

export function computeStateStats(state: Pick<SirajState, "chats" | "groups" | "posts">): SirajBackupStats {
  const messages = state.chats.reduce((sum, chat) => sum + chat.messages.length, 0);
  return {
    chats: state.chats.length,
    messages,
    groups: state.groups.length,
    posts: state.posts.length,
  };
}

export function serializeSirajBackup(
  state: SirajState,
  exportedAt = Date.now(),
): SirajBackupEnvelope {
  const { activeCall: _activeCall, floatingChatId: _floatingChatId, ...cleanData } = state;
  const normalizedData: Omit<SirajState, "activeCall" | "floatingChatId"> = {
    ...cleanData,
    schemaVersion: CURRENT_SCHEMA_VERSION,
  };
  const serializedData = JSON.stringify(normalizedData);
  return {
    format: "siraj-backup",
    version: CURRENT_SCHEMA_VERSION,
    exportedAt,
    stats: computeStateStats(normalizedData),
    checksum: computeBackupChecksum(serializedData),
    data: normalizedData,
  };
}

export function parseSirajBackup(rawJson: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "الملف ليس بصيغة JSON صالحة." };
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, error: "بنية ملف النسخة الاحتياطية غير صحيحة." };
  }

  const envelope = parsed as Partial<SirajBackupEnvelope>;
  if (envelope.format !== "siraj-backup" || !envelope.data || typeof envelope.data !== "object") {
    return { ok: false, error: "هذا الملف ليس نسخة احتياطية صالحة من سراج." };
  }

  if (typeof envelope.checksum === "string" && envelope.checksum.length > 0) {
    const expected = computeBackupChecksum(JSON.stringify(envelope.data));
    if (expected !== envelope.checksum) {
      return { ok: false, error: "فشل التحقق من سلامة الملف؛ ربما يكون تالفاً أو معدّلاً." };
    }
  }

  const cleaned = purgeLegacyDemoData(envelope.data as Partial<SirajState>);
  const restored: SirajState = {
    ...starterState,
    ...cleaned,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: {
      ...starterState.profile,
      ...(cleaned.profile ?? {}),
    },
    chats: Array.isArray(cleaned.chats) ? cleaned.chats : [],
    groups: Array.isArray(cleaned.groups) ? cleaned.groups : [],
    posts: Array.isArray(cleaned.posts) ? cleaned.posts : [],
    statuses: Array.isArray(cleaned.statuses) ? cleaned.statuses : [],
    scheduledPosts: Array.isArray(cleaned.scheduledPosts) ? cleaned.scheduledPosts : [],
    scheduledMessages: Array.isArray(cleaned.scheduledMessages) ? cleaned.scheduledMessages : [],
    callLogs: Array.isArray(cleaned.callLogs) ? cleaned.callLogs : [],
    browserHistory: Array.isArray(cleaned.browserHistory) ? cleaned.browserHistory : [],
    browserFavorites: Array.isArray(cleaned.browserFavorites) ? cleaned.browserFavorites : [],
    blockedHandles: Array.isArray(cleaned.blockedHandles) ? cleaned.blockedHandles : [],
    reports: Array.isArray(cleaned.reports) ? cleaned.reports : [],
    activeCall: undefined,
    floatingChatId: undefined,
  };

  return {
    ok: true,
    state: restored,
    stats: computeStateStats(restored),
    exportedAt: typeof envelope.exportedAt === "number" ? envelope.exportedAt : Date.now(),
  };
}
