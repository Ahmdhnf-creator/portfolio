// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let repoRejects = false;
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
mock.module("@/lib/repositories/category-repository", () => ({
  createCategory: async (name: unknown, options: unknown) => {
    calls.push({ op: "create", args: [name, options] });
    if (repoRejects) throw new Error("db detail");
    return { id: "category-id", name: "Category" };
  },
  updateCategory: async (id: unknown, name: unknown, options: unknown) => {
    calls.push({ op: "update", args: [id, name, options] });
    if (repoRejects) throw new Error("db detail");
    return { id: "category-id", name: "Category" };
  },
  deleteCategory: async (id: unknown, options: unknown) => {
    calls.push({ op: "delete", args: [id, options] });
    if (repoRejects) throw new Error("Restrict violation");
    return { id: "category-id", name: "Category" };
  },
}));

const { createCategoryAction, updateCategoryAction, deleteCategoryAction } =
  await import("./actions");

function formWith(name: unknown): FormData {
  const formData = new FormData();
  if (name !== undefined) formData.set("name", name as string);
  return formData;
}

beforeEach(() => {
  authorizationRejects = false;
  repoRejects = false;
  authVerifier = null;
  calls = [];
});

test('createCategoryAction authz + trimmed name + verifier; rejects `[...]`, `""`, blank, `null`, unavailable, missing before repo', async () => {
  expect(await createCategoryAction(formWith("  New Category  "))).toEqual({
    ok: true,
  });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(calls).toEqual([
    {
      op: "create",
      args: ["New Category", { getAuthenticatedAdminUid }],
    },
  ]);

  for (const name of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "null",
  ]) {
    calls = [];
    const formData = new FormData();
    if (name !== null && name !== undefined) formData.set("name", name);
    expect(await createCategoryAction(formData)).toEqual({ ok: false });
    expect(calls).toEqual([]);
  }

  expect(await createCategoryAction(null as unknown as FormData)).toEqual({
    ok: false,
  });
});

test("updateCategoryAction authz + id + trimmed name; rejects invalid id/name before repo", async () => {
  expect(
    await updateCategoryAction(" category-id ", formWith(" Renamed ")),
  ).toEqual({ ok: true });
  expect(calls).toEqual([
    {
      op: "update",
      args: ["category-id", "Renamed", { getAuthenticatedAdminUid }],
    },
  ]);

  for (const id of ["[...]", "", "   ", null, undefined, "unavailable"]) {
    calls = [];
    expect(await updateCategoryAction(id as string, formWith("X"))).toEqual({
      ok: false,
    });
    expect(calls).toEqual([]);
  }

  calls = [];
  expect(await updateCategoryAction("category-id", formWith("[...]"))).toEqual({
    ok: false,
  });
  expect(calls).toEqual([]);
});

test("deleteCategoryAction authz + id; Restrict-used/DB failure + unauthorized safe false, no raw output", async () => {
  expect(await deleteCategoryAction(" category-id ")).toEqual({ ok: true });
  expect(calls).toEqual([
    { op: "delete", args: ["category-id", { getAuthenticatedAdminUid }] },
  ]);

  for (const id of ["[...]", "", "   ", null, undefined, "unavailable"]) {
    calls = [];
    expect(await deleteCategoryAction(id as string)).toEqual({ ok: false });
    expect(calls).toEqual([]);
  }

  repoRejects = true;
  expect(await deleteCategoryAction("category-id")).toEqual({ ok: false });
  repoRejects = false;

  authorizationRejects = true;
  calls = [];
  expect(await deleteCategoryAction("category-id")).toEqual({ ok: false });
  expect(calls).toEqual([]);
});
