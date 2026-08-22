import type { ChatMessage } from "@/lib/siraj-store";

export function toggleReaction(reactions: string[] | undefined, emoji: string) {
  return reactions?.includes(emoji) ? reactions.filter((item) => item !== emoji) : [...(reactions ?? []), emoji];
}

export function visibleChatMessages(messages: ChatMessage[], now: number, query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  return messages.filter((message) => (!message.expiresAt || message.expiresAt > now) && (!normalizedQuery || `${message.text ?? ""} ${message.replyTo?.text ?? ""}`.toLowerCase().includes(normalizedQuery)));
}

export function nextMessageExpiry(now: number, disappearingSeconds?: number) {
  return disappearingSeconds ? now + disappearingSeconds * 1000 : undefined;
}
