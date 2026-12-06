import type { CoreMessageBinding } from "../../siraj-core/src";

export type AppLanguage = "ar" | "en" | "fr" | "tr" | "es";
export type AppTheme = "light" | "dark" | "amoled";
export type UserRole = "owner" | "member";
export type PostVisibility = "public" | "friends" | "only_me";

export type Profile = {
  name: string;
  id: string;
  email: string;
  avatarUri?: string;
  created: boolean;
  nameChangedAt?: number;
  idChangedAt?: number;
  level: number;
  xp: number;
  xpToNext: number;
  role: UserRole;
};

export type MediaMessage = {
  uri: string;
  type: "image" | "video" | "audio";
  name?: string;
  quality?: string;
};

export type ChatMessage = {
  id: string;
  sender: "me" | "them";
  text?: string;
  createdAt: string;
  status?: "sent" | "read";
  media?: MediaMessage;
  replyTo?: { id: string; text: string; sender: "me" | "them" };
  reactions?: string[];
  saved?: boolean;
  pinned?: boolean;
  expiresAt?: number;
  /** Versioned, content-free message metadata from Siraj Core. */
  core?: CoreMessageBinding;
};

export type Chat = {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
  hidden?: boolean;
  verified?: boolean;
  muted?: boolean;
  disappearingSeconds?: number;
  messages: ChatMessage[];
};

export type Group = {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  memberLimit: number;
  role: "owner" | "admin" | "member";
  color: string;
  joinPolicy: "open" | "approval";
};

export type SocialComment = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  mine?: boolean;
  authorRole?: UserRole;
};

export type SocialPost = {
  id: string;
  authorName: string;
  authorHandle: string;
  authorColor: string;
  createdAt: string;
  createdAtMs: number;
  text?: string;
  imageUri?: string;
  visibility: PostVisibility;
  topics: string[];
  authorRole: UserRole;
  featured?: boolean;
  pinned?: boolean;
  liked: boolean;
  saved: boolean;
  reposted?: boolean;
  repostCount?: number;
  comments: SocialComment[];
};

export type SocialStatus = {
  id: string;
  authorName: string;
  authorColor: string;
  authorRole: UserRole;
  text?: string;
  imageUri?: string;
  createdAtMs: number;
  expiresAtMs: number;
};

export type ScheduledPost = {
  id: string;
  scheduledAt: number;
  text?: string;
  imageUri?: string;
  visibility: PostVisibility;
  topics: string[];
};

export type ScheduledMessage = {
  id: string;
  chatId: string;
  scheduledAt: number;
  text?: string;
  media?: MediaMessage;
  replyTo?: ChatMessage["replyTo"];
};

export type CallKind = "audio" | "video";
export type CallStatus = "connecting" | "active";
export type CallLog = {
  id: string;
  chatId: string;
  kind: CallKind;
  startedAtMs: number;
  durationSeconds: number;
  outcome: "completed" | "cancelled";
};
export type ActiveCall = {
  chatId: string;
  kind: CallKind;
  startedAtMs: number;
  status: CallStatus;
};
export type BrowserHistoryEntry = {
  url: string;
  title: string;
  visitedAtMs: number;
};
export type BrowserFavorite = { url: string; title: string; addedAtMs: number };
export type VideoQualityPreference = "auto" | "data-saver" | "high";
export type SafetyReport = {
  id: string;
  targetHandle: string;
  reason: string;
  createdAtMs: number;
};

export type SirajState = {
  schemaVersion?: number;
  profile: Profile;
  language: AppLanguage;
  theme: AppTheme;
  chats: Chat[];
  groups: Group[];
  posts: SocialPost[];
  statuses: SocialStatus[];
  scheduledPosts: ScheduledPost[];
  scheduledMessages: ScheduledMessage[];
  callLogs: CallLog[];
  browserHistory: BrowserHistoryEntry[];
  browserFavorites: BrowserFavorite[];
  blockedHandles: string[];
  reports: SafetyReport[];
  videoQuality: VideoQualityPreference;
  activeCall?: ActiveCall;
  floatingChatId?: string;
  defaultPostVisibility: PostVisibility;
  feedInterests: string[];
  notificationsEnabled: boolean;
  readReceipts: boolean;
  autoCompressImages: boolean;
  reduceMotion: boolean;
  compactLayout: boolean;
};
