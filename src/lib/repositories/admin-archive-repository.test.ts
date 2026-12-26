// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let findManyArgs: unknown = null;

const createdAt = new Date("2026-12-12T00:00:00.000Z");
const updatedAt = new Date("2026-12-12T01:00:00.000Z");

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
      findMany: async (args: unknown) => {
        findManyArgs = args;
        return [
          {
            id: "archived-id",
            title: "Archived title",
            categoryId: "category-id",
            subCategoryId: null,
            thumbnail: "thumb.png",
            description: "Description",
            status: "Archived",
            featured: false,
            createdAt,
            updatedAt,
            category: { id: "category-id", name: "Category" },
            subCategory: null,
          },
        ];
      },
    },
  },
}));

const { listArchivedAdminProjects } =
  await import("@/lib/repositories/project-repository");

beforeEach(() => {
  authorizationRejects = false;
  findManyArgs = null;
});

test("listArchivedAdminProjects admin only + status Archived + include + ordering + subCategoryId=null", async () => {
  const projects = await listArchivedAdminProjects();
  expect(projects).toHaveLength(1);
  expect(projects[0]?.status).toBe("Archived");
  expect(projects[0]?.subCategoryId).toBeNull();
  expect(findManyArgs).toEqual({
    where: { status: "Archived" },
    include: { category: true, subCategory: true },
    orderBy: [{ createdAt: "desc" }],
  });
});

test("listArchivedAdminProjects rejects unauthorized + no client identity", async () => {
  authorizationRejects = true;
  let rejected = false;
  try {
    await listArchivedAdminProjects();
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
  expect(findManyArgs).toBeNull();
});
