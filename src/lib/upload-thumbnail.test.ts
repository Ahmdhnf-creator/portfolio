// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { afterEach, beforeEach, expect, mock, test } from "bun:test";

import { MAX_THUMBNAIL_BYTES } from "./create-project-validation";

let authorizationRejects = false;
let providerRejects = false;
let providerThrows = false;
let requestUrl = "";
let requestInit: RequestInit | undefined;

mock.module("server-only", () => ({}));
mock.module("@/lib/admin-authorization", () => ({
  getAuthenticatedAdminUid: async () => "auth-id",
  requireAdmin: async () => {
    if (authorizationRejects) throw new Error("unauthorized");
    return "admin-db-id";
  },
}));

const { uploadThumbnail, deleteStoredThumbnail } =
  await import("./upload-thumbnail");

const originalSupabaseUrl = process.env.SUPABASE_URL;
const originalServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function imageFile(type = "image/png", size = 4, name = "x.png"): File {
  return new File([new Uint8Array(size)], name, { type });
}

function restoreEnv(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

beforeEach(() => {
  authorizationRejects = false;
  providerRejects = false;
  providerThrows = false;
  requestUrl = "";
  requestInit = undefined;
  process.env.SUPABASE_URL = "http://localhost/";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "server-key";
});

afterEach(() => {
  restoreEnv("SUPABASE_URL", originalSupabaseUrl);
  restoreEnv("SUPABASE_SERVICE_ROLE_KEY", originalServiceRoleKey);
});

test("uploadThumbnail stores one JPG/JPEG/PNG/WebP + max10MB + Supabase Storage + public URL + key + server auth", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestInit = init;
    if (providerThrows) throw new Error("provider detail");
    return new Response(null, { status: providerRejects ? 500 : 200 });
  };

  try {
    const result = await uploadThumbnail(imageFile("image/jpeg", 4, "x.jpeg"));
    expect(result.key).toMatch(/^projects\/admin-db-id\/.+\.jpg$/);
    expect(result.url).toBe(
      `http://localhost/storage/v1/object/public/admin-photos/${result.key}`,
    );
    expect(result.url).not.toContain("server-key");
    expect(requestUrl).toBe(
      `http://localhost/storage/v1/object/admin-photos/${result.key}`,
    );
    expect(requestUrl).not.toContain("server-key");
    expect(requestInit?.method).toBe("POST");
    expect(requestInit?.body instanceof Uint8Array).toBe(true);
    expect((requestInit?.body as Uint8Array).length).toBe(4);
    expect(requestInit?.cache).toBe("no-store");
    const headers = requestInit?.headers as Record<string, string>;
    expect(headers.apikey).toBe("server-key");
    expect(headers.Authorization).toBe("Bearer server-key");
    expect(headers["Content-Type"]).toBe("image/jpeg");
    expect(headers["x-upsert"]).toBe("false");

    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      await uploadThumbnail(imageFile(type));
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('uploadThumbnail rejects `[...]`, `""`, blank, `null`, unavailable + malformed + unsupported + >10MB + multiple-caller contract + provider + auth + env', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    if (providerThrows) throw new Error("provider detail");
    return new Response(null, { status: providerRejects ? 500 : 200 });
  };

  async function rejects(value: unknown): Promise<void> {
    let rejected = false;
    try {
      await uploadThumbnail(value as File);
    } catch {
      rejected = true;
    }
    expect(rejected).toBe(true);
  }

  try {
    await rejects(null);
    await rejects(undefined);
    await rejects("");
    await rejects("   ");
    await rejects("[...]");
    await rejects("unavailable");
    await rejects("not-a-file");
    await rejects(imageFile("image/png", 0));
    await rejects(imageFile("image/gif", 4, "x.gif"));
    await rejects(imageFile("image/png", MAX_THUMBNAIL_BYTES + 1));
    await rejects(imageFile("image/png", 4, "x.png").slice(0, 0));

    authorizationRejects = true;
    await rejects(imageFile());
    authorizationRejects = false;

    providerRejects = true;
    await rejects(imageFile());
    providerRejects = false;

    providerThrows = true;
    await rejects(imageFile());
    providerThrows = false;

    for (const value of ["[...]", "", " ", null]) {
      process.env.SUPABASE_URL = (value as string) ?? "";
      await rejects(imageFile());
      process.env.SUPABASE_URL = "http://localhost";
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("deleteStoredThumbnail deletes only own public project object + DELETE + headers + no secret in URL", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestInit = init;
    if (providerThrows) throw new Error("provider detail");
    return new Response(null, { status: providerRejects ? 500 : 200 });
  };

  try {
    const url =
      "http://localhost/storage/v1/object/public/admin-photos/projects/admin-db-id/abc.png";
    expect(await deleteStoredThumbnail(url)).toBe(true);
    expect(requestUrl).toBe(
      "http://localhost/storage/v1/object/admin-photos/projects/admin-db-id/abc.png",
    );
    expect(requestUrl).not.toContain("server-key");
    expect(requestInit?.method).toBe("DELETE");
    expect(requestInit?.cache).toBe("no-store");
    const headers = requestInit?.headers as Record<string, string>;
    expect(headers.apikey).toBe("server-key");
    expect(headers.Authorization).toBe("Bearer server-key");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('deleteStoredThumbnail skips `[...]`, `""`, blank, `null`, unavailable + external + non-project + provider/env failure without throwing', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    if (providerThrows) throw new Error("provider detail");
    return new Response(null, { status: providerRejects ? 500 : 200 });
  };

  try {
    for (const value of [
      "[...]",
      "",
      "   ",
      null,
      undefined,
      "unavailable",
      "null",
      "not-a-url",
      "https://example.com/storage/v1/object/public/admin-photos/projects/admin-db-id/abc.png",
      "http://localhost/storage/v1/object/public/other-bucket/projects/admin-db-id/abc.png",
      "http://localhost/storage/v1/object/public/admin-photos/admin-db-id/photo.jpg",
      "http://localhost/storage/v1/object/public/admin-photos/",
    ]) {
      fetchCalls = 0;
      expect(await deleteStoredThumbnail(value as string)).toBe(false);
      expect(fetchCalls).toBe(0);
    }

    const valid =
      "http://localhost/storage/v1/object/public/admin-photos/projects/admin-db-id/abc.png";
    providerRejects = true;
    expect(await deleteStoredThumbnail(valid)).toBe(false);
    providerRejects = false;

    providerThrows = true;
    expect(await deleteStoredThumbnail(valid)).toBe(false);
    providerThrows = false;

    process.env.SUPABASE_URL = "[...]";
    fetchCalls = 0;
    expect(await deleteStoredThumbnail(valid)).toBe(false);
    expect(fetchCalls).toBe(0);
    process.env.SUPABASE_URL = "http://localhost";
  } finally {
    globalThis.fetch = originalFetch;
  }
});
