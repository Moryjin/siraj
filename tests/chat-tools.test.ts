import { describe, expect, it } from "vitest";

import {
  nextMessageExpiry,
  toggleReaction,
  visibleChatMessages,
} from "../lib/chat-tools";

describe("أدوات المحادثة", () => {
  it("يبدل التفاعل دون تكرار الرمز", () => {
    expect(toggleReaction([], "👍")).toEqual(["👍"]);
    expect(toggleReaction(["👍", "❤️"], "👍")).toEqual(["❤️"]);
  });

  it("يخفي الرسائل المنتهية ويبحث في النص وسياق الرد", () => {
    const messages = [
      {
        id: "active",
        sender: "me" as const,
        text: "تصميم جديد",
        createdAt: "الآن",
      },
      {
        id: "expired",
        sender: "them" as const,
        text: "خاص",
        createdAt: "الآن",
        expiresAt: 9,
      },
      {
        id: "reply",
        sender: "them" as const,
        text: "موافق",
        createdAt: "الآن",
        replyTo: { id: "source", text: "خطة المنتج", sender: "me" as const },
      },
    ];
    expect(
      visibleChatMessages(messages, 10).map((message) => message.id),
    ).toEqual(["active", "reply"]);
    expect(
      visibleChatMessages(messages, 10, "المنتج").map((message) => message.id),
    ).toEqual(["reply"]);
  });

  it("يحسب انتهاء الرسالة عند تشغيل المؤقت", () => {
    expect(nextMessageExpiry(1000, 60)).toBe(61000);
    expect(nextMessageExpiry(1000)).toBeUndefined();
  });
});
