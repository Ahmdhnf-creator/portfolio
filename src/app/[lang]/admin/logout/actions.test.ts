// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, mock, test } from "bun:test";

let deletedCookies: string[] = [];
let revokedToken = "";
let authorizationChecked = false;
let redirectTarget = "";
let sessionToken = "session-token";
let revocationFails = false;
let revocationScope = "local";
let authorizationRejects = false;
let deactivatedDeviceInput: unknown = null;
let deactivatedOtherDeviceInput: unknown = null;
let deactivateDeviceResult = true;
let revalidatedPaths: unknown[] = [];

class RedirectSignal extends Error {
  constructor(readonly destination: string) {
    super("redirect");
  }
}

mock.module("server-only", () => ({}));
mock.module("next/cache", () => ({
  revalidatePath(...args: unknown[]) {
    revalidatedPaths.push(args);
  },
}));
mock.module("next/headers", () => ({
  cookies: async () => ({
    get(name: string) {
      if (name === "sb-admin-session" && sessionToken)
        return { value: sessionToken };
      return undefined;
    },
    delete(name: string) {
      deletedCookies.push(name);
    },
  }),
}));
mock.module("next/navigation", () => ({
  redirect(destination: string) {
    redirectTarget = destination;
    throw new RedirectSignal(destination);
  },
}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid: async () => "auth-id",
  requireAdmin: async (
    getAuthenticatedAdminUid: () => Promise<string | null>,
  ) => {
    const authUid = await getAuthenticatedAdminUid();
    if (!authUid) throw new Error("unauthenticated");
    if (authorizationRejects) throw new Error("unauthorized");
    authorizationChecked = true;
    return "admin-db-id";
  },
}));
mock.module("@/lib/device-tracking", () => ({
  deactivateDeviceLogin: async (adminId: string, sessionId: string | null) => {
    deactivatedDeviceInput = { adminId, sessionId };
    return deactivateDeviceResult;
  },
  deactivateOtherDeviceLogin: async (
    adminId: string,
    sessionId: string | null,
  ) => {
    deactivatedOtherDeviceInput = { adminId, sessionId };
  },
}));
mock.module("@/lib/supabase-session", () => ({
  ADMIN_SESSION_COOKIE: "sb-admin-session",
  revokeSupabaseSession: async (
    accessToken: string,
    scope: "local" | "others" = "local",
  ) => {
    revokedToken = accessToken;
    revocationScope = scope;
    if (revocationFails) return false;
    return true;
  },
}));
mock.module("@/lib/security-notifications", () => ({
  notifyLoginSuccess: async () => {
    throw new Error("no logout email");
  },
  notifyLoginFailed: async () => {
    throw new Error("no logout email");
  },
  notifyAccountLock: async () => {
    throw new Error("no logout email");
  },
  notifyLogout: async () => {
    throw new Error("no logout email");
  },
}));
mock.module("@/lib/db", () => ({ prisma: {} }));

const { logoutAdmin, logoutAdminDevice, logoutAdminOtherSessions } =
  await import("@/app/[lang]/admin/logout/actions");

function inMemoryJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString(
    "base64url",
  );
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.not-a-real-signature`;
}

function reset() {
  deletedCookies = [];
  revokedToken = "";
  authorizationChecked = false;
  redirectTarget = "";
  sessionToken = "session-token";
  revocationFails = false;
  revocationScope = "local";
  authorizationRejects = false;
  deactivatedDeviceInput = null;
  deactivatedOtherDeviceInput = null;
  deactivateDeviceResult = true;
  revalidatedPaths = [];
}

test("logout checks admin + revokes current session + clears cookies + no email + redirects", async () => {
  reset();
  let caught: unknown = null;
  try {
    await logoutAdmin("id");
  } catch (error) {
    caught = error;
  }

  expect(caught).toBeInstanceOf(RedirectSignal);
  expect(redirectTarget).toBe("/id/admin/login");
  expect(authorizationChecked).toBe(true);
  expect(revokedToken).toBe(sessionToken);
  expect(deletedCookies).toEqual([
    "sb-admin-session",
    "sb-admin-refresh-token",
    "sb-admin-pending-session",
    "sb-admin-remember-me",
    "sb-admin-remember-me-until",
  ]);
});

test("logout marks current verified session Device inactive", async () => {
  reset();
  sessionToken = inMemoryJwt({ session_id: "session-id" });
  let caught: unknown = null;
  try {
    await logoutAdmin("id");
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(RedirectSignal);
  expect(deactivatedDeviceInput).toEqual({
    adminId: "admin-db-id",
    sessionId: "session-id",
  });
});

test("logoutAdminDevice revokes only target session for current admin", async () => {
  reset();
  sessionToken = inMemoryJwt({ session_id: "current-session-id" });

  expect(await logoutAdminDevice(" target-session-id ")).toEqual({ ok: true });
  expect(authorizationChecked).toBe(true);
  expect(deactivatedDeviceInput).toEqual({
    adminId: "admin-db-id",
    sessionId: "target-session-id",
  });
  expect(revalidatedPaths).toContainEqual(["/[lang]/admin/profile", "page"]);
  expect(revalidatedPaths).toContainEqual(["/[lang]/admin", "page"]);
  expect(revokedToken).toBe("");
  expect(revocationScope).toBe("local");
  expect(deletedCookies).toEqual([]);
  expect(redirectTarget).toBe("");
});

test("logoutAdminDevice rejects blank + unauthorized + not found", async () => {
  reset();
  expect(await logoutAdminDevice(" ")).toEqual({ ok: false });
  expect(authorizationChecked).toBe(false);

  reset();
  authorizationRejects = true;
  expect(await logoutAdminDevice("target-session-id")).toEqual({ ok: false });

  reset();
  deactivateDeviceResult = false;
  expect(await logoutAdminDevice("target-session-id")).toEqual({ ok: false });
});

test("logoutAdminOtherSessions revokes + deactivates others + keeps current session", async () => {
  reset();
  sessionToken = inMemoryJwt({ session_id: "current-session-id" });

  expect(await logoutAdminOtherSessions()).toEqual({ ok: true });
  expect(authorizationChecked).toBe(true);
  expect(revokedToken).toBe(sessionToken);
  expect(revocationScope).toBe("others");
  expect(deactivatedOtherDeviceInput).toEqual({
    adminId: "admin-db-id",
    sessionId: "current-session-id",
  });
  expect(deletedCookies).toEqual([]);
  expect(redirectTarget).toBe("");
});

test("logoutAdminOtherSessions rejects unauthorized + missing session + remote failure", async () => {
  reset();
  sessionToken = inMemoryJwt({ session_id: "current-session-id" });
  authorizationRejects = true;
  expect(await logoutAdminOtherSessions()).toEqual({ ok: false });
  expect(revokedToken).toBe("");

  reset();
  sessionToken = inMemoryJwt({ other: "claim" });
  expect(await logoutAdminOtherSessions()).toEqual({ ok: false });
  expect(revokedToken).toBe("");

  reset();
  sessionToken = inMemoryJwt({ session_id: "current-session-id" });
  revocationFails = true;
  expect(await logoutAdminOtherSessions()).toEqual({ ok: false });
  expect(deactivatedOtherDeviceInput).toBeNull();

  reset();
  sessionToken = "";
  expect(await logoutAdminOtherSessions()).toEqual({ ok: false });
});

test("logout clears local session even when remote revocation fails + no raw error", async () => {
  reset();
  revocationFails = true;
  let caught: unknown = null;
  try {
    await logoutAdmin("en");
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(RedirectSignal);
  expect(redirectTarget).toBe("/en/admin/login");
  expect(deletedCookies).toContain("sb-admin-session");
  expect(deletedCookies).toContain("sb-admin-refresh-token");
  expect(revokedToken).toBe(sessionToken);
});
