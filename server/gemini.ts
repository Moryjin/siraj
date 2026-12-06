type GeminiModel = {
  name: string;
  supportedGenerationMethods?: string[];
};

type GeminiModelsResponse = { models?: GeminiModel[] };
type GeminiGenerateResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  promptFeedback?: { blockReason?: string };
};

const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta";
let cachedModel: string | null = null;

function getApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini is not configured on the server.");
  return apiKey;
}

export async function getGeminiModel() {
  if (cachedModel) return cachedModel;
  const apiKey = getApiKey();
  const response = await fetch(`${GEMINI_API}/models`, {
    headers: { "x-goog-api-key": apiKey },
  });
  if (!response.ok) throw new Error("Unable to retrieve a Gemini model.");
  const payload = (await response.json()) as GeminiModelsResponse;
  const generationModels = (payload.models ?? []).filter((model) =>
    model.supportedGenerationMethods?.includes("generateContent"),
  );
  const preferred = [
    "gemini-3.6-flash",
    "gemini-3-flash",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ];
  const selected =
    preferred
      .map((name) =>
        generationModels.find((model) => model.name === `models/${name}`),
      )
      .find(Boolean) ?? generationModels[0];
  if (!selected?.name)
    throw new Error(
      "No Gemini model supporting content generation is available.",
    );
  cachedModel = selected.name.replace(/^models\//, "");
  return cachedModel;
}

export async function getGeminiStatus() {
  if (!process.env.GEMINI_API_KEY)
    return { configured: false, model: null as string | null };
  try {
    return { configured: true, model: await getGeminiModel() };
  } catch {
    return { configured: true, model: null as string | null };
  }
}

export async function askGemini(prompt: string) {
  const apiKey = getApiKey();
  const model = await getGeminiModel();
  const response = await fetch(
    `${GEMINI_API}/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "أنت مساعد سراج داخل تطبيق مراسلة خاص. أجب بالعربية الفصحى بوضوح وباختصار. لا تدّعِ رؤية رسائل أو بيانات المستخدم الخاصة ما لم تُرسل إليك صراحة في الطلب.",
            },
          ],
        },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
      }),
    },
  );
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Gemini request failed (${response.status}): ${detail}`);
  }
  const payload = (await response.json()) as GeminiGenerateResponse;
  const text = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) {
    const reason = payload.promptFeedback?.blockReason;
    throw new Error(
      reason
        ? `Gemini did not return a response: ${reason}.`
        : "Gemini did not return text.",
    );
  }
  return { text, model };
}
