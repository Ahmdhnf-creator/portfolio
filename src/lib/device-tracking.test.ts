// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let upsertArgs: unknown = null;
let updateManyArgs: unknown = null;
let sessionDeviceResult: { isActive: boolean } | null = null;

mock.module("server-only", () => ({}));
mock.module("@/lib/db", () => ({
  prisma: {
    device: {
      findUnique: async () => sessionDeviceResult,
      updateMany: async (args: unknown) => {
        updateManyArgs = args;
        return { count: 1 };
      },
      upsert: async (args: unknown) => {
        upsertArgs = args;
        return null;
      },
    },
  },
}));

const {
  deactivateAllDeviceSessions,
  deactivateDeviceLogin,
  deactivateOtherDeviceLogin,
  deviceDetailsFromUserAgent,
  isSessionRevoked,
  recordDeviceLogin,
} = await import("@/lib/device-tracking");

const WINDOWS_CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

beforeEach(() => {
  upsertArgs = null;
  updateManyArgs = null;
  sessionDeviceResult = null;
});

test("deviceDetailsFromUserAgent extracts browser + OS + name", () => {
  expect(deviceDetailsFromUserAgent(WINDOWS_CHROME)).toEqual({
    name: "Chrome on Windows",
    browser: "Chrome",
    os: "Windows",
  });
});

test("deviceDetailsFromUserAgent recognizes iOS Safari + rejects missing UA", () => {
  expect(
    deviceDetailsFromUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    ),
  ).toEqual({ name: "Safari on iOS", browser: "Safari", os: "iOS" });
  expect(deviceDetailsFromUserAgent(null)).toEqual({
    name: "Unknown device",
    browser: "Unknown",
    os: "Unknown",
  });
});

test("recordDeviceLogin stores verified session + updates last login active", async () => {
  await recordDeviceLogin({
    adminId: "admin-id",
    sessionId: "session-id",
    userAgent: WINDOWS_CHROME,
    ip: "192.0.2.1",
    location: "Jakarta, Jakarta, ID",
  });

  expect(upsertArgs).toMatchObject({
    where: { sessionId: "session-id" },
    create: {
      adminId: "admin-id",
      sessionId: "session-id",
      name: "Chrome on Windows",
      browser: "Chrome",
      os: "Windows",
      ip: "192.0.2.1",
      location: "Jakarta, Jakarta, ID",
      isActive: true,
    },
    update: {
      adminId: "admin-id",
      name: "Chrome on Windows",
      browser: "Chrome",
      os: "Windows",
      ip: "192.0.2.1",
      location: "Jakarta, Jakarta, ID",
      isActive: true,
    },
  });
  const payload = upsertArgs as {
    create: { lastLoginAt: Date };
    update: { lastLoginAt: Date };
  };
  expect(payload.create.lastLoginAt).toBeInstanceOf(Date);
  expect(payload.update.lastLoginAt).toBeInstanceOf(Date);
  expect(JSON.stringify(upsertArgs)).not.toContain("token");
  expect(JSON.stringify(upsertArgs)).not.toContain("password");
});

test("recordDeviceLogin skips blank session ids instead of inventing identity", async () => {
  await recordDeviceLogin({
    adminId: "admin-id",
    sessionId: null,
    userAgent: WINDOWS_CHROME,
    ip: null,
    location: null,
  });

  expect(upsertArgs).toBeNull();
});

test("recordDeviceLogin does not reactivate explicitly inactive session", async () => {
  sessionDeviceResult = { isActive: false };
  await recordDeviceLogin({
    adminId: "admin-id",
    sessionId: "session-id",
    userAgent: WINDOWS_CHROME,
    ip: null,
    location: null,
  });

  expect(upsertArgs).toBeNull();
});

test("isSessionRevoked rejects explicitly inactive session + allows active + missing + blank", async () => {
  sessionDeviceResult = { isActive: false };
  expect(await isSessionRevoked("session-id")).toBe(true);

  sessionDeviceResult = { isActive: true };
  expect(await isSessionRevoked("session-id")).toBe(false);

  sessionDeviceResult = null;
  expect(await isSessionRevoked("session-id")).toBe(false);
  expect(await isSessionRevoked(null)).toBe(false);
  expect(await isSessionRevoked(" ")).toBe(false);
});

test("deactivateAllDeviceSessions marks every session for current admin inactive", async () => {
  await deactivateAllDeviceSessions(" admin-id ");

  expect(updateManyArgs).toEqual({
    where: { adminId: "admin-id" },
    data: { isActive: false },
  });
});

test("deactivateAllDeviceSessions skips blank admin ids", async () => {
  await deactivateAllDeviceSessions(" ");

  expect(updateManyArgs).toBeNull();
});

test("deactivateDeviceLogin marks only current admin session inactive", async () => {
  await deactivateDeviceLogin(" admin-id ", " session-id ");

  expect(updateManyArgs).toEqual({
    where: { adminId: "admin-id", sessionId: "session-id" },
    data: { isActive: false },
  });
});

test("deactivateDeviceLogin skips blank session ids", async () => {
  await deactivateDeviceLogin("admin-id", null);
  await deactivateDeviceLogin("admin-id", " ");

  expect(updateManyArgs).toBeNull();
});

test("deactivateOtherDeviceLogin marks other sessions inactive + keeps current", async () => {
  await deactivateOtherDeviceLogin(" admin-id ", " session-id ");

  expect(updateManyArgs).toEqual({
    where: { adminId: "admin-id", sessionId: { not: "session-id" } },
    data: { isActive: false },
  });
});

test("deactivateOtherDeviceLogin skips blank current session ids", async () => {
  await deactivateOtherDeviceLogin("admin-id", null);
  await deactivateOtherDeviceLogin("admin-id", " ");

  expect(updateManyArgs).toBeNull();
});
