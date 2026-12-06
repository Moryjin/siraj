import { nextMessageExpiry } from "../chat-tools";
import { createChatCoreBinding } from "../siraj-core-bridge";
import {
  CURRENT_SCHEMA_VERSION,
  LEGACY_DEMO_CHAT_IDS,
  LEGACY_DEMO_GROUP_IDS,
  LEGACY_DEMO_POST_IDS,
  SELF_NOTES_CHAT_ID,
} from "./defaults";
import type { Chat, ChatMessage, SafetyReport, SirajState } from "./types";

export function normalizeHandle(raw: string): string {
  const cleaned = raw.trim().replace(/^@+/, "").toLowerCase();
  return cleaned ? `@${cleaned}` : "";
}

export function purgeLegacyDemoData(parsed: Partial<SirajState>): Partial<SirajState> {
  if ((parsed.schemaVersion ?? 1) >= CURRENT_SCHEMA_VERSION) {
    return parsed;
  }

  const chats = Array.isArray(parsed.chats)
    ? parsed.chats.filter((chat) => !LEGACY_DEMO_CHAT_IDS.has(chat.id))
    : undefined;
  const groups = Array.isArray(parsed.groups)
    ? parsed.groups.filter((group) => !LEGACY_DEMO_GROUP_IDS.has(group.id))
    : undefined;
  const posts = Array.isArray(parsed.posts)
    ? parsed.posts.filter((post) => !LEGACY_DEMO_POST_IDS.has(post.id))
    : undefined;

  const isUntouchedLegacyXp =
    parsed.profile?.level === 4 &&
    parsed.profile?.xp === 340 &&
    parsed.profile?.xpToNext === 500;

  const profile = parsed.profile
    ? {
        ...parsed.profile,
        ...(isUntouchedLegacyXp ? { level: 1, xp: 0, xpToNext: 100 } : {}),
      }
    : undefined;

  return {
    ...parsed,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    ...(profile ? { profile } : {}),
    ...(chats ? { chats } : {}),
    ...(groups ? { groups } : {}),
    ...(posts ? { posts } : {}),
  };
}

export function computeTotalUnread(chats: readonly Chat[]): number {
  return chats
    .filter((chat) => !chat.hidden && !chat.muted)
    .reduce((sum, chat) => sum + Math.max(0, chat.unread), 0);
}

export function previewForMessage(message: Pick<ChatMessage, "text" | "media">): string {
  if (message.text?.trim()) return message.text.trim();
  if (message.media?.type === "video") return "فيديو";
  if (message.media?.type === "audio") return "رسالة صوتية";
  return "صورة";
}

export function ensureSelfNotesChat(previous: SirajState): {
  state: SirajState;
  chat: Chat;
} {
  const existing = previous.chats.find((chat) => chat.id === SELF_NOTES_CHAT_ID);
  if (existing) {
    return { state: previous, chat: existing };
  }
  const isArabic = previous.language === "ar";
  const chat: Chat = {
    id: SELF_NOTES_CHAT_ID,
    name: isArabic ? "ملاحظاتي الخاصة" : "Saved Notes",
    handle: "@notes",
    avatarColor: "#D97706",
    lastMessage: isArabic
      ? "مساحتك الشخصية للملاحظات والروابط والوسائط على جهازك"
      : "Your personal space for notes, links, and media on this device",
    updatedAt: isArabic ? "الآن" : "now",
    unread: 0,
    verified: true,
    messages: [],
  };
  return {
    state: { ...previous, chats: [chat, ...previous.chats] },
    chat,
  };
}

export function applyDeleteChat(previous: SirajState, chatId: string): SirajState {
  return {
    ...previous,
    chats: previous.chats.filter((chat) => chat.id !== chatId),
    floatingChatId:
      previous.floatingChatId === chatId ? undefined : previous.floatingChatId,
  };
}

export function applySetChatHidden(
  previous: SirajState,
  chatId: string,
  hidden: boolean,
): SirajState {
  return {
    ...previous,
    chats: previous.chats.map((chat) =>
      chat.id === chatId ? { ...chat, hidden } : chat,
    ),
  };
}

export function applyBlockHandle(
  previous: SirajState,
  rawHandle: string,
): SirajState {
  const handle = normalizeHandle(rawHandle);
  if (handle.length < 3) return previous;
  const blockedHandles = previous.blockedHandles.includes(handle)
    ? previous.blockedHandles
    : [handle, ...previous.blockedHandles];
  return {
    ...previous,
    blockedHandles,
  };
}

export function applyUnblockHandle(
  previous: SirajState,
  rawHandle: string,
): SirajState {
  const handle = normalizeHandle(rawHandle);
  return {
    ...previous,
    blockedHandles: previous.blockedHandles.filter((item) => item !== handle),
  };
}

export function applySafetyReport(
  previous: SirajState,
  rawHandle: string,
  rawReason: string,
  now = Date.now(),
): SirajState {
  const targetHandle = normalizeHandle(rawHandle);
  const reason = rawReason.trim();
  if (targetHandle.length < 3 || reason.length < 3) return previous;
  const report: SafetyReport = {
    id: `report-${now}`,
    targetHandle,
    reason,
    createdAtMs: now,
  };
  return {
    ...previous,
    reports: [report, ...previous.reports].slice(0, 50),
  };
}

