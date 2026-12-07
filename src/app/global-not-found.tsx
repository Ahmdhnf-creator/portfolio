import { headers } from "next/headers";
import Link from "next/link";

import { buttonClasses } from "@/components/ui";
import { type Locale, defaultLocale, hasLocale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import "./globals.css";

// Halaman 404 GLOBAL (task 030 + task 009; PRD §8/§9.1; Next 16
// `global-not-found`, aktif `experimental.globalNotFound`).
//
// Kenapa `global-not-found`, bukan `app/not-found` / `[lang]/not-found`:
// root layout hidup di `app/[lang]`; rute tak dikenal tidak punya
// segment `[lang]` matching; `app/not-found` tidak bisa meng-compose
// layout `[lang]`; `[lang]/not-found` hanya render `notFound()` di dalam
// segment + mewarisi layout `[lang]`, BUKAN unmatched URL. Next docs
// menetapkan `global-not-found` persis untuk root layout dynamic
// segment. Halaman hanya untuk rute tidak ditemukan; tidak menambah
// fitur; tidak ada fakta diarang.
//
// Konten FINAL task 009 id + en (draft en boleh dikoreksi pemilik;
// `[...]` diganti pemilik bila perlu, bukan konten yang butuh data user).
const messages: Record<Locale, typeof en> = { en, id };

async function currentLocale(): Promise<Locale> {
  const requestHeaders = await headers();

  const fromProxy = requestHeaders.get("x-locale");
  if (fromProxy && hasLocale(fromProxy)) return fromProxy;

  return defaultLocale;
}

export const instant = false; // Cache Components: request runtime (headers)

export default async function GlobalNotFound() {
  const locale = await currentLocale();
  const dictionary = messages[locale] ?? messages[defaultLocale];
  const notFoundCopy = dictionary.notFound;
  const prefix = `/${locale}`;

  return (
    <html lang={locale} className="min-h-full antialiased">
      <head>
        <title>{notFoundCopy.title}</title>
        <meta name="description" content={notFoundCopy.message} />
      </head>
      <body className="min-h-full bg-surface text-ink">
        <main
          aria-labelledby="not-found-title"
          className="page-container flex min-h-full flex-1 flex-col items-center justify-center gap-6 py-16 text-center"
        >
          <h1
            id="not-found-title"
            className="max-w-xl text-h1 font-semibold text-ink"
          >
            {notFoundCopy.title}
          </h1>
          <p className="max-w-md text-lead text-muted">
            {notFoundCopy.message}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={prefix} className={buttonClasses("primary", "md")}>
              {notFoundCopy.backHome}
            </Link>
            <Link
              href={`${prefix}/works`}
              className={buttonClasses("secondary", "md")}
            >
              {notFoundCopy.viewWorks}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
