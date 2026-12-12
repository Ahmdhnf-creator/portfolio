// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let uploadRejects = false;
let updateRejects = false;
let projectExists = true;
let authVerifier: unknown = null;
let uploadCalls = 0;
let updateCalls: Array<{ id: unknown; input: unknown; options: unknown }> = [];
let storageDeleteArgs: unknown[] = [];
let callOrder: string[] = [];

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
  uploadThumbnail: async () => {
    uploadCalls++;
    if (uploadRejects) throw new Error("provider detail");
    return {
      url: "https://example.invalid/new-thumbnail.png",
      key: "projects/admin-db-id/key.png",
    };
  },
  deleteStoredThumbnail: async (url: unknown) => {
    callOrder.push("storage-delete");
    storageDeleteArgs.push(url);
    return true;
  },
}));
mock.module("@/lib/repositories/project-repository", () => ({
  findAdminProject: async () =>
    projectExists
      ? { id: "project-id", thumbnail: "https://example.invalid/old.png" }
      : null,
  updateProject: async (id: unknown, input: unknown, options: unknown) => {
    callOrder.push("update");
    updateCalls.push({ id, input, options });
    if (updateRejects) throw new Error("db detail");
    return { id: "project-id" };
  },
}));

const { updateProjectAction } = await import("./actions");

function validFormData(): FormData {
  const formData = new FormData();
  formData.set("title", "  New title  ");
  formData.set("categoryId", "category-id");
  formData.set("subCategoryId", "");
  formData.set(
    "thumbnail",
    new File([new Uint8Array(4)], "x.png", { type: "image/png" }),
  );
  formData.set("description", "  New description  ");
  formData.set("status", "Published");
  formData.set("featured", "true");
  return formData;
}

beforeEach(() => {
  authorizationRejects = false;
  uploadRejects = false;
  updateRejects = false;
  projectExists = true;
  authVerifier = null;
  uploadCalls = 0;
  updateCalls = [];
  storageDeleteArgs = [];
  callOrder = [];
});

test("updateProjectAction authz + validation + replace + all fields + `subCategoryId=null` + Featured + no extra + no client identity", async () => {
  const formData = validFormData();
  formData.set("year", "2026");
  formData.set("tools", "x");
  formData.set("liveUrl", "x");
  formData.set("github", "x");
  formData.set("authUid", "client-auth");
  formData.set("isAdmin", "true");
  formData.set("role", "admin");
  formData.set("session", "client-session");
  formData.set("token", "client-token");
  formData.set("id", "client-project-id");
  formData.set("createdAt", "2026-12-12");

  expect(await updateProjectAction(" project-id ", formData)).toEqual({
    ok: true,
  });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(uploadCalls).toBe(1);
  expect(updateCalls).toHaveLength(1);
  expect(updateCalls[0]?.id).toBe("project-id");
  expect(updateCalls[0]?.input).toEqual({
    title: "New title",
    categoryId: "category-id",
    subCategoryId: null,
    thumbnail: "https://example.invalid/new-thumbnail.png",
    description: "New description",
    status: "Published",
    featured: true,
  });
  expect(Object.keys(updateCalls[0]?.input as object).sort()).toEqual(
    [
      "title",
      "categoryId",
      "subCategoryId",
      "thumbnail",
      "description",
      "status",
      "featured",
    ].sort(),
  );
  expect(updateCalls[0]?.options).toEqual({ getAuthenticatedAdminUid });
  expect(JSON.stringify(updateCalls[0]?.input)).not.toContain("client-");
});

test("updateProjectAction without replacement file keeps current thumbnail (no upload, no thumbnail key)", async () => {
  const formData = validFormData();
  formData.set("thumbnail", new File([], "", { type: "" }));
  formData.set("subCategoryId", "sub-category-id");
  formData.delete("featured");

  expect(await updateProjectAction("project-id", formData)).toEqual({
    ok: true,
  });
  expect(uploadCalls).toBe(0);
  expect(updateCalls).toHaveLength(1);
  const input = updateCalls[0]?.input as Record<string, unknown>;
  expect("thumbnail" in input).toBe(false);
  expect(input.subCategoryId).toBe("sub-category-id");
  expect(input.featured).toBe(false);
});

