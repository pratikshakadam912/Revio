import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from environment variables.");
}

const genAI = new GoogleGenAI({ apiKey });

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export async function generateGeminiJson<T>(
  prompt: string,
  schema: Record<string, unknown>,
): Promise<T> {
  const response = await genAI.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: "application/json",
      responseJsonSchema: schema,
      maxOutputTokens: 8192,
    },
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }
}
