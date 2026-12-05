"use client";

// Browser-side Gemini client. GitHub Pages has no server, so each visitor
// uses their own free Gemini API key, kept only in their browser's localStorage.
import { SYSTEM_PROMPT } from "./tools";

export const KEY_STORAGE = "solvecv:gemini-key";
export const KEY_EVENT = "solvecv:key-changed";

const MODELS = [
  process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

export function getKey(): string {
  try {
    return (localStorage.getItem(KEY_STORAGE) || "").trim();
  } catch {
    return "";
  }
}

export function setKey(k: string) {
  try {
    if (k.trim()) localStorage.setItem(KEY_STORAGE, k.trim());
    else localStorage.removeItem(KEY_STORAGE);
  } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(KEY_EVENT));
}

export class NoKeyError extends Error {}

function friendlyError(status: number, detail: string): string {
  const d = detail.toLowerCase();
  if (status === 503 || d.includes("unavailable") || d.includes("high demand") || d.includes("overloaded")) {
    return "The AI engine is busy right now. Wait a few seconds and run it again.";
  }
  if (status === 429) {
    return "Your Gemini key hit its rate limit. Wait a minute and try again.";
  }
  if ((status === 400 || status === 403) && (d.includes("api key") || d.includes("api_key") || d.includes("permission"))) {
    return "Google rejected that Gemini API key. Check it in the key box above, or make a new one at aistudio.google.com.";
  }
  return "The AI engine could not finish this one. Try again in a moment.";
}

async function callModel(model: string, key: string, userPrompt: string): Promise<string> {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
  };
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const t = await r.text();
    const err = new Error(friendlyError(r.status, t)) as Error & { status?: number; modelMissing?: boolean };
    err.status = r.status;
    err.modelMissing = r.status === 404;
    throw err;
  }
  const data = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const parts = data.candidates?.[0]?.content?.parts || [];
  const text = parts.map((p) => p.text || "").join("").trim();
  if (!text) throw new Error("The AI engine returned nothing readable. Run it again.");
  return text;
}

export async function runGemini(userPrompt: string): Promise<string> {
  const key = getKey();
  if (!key) throw new NoKeyError("Add your free Gemini API key in the box above to run AI tools.");
  let lastErr: unknown;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await callModel(model, key, userPrompt);
      } catch (e) {
        lastErr = e;
        const err = e as { status?: number; modelMissing?: boolean };
        if (err.modelMissing) break; // try the next model
        if ((err.status === 503 || err.status === 429) && attempt === 0) {
          await new Promise((res) => setTimeout(res, 2000));
          continue;
        }
        throw e;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("The AI engine could not finish this one.");
}
