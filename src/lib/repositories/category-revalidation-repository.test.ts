// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let dbRejects = false;
let revalidateCategoryCalls = 0;

const getAuthenticatedAdminUid = async () => "auth-id";

mock.module("server-only", () => ({}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid,
  requireAdmin: async () => {
    if (authorizationRejects) throw new Error("unauthorized");
    return "admin-db-id";
  },
}));
mock.module("@/lib/db", () => ({
  prisma: {
    category: {
      create: async (args: { data: { name: string } }) => {
        if (dbRejects) throw new Error("db detail");
        return { id: "category-id", name: args.data.name };
      },
      findUnique: async () => ({ id: "category-id", name: "Category" }),
      update: async (args: { data: { name: string } }) => {
        if (dbRejects) throw new Error("db detail");
        return { id: "category-id", name: args.data.name };
      },
      delete: async () => {
        if (dbRejects) throw new Error("db detail");
        return { id: "category-id", name: "Category" };
      },
    },
  },
}));
mock.module("@/lib/revalidation", () => ({
  CATEGORY_CACHE_TAG: "category-tree",
  revalidatePublicCategories: () => {
    revalidateCategoryCalls++;
  },
}));
mock.module("next/cache", () => ({
  cacheTag: () => {},
  revalidatePath: () => {},
  revalidateTag: () => {},
}));

const { createCategory, updateCategory, deleteCategory } =
  await import("@/lib/repositories/category-repository");

beforeEach(() => {
  authorizationRejects = false;
  dbRejects = false;
  revalidateCategoryCalls = 0;
});

test("category mutations revalidate public categories+projects only after success; failure does not", async () => {
  await createCategory("Category", { getAuthenticatedAdminUid });
  expect(revalidateCategoryCalls).toBe(1);

  revalidateCategoryCalls = 0;
  await updateCategory("category-id", "Renamed", { getAuthenticatedAdminUid });
  expect(revalidateCategoryCalls).toBe(1);

  revalidateCategoryCalls = 0;
  await deleteCategory("category-id", { getAuthenticatedAdminUid });
  expect(revalidateCategoryCalls).toBe(1);

  revalidateCategoryCalls = 0;
  dbRejects = true;
  await expect(
    createCategory("Category", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateCategoryCalls).toBe(0);

  dbRejects = false;
  authorizationRejects = true;
  await expect(
    createCategory("Category", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateCategoryCalls).toBe(0);
});
