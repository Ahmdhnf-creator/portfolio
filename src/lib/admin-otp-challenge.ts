import "server-only";

import { prisma } from "@/lib/db";

type CreateAdminOtpChallengeInput = {
  id: string;
  email: string;
  authUid: string;
  codeHash: string;
  expiresAt: Date;
  maxRequests: number;
  requestWindowMs: number;
  now?: Date;
};

type IncorrectOtpAttemptRow = {
  attempts: number;
  expiresAt: Date | string;
};

function asDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

export async function createAdminOtpChallenge(
  input: CreateAdminOtpChallengeInput,
): Promise<boolean> {
  const email = input.email.trim().toLowerCase();
  const now = input.now ?? new Date();

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      SELECT pg_advisory_xact_lock(hashtext(${email})::bigint)
    `;

    const recentRequests = await tx.adminOtpChallenge.count({
      where: {
        email,
        createdAt: { gte: new Date(now.getTime() - input.requestWindowMs) },
      },
    });
    if (recentRequests >= input.maxRequests) return false;

    await tx.adminOtpChallenge.create({
      data: {
        id: input.id,
        email,
        authUid: input.authUid,
        codeHash: input.codeHash,
        expiresAt: input.expiresAt,
      },
    });
    return true;
  });
}

export async function recordIncorrectOtpAttempt(
  challengeId: string,
  maxAttempts: number,
  now: Date = new Date(),
): Promise<{ challengeRemoved: boolean }> {
  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<IncorrectOtpAttemptRow[]>`
      SELECT "attempts", "expiresAt"
      FROM "AdminOtpChallenge"
      WHERE "id" = ${challengeId}
      FOR UPDATE
    `;
    const current = rows[0];
    if (!current) return { challengeRemoved: true };

    const attempts = Math.max(0, Math.floor(current.attempts));
    if (
      asDate(current.expiresAt).getTime() <= now.getTime() ||
      attempts + 1 >= maxAttempts
    ) {
      await tx.adminOtpChallenge.delete({ where: { id: challengeId } });
      return { challengeRemoved: true };
    }

    await tx.adminOtpChallenge.update({
      where: { id: challengeId },
      data: { attempts: attempts + 1 },
    });
    return { challengeRemoved: false };
  });
}
