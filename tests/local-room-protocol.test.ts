import { describe, expect, it } from "vitest";

import {
  LOCAL_ROOM_MAX_FILE_BYTES,
  appendFramedData,
  createHostSessionRegistry,
  validateIncomingFileMeta,
} from "../lib/local-room-protocol";

describe("بروتوكول الغرفة المحلية وأمن الجلسات", () => {
  it("يمنع المقابس غير الموثّقة من استلام البث أو التظاهر بالانضمام قبل التحقق من الرمز", () => {
    const registry = createHostSessionRegistry<string>();
    const intruderSocket = "socket-intruder";
    const guestSocket = "socket-guest";

    expect(registry.isAuthenticated(intruderSocket)).toBe(false);
    expect(registry.authenticatedPeers()).toEqual([]);

    const badJoin = registry.authenticate(
      intruderSocket,
      "WRONG",
      "SIRAJ-AB12",
      "متطفل",
    );
    expect(badJoin.ok).toBe(false);
    expect(registry.isAuthenticated(intruderSocket)).toBe(false);
    expect(registry.authenticatedPeers()).toEqual([]);

    const goodJoin = registry.authenticate(
      guestSocket,
      " siraj-ab12 ",
      "SIRAJ-AB12",
      "  سارة  ",
    );
    expect(goodJoin).toEqual({ ok: true, sender: "سارة" });
    expect(registry.isAuthenticated(guestSocket)).toBe(true);
    expect(registry.authenticatedPeers()).toEqual([guestSocket]);
  });

  it("يربط هوية المرسل بالمقبس الموثّق ويمنع تزييف الاسم لحذف رسائل الآخرين", () => {
    const registry = createHostSessionRegistry<string>();
    registry.authenticate("sock-alice", "SIRAJ-1111", "SIRAJ-1111", "أليس");
    registry.authenticate("sock-bob", "SIRAJ-1111", "SIRAJ-1111", "بوب");

    expect(registry.getSender("sock-alice")).toBe("أليس");
    expect(registry.canDeleteMessage("sock-bob", "أليس")).toBe(false);
    expect(registry.canDeleteMessage("sock-alice", "أليس")).toBe(true);
    expect(registry.canDeleteMessage("sock-unknown", "أليس")).toBe(false);

    registry.remove("sock-alice");
    expect(registry.isAuthenticated("sock-alice")).toBe(false);
    expect(registry.authenticatedPeers()).toEqual(["sock-bob"]);
  });

  it("يقسّم الحزم المفصولة بسطر جديد ويرفض تجاوز الحد الأقصى للمخزن المؤقت", () => {
    const first = appendFramedData("", '{"type":"message"}\n{"type":', 64);
    expect(first).toEqual({
      ok: true,
      lines: ['{"type":"message"}'],
      buffer: '{"type":',
    });

    const overflow = appendFramedData("a".repeat(50), "b".repeat(20), 64);
    expect(overflow).toEqual({ ok: false, reason: "buffer_overflow" });
  });

  it("يتحقق من حدود حجم الملف وعدد الأجزاء الواردة", () => {
    expect(validateIncomingFileMeta({ size: 1024, chunks: 1 })).toBe(true);
    expect(
      validateIncomingFileMeta({
        size: LOCAL_ROOM_MAX_FILE_BYTES + 1,
        chunks: 10,
      }),
    ).toBe(false);
    expect(validateIncomingFileMeta({ size: -1, chunks: 1 })).toBe(false);
    expect(validateIncomingFileMeta({ size: 1024, chunks: 0 })).toBe(false);
    expect(validateIncomingFileMeta({ size: 1024, chunks: 5000 })).toBe(false);
  });
});
