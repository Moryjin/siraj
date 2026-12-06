import { describe, expect, it } from "vitest";

import {
  createSirajIdSuggestions,
  isLocalSirajIdAvailable,
  normalizeSirajId,
  validateSirajId,
} from "../lib/siraj-id";

describe("معرّف سراج الإنجليزي", () => {
  it("ينظف الإدخال ويُبقي المعرّف إنجليزياً صالحاً", () => {
    expect(normalizeSirajId(" @Sara Ali! ")).toBe("sara_ali");
    expect(normalizeSirajId("123")).toBe("siraj_123");
    expect(validateSirajId("sara_ali")).toBeUndefined();
    expect(validateSirajId("ab")).toBeUndefined();
    expect(validateSirajId("a")).toBeTruthy();
    expect(validateSirajId("سارة")).toBeTruthy();
  });

  it("يعرض اقتراحات محلية ويكشف التعارض مع معرّف معروف", () => {
    expect(createSirajIdSuggestions("Sara Ali")).toContain("sara_ali");
    expect(isLocalSirajIdAvailable("lina", ["@lina", "@omar"])).toBe(false);
    expect(isLocalSirajIdAvailable("sara_ali", ["@lina", "@omar"])).toBe(true);
  });
});
