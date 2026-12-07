// Konfigurasi locale (PRD §8): hanya Indonesia + English, default English.
// File ini dipakai bersama oleh server (dictionary, layout), proxy, dan
// client component (LanguageSwitch) — jadi TANPA import server-only.
export const locales = ["id", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

// Cookie pilihan bahasa manual pengunjung — disimpan komponen
// LanguageSwitch dan dibaca proxy; menjadi prioritas pada kunjungan
// berikutnya (PRD §8).
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
