// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let storedLanguage = "id";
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
      findUnique: async () => ({ language: storedLanguage }),
      update: async (args: { where: { id: string }; data: unknown }) => {
        updatedAdminId = args.where.id;
        updatedData = args.data;
        return null;
      },
    },
  },
}));

const { getAdminLanguage, saveAdminLanguage } =
  await import("@/lib/admin-language");

beforeEach(() => {
  storedLanguage = "id";
  updatedAdminId = "";
  updatedData = null;
  authorizationRejects = false;
});

test("getAdminLanguage returns saved admin id + en + safe en fallback", async () => {
  storedLanguage = "id";
  expect(await getAdminLanguage()).toBe("id");
  storedLanguage = "en";
  expect(await getAdminLanguage()).toBe("en");
  storedLanguage = "invalid";
  expect(await getAdminLanguage()).toBe("en");
});

test("saveAdminLanguage updates current admin + only id + en", async () => {
  await saveAdminLanguage("id");
  expect(updatedAdminId).toBe("admin-db-id");
  expect(updatedData).toEqual({ language: "id" });

  await saveAdminLanguage("en");
  expect(updatedData).toEqual({ language: "en" });

  let rejected = false;
  try {
    await saveAdminLanguage("other");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});

test("090 audit: get/saveAdminLanguage reject unauthorized without DB read/write", async () => {
  authorizationRejects = true;

  let rejected = false;
  try {
    await getAdminLanguage();
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);

  rejected = false;
  try {
    await saveAdminLanguage("id");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
  expect(updatedAdminId).toBe("");
  expect(updatedData).toBeNull();
});
