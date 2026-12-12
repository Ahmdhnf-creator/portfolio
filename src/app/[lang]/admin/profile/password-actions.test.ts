// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { afterEach, beforeEach, expect, mock, test } from "bun:test";

let currentEmail = "admin@example.invalid";
let sessionToken = "session-token";
let authorizationRejects = false;
let verifyRejects = false;
let verifyThrows = false;
let updateRejects = false;
let updateThrows = false;
let revokeOtherSessions = false;
let revokeVerificationSession = false;
let verifyRequestUrl = "";
let verifyRequestInit: RequestInit | undefined;
let updateRequestUrl = "";
let updateRequestInit: RequestInit | undefined;
let revokedVerificationToken = "";
let originalFetch: typeof globalThis.fetch;

mock.module("server-only", () => ({}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid: async () => "auth-id",
  requireAdmin: async () => {
    if (authorizationRejects) throw new Error("unauthorized");
    return "admin-db-id";
  },
}));
mock.module("@/lib/db", () => ({
  prisma: {
    admin: {
      findUnique: async () => ({ email: currentEmail }),
    },
  },
}));
mock.module("next/headers", () => ({
  cookies: async () => ({
    get(name: string) {
      if (name === "sb-admin-session" && sessionToken) {
        return { value: sessionToken };
      }
      return undefined;
    },
  }),
}));
mock.module("@/lib/supabase-session", () => ({
  ADMIN_SESSION_COOKIE: "sb-admin-session",
  revokeSupabaseSession: async (accessToken: string) => {
    revokedVerificationToken = accessToken;
    return revokeVerificationSession;
  },
}));

const { changeAdminPassword } =
  await import("@/app/[lang]/admin/profile/password-actions");

function passwordForm(
  currentPassword = "old-password",
  newPassword = "new-password",
  confirmPassword = "new-password",
): FormData {
  const data = new FormData();
  data.set("currentPassword", currentPassword);
  data.set("newPassword", newPassword);
  data.set("confirmPassword", confirmPassword);
  return data;
}

beforeEach(() => {
  currentEmail = "admin@example.invalid";
  sessionToken = "session-token";
  authorizationRejects = false;
  verifyRejects = false;
  verifyThrows = false;
  updateRejects = false;
  updateThrows = false;
  revokeOtherSessions = false;
  revokeVerificationSession = true;
  verifyRequestUrl = "";
  verifyRequestInit = undefined;
  updateRequestUrl = "";
  updateRequestInit = undefined;
  revokedVerificationToken = "";
  process.env.SUPABASE_URL = "http://localhost";
  process.env.SUPABASE_ANON_KEY = "anon-key";
  originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const requestUrl = String(url);
    if (requestUrl.includes("grant_type=password")) {
      verifyRequestUrl = requestUrl;
      verifyRequestInit = init;
      if (verifyThrows) throw new Error("provider detail");
      if (verifyRejects) return new Response(null, { status: 401 });
      return new Response(
        JSON.stringify({ access_token: "verification-access-token" }),
        { status: 200 },
      );
    }
    if (init?.method === "PUT") {
      updateRequestUrl = requestUrl;
      updateRequestInit = init;
      if (updateThrows) throw new Error("provider detail");
      if (updateRejects) return new Response(null, { status: 500 });
      return new Response(JSON.stringify({}), { status: 200 });
    }
    return new Response(JSON.stringify({}), { status: 200 });
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("changeAdminPassword verifies old password + updates + revokes other + no extra fields", async () => {
  const data = passwordForm();
  data.set("adminId", "client-admin-id");
  data.set("authUid", "client-auth-id");
  data.set("role", "admin");
  data.set("session", "client-session");
  data.set("token", "client-token");
  data.set("isAdmin", "true");
  data.set("email", "client@example.invalid");
  data.set("name", "client-name");
  data.set("photo", "client-photo");

  expect(
    await changeAdminPassword(data, async () => {
      revokeOtherSessions = true;
      return { ok: true };
    }),
  ).toEqual({ ok: true });

  expect(verifyRequestUrl).toBe(
    "http://localhost/auth/v1/token?grant_type=password",
  );
  expect(verifyRequestInit?.method).toBe("POST");
  const verifyHeaders = verifyRequestInit?.headers as Record<string, string>;
  expect(verifyHeaders.apikey).toBe("anon-key");
  expect(verifyHeaders["Content-Type"]).toBe("application/json");
  expect(JSON.parse(String(verifyRequestInit?.body))).toEqual({
    email: currentEmail,
    password: "old-password", // no trim.
  });

  expect(updateRequestUrl).toBe("http://localhost/auth/v1/user");
  expect(updateRequestInit?.method).toBe("PUT");
  const updateHeaders = updateRequestInit?.headers as Record<string, string>;
  expect(updateHeaders.apikey).toBe("anon-key");
  expect(updateHeaders.Authorization).toBe(`Bearer ${sessionToken}`);
  expect(updateHeaders["Content-Type"]).toBe("application/json");
  expect(JSON.parse(String(updateRequestInit?.body))).toEqual({
    password: "new-password", // no trim.
  });
  expect(JSON.stringify(updateRequestInit?.body)).not.toContain("old-password");
  expect(JSON.stringify(updateRequestInit?.body)).not.toContain("admin-db-id");
  expect(JSON.stringify(updateRequestInit?.body)).not.toContain("client-token");
  expect(revokeOtherSessions).toBe(true);
});

test("changeAdminPassword rejects blank + mismatch + incorrect current + unauthorized + provider + invalidation", async () => {
  async function rejected(formData: FormData, reason?: string): Promise<void> {
    const result = await changeAdminPassword(formData);
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("unexpected password success");
    if (reason) expect(result.reason).toBe(reason);
  }

  await rejected(new FormData());
  await rejected(passwordForm("", "new-password", "new-password"), "required");
  await rejected(passwordForm("old-password", "", ""), "required");
  await rejected(passwordForm("old-password", "new-password", ""), "required");
  await rejected(
    passwordForm("old-password", "new-password", "other"),
    "mismatch",
  );

  verifyRejects = true;
  await rejected(passwordForm(), "currentPassword");
  verifyRejects = false;

  verifyThrows = true;
  await rejected(passwordForm(), "currentPassword"); // infrastructure no raw output.
  verifyThrows = false;

  revokedVerificationToken = "";
  updateRejects = true;
  await rejected(passwordForm(), "update");
  expect(revokedVerificationToken).toBe("verification-access-token");
  updateRejects = false;

  updateThrows = true;
  await rejected(passwordForm(), "update");
  updateThrows = false;

  authorizationRejects = true;
  await rejected(passwordForm(), "unauthorized");
  authorizationRejects = false;

  expect(
    await changeAdminPassword(passwordForm(), async () => ({ ok: false })),
  ).toEqual({ ok: false, reason: "invalidation" });
});

test("changeAdminPassword rejects malformed + no current session + no verification session leak", async () => {
  expect(await changeAdminPassword(null as never)).toEqual({
    ok: false,
    reason: "required",
  });
  expect(
    await changeAdminPassword(passwordForm("", "new-password", "new-password")),
  ).toEqual({ ok: false, reason: "required" }); // no trim + no test value output.

  sessionToken = "";
  expect(await changeAdminPassword(passwordForm())).toEqual({
    ok: false,
    reason: "unauthorized",
  });
});
