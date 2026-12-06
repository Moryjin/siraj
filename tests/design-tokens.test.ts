import { describe, expect, it } from "vitest";

import {
  SIRAJ_FONTS,
  SIRAJ_RADII,
  SIRAJ_SPACING,
  getSirajPalette,
} from "../lib/design-tokens";

describe("نظام تصميم سراج v2.0 (Lantern & Proof)", () => {
  it("يوفر ثلاث سمات متميزة مع خلفية سوداء حقيقية لوضع AMOLED", () => {
    const light = getSirajPalette("light");
    const dark = getSirajPalette("dark");
    const amoled = getSirajPalette("amoled");

    expect(light.background).toBe("#F8F5EE");
    expect(light.primary).toBe("#D97706");
    expect(light.mint).toBe("#0F766E");

    expect(dark.background).toBe("#0C1020");
    expect(dark.primary).toBe("#F59E0B");
    expect(dark.mint).toBe("#2DD4BF");

    expect(amoled.background).toBe("#000000");
    expect(amoled.surface).not.toBe(light.surface);
    expect(amoled.primaryInk).not.toBe(amoled.primary);
  });

  it("يعرّف ثوابت الخطوط العربية والمسافات والانحناءات بشكل كامل", () => {
    expect(SIRAJ_FONTS.display).toBeTruthy();
    expect(SIRAJ_FONTS.body).toBeTruthy();
    expect(SIRAJ_FONTS.bodyBold).toBeTruthy();
    expect(SIRAJ_RADII.card).toBeGreaterThanOrEqual(18);
    expect(SIRAJ_SPACING.screenX).toBeGreaterThanOrEqual(16);
  });
});
