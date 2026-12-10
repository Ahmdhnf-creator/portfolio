// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let recentRequests = 0;
let createdData: Record<string, unknown> | null = null;
let createCalled = false;
let executedSql: string[] = [];
let queryResult: unknown[] = [];
let updateData: Record<string, unknown> | null = null;
let updateCalled = false;
let deleteCalled = false;

const transactionClient = {
  $executeRaw: async (
    query: string[] | { strings?: string[]; sql?: string; text?: string },
  ) => {
    if (Array.isArray(query)) {
      executedSql.push(query.join(""));
    } else {
      executedSql.push(
        query.text ?? query.sql ?? query.strings?.join("") ?? "",
      );
    }
    return 0;
  },
  $queryRaw: async () => queryResult,
  adminOtpChallenge: {
    count: async () => recentRequests,
    create: async (args: { data: Record<string, unknown> }) => {
      createCalled = true;
      createdData = args.data;
      return { id: String(args.data.id ?? "challenge") };
    },
    update: async (args: { data: Record<string, unknown> }) => {
      updateCalled = true;
      updateData = args.data;
      return null;
    },
    delete: async () => {
      deleteCalled = true;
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
  },
}));

const { createAdminOtpChallenge, recordIncorrectOtpAttempt } =
  await import("@/lib/admin-otp-challenge");

const NOW = new Date("2026-01-01T00:00:00.000Z");

beforeEach(() => {
  recentRequests = 0;
  createdData = null;
  createCalled = false;
  executedSql = [];
  queryResult = [];
  updateData = null;
  updateCalled = false;
  deleteCalled = false;
});

test("OTP request check + insertion serialize per email inside transaction", async () => {
  const created = await createAdminOtpChallenge({
    id: "challenge-id",
    email: "admin@example.invalid",
    authUid: "auth-id",
    codeHash: "code-hash",
    expiresAt: new Date(NOW.getTime() + 120_000),
    maxRequests: 3,
    requestWindowMs: 600_000,
    now: NOW,
  });

  expect(created).toBe(true);
  expect(executedSql[0]).toContain("pg_advisory_xact_lock");
  expect(createdData).toMatchObject({
    id: "challenge-id",
    email: "admin@example.invalid",
    authUid: "auth-id",
    codeHash: "code-hash",
  });
});

test("OTP request check + insertion rechecks max requests inside lock", async () => {
  recentRequests = 3;

  const created = await createAdminOtpChallenge({
    id: "challenge-id",
    email: "admin@example.invalid",
    authUid: "auth-id",
    codeHash: "code-hash",
    expiresAt: new Date(NOW.getTime() + 120_000),
    maxRequests: 3,
    requestWindowMs: 600_000,
    now: NOW,
  });

  expect(created).toBe(false);
  expect(createCalled).toBe(false);
});

test("incorrect OTP increments actual locked attempts", async () => {
  queryResult = [{ attempts: 3, expiresAt: new Date(NOW.getTime() + 60_000) }];

  const result = await recordIncorrectOtpAttempt("challenge-id", 5, NOW);

  expect(result).toEqual({ challengeRemoved: false });
  expect(updateCalled).toBe(true);
  expect(updateData).toEqual({ attempts: 4 });
  expect(deleteCalled).toBe(false);
});

test("incorrect OTP deletes challenge when max attempts reached", async () => {
  queryResult = [{ attempts: 4, expiresAt: new Date(NOW.getTime() + 60_000) }];

  const result = await recordIncorrectOtpAttempt("challenge-id", 5, NOW);

  expect(result).toEqual({ challengeRemoved: true });
  expect(updateCalled).toBe(false);
  expect(deleteCalled).toBe(true);
});

test("incorrect OTP rechecks expiry under lock", async () => {
  queryResult = [{ attempts: 0, expiresAt: new Date(NOW.getTime() - 1) }];

  const result = await recordIncorrectOtpAttempt("challenge-id", 5, NOW);

  expect(result).toEqual({ challengeRemoved: true });
  expect(updateCalled).toBe(false);
  expect(deleteCalled).toBe(true);
});
