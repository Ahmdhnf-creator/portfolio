// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { afterEach, beforeEach, expect, mock, test } from "bun:test";

let currentEmail = "admin@example.invalid";
let currentAuthUid = "auth-id";
let currentName = "Admin name";
let duplicateAdmin = false;
let updatedAdminId = "";
let updatedData: unknown = null;
let revokedOtherSessions = false;
let authorizationRejects = false;
let supabaseUser: unknown = null;
let providerRejects = false;
let providerThrows = false;
let putRequestUrl = "";
let putRequestInit: RequestInit | undefined;
let getRequestUrl = "";
let getRequestInit: RequestInit | undefined;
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
      findUnique: async (args: { where: Record<string, string> }) => {
        if (args.where.id === "admin-db-id") {
          return {
            authUid: currentAuthUid,
            email: currentEmail,
            name: currentName,
          };
        }
        if (args.where.email) return duplicateAdmin ? { id: "other" } : null;
        return null;
      },
      update: async (args: { where: { id: string }; data: unknown }) => {
        updatedAdminId = args.where.id;
        updatedData = args.data;
        return null;
      },
    },
  },
}));
mock.module("next/headers", () => ({
  cookies: async () => ({
    get(name: string) {
      if (name === "sb-admin-session") return { value: "session-token" };
      return undefined;
    },
  }),
}));
const { requestAdminEmailChange, syncAdminEmailFromSupabase } =
  await import("@/app/[lang]/admin/profile/email-actions");

beforeEach(() => {
  currentEmail = "admin@example.invalid";
  currentAuthUid = "auth-id";
  currentName = "Admin name";
  duplicateAdmin = false;
  updatedAdminId = "";
  updatedData = null;
  revokedOtherSessions = false;
  authorizationRejects = false;
  supabaseUser = null;
  providerRejects = false;
  providerThrows = false;
  putRequestUrl = "";
  putRequestInit = undefined;
  getRequestUrl = "";
  getRequestInit = undefined;
  process.env.SUPABASE_URL = "http://localhost";
  process.env.SUPABASE_ANON_KEY = "anon-key";
  process.env.SITE_URL = "http://localhost:3001";
  originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const requestUrl = String(url);
    if (init?.method === "PUT") {
      putRequestUrl = requestUrl;
      putRequestInit = init;
    } else {
      getRequestUrl = requestUrl;
      getRequestInit = init;
    }
    if (providerThrows) throw new Error("provider detail");
    if (providerRejects) return new Response(null, { status: 500 });
    return new Response(JSON.stringify(supabaseUser ?? {}), { status: 200 });
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("requestAdminEmailChange verifies + sends Supabase verification + only email change + rejects invalid", async () => {
  const data = new FormData();
  data.set("email", " NEW@EXAMPLE.INVALID ");
  data.set("adminId", "client-admin-id");
  data.set("authUid", "client-auth-id");
  data.set("role", "admin");
  data.set("session", "client-session");
  data.set("token", "client-token");
  data.set("isAdmin", "true");
  data.set("name", "client-name");
  data.set("photo", "client-photo");

  expect(await requestAdminEmailChange(data, "id")).toEqual({
    ok: true,
    verificationSent: true,
  });
  expect(putRequestUrl).toContain("http://localhost/auth/v1/user");
  expect(putRequestUrl).toContain("redirect_to=");
  expect(decodeURIComponent(putRequestUrl)).toContain("/id/admin/profile");
  expect(putRequestInit?.method).toBe("PUT");
  const headers = putRequestInit?.headers as Record<string, string>;
  expect(headers.apikey).toBe("anon-key");
  expect(headers.Authorization).toBe("Bearer session-token");
  expect(headers["Content-Type"]).toBe("application/json");
  expect(JSON.parse(String(putRequestInit?.body))).toEqual({
    email: "new@example.invalid",
  });
  expect(updatedAdminId).toBe(""); // verification not yet complete.
  expect(revokedOtherSessions).toBe(false);

  for (const value of ["", "   ", "not-email", null]) {
    const invalid = new FormData();
    if (value !== null) invalid.set("email", value);
    expect(await requestAdminEmailChange(invalid, "id")).toEqual({ ok: false });
  }
  expect(await requestAdminEmailChange(data, "id")).toEqual({
    ok: true,
    verificationSent: true,
  });

  const same = new FormData();
  same.set("email", currentEmail);
  expect(await requestAdminEmailChange(same, "id")).toEqual({
    ok: true,
    verificationSent: false,
  });
});

test("requestAdminEmailChange rejects duplicate + unauthorized + provider failure + missing session", async () => {
  const data = new FormData();
  data.set("email", "new@example.invalid");

  duplicateAdmin = true;
  expect(await requestAdminEmailChange(data, "id")).toEqual({ ok: false });
  duplicateAdmin = false;

  authorizationRejects = true;
  expect(await requestAdminEmailChange(data, "id")).toEqual({ ok: false });
  authorizationRejects = false;

  providerRejects = true;
  expect(await requestAdminEmailChange(data, "id")).toEqual({ ok: false });
  providerRejects = false;

  providerThrows = true;
  expect(await requestAdminEmailChange(data, "id")).toEqual({ ok: false });
});

test("syncAdminEmailFromSupabase updates verified changed email + revokes other sessions", async () => {
  supabaseUser = { id: "auth-id", email: " NEW@EXAMPLE.INVALID " };

  expect(
    await syncAdminEmailFromSupabase(async () => {
      revokedOtherSessions = true;
      return { ok: true };
    }),
  ).toEqual({ ok: true });
  expect(getRequestUrl).toBe("http://localhost/auth/v1/user");
  const headers = getRequestInit?.headers as Record<string, string>;
  expect(headers.apikey).toBe("anon-key");
  expect(headers.Authorization).toBe("Bearer session-token");
  expect(updatedAdminId).toBe("admin-db-id");
  expect(updatedData).toEqual({ email: "new@example.invalid" });
  expect(Object.keys(updatedData as object)).toEqual(["email"]);
  expect(revokedOtherSessions).toBe(true);
});

test("syncAdminEmailFromSupabase no change + rejects wrong identity + invalid email + duplicate + provider failure", async () => {
  supabaseUser = { id: "auth-id", email: currentEmail };
  expect(await syncAdminEmailFromSupabase()).toEqual({ ok: true });
  expect(updatedAdminId).toBe("");
  expect(revokedOtherSessions).toBe(false);

  supabaseUser = { id: "other-auth-id", email: "new@example.invalid" };
  expect(await syncAdminEmailFromSupabase()).toEqual({ ok: false });

  supabaseUser = { id: "auth-id", email: "not-email" };
  expect(await syncAdminEmailFromSupabase()).toEqual({ ok: false });

  supabaseUser = { id: "auth-id", email: "new@example.invalid" };
  duplicateAdmin = true;
  expect(await syncAdminEmailFromSupabase()).toEqual({ ok: false });
  duplicateAdmin = false;

  providerRejects = true;
  expect(await syncAdminEmailFromSupabase()).toEqual({ ok: false });
  providerRejects = false;

  providerThrows = true;
  expect(await syncAdminEmailFromSupabase()).toEqual({ ok: false });
});
