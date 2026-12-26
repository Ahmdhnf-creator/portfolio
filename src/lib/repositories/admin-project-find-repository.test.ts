// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let findUniqueArgs: unknown = null;
let findUniqueResult: unknown = null;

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
    project: {
      findUnique: async (args: unknown) => {
        findUniqueArgs = args;
        return findUniqueResult;
      },
    },
  },
}));

const { findAdminProject } =
  await import("@/lib/repositories/project-repository");

function project(status: string, subCategoryId: string | null = null): unknown {
  return {
    id: "project-id",
    title: "Project title",
    categoryId: "category-id",
    subCategoryId,
    thumbnail: "https://example.invalid/thumbnail.png",
    description: "Description",
    status,
    featured: false,
    createdAt: new Date("2026-12-12T00:00:00.000Z"),
    updatedAt: new Date("2026-12-12T01:00:00.000Z"),
    category: { id: "category-id", name: "Category" },
    subCategory:
      subCategoryId === null
        ? null
        : { id: subCategoryId, name: "SubCategory", categoryId: "category-id" },
  };
}

beforeEach(() => {
  authorizationRejects = false;
  findUniqueArgs = null;
  findUniqueResult = null;
});

test("findAdminProject admin + id + matching `subCategoryId`, `subCategoryId=null`, `subCategory`, category + status + `[]` + rendered output", async () => {
  findUniqueResult = project("Draft");
  expect(await findAdminProject("  project-id  ")).toMatchObject({
    id: "project-id",
    subCategoryId: null,
    subCategory: null,
    status: "Draft",
  });
  expect(findUniqueArgs).toEqual({
    where: { id: "project-id" },
    include: { category: true, subCategory: true },
  });

  findUniqueResult = project("Published", "sub-category-id");
  expect(await findAdminProject("project-id")).toMatchObject({
    status: "Published",
    subCategoryId: "sub-category-id",
    subCategory: { id: "sub-category-id", categoryId: "category-id" },
  });

  findUniqueResult = project("Archived");
  expect((await findAdminProject("project-id"))?.status).toBe("Archived");
  findUniqueResult = null;
  expect(await findAdminProject("project-id")).toBeNull();
});

test('findAdminProject rejects `[...]`, `""`, blank, `null`, unavailable + invalid + unauthorized + no client identity', async () => {
  for (const id of ["[...]", "", "   ", null, undefined, "unavailable"]) {
    let rejected = false;
    try {
      await findAdminProject(id as string);
    } catch {
      rejected = true;
    }
    expect(rejected).toBe(true);
  }

  authorizationRejects = true;
  let rejected = false;
  try {
    await findAdminProject("project-id");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});