test('updateProjectAction rejects `[...]`, `""`, blank, `null`, unavailable + invalid + malformed + missing + multiple + type + size + status + subCategory + category + id before upload/update', async () => {
  async function rejects(
    mutate: (formData: FormData) => void,
    ...rest: [unknown?]
  ): Promise<void> {
    const id: unknown = rest.length > 0 ? rest[0] : "project-id";
    uploadCalls = 0;
    updateCalls = [];
    const formData = validFormData();
    mutate(formData);
    expect(await updateProjectAction(id as string, formData)).toEqual({
      ok: false,
    });
    expect(uploadCalls).toBe(0);
    expect(updateCalls).toEqual([]);
  }

  for (const field of ["title", "categoryId", "description", "status"]) {
    for (const value of ["[...]", "", "   ", null, undefined] as const) {
      await rejects((formData) => {
        if (value === null || value === undefined) formData.delete(field);
        else formData.set(field, value);
      });
    }
  }

  await rejects((f) => f.set("status", "Deleted"));
  await rejects((f) => f.set("subCategoryId", "[...]"));
  await rejects((f) => f.set("thumbnail", "[...]"));
  await rejects((f) => f.set("thumbnail", "   "));
  await rejects((f) => f.set("thumbnail", "null"));
  await rejects((f) => f.set("thumbnail", "unavailable"));
  await rejects((f) => f.set("thumbnail", "not-a-file"));
  await rejects((f) =>
    f.append(
      "thumbnail",
      new File([new Uint8Array(4)], "y.png", { type: "image/png" }),
    ),
  );
  await rejects((f) =>
    f.set(
      "thumbnail",
      new File([new Uint8Array(4)], "x.gif", { type: "image/gif" }),
    ),
  );
  await rejects((f) =>
    f.set(
      "thumbnail",
      new File([new Uint8Array(10 * 1024 * 1024 + 1)], "x.png", {
        type: "image/png",
      }),
    ),
  );

  for (const id of [
    "[...]",
    "",
    "   ",
    null,
    undefined,
    "unavailable",
    "null",
  ]) {
    await rejects(() => {}, id);
  }
});

test("updateProjectAction replace deletes old stored thumbnail only after successful update; no-replacement and update-failure keep old", async () => {
  expect(await updateProjectAction("project-id", validFormData())).toEqual({
    ok: true,
  });
  expect(storageDeleteArgs).toEqual(["https://example.invalid/old.png"]);
  expect(callOrder).toEqual(["update", "storage-delete"]);

  storageDeleteArgs = [];
  callOrder = [];
  const noReplacement = validFormData();
  noReplacement.set("thumbnail", new File([], "", { type: "" }));
  expect(await updateProjectAction("project-id", noReplacement)).toEqual({
    ok: true,
  });
  expect(storageDeleteArgs).toEqual([]);

  storageDeleteArgs = [];
  callOrder = [];
  updateRejects = true;
  expect(await updateProjectAction("project-id", validFormData())).toEqual({
    ok: false,
  });
  expect(storageDeleteArgs).toEqual([]);
  expect(callOrder).toEqual(["update"]);
});

test("updateProjectAction safe failure + no raw output + unauthorized + missing project + provider + db + malformed", async () => {
  projectExists = false;
  expect(await updateProjectAction("project-id", validFormData())).toEqual({
    ok: false,
  });
  expect(uploadCalls).toBe(0);
  expect(updateCalls).toEqual([]);

  projectExists = true;
  uploadRejects = true;
  expect(await updateProjectAction("project-id", validFormData())).toEqual({
    ok: false,
  });
  expect(updateCalls).toEqual([]);

  uploadRejects = false;
  updateRejects = true;
  expect(await updateProjectAction("project-id", validFormData())).toEqual({
    ok: false,
  });

  updateRejects = false;
  authorizationRejects = true;
  expect(await updateProjectAction("project-id", validFormData())).toEqual({
    ok: false,
  });

  authorizationRejects = false;
  expect(
    await updateProjectAction("project-id", null as unknown as FormData),
  ).toEqual({ ok: false });
});
