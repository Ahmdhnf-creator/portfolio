// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

import {
  ACCOUNT_LOCK_DURATION_MS,
  FAILED_LOGIN_LOCK_THRESHOLD,
  FAILED_LOGIN_NOTIFICATION_THRESHOLD,
  IP_RATE_LIMIT,
  IP_RATE_WINDOW_MS,
} from "@/lib/admin-login-rate-limit-policy";

let queryResult: unknown[] = [];
let updateCalled = false;
let updateData: Record<string, unknown> | null = null;
let updateManyData: Record<string, unknown> | null = null;
let findUniqueResult: unknown = null;

const transactionClient = {
  $executeRaw: async () => 0,
  $queryRaw: async () => queryResult,
  adminLoginState: {
    update: async (args: { data: Record<string, unknown> }) => {
      updateCalled = true;
      updateData = args.data;
      return null;
    },
  },
  adminLoginIpRateLimit: {
    update: async (args: { data: Record<string, unknown> }) => {
      updateCalled = true;
      updateData = args.data;
      return null;
    },
  },
};

mock.module("server-only", () => ({}));
mock.module("@/lib/db", () => ({
  prisma: {
    $transaction: async (
      callback: (client: typeof transactionClient) => unknown,
    ) => callback(transactionClient),
    adminLoginState: {
      findUnique: async () => findUniqueResult,
      updateMany: async (args: { data: Record<string, unknown> }) => {
        updateManyData = args.data;
        return { count: 1 };
      },
    },
  },
}));

const {
  checkAndRecordIpRateLimit,
  isAccountLocked,
  recordFailedLoginAttempt,
  recordLoginSuccess,
} = await import("@/lib/admin-login-rate-limit");

const NOW = new Date("2026-01-01T00:00:00.000Z");

beforeEach(() => {
  queryResult = [];
  updateCalled = false;
  updateData = null;
  updateManyData = null;
  findUniqueResult = null;
});

test("record failed login increments consecutive attempts", async () => {
  queryResult = [{ failedAttempts: 1, lockedUntil: null }];

  const result = await recordFailedLoginAttempt(" Admin@Example.Invalid ", NOW);

  expect(result.consecutiveFailures).toBe(2);
  expect(updateData).toMatchObject({
    failedAttempts: 2,
    lockedUntil: null,
  });
});

test("third consecutive failed login returns login-failed notification", async () => {
  queryResult = [
    {
      failedAttempts: FAILED_LOGIN_NOTIFICATION_THRESHOLD - 1,
      lockedUntil: null,
    },
  ];

  const result = await recordFailedLoginAttempt("admin@example.invalid", NOW);

  expect(result.sendLoginFailed).toBe(true);
  expect(result.sendAccountLock).toBe(false);
});

test("fifth consecutive failed login returns lock and fifteen-minute expiry", async () => {
  queryResult = [
    { failedAttempts: FAILED_LOGIN_LOCK_THRESHOLD - 1, lockedUntil: null },
  ];

  const result = await recordFailedLoginAttempt("admin@example.invalid", NOW);

  expect(result.sendAccountLock).toBe(true);
  expect(result.lockedUntil).toEqual(
    new Date(NOW.getTime() + ACCOUNT_LOCK_DURATION_MS),
  );
  expect(updateData).toMatchObject({
    failedAttempts: FAILED_LOGIN_LOCK_THRESHOLD,
    lockedUntil: new Date(NOW.getTime() + ACCOUNT_LOCK_DURATION_MS),
  });
});

test("active account lock returns without another attempt or extension", async () => {
  const lockedUntil = new Date(NOW.getTime() + 60_000);
  queryResult = [{ failedAttempts: FAILED_LOGIN_LOCK_THRESHOLD, lockedUntil }];

  const result = await recordFailedLoginAttempt("admin@example.invalid", NOW);

  expect(result.sendLoginFailed).toBe(false);
  expect(result.sendAccountLock).toBe(false);
  expect(updateCalled).toBe(false);
});

test("expired account lock starts a fresh consecutive count", async () => {
  queryResult = [
    {
      failedAttempts: FAILED_LOGIN_LOCK_THRESHOLD,
      lockedUntil: new Date(NOW.getTime() - 1),
    },
  ];

  const result = await recordFailedLoginAttempt("admin@example.invalid", NOW);

  expect(result.consecutiveFailures).toBe(1);
  expect(updateData).toMatchObject({ failedAttempts: 1, lockedUntil: null });
});

test("successful login resets failed attempts and lock", async () => {
  await recordLoginSuccess(" Admin@Example.Invalid ");

  expect(updateManyData).toMatchObject({
    failedAttempts: 0,
    lockedUntil: null,
  });
});

test("account is locked only while lockedUntil is in the future", async () => {
  findUniqueResult = { lockedUntil: new Date(NOW.getTime() + 1) };
  expect(await isAccountLocked("admin@example.invalid", NOW)).toBe(true);

  findUniqueResult = { lockedUntil: new Date(NOW.getTime() - 1) };
  expect(await isAccountLocked("admin@example.invalid", NOW)).toBe(false);
});

test("IP rate check allows fifth attempt and rejects sixth", async () => {
  queryResult = [{ windowStartedAt: NOW, attempts: IP_RATE_LIMIT - 1 }];
  expect(await checkAndRecordIpRateLimit("192.0.2.1", NOW)).toBe(true);

  queryResult = [{ windowStartedAt: NOW, attempts: IP_RATE_LIMIT }];
  expect(await checkAndRecordIpRateLimit("192.0.2.1", NOW)).toBe(false);
});

test("IP rate check advances fixed window", async () => {
  queryResult = [
    {
      windowStartedAt: new Date(NOW.getTime() - IP_RATE_WINDOW_MS),
      attempts: IP_RATE_LIMIT,
    },
  ];

  expect(await checkAndRecordIpRateLimit("192.0.2.1", NOW)).toBe(true);
  expect(updateData).toMatchObject({ windowStartedAt: NOW, attempts: 1 });
});
