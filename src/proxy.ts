import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  verifySupabaseAccessToken,
} from "@/lib/supabase-session";

import {
  LOCALE_COOKIE,
  defaultLocale,
  hasLocale,
  locales,
  type Locale,
} from "@/i18n/config";

// Deteksi bahasa pengunjung (PRD §8), berurutan prioritas:
// 1. Cookie pilihan MANUAL (`NEXT_LOCALE`) — prioritas pada kunjungan
//    berikutnya.
// 2. Header `Accept-Language`: bahasa dengan q tertinggi (bahasa utama
//    browser) — `id`→Indonesia, `en`→English.
// 3. Selain keduanya (termasuk tanpa header) → default English.
function detectLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (saved && hasLocale(saved)) return saved;

  const header = request.headers.get("accept-language");
  if (header) {
    const ranked = header
      .split(",")
      .map((part) => {
        const [tag = "", ...params] = part.trim().split(";");
        const qParam = params
          .map((param) => param.trim())
          .find((param) => param.startsWith("q="));
        const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
        return { tag: tag.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0 };
      })
      .filter((entry) => entry.tag !== "")
      .sort((a, b) => b.q - a.q);

    // Bahasa utama browser (tag pertama) — subtag utama cukup: en-US → en.
    const primary = ranked[0]?.tag.split("-")[0];
    if (primary === "id" || primary === "en") return primary;
  }

  return defaultLocale;
}

// Redirect setiap path tanpa prefix locale ke /{locale}{path}.
// Redirect sementara (307, default) — hasil deteksi bervariasi per
// pengunjung sehingga tidak boleh di-cache permanen.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Locale dari prefix URL (/id/... atau /en/...). Bila ada, teruskan +
  // inject request header `x-locale` untuk render server components
  // berbahasa benar (mis. not-found task 030); perilaku response
  // tidak berubah.
  const matchedLocale = locales.find(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (matchedLocale) {
    const adminPrefix = `/${matchedLocale}/admin`;
    if (pathname === adminPrefix || pathname.startsWith(`${adminPrefix}/`)) {
      const rest = pathname
        .slice(adminPrefix.length)
        .replace(/^\//, "")
        .replace(/\/$/, "");
      const isPublicAdminRoute = rest === "login" || rest === "forgot-password";
      if (!isPublicAdminRoute) {
        const sessionToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
        const authUid = sessionToken
          ? await verifySupabaseAccessToken(sessionToken)
          : null;
        if (!authUid) {
          const loginUrl = request.nextUrl.clone();
          loginUrl.pathname = `${adminPrefix}/login`;
          loginUrl.search = "";
          return NextResponse.redirect(loginUrl);
        }
      }
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", matchedLocale);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const locale = detectLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    /*
     * Jalankan untuk semua path KECUALI: API routes, file internal Next,
     * dan aset metadata (favicon/sitemap/robots).
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpe?g|webp|avif|gif|svg)).*)",
  ],
};
