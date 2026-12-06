import { describe, expect, it } from "vitest";

import { getLocalRoomExitConfirmation } from "../lib/local-room-prompts";

describe("تأكيد مغادرة الغرفة المحلية", () => {
  it("ينبّه المضيف إلى انقطاع المشاركين وعمليات النقل", () => {
    expect(
      getLocalRoomExitConfirmation({ hosting: true, guestCount: 3 }),
    ).toEqual({
      title: "إنهاء الغرفة المحلية؟",
      message:
        "سيُقطع اتصال 3 من المشاركين وقد تتوقف عمليات نقل الملفات الجارية.",
      destructiveLabel: "إنهاء الغرفة",
    });
  });

  it("يشرح للمشارك أثر مغادرة الجهاز فقط", () => {
    expect(
      getLocalRoomExitConfirmation({ hosting: false, guestCount: 0 }),
    ).toEqual({
      title: "مغادرة الغرفة المحلية؟",
      message:
        "ستنقطع من الغرفة وقد تتوقف عمليات نقل الملفات الجارية على هذا الجهاز.",
      destructiveLabel: "مغادرة",
    });
  });
});
