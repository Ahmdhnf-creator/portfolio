// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

// §13 Public evidence (task 099): Published-only + filters + Featured
// first/max-3 + newest ordering at the public query boundary.
let findManyArgs: unknown = null;
let rows: unknown[] = [];

function project(id: string, featured: boolean): unknown {
  return {
    id,
    title: `Title ${id}`,
    categoryId: "category-id",
    subCategoryId: null,
    thumbnail: "thumb.png",
    description: "Description",
    status: "Published",
    featured,
    createdAt: new Date("2026-12-12T00:00:00.000Z"),
    updatedAt: new Date("2026-12-12T01:00:00.000Z"),
    category: { id: "category-id", name: "Category" },
    subCategory: null,
  };
}

mock.module("server-only", () => ({}));
mock.module("next/cache", () => ({
  cacheTag: () => {},
  revalidatePath: () => {},
  revalidateTag: () => {},
}));
mock.module("@/lib/db", () => ({
  prisma: {
    project: {
      findMany: async (args: unknown) => {
        findManyArgs = args;
        return rows;
      },
    },
  },
}));

const { listPublishedProjects } =
  await import("@/lib/repositories/project-repository");

beforeEach(() => {
  findManyArgs = null;
  rows = [project("p1", true), project("p2", false)];
});

test("099: public query is Published-only + Featured-first/newest ordering + category/subcategory include", async () => {
  await listPublishedProjects();
  expect(findManyArgs).toMatchObject({
    where: { status: "Published" },
    include: { category: true, subCategory: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
});

test("099: category/subcategory filters pass through AND Published-only; empty filter id rejected", async () => {
  await listPublishedProjects({
    categoryId: "category-id",
    subCategoryId: "sub-id",
  });
  expect(findManyArgs).toMatchObject({
    where: {
      status: "Published",
      categoryId: "category-id",
      subCategoryId: "sub-id",
    },
  });

  let rejected = false;
  try {
    await listPublishedProjects({ categoryId: "" });
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
});

test("099: Featured displayed max 3 (defense-in-depth cap); non-featured all pass; order preserved", async () => {
  rows = [
    project("f1", true),
    project("f2", true),
    project("f3", true),
    project("f4", true),
    project("f5", true),
    project("n1", false),
    project("n2", false),
  ];
  const result = await listPublishedProjects();
  expect(result.map((p) => p.id)).toEqual(["f1", "f2", "f3", "n1", "n2"]);
  expect(result.filter((p) => p.featured)).toHaveLength(3);
});
