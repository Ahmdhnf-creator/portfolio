// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let sessionRevoked = false;
let checkedSessionId: string | null = null;
let sessionToken = "";
let requestHeaders = new Headers();

function inMemoryJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString(
    "base64url",
  );
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.not-a-real-signature`;
}

mock.module("server-only", () => ({}));
mock.module("next/headers", () => ({
  headers: async () => requestHeaders,
  cookies: async () => ({
    get(name: string) {
      if (name === "sb-admin-session" && sessionToken) {
        return { value: sessionToken };
      }
      return undefined;
    },
  }),
}));
mock.module("@/lib/db", () => ({
  prisma: {
    admin: { findUnique: async () => ({ id: "admin-id" }) },
    device: {
      findUnique: async (args: { where: { sessionId: string } }) => {
        checkedSessionId = args.where.sessionId;
        return sessionRevoked ? { isActive: false } : null;
      },
    },
  },
}));
const { getAuthenticatedAdminUid } = await import("@/lib/admin-authorization");

beforeEach(() => {
  sessionRevoked = false;
  checkedSessionId = null;
  sessionToken = "";
  requestHeaders = new Headers();
});

test("getAuthenticatedAdminUid rejects explicitly inactive session", async () => {
  sessionRevoked = true;
  sessionToken = inMemoryJwt({ session_id: "session-id" });
  requestHeaders.set("x-auth-uid", "injected-auth-id");

  expect(await getAuthenticatedAdminUid()).toBeNull();
  expect(checkedSessionId).toBe("session-id");
});

test("getAuthenticatedAdminUid accepts verified session when not revoked", async () => {
  sessionRevoked = false;
  sessionToken = inMemoryJwt({ session_id: "session-id" });
  requestHeaders.set("x-auth-uid", "injected-auth-id");

  expect(await getAuthenticatedAdminUid()).toBe("injected-auth-id");
  expect(checkedSessionId).toBe("session-id");
});
