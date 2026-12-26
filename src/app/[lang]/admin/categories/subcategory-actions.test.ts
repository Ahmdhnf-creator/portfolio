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
mock.module("@/lib/repositories/subcategory-repository", () => ({
  createSubCategory: async (
    name: unknown,
    categoryId: unknown,
    options: unknown,
  ) => {
    calls.push({ op: "create", args: [name, categoryId, options] });
    if (repoRejects) throw new Error("db detail");
    return { id: "sub-id", name: "Sub", categoryId: "category-id" };
  },
  updateSubCategory: async (id: unknown, update: unknown, options: unknown) => {
    calls.push({ op: "update", args: [id, update, options] });
    if (repoRejects) throw new Error("db detail");
    return { id: "sub-id", name: "Sub", categoryId: "category-id" };
  },
  deleteSubCategory: async (id: unknown, options: unknown) => {
    calls.push({ op: "delete", args: [id, options] });
    if (repoRejects) throw new Error("Restrict violation");
    return { id: "sub-id", name: "Sub", categoryId: "category-id" };
  },
}));

const {
  createSubCategoryAction,
  updateSubCategoryAction,
  deleteSubCategoryAction,
} = await import("./actions");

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

test("createSubCategoryAction authz + trimmed name + parent categoryId + verifier; rejects invalid name/id before repo", async () => {
  expect(
    await createSubCategoryAction(" category-id ", formWith("  New Sub  ")),
  ).toEqual({ ok: true });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(calls).toEqual([
    {
      op: "create",
      args: ["New Sub", "category-id", { getAuthenticatedAdminUid }],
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
    expect(await createSubCategoryAction("category-id", formData)).toEqual({
      ok: false,
    });
    expect(calls).toEqual([]);
  }

  for (const id of ["[...]", "", "   ", null, undefined, "unavailable"]) {
    calls = [];
    expect(
      await createSubCategoryAction(id as string, formWith("Sub")),
    ).toEqual({ ok: false });
    expect(calls).toEqual([]);
  }
});

test("updateSubCategoryAction renames only (no category move); rejects invalid id/name before repo", async () => {
  expect(
    await updateSubCategoryAction(" sub-id ", formWith(" Renamed ")),
  ).toEqual({ ok: true });
  expect(calls).toEqual([
    {
      op: "update",
      args: ["sub-id", { name: "Renamed" }, { getAuthenticatedAdminUid }],
    },
  ]);
  // Exactly one update key (`name`): parent category preserved by repo.
  expect(Object.keys((calls[0]?.args[1] as object) ?? {})).toEqual(["name"]);

  for (const id of ["[...]", "", "   ", null, undefined, "unavailable"]) {
    calls = [];
    expect(
      await updateSubCategoryAction(id as string, formWith("Sub")),
    ).toEqual({ ok: false });
    expect(calls).toEqual([]);
  }

  calls = [];
  expect(await updateSubCategoryAction("sub-id", formWith(""))).toEqual({
    ok: false,
  });
  expect(calls).toEqual([]);
});

test("deleteSubCategoryAction authz + id; Restrict-failure/unauthorized safe false", async () => {
  expect(await deleteSubCategoryAction(" sub-id ")).toEqual({ ok: true });
  expect(calls).toEqual([
    { op: "delete", args: ["sub-id", { getAuthenticatedAdminUid }] },
  ]);

  repoRejects = true;
  expect(await deleteSubCategoryAction("sub-id")).toEqual({ ok: false });
  repoRejects = false;

  authorizationRejects = true;
  calls = [];
  expect(await deleteSubCategoryAction("sub-id")).toEqual({ ok: false });
  expect(calls).toEqual([]);
});
