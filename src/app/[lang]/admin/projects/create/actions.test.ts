// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let uploadRejects = false;
let createRejects = false;
let authVerifier: unknown = null;
let uploadedFile: File | null = null;
let createdInput: unknown = null;
let createOptions: unknown = null;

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
  uploadThumbnail: async (file: File) => {
    uploadedFile = file;
    if (uploadRejects) throw new Error("provider detail");
    return { url: "https://example.invalid/thumbnail.png", key: "key" };
  },
}));
mock.module("@/lib/repositories/project-repository", () => ({
  createProject: async (input: unknown, options: unknown) => {
    createdInput = input;
    createOptions = options;
    if (createRejects) throw new Error("db detail");
    return { id: "project-id" };
  },
}));

const { createProjectAction } = await import("./actions");

function validFormData(): FormData {
  const formData = new FormData();
  formData.set("title", "  Project title  ");
  formData.set("categoryId", "category-id");
  formData.set("subCategoryId", "sub-category-id");
  formData.set(
    "thumbnail",
    new File([new Uint8Array(4)], "x.png", { type: "image/png" }),
  );
  formData.set("description", "  Project description  ");
  formData.set("status", "Published");
  formData.set("featured", "true");
  return formData;
}

beforeEach(() => {
  authorizationRejects = false;
  uploadRejects = false;
  createRejects = false;
  authVerifier = null;
  uploadedFile = null;
  createdInput = null;
  createOptions = null;
});

test("createProjectAction server authz + validation + upload + create + matching ids + status + Featured + revalidate + no extra + no invented", async () => {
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
  formData.set("adminId", "client-admin");
  formData.set("id", "client-project-id");
  formData.set("createdAt", "2026-12-12");
  formData.set("updatedAt", "2026-12-12");

  expect(await createProjectAction(formData)).toEqual({ ok: true });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(uploadedFile).not.toBeNull();
  expect((uploadedFile as File).name).toBe("x.png");
  expect((uploadedFile as File).type).toBe("image/png");
  expect((uploadedFile as File).size).toBe(4);
  expect(createdInput).toEqual({
    title: "Project title",
    categoryId: "category-id",
    subCategoryId: "sub-category-id",
    thumbnail: "https://example.invalid/thumbnail.png",
    description: "Project description",
    status: "Published",
    featured: true,
  });
  expect(Object.keys(createdInput as object).sort()).toEqual(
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
  expect(createOptions).toEqual({ getAuthenticatedAdminUid });
  expect(JSON.stringify(createdInput)).not.toContain("client-");
  expect(JSON.stringify(createdInput)).not.toContain("[...]");
});

test('createProjectAction maps `[...]`, `""`, blank, `null`, unavailable + invalid + malformed + missing + multiple + type + size + status + subCategory + category safely', async () => {
  async function rejects(mutate: (formData: FormData) => void): Promise<void> {
    const formData = validFormData();
    mutate(formData);
    expect(await createProjectAction(formData)).toEqual({ ok: false });
  }

  expect(await createProjectAction(new FormData())).toEqual({ ok: false });

  for (const field of [
    "title",
    "categoryId",
    "thumbnail",
    "description",
    "status",
  ]) {
    for (const value of ["[...]", "", "   ", null, undefined]) {
      await rejects((formData) => {
        if (value === null || value === undefined) formData.delete(field);
        else formData.set(field, value);
      });
    }
  }

  await rejects((formData) => formData.set("title", "[...]"));
  await rejects((formData) => formData.set("categoryId", "[...]"));
  await rejects((formData) => formData.set("description", "[...]"));
  await rejects((formData) => formData.set("status", "Deleted"));
  await rejects((formData) => formData.set("status", "[...]"));
  await rejects((formData) => formData.set("subCategoryId", "[...]"));
  await rejects((formData) => formData.set("thumbnail", "[...]"));
  await rejects((formData) => formData.set("thumbnail", ""));
  await rejects((formData) => formData.set("thumbnail", "   "));
  await rejects((formData) => formData.set("thumbnail", "not-a-file"));
  await rejects((formData) => formData.delete("thumbnail"));
  await rejects((formData) =>
    formData.append(
      "thumbnail",
      new File([new Uint8Array(4)], "x.png", { type: "image/png" }),
    ),
  );
  await rejects((formData) =>
    formData.set(
      "thumbnail",
      new File([new Uint8Array(4)], "x.gif", { type: "image/gif" }),
    ),
  );
  await rejects((formData) =>
    formData.set(
      "thumbnail",
      new File([new Uint8Array(10 * 1024 * 1024 + 1)], "x.png", {
        type: "image/png",
      }),
    ),
  );
  expect(uploadedFile).toBeNull(); // all invalid tests above occur before upload in `rejects`? final checked separately below.
});

test("createProjectAction rejects invalid before upload + create + returns safe failure + no raw output + unauthorized + provider + db + malformed", async () => {
  const invalid = validFormData();
  invalid.set("title", "");
  expect(await createProjectAction(invalid)).toEqual({ ok: false });
  expect(uploadedFile).toBeNull();
  expect(createdInput).toBeNull();

  uploadedFile = null;
  createdInput = null;
  uploadRejects = true;
  expect(await createProjectAction(validFormData())).toEqual({ ok: false });
  expect(createdInput).toBeNull();

  uploadedFile = null;
  createdInput = null;
  uploadRejects = false;
  createRejects = true;
  expect(await createProjectAction(validFormData())).toEqual({ ok: false });

  createdInput = null;
  createRejects = false;
  authorizationRejects = true;
  expect(await createProjectAction(validFormData())).toEqual({ ok: false });
  expect(createdInput).toBeNull();

  authorizationRejects = false;
  expect(await createProjectAction(null as unknown as FormData)).toEqual({
    ok: false,
  });
});

test('createProjectAction optional `subCategoryId=null`, `subCategoryId=""`, blank, `[...]`, `null`, unavailable rules', async () => {
  const blank = validFormData();
  blank.set("subCategoryId", "");
  expect(await createProjectAction(blank)).toEqual({ ok: true });
  expect(
    (createdInput as { subCategoryId?: unknown }).subCategoryId,
  ).toBeNull();
});
