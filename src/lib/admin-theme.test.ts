// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let storedTheme = "dark";
let updatedAdminId = "";
let updatedData: unknown = null;
let authorizationRejects = false;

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
      findUnique: async () => ({ theme: storedTheme }),
      update: async (args: { where: { id: string }; data: unknown }) => {
        updatedAdminId = args.where.id;
        updatedData = args.data;
        return null;
      },
    },
  },
}));

const { getAdminTheme, saveAdminTheme } = await import("@/lib/admin-theme");

beforeEach(() => {
  storedTheme = "dark";
  updatedAdminId = "";
  updatedData = null;
  authorizationRejects = false;
});

test("getAdminTheme returns saved admin light + dark + safe light fallback", async () => {
  storedTheme = "light";
  expect(await getAdminTheme()).toBe("light");
  storedTheme = "dark";
  expect(await getAdminTheme()).toBe("dark");
  storedTheme = "invalid";
  expect(await getAdminTheme()).toBe("light");
});

test("saveAdminTheme updates current admin + only light + dark", async () => {
  await saveAdminTheme("light");
  expect(updatedAdminId).toBe("admin-db-id");
  expect(updatedData).toEqual({ theme: "light" });

  await saveAdminTheme("dark");
  expect(updatedData).toEqual({ theme: "dark" });

  let rejected = false;
  try {
    await saveAdminTheme("system");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});

test("090 audit: get/saveAdminTheme reject unauthorized without DB read/write", async () => {
  authorizationRejects = true;

  let rejected = false;
  try {
    await getAdminTheme();
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);

  rejected = false;
  try {
    await saveAdminTheme("dark");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
  expect(updatedAdminId).toBe("");
  expect(updatedData).toBeNull();
});
