// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let repoRejects = false;
let currentCategoryId: string | null = "category-id";
let subExists = true;
let authVerifier: unknown = null;
let calls: Array<{ op: string; args: unknown[] }> = [];

const getAuthenticatedAdminUid = async () => "auth-id";

mock.module("server-only", () => ({}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid,
  requireAdmin: async (verifier: unknown) => {
    authVerifier = verifier;
    if (authorizationRejects) throw new Error("unauthorized");
    return "admin-db-id";
  },
}));
mock.module("@/lib/repositories/subcategory-repository", () => ({
  createSubCategory: async () => {
    throw new Error("not used in move test");
  },
  deleteSubCategory: async () => {
    throw new Error("not used in move test");
  },
  findSubCategory: async () =>
    subExists && currentCategoryId !== null
      ? { id: "sub-id", name: "Sub", categoryId: currentCategoryId }
      : null,
  updateSubCategory: async (id: unknown, update: unknown, options: unknown) => {
    calls.push({ op: "update", args: [id, update, options] });
    if (repoRejects) throw new Error("Restrict violation");
    return { id: "sub-id", name: "Sub", categoryId: "other-category-id" };
  },
}));

const { moveSubCategoryAction } = await import("./actions");

beforeEach(() => {
  authorizationRejects = false;
  repoRejects = false;
  currentCategoryId = "category-id";
  subExists = true;
  authVerifier = null;
  calls = [];
});

test("moveSubCategoryAction authz + valid ids + update categoryId only (name preserved) + verifier", async () => {
  expect(
    await moveSubCategoryAction(" sub-id ", " other-category-id "),
  ).toEqual({ ok: true });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(calls).toEqual([
    {
      op: "update",
      args: [
        "sub-id",
        { categoryId: "other-category-id" },
        { getAuthenticatedAdminUid },
      ],
    },
  ]);
  expect(Object.keys((calls[0]?.args[1] as object) ?? {})).toEqual([
    "categoryId",
  ]);
});

test("moveSubCategoryAction same category is ok no-op without repo update", async () => {
  expect(await moveSubCategoryAction("sub-id", "category-id")).toEqual({
    ok: true,
  });
  expect(calls).toEqual([]);
});

test('moveSubCategoryAction rejects `[...]`, `""`, blank, `null`, unavailable + invalid ids + missing + unauthorized before update', async () => {
  for (const id of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "null",
  ]) {
    calls = [];
    expect(
      await moveSubCategoryAction(id as string, "other-category-id"),
    ).toEqual({ ok: false });
    expect(calls).toEqual([]);
  }

  for (const target of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "null",
  ]) {
    calls = [];
    expect(await moveSubCategoryAction("sub-id", target as string)).toEqual({
      ok: false,
    });
    expect(calls).toEqual([]);
  }

  subExists = false;
  expect(await moveSubCategoryAction("sub-id", "other-category-id")).toEqual({
    ok: false,
  });
  expect(calls).toEqual([]);
  subExists = true;

  authorizationRejects = true;
  expect(await moveSubCategoryAction("sub-id", "other-category-id")).toEqual({
    ok: false,
  });
  expect(calls).toEqual([]);
});

test("moveSubCategoryAction in-use Restrict/DB failure safe false + no raw output", async () => {
  repoRejects = true;
  expect(await moveSubCategoryAction("sub-id", "other-category-id")).toEqual({
    ok: false,
  });
  expect(calls).toHaveLength(1);
});
