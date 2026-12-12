// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let updateRejects = false;
let currentStatus: string | null = "Archived";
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
  findAdminProject: async () =>
    currentStatus === null ? null : { id: "project-id", status: currentStatus },
  updateProject: async (id: unknown, input: unknown, options: unknown) => {
    updateCalls.push({ id, input, options });
    if (updateRejects) throw new Error("db detail");
    return { id: "project-id" };
  },
}));

const { restoreArchivedProjectAction } = await import("./actions");

beforeEach(() => {
  authorizationRejects = false;
  updateRejects = false;
  currentStatus = "Archived";
  authVerifier = null;
  updateCalls = [];
});

test("restoreArchivedProjectAction authz + explicit Draft/Published + status-only update + verifier (repo revalidates)", async () => {
  for (const target of ["Draft", "Published"] as const) {
    updateCalls = [];
    expect(await restoreArchivedProjectAction(" project-id ", target)).toEqual({
      ok: true,
    });
    expect(authVerifier).toBe(getAuthenticatedAdminUid);
    expect(updateCalls).toEqual([
      {
        id: "project-id",
        input: { status: target },
        options: { getAuthenticatedAdminUid },
      },
    ]);
    expect(Object.keys(updateCalls[0]?.input as object)).toEqual(["status"]);
  }
});

test("restoreArchivedProjectAction only Archived can restore; rejects Archived/Deleted/invalid targets + invalid ids + missing + unauthorized before update", async () => {
  for (const status of ["Draft", "Published"]) {
    currentStatus = status;
    updateCalls = [];
    expect(await restoreArchivedProjectAction("project-id", "Draft")).toEqual({
      ok: false,
    });
    expect(updateCalls).toEqual([]);
  }
  currentStatus = "Archived";

  for (const target of [
    "Archived",
    "Deleted",
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "draft",
    "published",
  ]) {
    updateCalls = [];
    expect(
      await restoreArchivedProjectAction("project-id", target as string),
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
    expect(await restoreArchivedProjectAction(id as string, "Draft")).toEqual({
      ok: false,
    });
    expect(updateCalls).toEqual([]);
  }

  currentStatus = null;
  expect(await restoreArchivedProjectAction("project-id", "Draft")).toEqual({
    ok: false,
  });
  expect(updateCalls).toEqual([]);
  currentStatus = "Archived";

  authorizationRejects = true;
  expect(await restoreArchivedProjectAction("project-id", "Draft")).toEqual({
    ok: false,
  });
  expect(updateCalls).toEqual([]);
});

test("restoreArchivedProjectAction DB failure safe false + no raw output", async () => {
  updateRejects = true;
  expect(await restoreArchivedProjectAction("project-id", "Published")).toEqual(
    { ok: false },
  );
  expect(updateCalls).toHaveLength(1);
});
