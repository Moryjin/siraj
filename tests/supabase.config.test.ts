import { describe, expect, it } from "vitest";

import { hasSupabaseConfig } from "../lib/supabase-config";

describe("Supabase configuration", () => {
  it("requires both public project values before cloud sync is enabled", () => {
    expect(hasSupabaseConfig()).toBe(false);
    expect(hasSupabaseConfig("https://example.supabase.co")).toBe(false);
    expect(
      hasSupabaseConfig("https://example.supabase.co", "public-anon-key"),
    ).toBe(true);
  });
});
