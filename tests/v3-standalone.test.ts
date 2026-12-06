import { describe, expect, it } from "vitest";

import {
  computeBackupChecksum,
  parseSirajBackup,
  serializeSirajBackup,
} from "../lib/local-backup";
import {
  buildQrSvgPath,
  buildSirajInviteUri,
  buildSirajLanUri,
  parseSirajInvite,
} from "../lib/qr-code";
import {
  CURRENT_SCHEMA_VERSION,
  SELF_NOTES_CHAT_ID,
  starterState,
} from "../lib/store/defaults";
import {
  applyBlockHandle,
  applyDeleteChat,
  applySafetyReport,
  applySendMessage,
  applySetChatHidden,
  applyUnblockHandle,
  applyUpsertCloudChat,
  ensureSelfNotesChat,
  purgeLegacyDemoData,
} from "../lib/store/reducers";
import { isCloudConversationId } from "../lib/realtime-sync";
import type { SirajState } from "../lib/store/types";

describe("Siraj v3 standalone state & demo-data purge", () => {
  it("ships starterState with zero demo chats, groups, posts, or inflated XP", () => {
    expect(starterState.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(starterState.chats).toHaveLength(0);
    expect(starterState.groups).toHaveLength(0);
    expect(starterState.posts).toHaveLength(0);
    expect(starterState.profile.level).toBe(1);
    expect(starterState.profile.xp).toBe(0);
    expect(starterState.profile.xpToNext).toBe(100);
  });

  it("purges legacy v1/v2 demo items while preserving real user data", () => {
    const legacyState: Partial<SirajState> = {
      profile: {
        name: "موري",
        id: "mori",
        email: "mori@example.com",
        created: true,
        level: 4,
        xp: 340,
        xpToNext: 500,
        role: "owner",
      },
      chats: [
        {
          id: "lina",
          name: "لينا الحربي",
          handle: "@lina",
          avatarColor: "#0F766E",
          lastMessage: "demo",
          updatedAt: "10:42",
          unread: 2,
          messages: [],
        },
        {
          id: "friend-123",
          name: "أحمد",
          handle: "@ahmed",
          avatarColor: "#0F766E",
          lastMessage: "السلام عليكم",
          updatedAt: "الآن",
          unread: 0,
          messages: [
            { id: "m1", sender: "me", text: "السلام عليكم", createdAt: "الآن" },
          ],
        },
      ],
      groups: [
        {
          id: "siraj-design",
          name: "مجتمع سراج للمصممين",
          description: "demo",
          memberCount: 248,
          memberLimit: 1000,
          role: "admin",
          color: "#D97706",
          joinPolicy: "approval",
        },
        {
          id: "group-real",
          name: "فريقي",
          description: "real",
          memberCount: 3,
          memberLimit: 1000,
          role: "owner",
          color: "#D97706",
          joinPolicy: "open",
        },
      ],
      posts: [
        {
          id: "post-welcome",
          authorName: "فريق سراج",
          authorHandle: "@siraj",
          authorColor: "#141933",
          createdAt: "الآن",
          createdAtMs: 1000,
          text: "demo",
          visibility: "public",
          topics: ["community"],
          authorRole: "owner",
          liked: false,
          saved: false,
          comments: [],
        },
      ],
    };

    const migrated = purgeLegacyDemoData(legacyState);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.profile?.name).toBe("موري");
    expect(migrated.profile?.level).toBe(1);
    expect(migrated.profile?.xp).toBe(0);
    expect(migrated.chats?.map((c) => c.id)).toEqual(["friend-123"]);
    expect(migrated.groups?.map((g) => g.id)).toEqual(["group-real"]);
    expect(migrated.posts).toHaveLength(0);
  });

  it("creates self-notes chat idempotently and supports hide, delete, block, and report", () => {
    const first = ensureSelfNotesChat(starterState);
    expect(first.chat.id).toBe(SELF_NOTES_CHAT_ID);
    expect(first.state.chats).toHaveLength(1);

    const second = ensureSelfNotesChat(first.state);
    expect(second.state.chats).toHaveLength(1);

    const withMsg = applySendMessage(first.state, SELF_NOTES_CHAT_ID, {
      text: "فكرة مهمة",
    });
    expect(withMsg.chats[0].messages).toHaveLength(1);
    expect(withMsg.profile.xp).toBe(5);

    const hidden = applySetChatHidden(withMsg, SELF_NOTES_CHAT_ID, true);
    expect(hidden.chats[0].hidden).toBe(true);

    const deleted = applyDeleteChat(hidden, SELF_NOTES_CHAT_ID);
    expect(deleted.chats).toHaveLength(0);

    const blocked = applyBlockHandle(deleted, "Spam.User");
    expect(blocked.blockedHandles).toEqual(["@spam.user"]);
    const unblocked = applyUnblockHandle(blocked, "@spam.user");
    expect(unblocked.blockedHandles).toEqual([]);

    const reported = applySafetyReport(unblocked, "baduser", "محتوى مزعج", 12345);
    expect(reported.reports).toHaveLength(1);
    expect(reported.reports[0].targetHandle).toBe("@baduser");
  });
});

