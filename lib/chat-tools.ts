import type { ChatMessage } from "./siraj-store";

export function toggleReaction(reactions: string[] | undefined, emoji: string) {
  return reactions?.includes(emoji)
    ? reactions.filter((item) => item !== emoji)
    : [...(reactions ?? []), emoji];
}

export function visibleChatMessages(
  messages: ChatMessage[],
  now: number,
  query = "",
) {
  const normalizedQuery = query.trim().toLowerCase();
  return messages.filter(
    (message) =>
      (!message.expiresAt || message.expiresAt > now) &&
      (!normalizedQuery ||
        `${message.text ?? ""} ${message.replyTo?.text ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery)),
  );
}

export function nextMessageExpiry(now: number, disappearingSeconds?: number) {
  return disappearingSeconds ? now + disappearingSeconds * 1000 : undefined;
}

type PrunableMessage = {
  id: string;
  text?: string;
  expiresAt?: number;
  media?: { type: "image" | "video" | "audio" };
};

type PrunableChat<TMessage extends PrunableMessage> = {
  id: string;
  lastMessage: string;
  messages: TMessage[];
};

export function pruneExpiredMessages<
  TMessage extends PrunableMessage,
  TChat extends PrunableChat<TMessage>,
>(chats: TChat[], now: number): { chats: TChat[]; changed: boolean } {
  let changed = false;
  const nextChats = chats.map((chat) => {
    const remaining = chat.messages.filter(
      (message) => !message.expiresAt || message.expiresAt > now,
    );
    if (remaining.length === chat.messages.length) return chat;
    changed = true;
    const latest = remaining.at(-1);
    const lastMessage = latest
      ? (latest.text ??
        (latest.media?.type === "video"
          ? "فيديو"
          : latest.media?.type === "audio"
            ? "رسالة صوتية"
            : "صورة"))
      : "";
    return { ...chat, messages: remaining, lastMessage };
  });

  return changed
    ? { chats: nextChats, changed: true }
    : { chats, changed: false };
}
