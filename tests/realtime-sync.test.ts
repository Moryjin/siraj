import { describe, expect, it } from "vitest";

import {
  createRealtimeMessagingService,
  mapRemoteMessageToChatMessage,
} from "../lib/realtime-sync";

describe("محرك المزامنة الفورية (Supabase Realtime)", () => {
  it("يعمل محلياً بسلاسة دون أخطاء عندما لا يكون Supabase مهيّأً", async () => {
    const service = createRealtimeMessagingService(null);

    expect(service.mode).toBe("local");
    const sendResult = await service.sendMessage({
      conversationId: "lina",
      senderId: "local-user",
      text: "تجربة محلية",
      envelopeId: "env-test-1",
    });
    expect(sendResult).toEqual({ synced: false, reason: "offline_or_unconfigured" });

    const lookup = await service.findOrStartDirectChat("@omar");
    expect(lookup).toEqual({ synced: false, reason: "offline_or_unconfigured" });

    const unsubscribe = service.subscribeConversation("lina", () => undefined);
    expect(typeof unsubscribe).toBe("function");
    unsubscribe();
  });

  it("يحوّل صف الرسالة البعيد من Supabase إلى ChatMessage مع بيانات Siraj Core", () => {
    const mapped = mapRemoteMessageToChatMessage(
      {
        id: "msg-uuid-42",
        conversation_id: "conv-1",
        sender_id: "user-a",
        body: "أهلاً من السحابة!",
        created_at: "2026-12-06T18:00:00Z",
        core_envelope_id: "env-remote-42",
        expires_at: null,
      },
      "user-b",
    );

    expect(mapped.id).toBe("msg-uuid-42");
    expect(mapped.sender).toBe("them");
    expect(mapped.text).toBe("أهلاً من السحابة!");
    expect(mapped.core?.envelopeId).toBe("env-remote-42");
    expect(mapped.core?.deliveryState).toBe("accepted");
  });
});
