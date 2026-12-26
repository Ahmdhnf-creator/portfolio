"use server";

import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";

import { defaultLocale, hasLocale } from "@/i18n/config";
import { requireAdmin } from "@/lib/admin-authorization";
import {
  checkAndRecordIpRateLimit,
  isAccountLocked,
  recordFailedLoginAttempt,
  recordLoginSuccess,
} from "@/lib/admin-login-rate-limit";
import {
  createAdminOtpChallenge,
  recordIncorrectOtpAttempt,
} from "@/lib/admin-otp-challenge";
import { sessionIdFromAccessToken } from "@/lib/admin-session";
import { prisma } from "@/lib/db";
import {
  deactivateAllDeviceSessions,
  isSessionRevoked,
  recordDeviceLogin,
} from "@/lib/device-tracking";
import {
  notifyAccountLock,
  notifyLoginFailed,
  notifyLoginSuccess,
} from "@/lib/security-notifications";
import {
  ADMIN_SESSION_COOKIE,
  verifySupabaseAccessToken,
} from "@/lib/supabase-session";

const PLACEHOLDER = "[...]";
const OTP_TTL_MS = 2 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_MAX_REQUESTS = 3;
const OTP_REQUEST_WINDOW_MS = 10 * 60 * 1000;
const OTP_LENGTH = 6;
const ADMIN_PENDING_SESSION_COOKIE = "sb-admin-pending-session";
const ADMIN_REMEMBER_ME_COOKIE = "sb-admin-remember-me";
const ADMIN_REMEMBER_ME_UNTIL_COOKIE = "sb-admin-remember-me-until";
const ADMIN_REFRESH_TOKEN_COOKIE = "sb-admin-refresh-token";
const REMEMBER_ME_MAX_MS = 30 * 24 * 60 * 60 * 1000;

type PendingSession = {
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
};
type RequestResult = { ok: false } | { ok: true; challengeId: string };

function validationError(value: FormDataEntryValue | null): boolean {
  return typeof value !== "string" || value === "";
}

async function createSupabaseSession(
  email: string,
  password: string,
): Promise<PendingSession | null> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() ?? "";
  if (
    supabaseUrl === "" ||
    supabaseUrl === PLACEHOLDER ||
    anonKey === "" ||
    anonKey === PLACEHOLDER
  ) {
    return null;
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      },
    );
    if (!response.ok) return null; // no raw provider error + no rendered detail.
    const session = (await response.json()) as {
      access_token?: unknown;
      expires_in?: unknown;
      refresh_token?: unknown;
    };
    if (
      typeof session.access_token !== "string" ||
      session.access_token === ""
    ) {
      return null;
    }
    return {
      accessToken: session.access_token,
      expiresIn:
        typeof session.expires_in === "number" &&
        Number.isFinite(session.expires_in) &&
        session.expires_in > 0
          ? Math.floor(session.expires_in)
          : 3600,
      refreshToken:
        typeof session.refresh_token === "string" &&
        session.refresh_token !== ""
          ? session.refresh_token
          : undefined,
    };
  } catch {
    return null;
  }
}

function otpHash(challengeId: string, otp: string): string {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "")
    .update(`${challengeId}.${otp}`)
    .digest("hex");
}

function validStoredHash(received: string, expected: string): boolean {
  try {
    const receivedBuffer = Buffer.from(received, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    return (
      receivedBuffer.length === expectedBuffer.length &&
      timingSafeEqual(receivedBuffer, expectedBuffer)
    );
  } catch {
    return false;
  }
}

async function sendOtpEmail(
  email: string,
  otp: string,
  locale: string,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (
    apiKey === "" ||
    apiKey === PLACEHOLDER ||
    from === "" ||
    from === PLACEHOLDER
  ) {
    return false;
  }
  const inIndonesian = locale === "id";
  const subject = inIndonesian ? "Kode OTP Login Admin" : "Admin login OTP";
  const text = inIndonesian
    ? `Kode OTP login admin Anda: ${otp}\n\nBerlaku 2 menit. Jika Anda tidak meminta login, abaikan email ini.`
    : `Your admin login OTP is ${otp}\n\nIt expires in 2 minutes. If you did not request login, ignore this email.`;

  try {
    const response = await fetch(
      `${process.env.RESEND_API_URL?.trim().replace(/\/$/, "") || "https://api.resend.com"}/emails`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: [email], subject, text }),
      },
    );
    return response.ok; // no email output + no provider error output.
  } catch {
    return false;
  }
}

