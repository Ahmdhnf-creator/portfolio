// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let currentFeatured = false;
let featuredCount = 0;
let transactionCalls = 0;
let countCalls = 0;
let updateCalls: unknown[] = [];

mock.module("server-only", () => ({}));
mock.module("@/lib/db", () => ({
  prisma: {
    $transaction: async (callback: (tx: unknown) => Promise<unknown>) => {
      transactionCalls++;
      return callback({
        project: {
          findUnique: async () => ({
            id: "project-id",
            featured: currentFeatured,
          }),
          count: async () => {
            countCalls++;
            return featuredCount;
          },
          update: async (args: unknown) => {
            updateCalls.push(args);
            return args;
          },
        },
      });
    },
  },
}));

const { setProjectFeatured, MAX_FEATURED, FeaturedLimitError } =
  await import("./project-featured");

beforeEach(() => {
  currentFeatured = false;
  featuredCount = 0;
  transactionCalls = 0;
  countCalls = 0;
  updateCalls = [];
});

test("100: Featured guard — 5th set rejected at limit 4, slot release + set under limit works, idempotent no-op", async () => {
  expect(MAX_FEATURED).toBe(4);

  featuredCount = 4;
  let caught: unknown = null;
  try {
    await setProjectFeatured("project-id", true);
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(FeaturedLimitError);
  expect(updateCalls).toEqual([]);

  featuredCount = 3;
  await setProjectFeatured(" project-id ", true);
  expect(updateCalls).toEqual([
    { where: { id: "project-id" }, data: { featured: true } },
  ]);

  // Idempotent: already featured → no count, no second update.
  updateCalls = [];
  countCalls = 0;
  currentFeatured = true;
  await setProjectFeatured("project-id", true);
  expect(countCalls).toBe(0);
  expect(updateCalls).toEqual([]);

  // Release slot always allowed.
  await setProjectFeatured("project-id", false);
  expect(updateCalls).toEqual([
    { where: { id: "project-id" }, data: { featured: false } },
  ]);
});

test("100: Featured guard rejects blank id + non-boolean before any transaction", async () => {
  for (const call of [
    () => setProjectFeatured("  ", true),
    () => setProjectFeatured("project-id", "[...]" as unknown as boolean),
    () => setProjectFeatured("project-id", "true" as unknown as boolean),
  ]) {
    let rejected = false;
    try {
      await call();
    } catch {
      rejected = true;
    }
    expect(rejected).toBe(true);
  }
  expect(transactionCalls).toBe(0);
});
