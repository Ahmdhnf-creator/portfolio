import type { Metadata } from "next";

import { type Locale, defaultLocale } from "./config";

// Metadata dasar per halaman (task 031; PRD §11 "metadata dasar + tampilan
// link"; SEO lanjutan tidak disertakan). Helper kecil reusable untuk halaman
// publik id + en. Konten `[...]` pending pemilik; tidak mengarang.
export const SITE_NAME = "Hanif Abqari"; // nama PRD §5.1, id + en sama
export const PLACEHOLDER = "[...]";

export function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return (
    trimmed === "" ||
    trimmed === PLACEHOLDER ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  );
}

// Title/description final belum ada (`[...]` / `[Portfolio Title]`):
// jangan bocorkan placeholder ke <title>/meta — pakai fallback aman.
export function metaText(value: string | undefined, fallback: string): string {
  return isPlaceholder(value) ? fallback : (value as string).trim();
}

export function adminPageMetadata(title: string): Metadata {
  return {
    title: metaText(title, SITE_NAME),
    robots: { index: false, follow: false },
  };
}

export function baseUrl(): URL | undefined {
  const value =
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL;
  if (isPlaceholder(value)) return undefined;
  const raw = value!.trim();
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol);
  } catch {
    return undefined;
  }
}

export function localeCode(locale: Locale): string {
  return locale === "id" ? "id_ID" : "en_US";
}

export function alternateLocaleCode(locale: Locale): string {
  return locale === "id" ? "en_US" : "id_ID";
}

function stripLocalePrefix(path: string): string {
  const stripped = path.replace(/^\/(id|en)(?=\/|$)/, "");
  return stripped === "" ? "/" : stripped;
}

function withLocale(locale: Locale, path: string): string {
  const suffix = stripLocalePrefix(path);
  return `/${locale}${suffix === "/" ? "" : suffix}`;
}

// Nilai gambar preview link sharing. `[...]`/kosong = TIDAK render `og:image`
// + `twitter:image`, bukan menambah aset palsu + bukan tautan rusak.
// Pemilik set `[...]` → `/og-image.png` (public/) atau URL + aktifkan.
const OG_IMAGE = PLACEHOLDER;
const hasImage = !isPlaceholder(OG_IMAGE);
const imageList = hasImage ? [{ url: OG_IMAGE, alt: SITE_NAME }] : undefined;

export function createPageMetadata({
  locale,
  title,
  description,
  path,
}: {
  locale: Locale;
  title: string;
  description: string;
  path?: string; // canonical penuh ber-prefix locale, mis. /id/about
}): Metadata {
  const resolvedTitle = metaText(title, SITE_NAME);
  const resolvedDescription = metaText(description, SITE_NAME);
  const canonical = withLocale(locale, path ?? `/${locale}`);
  const suffix = stripLocalePrefix(canonical);
  const idPath = `/id${suffix === "/" ? "" : suffix}`;
  const enPath = `/en${suffix === "/" ? "" : suffix}`;
  const defaultPath = `/${defaultLocale}${suffix === "/" ? "" : suffix}`;

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    alternates: {
      canonical,
      languages: {
        id: idPath,
        en: enPath,
        "x-default": defaultPath,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonical,
      locale: localeCode(locale),
      alternateLocale: alternateLocaleCode(locale),
      ...(imageList ? { images: imageList } : {}),
    },
    twitter: {
      card: hasImage ? "summary_large_image" : "summary",
      title: resolvedTitle,
      description: resolvedDescription,
      ...(hasImage ? { images: [OG_IMAGE] } : {}),
    },
  };
}
