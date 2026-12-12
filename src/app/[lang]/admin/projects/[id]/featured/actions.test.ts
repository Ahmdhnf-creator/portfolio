// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let authorizationRejects = false;
let featuredRejects = false;
let projectStatus: string | null = "Published";
let authVerifier: unknown = null;
let featuredCalls: Array<{ id: unknown; featured: unknown; options: unknown }> =
  [];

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
    projectStatus === null ? null : { id: "project-id", status: projectStatus },
  setProjectFeaturedAuthorized: async (
    id: unknown,
    featured: unknown,
    options: unknown,
  ) => {
    featuredCalls.push({ id, featured, options });
    if (featuredRejects) throw new Error("Featured maksimal 3");
    return { id: "project-id" };
  },
}));

const { setProjectFeaturedAction } = await import("./actions");

beforeEach(() => {
  authorizationRejects = false;
  featuredRejects = false;
  projectStatus = "Published";
  authVerifier = null;
  featuredCalls = [];
});

test("setProjectFeaturedAction authz + Published set/release + repo max3 guard + verifier passthrough", async () => {
  expect(await setProjectFeaturedAction(" project-id ", true)).toEqual({
    ok: true,
  });
  expect(authVerifier).toBe(getAuthenticatedAdminUid);
  expect(featuredCalls).toEqual([
    { id: "project-id", featured: true, options: { getAuthenticatedAdminUid } },
  ]);

  featuredCalls = [];
  expect(await setProjectFeaturedAction("project-id", false)).toEqual({
    ok: true,
  });
  expect(featuredCalls).toEqual([
    {
      id: "project-id",
      featured: false,
      options: { getAuthenticatedAdminUid },
    },
  ]);
});

test("setProjectFeaturedAction only Published relevan for set=true; release always allowed", async () => {
  for (const status of ["Draft", "Archived"]) {
    projectStatus = status;
    featuredCalls = [];
    expect(await setProjectFeaturedAction("project-id", true)).toEqual({
      ok: false,
    });
    expect(featuredCalls).toEqual([]);

    expect(await setProjectFeaturedAction("project-id", false)).toEqual({
      ok: true,
    });
    expect(featuredCalls).toHaveLength(1);
  }
});

test('setProjectFeaturedAction rejects `[...]`, `""`, blank, `null`, unavailable + non-boolean + id + missing + unauthorized + limit failure safely', async () => {
  for (const featured of ["[...]", "", "   ", null, undefined, "true", 1]) {
    featuredCalls = [];
    expect(
      await setProjectFeaturedAction(
        "project-id",
        featured as unknown as boolean,
      ),
    ).toEqual({ ok: false });
    expect(featuredCalls).toEqual([]);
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
    featuredCalls = [];
    expect(await setProjectFeaturedAction(id as string, true)).toEqual({
      ok: false,
    });
    expect(featuredCalls).toEqual([]);
  }

  projectStatus = null;
  expect(await setProjectFeaturedAction("project-id", true)).toEqual({
    ok: false,
  });
  expect(featuredCalls).toEqual([]);
  projectStatus = "Published";

  featuredRejects = true;
  expect(await setProjectFeaturedAction("project-id", true)).toEqual({
    ok: false,
  });
  featuredRejects = false;

  authorizationRejects = true;
  featuredCalls = [];
  expect(await setProjectFeaturedAction("project-id", true)).toEqual({
    ok: false,
  });
  expect(featuredCalls).toEqual([]);
});