async function clearPendingSession(): Promise<void> {
  (await cookies()).delete(ADMIN_PENDING_SESSION_COOKIE);
}

async function getRememberMeAdmin(): Promise<{
  adminId: string;
  email: string;
  sessionId: string | null;
} | null> {
  const sessionCookieStore = await cookies();
  if (sessionCookieStore.get(ADMIN_REMEMBER_ME_COOKIE)?.value !== "1") {
    return null;
  }
  const rememberUntil = Number(
    sessionCookieStore.get(ADMIN_REMEMBER_ME_UNTIL_COOKIE)?.value ?? "",
  );
  const now = Date.now();
  if (
    !Number.isFinite(rememberUntil) ||
    rememberUntil <= now ||
    rememberUntil > now + REMEMBER_ME_MAX_MS
  ) {
    return null;
  }
  const sessionToken = sessionCookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionToken) return null;
  const authUid = await verifySupabaseAccessToken(sessionToken);
  if (!authUid) return null;
  const sessionId = sessionIdFromAccessToken(sessionToken);
  if (await isSessionRevoked(sessionId)) return null;
  const admin = await prisma.admin.findUnique({
    where: { authUid },
    select: { id: true, email: true },
  });
  if (!admin) return null;
  const email = admin.email.trim().toLowerCase();
  if (email === "") return null;
  return { adminId: admin.id, email, sessionId };
}

async function loginSecurityContext(locale: string, email?: string) {
  const requestHeaders = await headers();
  const forwardedIp = requestHeaders.get("x-forwarded-for")?.split(",")[0];
  const ip =
    forwardedIp?.trim() ||
    requestHeaders.get("x-real-ip")?.trim() ||
    requestHeaders.get("cf-connecting-ip")?.trim() ||
    null;
  const location =
    [
      requestHeaders.get("x-vercel-ip-city"),
      requestHeaders.get("x-vercel-ip-country-region"),
      requestHeaders.get("x-vercel-ip-country"),
      requestHeaders.get("x-location"),
    ]
      .map((value) => value?.trim())
      .filter(Boolean)
      .join(", ") || null;

  return {
    email: email ?? "",
    timestamp: new Date(),
    userAgent: requestHeaders.get("user-agent"),
    ip,
    location, // perkiraan lokasi `rendered`.
    locale,
  };
}

async function registerFailedLogin(
  email: string,
  locale: string,
): Promise<void> {
  try {
    const failedAt = new Date();
    const transition = await recordFailedLoginAttempt(email, failedAt);
    if (!transition.sendLoginFailed && !transition.sendAccountLock) return;

    const context = await loginSecurityContext(locale, email);
    const securityContext = {
      ...context,
      timestamp: failedAt,
      consecutiveFailures: transition.consecutiveFailures,
    };
    if (transition.sendLoginFailed) await notifyLoginFailed(securityContext);
    if (transition.sendAccountLock) {
      const admin = await prisma.admin.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: { id: true },
      });
      if (admin) await deactivateAllDeviceSessions(admin.id);
      await notifyAccountLock({
        ...securityContext,
        lockedUntil: transition.lockedUntil ?? undefined,
      });
    }
  } catch {
    // Login remains rejected; no raw provider/DB error is exposed.
  }
}

function adminRoot(locale: string): string {
  return `/${hasLocale(locale) ? locale : defaultLocale}/admin`;
}

