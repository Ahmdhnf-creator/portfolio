import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  refreshSupabaseSession,
  verifySupabaseAccessToken,
  type SupabaseSessionTokens,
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
    const isAdminRoute =
      pathname === adminPrefix || pathname.startsWith(`${adminPrefix}/`);
    const rest = isAdminRoute
      ? pathname.slice(adminPrefix.length).replace(/^\//, "").replace(/\/$/, "")
      : "";
    const isPublicAdminRoute =
      rest === "login" ||
      rest === "forgot-password" ||
      rest === "reset-password";

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", matchedLocale);
    requestHeaders.delete("x-auth-uid"); // client can't inject admin identity.
    requestHeaders.delete("x-admin-dashboard"); // client can't inject shell.

    const isAdminDashboard = isAdminRoute && !isPublicAdminRoute;
    requestHeaders.set("x-admin-dashboard", String(isAdminDashboard));

    if (isAdminDashboard) {
      const sessionToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
      let authUid = sessionToken
        ? await verifySupabaseAccessToken(sessionToken)
        : null;
      let refreshedSession: SupabaseSessionTokens | null = null;

      const rememberMe =
        request.cookies.get("sb-admin-remember-me")?.value === "1";
      const rememberUntil = Number(
        request.cookies.get("sb-admin-remember-me-until")?.value ?? "",
      );
      const rememberMeMaxMs = 30 * 24 * 60 * 60 * 1000;
      const rememberMeValid =
        rememberMe &&
        Number.isFinite(rememberUntil) &&
        rememberUntil > Date.now() &&
        rememberUntil <= Date.now() + rememberMeMaxMs;
      const refreshToken = request.cookies.get("sb-admin-refresh-token")?.value;

      if (!authUid && rememberMeValid && refreshToken) {
        const candidate = await refreshSupabaseSession(refreshToken);
        if (candidate) {
          const refreshedAuthUid = await verifySupabaseAccessToken(
            candidate.accessToken,
          );
          if (refreshedAuthUid) {
            authUid = refreshedAuthUid;
            refreshedSession = candidate;
          }
        }
      }

      if (!authUid) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = `${adminPrefix}/login`;
        loginUrl.search = "";
        return NextResponse.redirect(loginUrl);
      }

      requestHeaders.set("x-auth-uid", authUid); // server-set only.
      const response = NextResponse.next({
        request: { headers: requestHeaders },
      });
      response.headers.set("x-locale", matchedLocale);

      if (refreshedSession) {
        const sessionCookie = {
          httpOnly: true,
          secure: true,
          sameSite: "lax" as const,
          path: "/",
        };
        const sessionMaxAge = rememberMeValid
          ? Math.max(0, Math.floor((rememberUntil - Date.now()) / 1000))
          : refreshedSession.expiresIn;
        response.cookies.set(
          ADMIN_SESSION_COOKIE,
          refreshedSession.accessToken,
          { ...sessionCookie, maxAge: sessionMaxAge },
        );
        response.cookies.set(
          "sb-admin-refresh-token",
          refreshedSession.refreshToken ?? refreshToken!,
          { ...sessionCookie, maxAge: sessionMaxAge },
        );
      }
      return response;
    }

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
