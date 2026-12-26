// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let deleteRejects = false;
let storageFails = false;
let projectExists = true;
let authVerifier: unknown = null;
let callOrder: string[] = [];
let deletedArgs: unknown = null;
let deletedOptions: unknown = null;
let storageArgs: unknown[] = [];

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
mock.module("@/lib/upload-thumbnail", () => ({
  deleteStoredThumbnail: async (url: unknown) => {
    callOrder.push("storage");
    storageArgs.push(url);
    return !storageFails;
  },
}));
mock.module("@/lib/repositories/project-repository", () => ({
  findAdminProject: async () =>
    projectExists
      ? {
          id: "project-id",
          thumbnail: "https://example.invalid/thumbnail.png",
        }
      : null,
  deleteProject: async (id: unknown, options: unknown) => {
    callOrder.push("delete");
    deletedArgs = id;
    deletedOptions = options;
    if (deleteRejects) throw new Error("db detail");
    return { id: "project-id" };
  },
}));

const { deleteProjectAction } = await import("./actions");

beforeEach(() => {
  authorizationRejects = false;
  deleteRejects = false;
  storageFails = false;
  projectExists = true;
  authVerifier = null;
  callOrder = [];
  deletedArgs = null;
  deletedOptions = null;
  storageArgs = [];
});

test("deleteProjectAction authz + hard delete + storage cleanup after DB + Featured slot freed by row delete + revalidate in repo", async () => {
  expect(await deleteProjectAction(" project-id ")).toEqual({ ok: true });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(deletedArgs).toBe("project-id");
  expect(deletedOptions).toEqual({ getAuthenticatedAdminUid });
  expect(storageArgs).toEqual(["https://example.invalid/thumbnail.png"]);
  expect(callOrder).toEqual(["delete", "storage"]);
});

test("deleteProjectAction still ok when storage cleanup fails after DB delete (best-effort, no raw output)", async () => {
  storageFails = true;
  expect(await deleteProjectAction("project-id")).toEqual({ ok: true });
  expect(callOrder).toEqual(["delete", "storage"]);
});

test('deleteProjectAction rejects `[...]`, `""`, blank, `null`, unavailable + invalid + unauthorized + missing without delete/storage', async () => {
  for (const id of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "null",
  ]) {
    callOrder = [];
    storageArgs = [];
    expect(await deleteProjectAction(id as string)).toEqual({ ok: false });
    expect(callOrder).toEqual([]);
    expect(storageArgs).toEqual([]);
  }

  projectExists = false;
  expect(await deleteProjectAction("project-id")).toEqual({ ok: false });
  expect(deletedArgs).toBeNull();
  projectExists = true;

  authorizationRejects = true;
  expect(await deleteProjectAction("project-id")).toEqual({ ok: false });
  expect(deletedArgs).toBeNull();
});

test("deleteProjectAction DB failure: no storage cleanup + safe false + no raw output", async () => {
  deleteRejects = true;
  expect(await deleteProjectAction("project-id")).toEqual({ ok: false });
  expect(callOrder).toEqual(["delete"]);
  expect(storageArgs).toEqual([]);
});
