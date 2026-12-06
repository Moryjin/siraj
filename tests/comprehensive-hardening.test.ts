import { describe, expect, it } from "vitest";

import {
  BLUETOOTH_MAX_MESSAGE_CHARS,
  BLUETOOTH_MAX_PACKET_BYTES,
  encodeBluetoothPacket,
  parseBluetoothPacket,
} from "../lib/bluetooth-protocol";
import { createChatCoreBinding } from "../lib/siraj-core-bridge";
import { pruneExpiredMessages } from "../lib/chat-tools";
import { getSessionCookieOptions } from "../server/_core/cookies";
import type { Request } from "express";

describe("جسر Siraj Core — تعقيم المعرّفات", () => {
  it("لا ينهار عند تمرير معرّف يبدأ بـ @ أو أحرف عربية أو فارغ", () => {
    const binding = createChatCoreBinding({
      chatId: "@lina",
      senderIdentityId: "@moryjin",
      text: "مرحباً",
    });

    expect(binding.protocolVersion).toBe("0.1.0");
    expect(binding.deliveryState).toBe("local-only");

    const arabicBinding = createChatCoreBinding({
      chatId: "محادثة",
      senderIdentityId: "أ",
      text: "تجربة",
    });

    expect(arabicBinding.envelopeId).toMatch(/^env-/);
  });
});

describe("تنظيف الرسائل المؤقتة المنتهية", () => {
  it("يزيل الرسائل المنتهية الصلاحية ويحدّث آخر رسالة في المحادثة", () => {
    const chats = [
      {
        id: "c1",
        lastMessage: "رسالة مؤقتة",
        messages: [
          { id: "m1", text: "رسالة باقية" },
          { id: "m2", text: "رسالة مؤقتة", expiresAt: 1000 },
        ],
      },
    ];

    const result = pruneExpiredMessages(chats, 2000);
    expect(result.changed).toBe(true);
    expect(result.chats[0]?.messages).toHaveLength(1);
    expect(result.chats[0]?.messages[0]?.id).toBe("m1");
    expect(result.chats[0]?.lastMessage).toBe("رسالة باقية");
  });

  it("لا يعدّل المحادثات عندما لا توجد رسائل منتهية", () => {
    const chats = [
      {
        id: "c1",
        lastMessage: "مرحبا",
        messages: [{ id: "m1", text: "مرحبا", expiresAt: 5000 }],
      },
    ];

    const result = pruneExpiredMessages(chats, 2000);
    expect(result.changed).toBe(false);
    expect(result.chats).toBe(chats);
  });
});

describe("بروتوكول دردشة البلوتوث", () => {
  it("يغلف ويفك الحزم السليمة ويرفض الحزم الضخمة أو التالفة", () => {
    const encoded = encodeBluetoothPacket("مرحباً عبر البلوتوث");
    expect(encoded.endsWith("\n")).toBe(true);

    const parsed = parseBluetoothPacket(encoded.trim());
    expect(parsed).not.toBeNull();
    expect(parsed?.text).toBe("مرحباً عبر البلوتوث");

    const oversized = JSON.stringify({
      type: "siraj-message",
      id: "bt-1",
      text: "x".repeat(BLUETOOTH_MAX_MESSAGE_CHARS + 50),
    });
    expect(parseBluetoothPacket(oversized)).toBeNull();
    expect(
      parseBluetoothPacket("y".repeat(BLUETOOTH_MAX_PACKET_BYTES + 10)),
    ).toBeNull();
    expect(parseBluetoothPacket("{not-json")).toBeNull();
  });
});

describe("إعدادات ملفات تعريف الارتباط للجلسة", () => {
  it("يستخدم sameSite=lax في بيئة HTTP المحلية وsameSite=none مع secure في HTTPS", () => {
    const httpReq = {
      protocol: "http",
      hostname: "localhost",
      headers: {},
    } as unknown as Request;

    const httpsReq = {
      protocol: "https",
      hostname: "api.siraj.example",
      headers: {},
    } as unknown as Request;

    expect(getSessionCookieOptions(httpReq)).toMatchObject({
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    expect(getSessionCookieOptions(httpsReq)).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
  });
});