async function requestAdminLoginInner(
  formData: FormData,
  locale: string,
): Promise<RequestResult> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  if (validationError(rawEmail) || validationError(rawPassword)) {
    return { ok: false };
  }
  const email = String(rawEmail).trim().toLowerCase();
  const password = String(rawPassword); // required + no trim + no print.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false };

  const requestContext = await loginSecurityContext(locale, email);
  if (
    !(await checkAndRecordIpRateLimit(requestContext.ip).catch(() => false))
  ) {
    return { ok: false };
  }
  if (await isAccountLocked(email).catch(() => true)) return { ok: false };

  const rememberMeAdmin = await getRememberMeAdmin().catch(() => null);
  if (rememberMeAdmin) {
    const rememberMeAdminEmail = rememberMeAdmin.email;
    if (await isAccountLocked(rememberMeAdminEmail).catch(() => true)) {
      return { ok: false };
    }
    try {
      await recordLoginSuccess(rememberMeAdminEmail);
    } catch {
      return { ok: false };
    }
    await recordDeviceLogin({
      adminId: rememberMeAdmin.adminId,
      sessionId: rememberMeAdmin.sessionId,
      userAgent: requestContext.userAgent,
      ip: requestContext.ip,
      location: requestContext.location,
    });
    await notifyLoginSuccess({
      ...requestContext,
      email: rememberMeAdminEmail,
      timestamp: new Date(),
    });
    redirect(adminRoot(locale)); // OTP skipped + no rendered.
  }

  const session = await createSupabaseSession(email, password);
  if (!session) {
    await registerFailedLogin(email, locale);
    return { ok: false };
  }
  const authUid = await verifySupabaseAccessToken(session.accessToken);
  if (!authUid) {
    await registerFailedLogin(email, locale);
    return { ok: false };
  }
  const admin = await prisma.admin.findUnique({
    where: { authUid },
    select: { id: true, email: true },
  });
  if (!admin || admin.email.trim().toLowerCase() !== email) {
    await registerFailedLogin(email, locale);
    return { ok: false };
  }
  try {
    await requireAdmin(async () => authUid); // server check + no test value.
  } catch {
    await registerFailedLogin(email, locale);
    return { ok: false };
  }

  const otp = randomInt(0, 10 ** OTP_LENGTH)
    .toString()
    .padStart(OTP_LENGTH, "0");
  const challengeId = randomUUID();
  const challengeCreated = await createAdminOtpChallenge({
    id: challengeId,
    email,
    authUid,
    codeHash: otpHash(challengeId, otp),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
    maxRequests: OTP_MAX_REQUESTS,
    requestWindowMs: OTP_REQUEST_WINDOW_MS,
  });
  if (!challengeCreated) return { ok: false };

  try {
    const sent = await sendOtpEmail(email, otp, locale);
    if (!sent) throw new Error("OTP email send failed."); // no output.
  } catch {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    return { ok: false };
  }

  const cookieStore = await cookies();
  const secureCookie = {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: OTP_TTL_MS / 1000,
  };
  // Keep `rendered` disabled + no test value + no secret output.
  cookieStore.delete(ADMIN_SESSION_COOKIE); // no session until OTP verified.
  cookieStore.set(
    ADMIN_PENDING_SESSION_COOKIE,
    JSON.stringify(session),
    secureCookie,
  );

  return { ok: true, challengeId };
}

export async function requestAdminLogin(
  formData: FormData,
  locale: string,
): Promise<RequestResult> {
  try {
    return await requestAdminLoginInner(formData, locale);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { ok: false }; // no raw provider/DB error output.
  }
}

