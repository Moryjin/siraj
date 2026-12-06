import { describe, expect, it } from "vitest";

import {
  createRateLimiter,
  isOriginAllowed,
  sanitizeStorageKey,
} from "../server/_core/security";

describe("حماية الخادم: CORS وحد المعدل ومفاتيح التخزين", () => {
  it("يرفض النطاقات غير المصرّح بها في الإنتاج ويقبل النطاقات المسموحة فقط", () => {
    const allowed = ["https://siraj.example", "https://app.siraj.example"];

    expect(
      isOriginAllowed("https://siraj.example", {
        allowedOrigins: allowed,
        isProduction: true,
      }),
    ).toBe(true);
    expect(
      isOriginAllowed("https://evil.example", {
        allowedOrigins: allowed,
        isProduction: true,
      }),
    ).toBe(false);
    expect(
      isOriginAllowed("http://localhost:8081", {
        allowedOrigins: allowed,
        isProduction: true,
      }),
    ).toBe(false);
  });

  it("يسمح بنطاقات localhost في بيئة التطوير فقط مع رفض النطاقات الغريبة", () => {
    expect(
      isOriginAllowed("http://localhost:8081", {
        allowedOrigins: [],
        isProduction: false,
      }),
    ).toBe(true);
    expect(
      isOriginAllowed("http://127.0.0.1:3000", {
        allowedOrigins: [],
        isProduction: false,
      }),
    ).toBe(true);
    expect(
      isOriginAllowed("https://attacker.example", {
        allowedOrigins: [],
        isProduction: false,
      }),
    ).toBe(false);
  });

  it("يقيّد عدد الطلبات لكل مفتاح ضمن النافذة الزمنية ثم يعيد الفتح بعدها", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });

    expect(limiter.consume("1.2.3.4", 1_000).allowed).toBe(true);
    expect(limiter.consume("1.2.3.4", 2_000).allowed).toBe(true);
    const blocked = limiter.consume("1.2.3.4", 3_000);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.retryAfterMs).toBeGreaterThan(0);
    }

    expect(limiter.consume("5.6.7.8", 3_000).allowed).toBe(true);
    expect(limiter.consume("1.2.3.4", 62_000).allowed).toBe(true);
  });

  it("يرفض محاولات اختراق المسارات في مفاتيح التخزين ويقبل المفاتيح السليمة", () => {
    expect(sanitizeStorageKey("uploads/2026/avatar.png")).toBe(
      "uploads/2026/avatar.png",
    );
    expect(sanitizeStorageKey("../secrets.txt")).toBeNull();
    expect(sanitizeStorageKey("uploads/../../etc/passwd")).toBeNull();
    expect(sanitizeStorageKey("%2e%2e/secrets.txt")).toBeNull();
    expect(sanitizeStorageKey("/leading/slash.png")).toBeNull();
    expect(sanitizeStorageKey("bad\\path.png")).toBeNull();
    expect(sanitizeStorageKey("")).toBeNull();
  });
});