describe("Local backup & restore engine", () => {
  it("round-trips state with checksum verification and rejects tampered payloads", () => {
    const populated = applySendMessage(
      ensureSelfNotesChat(starterState).state,
      SELF_NOTES_CHAT_ID,
      { text: "نسخة احتياطية" },
    );

    const envelope = serializeSirajBackup(
      { ...populated, floatingChatId: SELF_NOTES_CHAT_ID },
      1700000000000,
    );
    expect(envelope.format).toBe("siraj-backup");
    expect(envelope.stats.chats).toBe(1);
    expect(envelope.stats.messages).toBe(1);
    expect(envelope.checksum).toBe(
      computeBackupChecksum(JSON.stringify(envelope.data)),
    );

    const parsed = parseSirajBackup(JSON.stringify(envelope));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.chats).toHaveLength(1);
      expect(parsed.state.chats[0].messages[0].text).toBe("نسخة احتياطية");
      expect(parsed.state.floatingChatId).toBeUndefined();
    }

    const tampered = {
      ...envelope,
      data: { ...envelope.data, language: "en" as const },
    };
    const tamperedResult = parseSirajBackup(JSON.stringify(tampered));
    expect(tamperedResult.ok).toBe(false);
  });
});

describe("QR vector generator & Siraj invite URI parser", () => {
  it("generates valid SVG path data and round-trips handle and LAN invite URIs", () => {
    const handleUri = buildSirajInviteUri("@Mori.Dev");
    expect(handleUri).toBe("siraj://add/mori.dev");
    expect(parseSirajInvite(handleUri)).toEqual({
      kind: "handle",
      handle: "@mori.dev",
    });

    const lanUri = buildSirajLanUri("192.168.1.42", 41234, "siraj-ab12");
    expect(parseSirajInvite(lanUri)).toEqual({
      kind: "lan",
      host: "192.168.1.42",
      port: 41234,
      code: "SIRAJ-AB12",
    });

    const qr = buildQrSvgPath(handleUri);
    expect(qr.size).toBeGreaterThanOrEqual(21);
    expect(qr.path.startsWith("M")).toBe(true);
  });
});

describe("Siraj v3.1 cloud conversation sync", () => {
  it("recognizes PostgreSQL UUID conversation IDs and merges cloud chats without duplicates", () => {
    const uuid = "550e8400-e29b-41d4-a716-446655440000";
    expect(isCloudConversationId(uuid)).toBe(true);
    expect(isCloudConversationId("siraj-self-notes")).toBe(false);

    const added = applyUpsertCloudChat(starterState, {
      id: uuid,
      name: "أحمد المنصور",
      handle: "ahmed.m",
      verified: true,
      lastMessage: "مرحباً من السحابة",
      updatedAt: "21:30",
    });
    expect(added.chats).toHaveLength(1);
    expect(added.chats[0].handle).toBe("@ahmed.m");

    const updated = applyUpsertCloudChat(added, {
      id: uuid,
      name: "أحمد المنصور",
      handle: "@ahmed.m",
      lastMessage: "رسالة أحدث",
      updatedAt: "21:31",
    });
    expect(updated.chats).toHaveLength(1);
    expect(updated.chats[0].lastMessage).toBe("رسالة أحدث");
  });
});
