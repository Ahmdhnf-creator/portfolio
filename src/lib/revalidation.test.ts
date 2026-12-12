// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, mock, test } from "bun:test";

let revalidatedTags: unknown[] = [];
let revalidatedPaths: unknown[] = [];

mock.module("server-only", () => ({}));
mock.module("next/cache", () => ({
  revalidateTag(...args: unknown[]) {
    revalidatedTags.push(args);
  },
  revalidatePath(...args: unknown[]) {
    revalidatedPaths.push(args);
  },
}));

const { revalidateProjects, revalidatePublicCategories } =
  await import("@/lib/revalidation");

test("revalidateProjects refreshes public + admin dashboard after mutation", () => {
  revalidatedTags = [];
  revalidatedPaths = [];
  revalidateProjects();

  expect(revalidatedTags).toEqual([["public-projects", { expire: 0 }]]);
  expect(revalidatedPaths).toContainEqual(["/[lang]", "page"]);
  expect(revalidatedPaths).toContainEqual(["/[lang]/works", "page"]);
  expect(revalidatedPaths).toContainEqual(["/[lang]/admin", "page"]);
});

test("revalidatePublicCategories refreshes category tree + projects (Home/Works filter sync)", () => {
  revalidatedTags = [];
  revalidatedPaths = [];
  revalidatePublicCategories();

  expect(revalidatedTags).toContainEqual(["category-tree", { expire: 0 }]);
  expect(revalidatedTags).toContainEqual(["public-projects", { expire: 0 }]);
  expect(revalidatedPaths).toContainEqual(["/[lang]", "page"]);
  expect(revalidatedPaths).toContainEqual(["/[lang]/works", "page"]);
});
