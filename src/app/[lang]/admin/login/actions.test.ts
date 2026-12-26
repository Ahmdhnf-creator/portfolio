// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, mock, test } from "bun:test";

let rememberMe = false;
let rejectAdminLookup = false;
let rejectOtpLookup = false;
let redirectError: unknown = null;
let findUniqueImplementation: (() => Promise<unknown>) | null = null;
let otpChallengeFindUniqueImplementation: (() => Promise<unknown>) | null =
  null;
let pendingSessionCookie: string | undefined;
let recordedDeviceInput: unknown = null;
let deactivatedAllDeviceInput: unknown = null;
let accountLockOnFailure = false;
let requestHeaders = new Headers();
let cookieSets: Array<{ name: string; options: unknown }> = [];

const cookieStore = {
  get(name: string) {
    if (name === "sb-admin-remember-me" && rememberMe) return { value: "1" };
    if (name === "sb-admin-remember-me-until" && rememberMe) {
      return { value: String(Date.now() + 60_000) };
    }
    if (name === "sb-admin-session" && rememberMe) {
      return { value: inMemoryJwt({ session_id: "remember-session-id" }) };
    }
    if (name === "sb-admin-pending-session" && pendingSessionCookie) {
      return { value: pendingSessionCookie };
    }
    return undefined;
  },
  set(name: string, _value: string, options: unknown) {
    cookieSets.push({ name, options });
  },
  delete() {},
};

mock.module("server-only", () => ({}));
mock.module("next/headers", () => ({
  headers: async () => requestHeaders,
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
  requireAdmin: async () => "admin-db-id",
}));
mock.module("@/lib/device-tracking", () => ({
  deactivateAllDeviceSessions: async (adminId: string) => {
    deactivatedAllDeviceInput = { adminId };
  },
  isSessionRevoked: async () => false,
  recordDeviceLogin: async (input: unknown) => {
    recordedDeviceInput = input;
  },
}));
mock.module("@/lib/supabase-session", () => ({
  ADMIN_SESSION_COOKIE: "sb-admin-session",
  verifySupabaseAccessToken: async () => "auth-id",
}));
mock.module("@/lib/admin-login-rate-limit", () => ({
  checkAndRecordIpRateLimit: async () => true,
  isAccountLocked: async () => false,
  recordFailedLoginAttempt: async () => ({
    consecutiveFailures: accountLockOnFailure ? 5 : 1,
    sendLoginFailed: false,
    sendAccountLock: accountLockOnFailure,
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
        return rememberMe
          ? { id: "admin-db-id", email: "admin@example.invalid" }
          : null;
      },
    },
    adminOtpChallenge: {
      count: async () => 0,
      findUnique: async () => {
        if (rejectOtpLookup) throw new Error("database unavailable");
        if (otpChallengeFindUniqueImplementation) {
          return otpChallengeFindUniqueImplementation();
        }
        return null;
      },
      delete: async () => null,
    },
  },
}));

const { requestAdminLogin, verifyAdminOtp } = await import("./actions");

function inMemoryJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString(
    "base64url",
  );
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.not-a-real-signature`;
}

function reset() {
  rememberMe = false;
  rejectAdminLookup = false;
  rejectOtpLookup = false;
  redirectError = null;
  findUniqueImplementation = null;
  otpChallengeFindUniqueImplementation = null;
  pendingSessionCookie = undefined;
  recordedDeviceInput = null;
  deactivatedAllDeviceInput = null;
  accountLockOnFailure = false;
  requestHeaders = new Headers();
  cookieSets = [];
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

test("fifth consecutive failed login lock deactivates all admin sessions", async () => {
  reset();
  accountLockOnFailure = true;
  findUniqueImplementation = async () => ({
    id: "admin-db-id",
    email: "admin@example.invalid",
  });
  const originalSupabaseUrl = process.env.SUPABASE_URL;
  const originalSupabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  process.env.SUPABASE_URL = "";
  process.env.SUPABASE_ANON_KEY = "";
  try {
    expect(await requestAdminLogin(loginForm(), "id")).toEqual({ ok: false });
  } finally {
    if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalSupabaseUrl;
    if (originalSupabaseAnonKey === undefined)
      delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = originalSupabaseAnonKey;
  }

  expect(deactivatedAllDeviceInput).toEqual({ adminId: "admin-db-id" });
});

test("verifyAdminOtp returns ok false when infrastructure rejects", async () => {
  reset();
  rejectOtpLookup = true;
  const data = new FormData();
  data.set("challengeId", "challenge");
  data.set("otp", "000000");

  expect(await verifyAdminOtp(data, "id")).toEqual({ ok: false });
});

test("verifyAdminOtp records verified session device without client token leak", async () => {
  reset();
  const { createHmac } = await import("node:crypto");
  const challengeId = "challenge";
  const otp = "000000";
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const codeHash = createHmac("sha256", secret)
    .update(`${challengeId}.${otp}`)
    .digest("hex");
  otpChallengeFindUniqueImplementation = async () => ({
    id: challengeId,
    email: "admin@example.invalid",
    authUid: "auth-id",
    codeHash,
    expiresAt: new Date(Date.now() + 60_000),
    attempts: 0,
    createdAt: new Date(),
  });
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString(
    "base64url",
  );
  const body = Buffer.from(
    JSON.stringify({ session_id: "session-id" }),
  ).toString("base64url");
  pendingSessionCookie = JSON.stringify({
    accessToken: `${header}.${body}.not-a-real-signature`,
    expiresIn: 3600,
  });
  requestHeaders.set(
    "user-agent",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36",
  );
  requestHeaders.set("x-forwarded-for", "192.0.2.1, 192.0.2.2");
  requestHeaders.set("x-vercel-ip-city", "Jakarta");
  requestHeaders.set("x-vercel-ip-country-region", "JK");
  requestHeaders.set("x-vercel-ip-country", "ID");
  const error = Object.assign(new Error("redirect"), {
    digest: "NEXT_REDIRECT;push;/id/admin;307;",
  });
  redirectError = error;
  const data = new FormData();
  data.set("challengeId", challengeId);
  data.set("otp", otp);

  try {
    await verifyAdminOtp(data, "id");
    throw new Error("expected redirect");
  } catch (caught) {
    expect(caught).toBe(error);
  }

  expect(recordedDeviceInput).toEqual({
    adminId: "admin-db-id",
    sessionId: "session-id",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36",
    ip: "192.0.2.1",
    location: "Jakarta, JK, ID",
  });
  expect(JSON.stringify(recordedDeviceInput)).not.toContain(
    "not-a-real-signature",
  );
  expect(JSON.stringify(recordedDeviceInput)).not.toContain("accessToken");
  expect(JSON.stringify(recordedDeviceInput)).not.toContain("refreshToken");

  // Task 091: session cookie flags — httpOnly + Secure + SameSite=Lax + Path=/.
  expect(cookieSets.length).toBeGreaterThan(0);
  for (const cookie of cookieSets) {
    expect(cookie.options).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
    });
  }
  expect(cookieSets.map((cookie) => cookie.name)).toContain("sb-admin-session");
});

test("requestAdminLogin remember-me updates current verified device session", async () => {
  reset();
  rememberMe = true;
  const error = Object.assign(new Error("redirect"), {
    digest: "NEXT_REDIRECT;push;/id/admin;307;",
  });
  redirectError = error;
  requestHeaders.set("user-agent", "Mozilla/5.0 Macintosh Firefox/120.0");
  requestHeaders.set("x-real-ip", "192.0.2.3");
  requestHeaders.set("x-location", "Jakarta, ID");

  try {
    await requestAdminLogin(loginForm(), "id");
    throw new Error("expected redirect");
  } catch (caught) {
    expect(caught).toBe(error);
  }

  expect(recordedDeviceInput).toEqual({
    adminId: "admin-db-id",
    sessionId: "remember-session-id",
    userAgent: "Mozilla/5.0 Macintosh Firefox/120.0",
    ip: "192.0.2.3",
    location: "Jakarta, ID",
  });
});
