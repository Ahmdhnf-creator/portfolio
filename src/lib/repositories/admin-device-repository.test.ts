// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let sessionToken = "session-token";
let authorizationRejects = false;
let findManyArgs: unknown = null;

const lastLoginAt = new Date("2026-12-12T00:00:00.000Z");

mock.module("server-only", () => ({}));
mock.module("next/headers", () => ({
  cookies: async () => ({
    get(name: string) {
      if (name === "sb-admin-session" && sessionToken)
        return { value: sessionToken };
      return undefined;
    },
  }),
}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid: async () => "auth-id",
  requireAdmin: async () => {
    if (authorizationRejects) throw new Error("unauthorized");
    return "admin-db-id";
  },
}));
mock.module("@/lib/db", () => ({
  prisma: {
    device: {
      findMany: async (args: unknown) => {
        findManyArgs = args;
        return [
          {
            id: "current-id",
            name: "Chrome on Windows",
            browser: "Chrome",
            os: "Windows",
            ip: "192.0.2.1",
            location: null,
            lastLoginAt,
            isActive: true,
            sessionId: "session-id",
            adminId: "admin-db-id",
          },
        ];
      },
    },
  },
}));

const { listAdminDeviceSessions } =
  await import("@/lib/repositories/admin-device-repository");

function inMemoryJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString(
    "base64url",
  );
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.not-a-real-signature`;
}

beforeEach(() => {
  sessionToken = inMemoryJwt({ session_id: "session-id" });
  authorizationRejects = false;
  findManyArgs = null;
});

test("listAdminDeviceSessions returns server session id + safe fields + current + scope + ordering", async () => {
  const devices = await listAdminDeviceSessions();

  expect(devices).toEqual([
    {
      id: "current-id",
      name: "Chrome on Windows",
      browser: "Chrome",
      os: "Windows",
      ip: "192.0.2.1",
      location: null,
      lastLoginAt,
      isActive: true,
      sessionId: "session-id",
      isCurrent: true,
    },
  ]);
  expect(findManyArgs).toMatchObject({
    where: { adminId: "admin-db-id" },
    orderBy: { lastLoginAt: "desc" },
    select: {
      id: true,
      name: true,
      browser: true,
      os: true,
      ip: true,
      location: true,
      lastLoginAt: true,
      isActive: true,
      sessionId: true,
    },
  });
});

test("listAdminDeviceSessions rejects unauthorized + no session + no current injection", async () => {
  sessionToken = inMemoryJwt({});
  expect((await listAdminDeviceSessions()).every((d) => !d.isCurrent)).toBe(
    true,
  );

  sessionToken = "";
  expect(await listAdminDeviceSessions()).toEqual(
    expect.any(Array), // no client session + no test value output.
  );

  authorizationRejects = true;
  let rejected = false;
  try {
    await listAdminDeviceSessions();
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});
