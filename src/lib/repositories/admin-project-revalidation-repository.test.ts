// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let categoryExists = true;
let createRejects = false;
let deleteRejects = false;
let featuredRejects = false;
let revalidateProjectCalls = 0;

const getAuthenticatedAdminUid = async () => "auth-id";

const existing = {
  id: "project-id",
  title: "Title",
  categoryId: "category-id",
  subCategoryId: null,
  thumbnail: "thumb.png",
  description: "Description",
  status: "Draft" as const,
  featured: false,
  createdAt: new Date("2026-12-12T00:00:00.000Z"),
  updatedAt: new Date("2026-12-12T01:00:00.000Z"),
};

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
    project: {
      findUnique: async (args: { where: { id: string } }) =>
        args.where.id === "project-id" ? { ...existing } : null,
      create: async (args: { data: object }) => {
        if (createRejects) throw new Error("db detail");
        return { ...existing, ...(args.data as object), id: "project-id" };
      },
      update: async (args: { data: object }) => ({
        ...existing,
        ...(args.data as object),
      }),
      delete: async () => {
        if (deleteRejects) throw new Error("db detail");
        return { ...existing };
      },
    },
    category: {
      findUnique: async () => (categoryExists ? { id: "category-id" } : null),
    },
    subCategory: { findUnique: async () => null },
  },
}));
mock.module("@/lib/project-featured", () => ({
  MAX_FEATURED: 3,
  setProjectFeatured: async () => {
    if (featuredRejects) throw new Error("Featured maksimal 3");
  },
}));
mock.module("@/lib/revalidation", () => ({
  PUBLIC_PROJECT_CACHE_TAG: "public-projects",
  revalidateProjects: () => {
    revalidateProjectCalls++;
  },
}));
mock.module("next/cache", () => ({
  cacheTag: () => {},
  revalidatePath: () => {},
  revalidateTag: () => {},
}));

const { createProject, deleteProject, setProjectFeaturedAuthorized } =
  await import("@/lib/repositories/project-repository");

const validCreate = {
  title: "Title",
  categoryId: "category-id",
  subCategoryId: null,
  thumbnail: "thumb.png",
  description: "Description",
};

beforeEach(() => {
  authorizationRejects = false;
  categoryExists = true;
  createRejects = false;
  deleteRejects = false;
  featuredRejects = false;
  revalidateProjectCalls = 0;
});

test("createProject revalidates public only after success (non-featured + featured); failure does not", async () => {
  await createProject(validCreate, { getAuthenticatedAdminUid });
  expect(revalidateProjectCalls).toBe(1);

  revalidateProjectCalls = 0;
  await createProject(
    { ...validCreate, featured: true },
    { getAuthenticatedAdminUid },
  );
  expect(revalidateProjectCalls).toBe(1);

  revalidateProjectCalls = 0;
  categoryExists = false;
  await expect(
    createProject(validCreate, { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateProjectCalls).toBe(0);

  categoryExists = true;
  revalidateProjectCalls = 0;
  featuredRejects = true;
  await expect(
    createProject(
      { ...validCreate, featured: true },
      { getAuthenticatedAdminUid },
    ),
  ).rejects.toThrow();
  expect(revalidateProjectCalls).toBe(0); // compensated create: no public revalidate
});

test("deleteProject revalidates public after hard delete; missing/DB failure does not", async () => {
  await deleteProject("project-id", { getAuthenticatedAdminUid });
  expect(revalidateProjectCalls).toBe(1);

  revalidateProjectCalls = 0;
  await expect(
    deleteProject("missing-id", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateProjectCalls).toBe(0);

  revalidateProjectCalls = 0;
  deleteRejects = true;
  await expect(
    deleteProject("project-id", { getAuthenticatedAdminUid }),
  ).rejects.toThrow();
  expect(revalidateProjectCalls).toBe(0);
});

test("setProjectFeaturedAuthorized revalidates after success; limit failure does not", async () => {
  await setProjectFeaturedAuthorized("project-id", true, {
    getAuthenticatedAdminUid,
  });
  expect(revalidateProjectCalls).toBe(1);

  revalidateProjectCalls = 0;
  featuredRejects = true;
  await expect(
    setProjectFeaturedAuthorized("project-id", true, {
      getAuthenticatedAdminUid,
    }),
  ).rejects.toThrow();
  expect(revalidateProjectCalls).toBe(0);
});
