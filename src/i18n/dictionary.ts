import "server-only";

import { type Locale } from "./config";
import en from "./messages/en.json";
import id from "./messages/id.json";

// `en` adalah sumber kebenaran struktur key. Atribasi `Record<Locale,
// Dictionary>` membuat typecheck GAGAL bila `id.json` kehilangan key apa pun
// (PRD §8: semua teks punya versi Indonesia + English).
export type Dictionary = typeof en;

const messages: Record<Locale, Dictionary> = { en, id };

// Fallback missing key (kriteria task 025): locale di-merge di atas `en`,
// jadi key yang belum diterjemahkan jatuh ke English alih-alih render
// `undefined` — jaring pengaman runtime di balik pengecekan typecheck.
function mergeWithFallback(base: Dictionary, override: unknown): Dictionary {
  const result: Record<string, unknown> = { ...base };
  if (override && typeof override === "object") {
    for (const [key, value] of Object.entries(override)) {
      const baseValue = result[key];
      if (Array.isArray(value)) {
        result[key] = value;
      } else if (
        !Array.isArray(baseValue) &&
        baseValue &&
        typeof baseValue === "object" &&
        value &&
        typeof value === "object"
      ) {
        result[key] = mergeWithFallback(baseValue as Dictionary, value);
      } else {
        result[key] = value ?? baseValue;
      }
    }
  }
  return result as Dictionary;
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return mergeWithFallback(en, messages[locale]);
}
