import { describe, expect, it } from "vitest";

import {
  canChangeId,
  canChangeName,
  ID_CHANGE_COOLDOWN_MS,
  NAME_CHANGE_COOLDOWN_MS,
  nextIdChangeAt,
  nextNameChangeAt,
} from "../lib/profile-change-limits";

describe("قيود تغيير الملف الشخصي", () => {
  it("يسمح بالاسم أول مرة ثم يمنع تغييره حتى مرور سبعة أيام", () => {
    const now = 1_000_000;
    expect(canChangeName({}, now)).toBe(true);
    expect(
      canChangeName({ nameChangedAt: now }, now + NAME_CHANGE_COOLDOWN_MS - 1),
    ).toBe(false);
    expect(
      canChangeName({ nameChangedAt: now }, now + NAME_CHANGE_COOLDOWN_MS),
    ).toBe(true);
    expect(nextNameChangeAt({ nameChangedAt: now })).toBe(
      now + NAME_CHANGE_COOLDOWN_MS,
    );
  });

  it("يفرض انتظار ثلاثين يوماً قبل تغيير المعرّف ثانية", () => {
    const now = 2_000_000;
    expect(
      canChangeId({ idChangedAt: now }, now + ID_CHANGE_COOLDOWN_MS - 1),
    ).toBe(false);
    expect(canChangeId({ idChangedAt: now }, now + ID_CHANGE_COOLDOWN_MS)).toBe(
      true,
    );
    expect(nextIdChangeAt({ idChangedAt: now })).toBe(
      now + ID_CHANGE_COOLDOWN_MS,
    );
  });
});
