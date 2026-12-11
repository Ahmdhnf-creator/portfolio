import "server-only";

import { randomUUID } from "node:crypto";

import {
  advanceFailedLoginAttempt,
  advanceIpRateWindow,
  type FailedLoginTransition,
  isIpAttemptAllowed,
  isLoginLocked,
  normalizeIpKey,
  normalizeLoginEmail,
} from "@/lib/admin-login-rate-limit-policy";
import { prisma } from "@/lib/db";

type FailedLoginRow = {
  failedAttempts: number;
  lockedUntil: Date | string | null;
};

type IpRateWindowRow = {
  windowStartedAt: Date | string;
  attempts: number;
};

function asDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

export async function isAccountLocked(
  email: string,
  now: Date = new Date(),
): Promise<boolean> {
  const state = await prisma.adminLoginState.findUnique({
    where: { email: normalizeLoginEmail(email) },
    select: { lockedUntil: true },
  });
  return isLoginLocked(state?.lockedUntil, now);
}

export async function recordFailedLoginAttempt(
  email: string,
  now: Date = new Date(),
): Promise<FailedLoginTransition> {
  const normalizedEmail = normalizeLoginEmail(email);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      INSERT INTO "AdminLoginState" ("id", "email", "failedAttempts")
      VALUES (${randomUUID()}, ${normalizedEmail}, 0)
      ON CONFLICT ("email") DO NOTHING
    `;

    const rows = await tx.$queryRaw<FailedLoginRow[]>`
      SELECT "failedAttempts", "lockedUntil"
      FROM "AdminLoginState"
      WHERE "email" = ${normalizedEmail}
      FOR UPDATE
    `;
    const current = rows[0] ?? { failedAttempts: 0, lockedUntil: null };
    const consecutiveFailures = Math.max(0, Math.floor(current.failedAttempts));
    const lockedUntil = asDate(current.lockedUntil);

    if (isLoginLocked(lockedUntil, now)) {
      return {
        consecutiveFailures,
        sendLoginFailed: false,
        sendAccountLock: false,
        lockedUntil: lockedUntil ?? undefined,
      };
    }

    const transition = advanceFailedLoginAttempt(
      { consecutiveFailures, lockedUntil },
      now,
    );

    await tx.adminLoginState.update({
      where: { email: normalizedEmail },
      data: {
        failedAttempts: transition.consecutiveFailures,
        lockedUntil: transition.lockedUntil ?? null,
      },
    });

    return transition;
  });
}

export async function recordLoginSuccess(email: string): Promise<void> {
  await prisma.adminLoginState.updateMany({
    where: { email: normalizeLoginEmail(email) },
    data: { failedAttempts: 0, lockedUntil: null },
  });
}

export async function checkAndRecordIpRateLimit(
  ip: string | null | undefined,
  now: Date = new Date(),
): Promise<boolean> {
  const key = normalizeIpKey(ip);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      INSERT INTO "AdminLoginIpRateLimit" ("id", "ip", "windowStartedAt", "attempts")
      VALUES (${randomUUID()}, ${key}, ${now}, 0)
      ON CONFLICT ("ip") DO NOTHING
    `;

    const rows = await tx.$queryRaw<IpRateWindowRow[]>`
      SELECT "windowStartedAt", "attempts"
      FROM "AdminLoginIpRateLimit"
      WHERE "ip" = ${key}
      FOR UPDATE
    `;
    const current = rows[0] ?? { windowStartedAt: now, attempts: 0 };
    const windowStartedAt = asDate(current.windowStartedAt) ?? now;
    const next = advanceIpRateWindow(
      { windowStartedAt, attempts: Math.max(0, Math.floor(current.attempts)) },
      now,
    );

    await tx.adminLoginIpRateLimit.update({
      where: { ip: key },
      data: next,
    });

    return isIpAttemptAllowed(next.attempts);
  });
}
