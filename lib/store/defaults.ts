import type { SirajState } from "./types";

export const STORAGE_KEY = "siraj.local.state.v1";
export const CURRENT_SCHEMA_VERSION = 3;
export const SELF_NOTES_CHAT_ID = "siraj-self-notes";

export const LEGACY_DEMO_CHAT_IDS = new Set(["lina", "omar", "vault"]);
export const LEGACY_DEMO_GROUP_IDS = new Set(["siraj-design", "product-lab"]);
export const LEGACY_DEMO_POST_IDS = new Set([
  "post-welcome",
  "post-design",
  "post-community",
]);

export const starterState: SirajState = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  profile: {
    name: "",
    id: "",
    email: "",
    created: false,
    level: 1,
    xp: 0,
    xpToNext: 100,
    role: "owner",
  },
  language: "ar",
  theme: "light",
  notificationsEnabled: true,
  readReceipts: true,
  autoCompressImages: true,
  reduceMotion: false,
  compactLayout: false,
  videoQuality: "auto",
  browserHistory: [],
  browserFavorites: [],
  blockedHandles: [],
  reports: [],
  defaultPostVisibility: "public",
  feedInterests: ["design", "technology", "community"],
  chats: [],
  groups: [],
  posts: [],
  statuses: [],
  scheduledPosts: [],
  scheduledMessages: [],
  callLogs: [],
};

export function createEmptySirajState(): SirajState {
  return {
    ...starterState,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: {
      name: "",
      id: "",
      email: "",
      created: false,
      level: 1,
      xp: 0,
      xpToNext: 100,
      role: "owner",
    },
    chats: [],
    groups: [],
    posts: [],
    statuses: [],
    scheduledPosts: [],
    scheduledMessages: [],
    callLogs: [],
    browserHistory: [],
    browserFavorites: [],
    blockedHandles: [],
    reports: [],
    activeCall: undefined,
    floatingChatId: undefined,
  };
}
