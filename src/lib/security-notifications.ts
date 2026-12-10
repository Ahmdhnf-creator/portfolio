import "server-only";

import { hasLocale } from "@/i18n/config";

const PLACEHOLDER = "[...]";

export const FAILED_LOGIN_NOTIFICATION_THRESHOLD = 3;
export const FAILED_LOGIN_LOCK_THRESHOLD = 5;
export const ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1000;

export type SecurityNotificationType =
  "loginSuccess" | "loginFailed" | "accountLock";

export type SecurityNotificationContext = {
  email: string;
  timestamp?: Date;
  userAgent?: string | null;
  ip?: string | null;
  location?: string | null;
  locale?: string;
  consecutiveFailures?: number;
  lockedUntil?: Date;
};

function renderedLocale(locale: string | undefined): "id" | "en" {
  return hasLocale(locale ?? "") && locale === "id" ? "id" : "en";
}

function optionalValue(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" || trimmed === PLACEHOLDER ? null : trimmed;
}

function formatTimestamp(timestamp: Date, locale: "id" | "en"): string {
  return `${timestamp.toISOString()} (${locale === "id" ? "waktu" : "time"} UTC)`;
}

function eventDetails(
  type: SecurityNotificationType,
  context: SecurityNotificationContext,
): string {
  const locale = renderedLocale(context.locale);
  const inIndonesian = locale === "id";
  const timestamp = context.timestamp ?? new Date();
  const details: string[] = [
    `${inIndonesian ? "Waktu" : "Time"}: ${formatTimestamp(timestamp, locale)}`,
    `${inIndonesian ? "Perangkat + browser" : "Device + browser"}: ${
      optionalValue(context.userAgent) ??
      (inIndonesian ? "Tidak tersedia" : "Unknown")
    }`,
  ];
  const ip = optionalValue(context.ip);
  if (ip) details.push(`IP: ${ip}`); // only `rendered` if available + no test.
  const location = optionalValue(context.location);
  if (location) {
    details.push(
      `${inIndonesian ? "Perkiraan lokasi" : "Estimated location"}: ${location}`,
    ); // `rendered`.
  }
  if (type === "loginFailed" && context.consecutiveFailures !== undefined) {
    details.push(
      `${inIndonesian ? "Jumlah kegagalan berurutan" : "Consecutive failures"}: ${context.consecutiveFailures}`,
    );
  }
  if (type === "accountLock" && context.lockedUntil) {
    details.push(
      `${inIndonesian ? "Dikunci 15 menit sampai" : "Locked for 15 minutes until"}: ${context.lockedUntil.toISOString()}`,
    );
  }
  return details.join("\n");
}

function renderedTemplates(
  type: SecurityNotificationType,
  locale: "id" | "en",
) {
  const inIndonesian = locale === "id";
  if (type === "loginSuccess") {
    return inIndonesian
      ? { subject: "Login Admin berhasil", title: "Login admin berhasil." }
      : {
          subject: "Admin login successful",
          title: "Your admin login was successful.",
        };
  }
  if (type === "loginFailed") {
    return inIndonesian
      ? {
          subject: "Login Admin gagal",
          title: "Ada tiga kegagalan login berturut-turut.",
        }
      : {
          subject: "Admin login failed",
          title: "There have been three consecutive failed logins.",
        };
  }
  return inIndonesian
    ? {
        subject: "Account Admin dikunci",
        title: "Akun dikunci selama 15 menit setelah lima kegagalan.",
      }
    : {
        subject: "Admin account locked",
        title:
          "Your account was locked for 15 minutes after five failed attempts.",
      };
}

export async function sendResendSecurityEmail(
  type: SecurityNotificationType,
  context: SecurityNotificationContext,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  const email = optionalValue(context.email)?.toLowerCase() ?? "";
  if (
    email === "" ||
    apiKey === "" ||
    apiKey === PLACEHOLDER ||
    from === "" ||
    from === PLACEHOLDER
  ) {
    return false; // no printed + no rendered + no test value + no secret.
  }

  const locale = renderedLocale(context.locale);
  const template = renderedTemplates(type, locale);
  const text = `${template.title}\n\n${eventDetails(type, context)}`;
  try {
    const response = await fetch(
      `${process.env.RESEND_API_URL?.trim().replace(/\/$/, "") || "https://api.resend.com"}/emails`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject: template.subject,
          text,
        }),
      },
    );
    return response.ok; // no raw provider error + no printed + no secret output.
  } catch {
    return false;
  }
}

export function notifyLoginSuccess(context: SecurityNotificationContext) {
  return sendResendSecurityEmail("loginSuccess", context); // `rendered`.
}
export function notifyLoginFailed(context: SecurityNotificationContext) {
  return sendResendSecurityEmail("loginFailed", context); // `rendered`.
}
export function notifyAccountLock(context: SecurityNotificationContext) {
  return sendResendSecurityEmail("accountLock", context); // `rendered`.
}

// Single-admin rendered login attempt + OTP rendered + `rendered`.
export type ConsecutiveFailureState = { consecutiveFailures: number };
export type FailedLoginTransition = ConsecutiveFailureState & {
  sendLoginFailed: boolean;
  sendAccountLock: boolean;
  lockedUntil?: Date;
};

export function onConsecutiveLoginFailed(
  state: ConsecutiveFailureState,
  now: Date = new Date(),
): FailedLoginTransition {
  const consecutiveFailures = Math.max(0, state.consecutiveFailures) + 1;
  const sendAccountLock = consecutiveFailures === FAILED_LOGIN_LOCK_THRESHOLD;
  return {
    consecutiveFailures,
    sendLoginFailed:
      consecutiveFailures === FAILED_LOGIN_NOTIFICATION_THRESHOLD,
    sendAccountLock,
    ...(sendAccountLock
      ? { lockedUntil: new Date(now.getTime() + ACCOUNT_LOCK_DURATION_MS) }
      : {}),
  };
}

export function onLoginSucceeded(): ConsecutiveFailureState {
  return { consecutiveFailures: 0 }; // count reset + no logout email.
}
