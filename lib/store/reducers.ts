import { nextMessageExpiry } from "../chat-tools";
import { createChatCoreBinding } from "../siraj-core-bridge";
import type { Chat, ChatMessage, SirajState } from "./types";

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

  return { ...previous, chats };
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
            idx === existingIndex ? { ...msg, ...incoming, reactions: incoming.reactions ?? msg.reactions ?? [] } : msg,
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
