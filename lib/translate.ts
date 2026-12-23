import type { Listing, ListingText, TranslatedLocale } from "./types";

export const TARGET_LOCALES: readonly TranslatedLocale[] = ["en", "ru", "zh", "ko"];

export type TranslationStatus = "translated" | "unchanged" | "skipped_no_key" | "error";

export interface TranslationResult {
  translations?: Listing["translations"];
  status: TranslationStatus;
  error?: string;
}

const textSchema = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    description: { type: "STRING" },
    address: { type: "STRING" },
  },
  required: ["title", "description", "address"],
};

const responseSchema = {
  type: "OBJECT",
  properties: {
    en: textSchema,
    ru: textSchema,
    zh: textSchema,
    ko: textSchema,
  },
  required: ["en", "ru", "zh", "ko"],
};

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function needsTranslation(next: ListingText, prev?: Listing): boolean {
  if (!prev) return true;
  if (
    prev.title !== next.title ||
    prev.description !== next.description ||
    prev.address !== next.address
  ) {
    return true;
  }
  return TARGET_LOCALES.some((loc) => !prev.translations?.[loc]?.title);
}

export async function translateListingFields(fields: ListingText): Promise<TranslationResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { status: "skipped_no_key" };
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const prompt = [
    "You are a professional real estate translator for Da Nang, Vietnam.",
    "Translate the following listing text fields from Vietnamese into:",
    "- en: natural English",
    "- ru: natural Russian",
    "- zh: natural Simplified Chinese",
    "- ko: natural Korean",
    "Rules:",
    "- Keep real estate terminology accurate and natural for property buyers/renters.",
    "- Preserve numbers, measurements (m²), currencies, phone numbers, proper nouns, and line breaks.",
    "- For `address`, keep street numbers and Vietnamese street names recognizable (e.g. without tone marks for en/ru if helpful, or natural street format).",
    "- If a field is empty string, return empty string for that field.",
    "- Return ONLY valid JSON matching the schema.",
    "",
    JSON.stringify(fields),
  ].join("\n");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[translate] Gemini API error:", res.status, detail.slice(0, 300));
      return { status: "error", error: `Gemini API HTTP ${res.status}` };
    }

    const data = await res.json();
    const rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { status: "error", error: "Empty translation response" };
    }

    const parsed = JSON.parse(rawText);
    const translations: Listing["translations"] = {};
    for (const loc of TARGET_LOCALES) {
      const entry = parsed?.[loc];
      if (!entry || typeof entry !== "object") continue;
      translations[loc] = {
        title: clean(entry.title, 240),
        description: clean(entry.description, 8000),
        address: clean(entry.address, 300),
      };
    }

    if (!Object.keys(translations).length) {
      return { status: "error", error: "No valid translations parsed" };
    }

    return { translations, status: "translated" };
  } catch (err) {
    console.error("[translate] Failed:", err);
    return { status: "error", error: err instanceof Error ? err.message : "Unknown error" };
  }
}
