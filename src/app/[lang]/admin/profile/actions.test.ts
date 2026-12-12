// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let updatedAdminId = "";
let updatedData: unknown = null;
let revalidatedPaths: unknown[] = [];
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
      update: async (args: { where: { id: string }; data: unknown }) => {
        updatedAdminId = args.where.id;
        updatedData = args.data;
        return null;
      },
    },
  },
}));
mock.module("next/cache", () => ({
  revalidatePath(...args: unknown[]) {
    revalidatedPaths.push(args);
  },
}));

const { updateAdminName } = await import("@/app/[lang]/admin/profile/actions");

beforeEach(() => {
  updatedAdminId = "";
  updatedData = null;
  revalidatedPaths = [];
  authorizationRejects = false;
});

test("updateAdminName persists trimmed name for verified current admin + revalidates", async () => {
  const data = new FormData();
  data.set("name", "  Admin name  ");
  data.set("adminId", "client-admin-id");
  data.set("authUid", "client-auth-id");
  data.set("role", "admin");
  data.set("session", "client-session");
  data.set("token", "client-token");
  data.set("isAdmin", "true");
  data.set("email", "client@example.invalid");
  data.set("photo", "client-photo");

  await updateAdminName(data);

  expect(updatedAdminId).toBe("admin-db-id");
  expect(updatedData).toEqual({ name: "Admin name" });
  expect(JSON.stringify(updatedData)).not.toContain("client-admin-id");
  expect(JSON.stringify(updatedData)).not.toContain("client-auth-id");
  expect(JSON.stringify(updatedData)).not.toContain("client-token");
  expect(revalidatedPaths).toContainEqual(["/[lang]/admin/profile", "page"]);
  expect(revalidatedPaths).toContainEqual(["/[lang]/admin", "page"]);
});

test("updateAdminName rejects blank + malformed + unauthorized", async () => {
  for (const value of ["", "   ", null]) {
    const data = new FormData();
    if (value !== null) data.set("name", value);
    let rejected = false;
    try {
      await updateAdminName(data);
    } catch {
      rejected = true;
    }
    expect(rejected).toBe(true);
  }

  authorizationRejects = true;
  const data = new FormData();
  data.set("name", "Admin name");
  let rejected = false;
  try {
    await updateAdminName(data);
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});