export function applySendMessage(
  previous: SirajState,
  chatId: string,
  draft: Omit<ChatMessage, "id" | "sender" | "createdAt" | "status" | "expiresAt">,
  now = Date.now(),
): SirajState {
  const targetChat = previous.chats.find((chat) => chat.id === chatId);
  const expiresAt = nextMessageExpiry(now, targetChat?.disappearingSeconds);
  const message: ChatMessage = {
    ...draft,
    id: `message-${now}-${Math.random().toString(36).slice(2, 6)}`,
    sender: "me",
    createdAt: "الآن",
    status: "sent",
    reactions: [],
    expiresAt,
    core:
      draft.core ??
      createChatCoreBinding({
        chatId,
        senderIdentityId: previous.profile.id,
        mediaType: draft.media?.type,
        text: draft.text,
        expiresAtMs: expiresAt,
      }),
  };

  const exists = Boolean(targetChat);
  const baseChat: Chat = {
    id: chatId,
    name: previous.groups.find((group) => group.id === chatId)?.name ?? "محادثة جديدة",
    handle: "@siraj",
    avatarColor: "#D97706",
    lastMessage: "",
    updatedAt: "الآن",
    unread: 0,
    messages: [],
  };

  const chats = (exists ? previous.chats : [baseChat, ...previous.chats]).map((chat) => {
    if (chat.id !== chatId) return chat;
    return {
      ...chat,
      messages: [...chat.messages, message],
      lastMessage: previewForMessage(message),
      updatedAt: "الآن",
      unread: 0,
    };
  });

  const nextXp = previous.profile.xp + 5;
  const leveledUp = nextXp >= previous.profile.xpToNext;
  const profile = leveledUp
    ? {
        ...previous.profile,
        level: previous.profile.level + 1,
        xp: nextXp - previous.profile.xpToNext,
        xpToNext: previous.profile.xpToNext + 100,
      }
    : { ...previous.profile, xp: nextXp };

  return { ...previous, profile, chats };
}

export function applyUpsertCloudChat(
  previous: SirajState,
  incoming: {
    id: string;
    name: string;
    handle: string;
    verified?: boolean;
    lastMessage?: string;
    updatedAt?: string;
  },
): SirajState {
  const cleanHandle = normalizeHandle(incoming.handle) || "@siraj";
  const existing = previous.chats.find((chat) => chat.id === incoming.id);
  if (existing) {
    return {
      ...previous,
      chats: previous.chats.map((chat) =>
        chat.id === incoming.id
          ? {
              ...chat,
              name: incoming.name || chat.name,
              handle: cleanHandle,
              verified: incoming.verified ?? chat.verified,
              lastMessage: incoming.lastMessage ?? chat.lastMessage,
              updatedAt: incoming.updatedAt ?? chat.updatedAt,
            }
          : chat,
      ),
    };
  }
  const newChat: Chat = {
    id: incoming.id,
    name: incoming.name || cleanHandle.slice(1),
    handle: cleanHandle,
    avatarColor: "#0F766E",
    lastMessage: incoming.lastMessage ?? "ابدأ المحادثة الآن",
    updatedAt: incoming.updatedAt ?? "الآن",
    unread: 0,
    verified: incoming.verified,
    messages: [],
  };
  return {
    ...previous,
    chats: [newChat, ...previous.chats],
  };
}

export function applyUpsertRemoteMessage(
  previous: SirajState,
  chatId: string,
  incoming: ChatMessage,
  fallbackChat?: Partial<Pick<Chat, "name" | "handle" | "avatarColor">>,
): SirajState {
  const exists = previous.chats.some((chat) => chat.id === chatId);
  const baseChat: Chat = {
    id: chatId,
    name: fallbackChat?.name ?? "محادثة سراج",
    handle: fallbackChat?.handle ?? "@siraj",
    avatarColor: fallbackChat?.avatarColor ?? "#0F766E",
    lastMessage: "",
    updatedAt: incoming.createdAt || "الآن",
    unread: 0,
    messages: [],
  };

  const chats = (exists ? previous.chats : [baseChat, ...previous.chats]).map((chat) => {
    if (chat.id !== chatId) return chat;
    const envelopeId = incoming.core?.envelopeId;
    const existingIndex = chat.messages.findIndex(
      (msg) =>
        msg.id === incoming.id ||
        (Boolean(envelopeId) && msg.core?.envelopeId === envelopeId),
    );

    const nextMessages =
      existingIndex >= 0
        ? chat.messages.map((msg, idx) =>
            idx === existingIndex
              ? { ...msg, ...incoming, reactions: incoming.reactions ?? msg.reactions ?? [] }
              : msg,
          )
        : [...chat.messages, { ...incoming, reactions: incoming.reactions ?? [] }];

    const isNewFromOther = existingIndex === -1 && incoming.sender === "them";

    return {
      ...chat,
      messages: nextMessages,
      lastMessage: previewForMessage(incoming),
      updatedAt: incoming.createdAt || "الآن",
      unread: isNewFromOther ? chat.unread + 1 : chat.unread,
    };
  });

  return { ...previous, chats };
}
