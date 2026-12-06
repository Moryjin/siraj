import { afterEach, describe, expect, it, vi } from "vitest";

import { askGemini } from "../server/gemini";

describe("Gemini assistant integration", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns a short server-side response without exposing the API key", async () => {
    process.env.GEMINI_API_KEY = "test-key";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            models: [
              {
                name: "models/gemini-2.5-flash",
                supportedGenerationMethods: ["generateContent"],
              },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: "جاهز" }] } }],
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const result = await askGemini("أجب بكلمة واحدة فقط: جاهز");

    expect(result.model.length).toBeGreaterThan(0);
    expect(result.text).toBe("جاهز");
    expect(JSON.stringify(result)).not.toContain("test-key");
  });
});
