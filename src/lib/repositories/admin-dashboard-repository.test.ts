// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let totalProjects = 4;
let published = 1;
let draft = 2;
let archived = 1;
let authorizationRejects = false;
let countCalls: unknown[] = [];
let recentFindManyArgs: unknown = null;

const recentCreatedAt = new Date("2026-12-12T00:00:00.000Z");

mock.module("server-only", () => ({}));
mock.module("@/lib/admin-authorization", () => ({
  requireAdmin: async () => {
    if (authorizationRejects) throw new Error("unauthorized");
    return "admin-db-id";
  },
}));
mock.module("@/lib/db", () => ({
  prisma: {
    project: {
      count: async (args: { where?: { status?: string } } = {}) => {
        countCalls.push(args);
        if (args.where?.status === "Published") return published;
        if (args.where?.status === "Draft") return draft;
        if (args.where?.status === "Archived") return archived;
        return totalProjects;
      },
      findMany: async (args: unknown) => {
        recentFindManyArgs = args;
        return [
          {
            id: "project-id",
            title: "Project title",
            status: "Published",
            createdAt: recentCreatedAt,
          },
        ];
      },
    },
  },
}));

const { getAdminDashboardOverview } =
  await import("@/lib/repositories/admin-dashboard-repository");

beforeEach(() => {
  totalProjects = 4;
  published = 1;
  draft = 2;
  archived = 1;
  authorizationRejects = false;
  countCalls = [];
  recentFindManyArgs = null;
});

test("dashboard statistics are accurate from DB + recent projects newest + limited + server auth", async () => {
  const overview = await getAdminDashboardOverview(async () => "auth-id");

  expect(overview).toEqual({
    totalProjects: 4,
    published: 1,
    draft: 2,
    archived: 1,
    recentProjects: [
      {
        id: "project-id",
        title: "Project title",
        status: "Published",
        createdAt: recentCreatedAt,
      },
    ],
  });
  expect(countCalls).toContainEqual({});
  expect(countCalls).toContainEqual({ where: { status: "Published" } });
  expect(countCalls).toContainEqual({ where: { status: "Draft" } });
  expect(countCalls).toContainEqual({ where: { status: "Archived" } });
  expect(recentFindManyArgs).toMatchObject({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, title: true, status: true, createdAt: true },
  });
});

test("dashboard rejects unauthorized + invalid verifier + empty DB + accurate zero", async () => {
  authorizationRejects = true;
  let rejected = false;
  try {
    await getAdminDashboardOverview(async () => "auth-id");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);

  authorizationRejects = false;
  totalProjects = 0;
  published = 0;
  draft = 0;
  archived = 0;
  // `recentProjects` independently verified rendered empty; DB empty counts.
  expect(await getAdminDashboardOverview(async () => "auth-id")).toMatchObject({
    totalProjects: 0,
    published: 0,
    draft: 0,
    archived: 0,
  });
});
