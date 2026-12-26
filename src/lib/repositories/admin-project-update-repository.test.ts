// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let featuredRejects = false;
let featuredCalls: unknown[] = [];
let updateCalls: unknown[] = [];
let revalidated = false;

const getAuthenticatedAdminUid = async () => "auth-id";

let stored: Record<string, unknown> = {};

const current = {
  id: "project-id",
  title: "Old title",
  categoryId: "category-id",
  subCategoryId: "sub-category-id",
  thumbnail: "https://example.invalid/old.png",
  description: "Old description",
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
      findUnique: async () => ({ ...stored }),
      update: async (args: unknown) => {
        updateCalls.push(args);
        stored = { ...stored, ...(args as { data: object }).data };
        return { ...stored };
      },
    },
    category: { findUnique: async () => ({ id: "category-id" }) },
    subCategory: {
      findUnique: async () => ({
        id: "sub-category-id",
        categoryId: "category-id",
      }),
    },
  },
}));
mock.module("@/lib/project-featured", () => ({
  MAX_FEATURED: 3,
  setProjectFeatured: async (id: string, featured: boolean) => {
    featuredCalls.push({ id, featured });
    if (featuredRejects) throw new Error("Featured limit");
  },
}));
mock.module("@/lib/revalidation", () => ({
  PUBLIC_PROJECT_CACHE_TAG: "public-projects",
  revalidateProjects: () => {
    revalidated = true;
  },
}));
mock.module("next/cache", () => ({
  cacheTag: () => {},
  revalidatePath: () => {},
  revalidateTag: () => {},
}));

const { updateProject } = await import("@/lib/repositories/project-repository");

beforeEach(() => {
  authorizationRejects = false;
  stored = { ...current };
  featuredRejects = false;
  featuredCalls = [];
  updateCalls = [];
  revalidated = false;
});

test("updateProject applies all fields + `subCategoryId=null` + matching refs + Featured via setProjectFeatured + revalidate once after success", async () => {
  const result = await updateProject(
    " project-id ",
    {
      title: " New title ",
      categoryId: "category-id",
      subCategoryId: null,
      thumbnail: "https://example.invalid/new.png",
      description: " New description ",
      status: "Published",
      featured: true,
    },
    { getAuthenticatedAdminUid },
  );

  expect(result.title).toBe("New title");
  expect(updateCalls).toHaveLength(1);
  expect(updateCalls[0]).toEqual({
    where: { id: "project-id" },
    data: {
      title: "New title",
      categoryId: "category-id",
      subCategoryId: null,
      thumbnail: "https://example.invalid/new.png",
      description: "New description",
      status: "Published",
    },
  });
  expect(featuredCalls).toEqual([{ id: "project-id", featured: true }]);
  expect(revalidated).toBe(true);
});

test("updateProject keeps current values when fields undefined + no Featured call when unchanged", async () => {
  await updateProject(
    "project-id",
    { title: "Only title" },
    { getAuthenticatedAdminUid },
  );
  expect(updateCalls[0]).toMatchObject({
    data: {
      title: "Only title",
      categoryId: "category-id",
      subCategoryId: "sub-category-id",
      thumbnail: "https://example.invalid/old.png",
      description: "Old description",
      status: "Draft",
    },
  });
  expect(featuredCalls).toEqual([]);
  expect(revalidated).toBe(true);
});

test("updateProject compensates fields + no revalidate when Featured change fails + rejects invalid Featured + unauthorized", async () => {
  featuredRejects = true;
  let rejected = false;
  try {
    await updateProject(
      "project-id",
      { title: "New title", featured: true },
      { getAuthenticatedAdminUid },
    );
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
  expect(updateCalls).toHaveLength(2); // apply + revert to snapshot
  expect(updateCalls[1]).toEqual({
    where: { id: "project-id" },
    data: {
      title: "Old title",
      categoryId: "category-id",
      subCategoryId: "sub-category-id",
      thumbnail: "https://example.invalid/old.png",
      description: "Old description",
      status: "Draft",
    },
  });
  expect(revalidated).toBe(false);

  featuredRejects = false;
  rejected = false;
  try {
    await updateProject(
      "project-id",
      { featured: "[...]" as unknown as boolean },
      { getAuthenticatedAdminUid },
    );
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);

  authorizationRejects = true;
  rejected = false;
  try {
    await updateProject(
      "project-id",
      { title: "X" },
      { getAuthenticatedAdminUid },
    );
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});
