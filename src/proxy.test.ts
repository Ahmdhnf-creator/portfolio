// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, test } from "bun:test";

import { NextRequest } from "next/server";

import { proxy } from "./proxy";

function request(
  path: string,
  headers: Record<string, string> = {},
): InstanceType<typeof NextRequest> {
  return new NextRequest(`http://localhost${path}`, { headers });
}

test("093: locale detection — NEXT_LOCALE cookie wins, then Accept-Language, then default en", async () => {
  const byHeader = await proxy(
    request("/", { "accept-language": "id-ID,id;q=0.9,en;q=0.8" }),
  );
  expect(byHeader.headers.get("location")).toBe("http://localhost/id");

  const cookieWins = await proxy(
    request("/", {
      "accept-language": "id-ID,id;q=0.9",
      cookie: "NEXT_LOCALE=en",
    }),
  );
  expect(cookieWins.headers.get("location")).toBe("http://localhost/en");

  const byDefault = await proxy(request("/works"));
  expect(byDefault.headers.get("location")).toBe("http://localhost/en/works");

  const nestedByHeader = await proxy(
    request("/works", { "accept-language": "id;q=0.9" }),
  );
  expect(nestedByHeader.headers.get("location")).toBe(
    "http://localhost/id/works",
  );
});

test("100: remember-me beyond 30 days (or expired) never refreshes — redirect to login", async () => {
  for (const until of [
    Date.now() + 31 * 24 * 60 * 60 * 1000,
    Date.now() - 1000,
  ]) {
    const response = await proxy(
      request("/en/admin/projects", {
        cookie: [
          "sb-admin-remember-me=1",
          `sb-admin-remember-me-until=${until}`,
          "sb-admin-refresh-token=refresh-token-value",
        ].join("; "),
      }),
    );
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    expect(response.headers.get("location") ?? "").toContain("/admin/login");
  }
});

test("090 audit: unauthenticated admin routes redirect to login (dashboard + nested)", async () => {
  for (const path of [
    "/en/admin",
    "/id/admin",
    "/en/admin/projects",
    "/en/admin/projects/create",
    "/en/admin/categories",
    "/en/admin/archive",
    "/en/admin/profile",
  ]) {
    const response = await proxy(request(path));
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    const location = response.headers.get("location") ?? "";
    expect(location).toContain("/admin/login");
    expect(location.startsWith("http://localhost/")).toBe(true);
  }
});

test("090 audit: public admin auth routes + public pages are not redirected", async () => {
  for (const path of [
    "/en/admin/login",
    "/en/admin/forgot-password",
    "/en/admin/reset-password",
    "/en/about",
    "/en/works",
    "/en",
  ]) {
    const response = await proxy(request(path));
    expect(response.headers.get("location")).toBeNull();
  }
});

test("091 audit: refreshed session cookies are httpOnly + Secure + SameSite=Lax + Path=/", async () => {
  const originalUrl = process.env.SUPABASE_URL;
  const originalAnon = process.env.SUPABASE_ANON_KEY;
  const originalFetch = globalThis.fetch;
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_ANON_KEY = "anon-key";
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes("/auth/v1/token")) {
      return Response.json({
        access_token: "refreshed-access-token",
        refresh_token: "refreshed-refresh-token",
        expires_in: 3600,
      });
    }
    if (url.includes("/auth/v1/user")) {
      return Response.json({ id: "auth-id" });
    }
    return new Response(null, { status: 404 });
  };

  try {
    const response = await proxy(
      request("/en/admin", {
        cookie: [
          "sb-admin-remember-me=1",
          `sb-admin-remember-me-until=${Date.now() + 60_000}`,
          "sb-admin-refresh-token=refresh-token-value",
        ].join("; "),
      }),
    );
    expect(response.headers.get("location")).toBeNull();
    const setCookies = response.headers.getSetCookie();
    expect(setCookies.length).toBeGreaterThanOrEqual(2);
    for (const cookie of setCookies) {
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("Secure");
      expect(cookie).toContain("SameSite=lax");
      expect(cookie).toContain("Path=/");
    }
    const joined = setCookies.join("\n");
    expect(joined).toContain("sb-admin-session=");
    expect(joined).toContain("sb-admin-refresh-token=");
    expect(joined).not.toContain("refresh-token-value");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalAnon === undefined) delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = originalAnon;
  }
});

test("090 audit: client-supplied x-auth-uid / x-admin-dashboard headers are stripped (tamper)", async () => {
  const response = await proxy(
    request("/en/about", {
      "x-auth-uid": "tampered-auth-id",
      "x-admin-dashboard": "true",
      cookie: "sb-admin-session=tampered-token",
    }),
  );
  expect(response.headers.get("location")).toBeNull();

  // NextResponse.next({ request }) carries overrides as x-middleware-request-*.
  const overrideKeys = [...response.headers.entries()]
    .filter(
      ([name]) =>
        name.toLowerCase().includes("x-auth-uid") ||
        name.toLowerCase().includes("x-admin-dashboard"),
    )
    .map(([name, value]) => `${name}=${value}`);
  for (const entry of overrideKeys) {
    expect(entry).not.toContain("tampered");
  }
  expect(response.headers.get("x-middleware-request-x-auth-uid")).toBeNull();
});
