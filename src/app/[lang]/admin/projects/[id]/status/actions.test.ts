// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let updateRejects = false;
let projectExists = true;
let authVerifier: unknown = null;
let updateCalls: Array<{ id: unknown; input: unknown; options: unknown }> = [];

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
mock.module("@/lib/repositories/project-repository", () => ({
  findAdminProject: async () => (projectExists ? { id: "project-id" } : null),
  updateProject: async (id: unknown, input: unknown, options: unknown) => {
    updateCalls.push({ id, input, options });
    if (updateRejects) throw new Error("db detail");
    return { id: "project-id" };
  },
}));

const { setProjectStatusAction } = await import("./actions");

beforeEach(() => {
  authorizationRejects = false;
  updateRejects = false;
  projectExists = true;
  authVerifier = null;
  updateCalls = [];
});

test("setProjectStatusAction authz + transitions Draft/Published/Archived + status-only (Featured untouched) + revalidate in repo", async () => {
  for (const status of ["Draft", "Published", "Archived"] as const) {
    updateCalls = [];
    expect(await setProjectStatusAction(" project-id ", status)).toEqual({
      ok: true,
    });
    expect(authVerifier).toBe(getAuthenticatedAdminUid);
    expect(updateCalls).toHaveLength(1);
    expect(updateCalls[0]?.id).toBe("project-id");
    expect(updateCalls[0]?.input).toEqual({ status });
    expect(Object.keys(updateCalls[0]?.input as object)).toEqual(["status"]);
    expect(updateCalls[0]?.options).toEqual({ getAuthenticatedAdminUid });
  }
});

test('setProjectStatusAction rejects `[...]`, `""`, blank, `null`, unavailable + Deleted + lowercase + invalid + id + missing + unauthorized before update', async () => {
  for (const status of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "Deleted",
    "published",
    "DRAFT",
  ]) {
    updateCalls = [];
    expect(
      await setProjectStatusAction("project-id", status as string),
    ).toEqual({ ok: false });
    expect(updateCalls).toEqual([]);
  }

  for (const id of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "null",
  ]) {
    updateCalls = [];
    expect(await setProjectStatusAction(id as string, "Published")).toEqual({
      ok: false,
    });
    expect(updateCalls).toEqual([]);
  }

  projectExists = false;
  expect(await setProjectStatusAction("project-id", "Published")).toEqual({
    ok: false,
  });
  expect(updateCalls).toEqual([]);
  projectExists = true;

  authorizationRejects = true;
  expect(await setProjectStatusAction("project-id", "Published")).toEqual({
    ok: false,
  });
  expect(updateCalls).toEqual([]);
});

test("setProjectStatusAction DB failure safe false + no raw output", async () => {
  updateRejects = true;
  expect(await setProjectStatusAction("project-id", "Archived")).toEqual({
    ok: false,
  });
  expect(updateCalls).toHaveLength(1);
});
