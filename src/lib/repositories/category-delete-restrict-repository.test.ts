// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let categoryFixture: {
  id: string;
  subCategories: unknown[];
  projects: unknown[];
} | null = null;
let subCategoryFixture: { id: string } | null = null;
let subCategoryUsedByProject = false;
let revalidateCalls = 0;
let projectMutationCalls = 0;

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
      findUnique: async () => categoryFixture,
      delete: async () => {
        // Simulate PostgreSQL `Restrict` FK (task 010).
        if (
          categoryFixture &&
          (categoryFixture.subCategories.length > 0 ||
            categoryFixture.projects.length > 0)
        ) {
          throw new Error("Foreign key constraint violated (Restrict)");
        }
        return categoryFixture;
      },
    },
    subCategory: {
      findUnique: async () => subCategoryFixture,
      delete: async () => {
        if (subCategoryUsedByProject) {
          throw new Error("Foreign key constraint violated (Restrict)");
        }
        return subCategoryFixture;
      },
    },
    project: {
      delete: async () => {
        projectMutationCalls++;
        return {};
      },
      update: async () => {
        projectMutationCalls++;
        return {};
      },
      updateMany: async () => {
        projectMutationCalls++;
        return {};
      },
    },
  },
}));
mock.module("@/lib/revalidation", () => ({
  CATEGORY_CACHE_TAG: "category-tree",
  revalidatePublicCategories: () => {
    revalidateCalls++;
  },
}));
mock.module("next/cache", () => ({
  cacheTag: () => {},
  revalidatePath: () => {},
  revalidateTag: () => {},
}));

const { deleteCategory } =
  await import("@/lib/repositories/category-repository");
const { deleteSubCategory } =
  await import("@/lib/repositories/subcategory-repository");

beforeEach(() => {
  authorizationRejects = false;
  categoryFixture = null;
  subCategoryFixture = null;
  subCategoryUsedByProject = false;
  revalidateCalls = 0;
  projectMutationCalls = 0;
});

test("task010: category with subcategories cannot be deleted (Restrict) — no auto-move/delete of projects, no revalidate", async () => {
  categoryFixture = {
    id: "category-id",
    subCategories: [{ id: "sub-id" }],
    projects: [],
  };
  await expect(
    deleteCategory("category-id", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateCalls).toBe(0);
  expect(projectMutationCalls).toBe(0);
});

test("task010: category used directly by projects cannot be deleted (Restrict) — projects untouched, no revalidate", async () => {
  categoryFixture = {
    id: "category-id",
    subCategories: [],
    projects: [{ id: "project-id" }],
  };
  await expect(
    deleteCategory("category-id", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateCalls).toBe(0);
  expect(projectMutationCalls).toBe(0);
});

test("task010: empty category deletes + revalidates public filter sync", async () => {
  categoryFixture = { id: "category-id", subCategories: [], projects: [] };
  const deleted = await deleteCategory("category-id", {
    getAuthenticatedAdminUid,
  });
  expect(deleted.id).toBe("category-id");
  expect(revalidateCalls).toBe(1);
});

test("task010: subcategory used by project cannot be deleted (Restrict) — no SetNull/auto-move, no revalidate", async () => {
  subCategoryFixture = { id: "sub-id" };
  subCategoryUsedByProject = true;
  await expect(
    deleteSubCategory("sub-id", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateCalls).toBe(0);
  expect(projectMutationCalls).toBe(0);
});

test("task010: unused subcategory deletes + revalidates; missing category rejects without revalidate", async () => {
  subCategoryFixture = { id: "sub-id" };
  subCategoryUsedByProject = false;
  const deleted = await deleteSubCategory("sub-id", {
    getAuthenticatedAdminUid,
  });
  expect(deleted.id).toBe("sub-id");
  expect(revalidateCalls).toBe(1);

  revalidateCalls = 0;
  categoryFixture = null;
  await expect(
    deleteCategory("missing-id", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateCalls).toBe(0);
});
