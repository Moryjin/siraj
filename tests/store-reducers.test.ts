import { describe, expect, it } from "vitest";

import {
  applySendMessage,
  applyUpsertRemoteMessage,
  computeTotalUnread,
} from "../lib/store/reducers";
import { starterState } from "../lib/store/defaults";

describe("مختزلات حالة سراج (Store Reducers)", () => {
  it("يحسب مجموع الرسائل غير المقروءة مع استبعاد المحادثات المخفية والمكتومة", () => {
    const chats = [
      { ...starterState.chats[0], unread: 3, hidden: false, muted: false },
      { ...starterState.chats[1], unread: 5, hidden: false, muted: true },
      { ...starterState.chats[2], unread: 9, hidden: true, muted: false },
    ];

    expect(computeTotalUnread(chats)).toBe(3);
  });

  it("يضيف رسالة صادرة جديدة ويحدّث ملخص المحادثة وبيانات Siraj Core", () => {
    const next = applySendMessage(
      starterState,
      "lina",
      { text: "أهلاً من v2.0" },
      1_700_000_000_000,
    );

    const lina = next.chats.find((chat) => chat.id === "lina");
    expect(lina?.lastMessage).toBe("أهلاً من v2.0");
    expect(lina?.unread).toBe(0);
    expect(lina?.messages.at(-1)?.core?.protocolVersion).toBe("0.1.0");
  });

  it("يدمج الرسائل الواردة من Realtime ويزيل التكرار حسب المعرّف أو envelopeId", () => {
    const sent = applySendMessage(
      starterState,
      "lina",
      { text: "رسالة متفائلة" },
      1_700_000_000_000,
    );
    const localMsg = sent.chats.find((c) => c.id === "lina")!.messages.at(-1)!;

    const deduped = applyUpsertRemoteMessage(sent, "lina", {
      id: "remote-uuid-1",
      sender: "me",
      text: "رسالة متفائلة",
      createdAt: "الآن",
      status: "sent",
      core: localMsg.core,
    });

    const messagesAfterEcho = deduped.chats.find((c) => c.id === "lina")!.messages;
    expect(messagesAfterEcho.filter((m) => m.text === "رسالة متفائلة")).toHaveLength(1);
    expect(messagesAfterEcho.at(-1)?.id).toBe("remote-uuid-1");

    const incoming = applyUpsertRemoteMessage(deduped, "lina", {
      id: "remote-uuid-2",
      sender: "them",
      text: "رد فوري من Supabase",
      createdAt: "الآن",
      status: "read",
    });

    const linaAfterReply = incoming.chats.find((c) => c.id === "lina")!;
    expect(linaAfterReply.unread).toBe(1);
    expect(linaAfterReply.lastMessage).toBe("رد فوري من Supabase");
  });
});
