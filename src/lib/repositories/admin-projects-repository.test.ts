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
            id: "draft-id",
            title: "Draft title",
            categoryId: "category-id",
            subCategoryId: null,
            thumbnail: "[...]",
            description: "Draft description",
            status: "Draft",
            featured: false,
            createdAt,
            updatedAt,
            category: { id: "category-id", name: "Category name" },
            subCategory: null,
          },
        ];
      },
    },
  },
}));

const { listAdminProjects } =
  await import("@/lib/repositories/project-repository");

beforeEach(() => {
  authorizationRejects = false;
  findManyArgs = null;
});

test("listAdminProjects returns all statuses + core fields + matching subCategory + ordering + admin only", async () => {
  const projects = await listAdminProjects();

  expect(projects.length).toBe(1);
  expect(findManyArgs).toMatchObject({
    include: { category: true, subCategory: true },
    orderBy: [{ createdAt: "desc" }],
  });
  expect(JSON.stringify(findManyArgs)).not.toContain('"status"');
  expect(projects[0]).toMatchObject({
    id: "draft-id",
    title: "Draft title",
    description: "Draft description",
    status: "Draft",
    subCategoryId: null,
    category: { name: "Category name" },
    subCategory: null,
  });
  expect(projects[0]?.subCategoryId).toBeNull();
});

test("listAdminProjects rejects unauthorized + no client identity", async () => {
  authorizationRejects = true;
  let rejected = false;
  try {
    await listAdminProjects();
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});
