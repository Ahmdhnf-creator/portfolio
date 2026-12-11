// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, mock, test } from "bun:test";

let deletedCookies: string[] = [];
let revokedToken = "";
let authorizationChecked = false;
let redirectTarget = "";
let sessionToken = "session-token";
let revocationFails = false;

class RedirectSignal extends Error {
  constructor(readonly destination: string) {
    super("redirect");
  }
}

mock.module("server-only", () => ({}));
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
    authorizationChecked = true;
  },
}));
mock.module("@/lib/supabase-session", () => ({
  ADMIN_SESSION_COOKIE: "sb-admin-session",
  revokeSupabaseSession: async (accessToken: string) => {
    revokedToken = accessToken;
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

const { logoutAdmin } = await import("@/app/[lang]/admin/logout/actions");

function reset() {
  deletedCookies = [];
  revokedToken = "";
  authorizationChecked = false;
  redirectTarget = "";
  sessionToken = "session-token";
  revocationFails = false;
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