async function verifyAdminOtpInner(
  formData: FormData,
  locale: string,
): Promise<{ ok: false }> {
  const challengeIdValue = formData.get("challengeId");
  const otpValue = formData.get("otp");
  if (validationError(challengeIdValue) || validationError(otpValue)) {
    return { ok: false };
  }
  const challengeId = String(challengeIdValue).trim();
  const otp = String(otpValue).trim();
  if (!/^\d{6}$/.test(otp)) return { ok: false };

  const challenge = await prisma.adminOtpChallenge.findUnique({
    where: { id: challengeId },
  });
  if (!challenge) {
    await clearPendingSession();
    return { ok: false };
  }
  if (await isAccountLocked(challenge.email).catch(() => true)) {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    await clearPendingSession();
    return { ok: false };
  }
  if (challenge.expiresAt.getTime() <= Date.now()) {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    await clearPendingSession();
    return { ok: false };
  }
  if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    await clearPendingSession();
    return { ok: false };
  }

  if (!validStoredHash(challenge.codeHash, otpHash(challengeId, otp))) {
    await registerFailedLogin(challenge.email, locale);
    const { challengeRemoved } = await recordIncorrectOtpAttempt(
      challengeId,
      OTP_MAX_ATTEMPTS,
    );
    if (challengeRemoved) await clearPendingSession();
    return { ok: false };
  }

  const cookieStore = await cookies();
  const rememberMe =
    formData.get("rememberMe") === "on" ||
    formData.get("rememberMe") === "true";
  const pendingCookie = cookieStore.get(ADMIN_PENDING_SESSION_COOKIE)?.value;
  let pendingSession: PendingSession | null = null;
  try {
    pendingSession = pendingCookie
      ? (JSON.parse(pendingCookie) as PendingSession)
      : null;
  } catch {
    pendingSession = null;
  }
  if (!pendingSession || typeof pendingSession.accessToken !== "string") {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    await clearPendingSession();
    return { ok: false };
  }

  const authUid = await verifySupabaseAccessToken(pendingSession.accessToken);
  if (!authUid || authUid !== challenge.authUid) {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    await clearPendingSession();
    return { ok: false };
  }
  let adminId: string;
  try {
    adminId = await requireAdmin(async () => authUid); // server check.
  } catch {
    await prisma.adminOtpChallenge
      .delete({ where: { id: challengeId } })
      .catch(() => undefined);
    await clearPendingSession();
    return { ok: false };
  }

  await prisma.adminOtpChallenge.delete({ where: { id: challengeId } }); // one-time.
  cookieStore.delete(ADMIN_PENDING_SESSION_COOKIE);
  try {
    await recordLoginSuccess(challenge.email); // consecutive failures + lock reset.
  } catch {
    return { ok: false };
  }

  const loginContext = await loginSecurityContext(locale, challenge.email);
  await recordDeviceLogin({
    adminId,
    sessionId: sessionIdFromAccessToken(pendingSession.accessToken),
    userAgent: loginContext.userAgent,
    ip: loginContext.ip,
    location: loginContext.location,
  });
  await notifyLoginSuccess(loginContext);

  const rememberMaxAgeSeconds = Math.floor(REMEMBER_ME_MAX_MS / 1000);
  const sessionMaxAge = rememberMe
    ? rememberMaxAgeSeconds // login-time `rememberUntil`, no extension.
    : typeof pendingSession.expiresIn === "number" &&
        Number.isFinite(pendingSession.expiresIn) &&
        pendingSession.expiresIn > 0
      ? Math.floor(pendingSession.expiresIn)
      : 3600;
  const secureSessionCookie = {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
  };
  cookieStore.set(ADMIN_SESSION_COOKIE, pendingSession.accessToken, {
    ...secureSessionCookie,
    maxAge: sessionMaxAge,
  });

  if (pendingSession.refreshToken) {
    cookieStore.set(ADMIN_REFRESH_TOKEN_COOKIE, pendingSession.refreshToken, {
      ...secureSessionCookie,
      maxAge: sessionMaxAge,
    });
  } else {
    cookieStore.delete(ADMIN_REFRESH_TOKEN_COOKIE);
  }

  if (rememberMe) {
    cookieStore.set(ADMIN_REMEMBER_ME_COOKIE, "1", {
      ...secureSessionCookie,
      maxAge: rememberMaxAgeSeconds,
    });
    cookieStore.set(
      ADMIN_REMEMBER_ME_UNTIL_COOKIE,
      String(Date.now() + REMEMBER_ME_MAX_MS),
      { ...secureSessionCookie, maxAge: rememberMaxAgeSeconds },
    );
  } else {
    cookieStore.delete(ADMIN_REMEMBER_ME_COOKIE);
    cookieStore.delete(ADMIN_REMEMBER_ME_UNTIL_COOKIE);
  }

  redirect(adminRoot(locale)); // no test value + no rendered secret.
}

export async function verifyAdminOtp(
  formData: FormData,
  locale: string,
): Promise<{ ok: false }> {
  try {
    return await verifyAdminOtpInner(formData, locale);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { ok: false }; // no raw provider/DB error output.
  }
}
