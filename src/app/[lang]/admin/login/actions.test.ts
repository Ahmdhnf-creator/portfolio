// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, mock, test } from "bun:test";

let rememberMe = false;
let rejectAdminLookup = false;
let rejectOtpLookup = false;
let redirectError: unknown = null;
let findUniqueImplementation: (() => Promise<unknown>) | null = null;

const cookieStore = {
  get(name: string) {
    if (name === "sb-admin-remember-me" && rememberMe) return { value: "1" };
    if (name === "sb-admin-remember-me-until" && rememberMe) {
      return { value: String(Date.now() + 60_000) };
    }
    if (name === "sb-admin-session" && rememberMe) return { value: "access" };
    return undefined;
  },
  set() {},
  delete() {},
};

mock.module("server-only", () => ({}));
mock.module("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => cookieStore,
}));
mock.module("next/navigation", () => ({
  redirect() {
    if (redirectError) throw redirectError;
    throw new Error("unexpected redirect");
  },
}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid: async () => "auth-id",
  requireAdmin: async () => ({}),
}));
mock.module("@/lib/supabase-session", () => ({
  ADMIN_SESSION_COOKIE: "sb-admin-session",
  verifySupabaseAccessToken: async () => "auth-id",
}));
mock.module("@/lib/admin-login-rate-limit", () => ({
  checkAndRecordIpRateLimit: async () => true,
  isAccountLocked: async () => false,
  recordFailedLoginAttempt: async () => ({
    consecutiveFailures: 1,
    sendLoginFailed: false,
    sendAccountLock: false,
  }),
  recordLoginSuccess: async () => {},
}));
mock.module("@/lib/admin-otp-challenge", () => ({
  createAdminOtpChallenge: async () => true,
  recordIncorrectOtpAttempt: async () => ({ challengeRemoved: false }),
}));
mock.module("@/lib/security-notifications", () => ({
  notifyLoginSuccess: async () => true,
  notifyLoginFailed: async () => true,
  notifyAccountLock: async () => true,
}));
mock.module("@/lib/db", () => ({
  prisma: {
    admin: {
      findUnique: async () => {
        if (findUniqueImplementation) return findUniqueImplementation();
        if (rejectAdminLookup) throw new Error("database unavailable");
        return rememberMe ? { email: "admin@example.invalid" } : null;
      },
    },
    adminOtpChallenge: {
      count: async () => 0,
      findUnique: async () => {
        if (rejectOtpLookup) throw new Error("database unavailable");
        return null;
      },
    },
  },
}));

const { requestAdminLogin, verifyAdminOtp } = await import("./actions");

function reset() {
  rememberMe = false;
  rejectAdminLookup = false;
  rejectOtpLookup = false;
  redirectError = null;
  findUniqueImplementation = null;
}

function loginForm() {
  const data = new FormData();
  data.set("email", "admin@example.invalid");
  data.set("password", "password");
  return data;
}

test("requestAdminLogin returns ok false when infrastructure rejects", async () => {
  reset();
  rejectAdminLookup = true;
  const originalSupabaseUrl = process.env.SUPABASE_URL;
  const originalSupabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const originalFetch = globalThis.fetch;
  process.env.SUPABASE_URL = "http://localhost";
  process.env.SUPABASE_ANON_KEY = "test";
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ access_token: "access" }), { status: 200 });
  try {
    expect(await requestAdminLogin(loginForm(), "id")).toEqual({ ok: false });
  } finally {
    globalThis.fetch = originalFetch;
    if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalSupabaseUrl;
    if (originalSupabaseAnonKey === undefined)
      delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = originalSupabaseAnonKey;
  }
});

test("requestAdminLogin rethrows Next.js redirect", async () => {
  reset();
  rememberMe = true;
  const error = Object.assign(new Error("redirect"), {
    digest: "NEXT_REDIRECT;push;/id/admin;307;",
  });
  redirectError = error;

  try {
    await requestAdminLogin(loginForm(), "id");
    throw new Error("expected redirect");
  } catch (caught) {
    expect(caught).toBe(error);
  }
});

test("verifyAdminOtp returns ok false when infrastructure rejects", async () => {
  reset();
  rejectOtpLookup = true;
  const data = new FormData();
  data.set("challengeId", "challenge");
  data.set("otp", "000000");

  expect(await verifyAdminOtp(data, "id")).toEqual({ ok: false });
});
