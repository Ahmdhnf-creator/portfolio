// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { afterEach, beforeEach, expect, mock, test } from "bun:test";

let updatedAdminId = "";
let updatedData: unknown = null;
let revalidatedPaths: unknown[] = [];
let authorizationRejects = false;
let providerRejects = false;
let providerThrows = false;
let providerStatus = 200;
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
mock.module("@/lib/db", () => ({
  prisma: {
    admin: {
      update: async (args: { where: { id: string }; data: unknown }) => {
        updatedAdminId = args.where.id;
        updatedData = args.data;
        return null;
      },
    },
  },
}));
mock.module("next/cache", () => ({
  revalidatePath(...args: unknown[]) {
    revalidatedPaths.push(args);
  },
}));

const { uploadAdminPhoto } =
  await import("@/app/[lang]/admin/profile/photo-actions");

const originalSupabaseUrl = process.env.SUPABASE_URL;
const originalServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function photoFile(type = "image/png", size = 4, name = "photo.png"): File {
  const bytes = new Uint8Array(size);
  return new File([bytes], name, { type });
}

beforeEach(() => {
  updatedAdminId = "";
  updatedData = null;
  revalidatedPaths = [];
  authorizationRejects = false;
  providerRejects = false;
  providerThrows = false;
  providerStatus = 200;
  requestUrl = "";
  requestInit = undefined;
  process.env.SUPABASE_URL = "http://localhost";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "server-key";
});

afterEach(() => {
  if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = originalSupabaseUrl;
  if (originalServiceRoleKey === undefined)
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  else process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceRoleKey;
});

test("uploadAdminPhoto uploads verified current admin photo + stores public URL + only photo", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestInit = init;
    if (providerThrows) throw new Error("provider detail");
    return new Response(null, { status: providerStatus });
  };

  try {
    const data = new FormData();
    data.set("photo", photoFile());
    data.set("adminId", "client-admin-id");
    data.set("authUid", "client-auth-id");
    data.set("role", "admin");
    data.set("session", "client-session");
    data.set("token", "client-token");
    data.set("isAdmin", "true");
    data.set("name", "client-name");
    data.set("email", "client@example.invalid");

    await uploadAdminPhoto(data);

    expect(updatedAdminId).toBe("admin-db-id");
    const photo = (updatedData as { photo?: unknown }).photo;
    expect(typeof photo).toBe("string");
    if (typeof photo !== "string") throw new Error("photo not stored");
    expect(
      photo.startsWith(
        "http://localhost/storage/v1/object/public/admin-photos/admin-db-id/",
      ),
    ).toBe(true);
    expect(photo.endsWith(".png")).toBe(true);
    expect(Object.keys(updatedData as object)).toEqual(["photo"]);
    expect(JSON.stringify(updatedData)).not.toContain("client-admin-id");
    expect(JSON.stringify(updatedData)).not.toContain("client-auth-id");
    expect(JSON.stringify(updatedData)).not.toContain("client-token");
    expect(
      requestUrl.includes(
        "http://localhost/storage/v1/object/admin-photos/admin-db-id/",
      ),
    ).toBe(true);
    expect(requestUrl).not.toContain("server-key");
    expect(requestUrl.endsWith(".png")).toBe(true);
    expect(requestInit?.method).toBe("POST");
    expect(requestInit?.body instanceof Uint8Array).toBe(true);
    expect((requestInit?.body as Uint8Array).length).toBe(4);
    const headers = requestInit?.headers as Record<string, string>;
    expect(headers.apikey).toBe("server-key");
    expect(headers.Authorization).toBe("Bearer server-key");
    expect(headers["Content-Type"]).toBe("image/png");
    expect(headers["x-upsert"]).toBe("false");
    expect(revalidatedPaths).toContainEqual(["/[lang]/admin/profile", "page"]);
    expect(revalidatedPaths).toContainEqual(["/[lang]/admin", "page"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("uploadAdminPhoto rejects blank + malformed + type + size + unauthorized + provider failure", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    if (providerThrows) throw new Error("provider detail");
    return new Response(null, {
      status: providerRejects ? 500 : providerStatus,
    });
  };

  async function rejects(data: FormData): Promise<void> {
    let rejected = false;
    try {
      await uploadAdminPhoto(data);
    } catch {
      rejected = true;
    }
    expect(rejected).toBe(true);
  }

  try {
    await rejects(new FormData());
    const malformed = new FormData();
    malformed.set("photo", "not-a-file");
    await rejects(malformed);

    const empty = new FormData();
    empty.set("photo", photoFile("image/png", 0));
    await rejects(empty);

    const unsupported = new FormData();
    unsupported.set("photo", photoFile("image/svg+xml", 4, "photo.svg"));
    await rejects(unsupported);

    const tooLarge = new FormData();
    tooLarge.set("photo", photoFile("image/png", 10 * 1024 * 1024 + 1));
    await rejects(tooLarge);

    authorizationRejects = true;
    const unauthorized = new FormData();
    unauthorized.set("photo", photoFile());
    await rejects(unauthorized);
    authorizationRejects = false;

    providerRejects = true;
    const providerFailure = new FormData();
    providerFailure.set("photo", photoFile());
    await rejects(providerFailure);
    providerRejects = false;

    providerThrows = true;
    const providerThrowsForm = new FormData();
    providerThrowsForm.set("photo", photoFile());
    await rejects(providerThrowsForm);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
