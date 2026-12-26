import "server-only";

import { prisma } from "@/lib/db";

export type DeviceDetails = {
  name: string;
  browser: string;
  os: string;
};

export type RecordDeviceLoginInput = {
  adminId: string;
  sessionId: string | null;
  userAgent: string | null;
  ip: string | null;
  location: string | null;
};

const UNKNOWN = "Unknown";

export function deviceDetailsFromUserAgent(
  userAgent: string | null,
): DeviceDetails {
  const value = (userAgent ?? "").toLowerCase();

  const browser =
    value.includes("edg/") ||
    value.includes("edge/") ||
    value.includes("edga/") ||
    value.includes("edgios/")
      ? "Edge"
      : value.includes("opr/") || value.includes("opera")
        ? "Opera"
        : value.includes("samsungbrowser/")
          ? "Samsung Internet"
          : value.includes("firefox/") || value.includes("fxios/")
            ? "Firefox"
            : value.includes("chrome/") ||
                value.includes("crios/") ||
                value.includes("chromium/")
              ? "Chrome"
              : value.includes("safari/")
                ? "Safari"
                : UNKNOWN;

  const os = value.includes("windows")
    ? "Windows"
    : value.includes("android")
      ? "Android"
      : value.includes("iphone") ||
          value.includes("ipad") ||
          value.includes("ipod")
        ? "iOS"
        : value.includes("cros")
          ? "Chrome OS"
          : value.includes("mac os x") || value.includes("macintosh")
            ? "macOS"
            : value.includes("linux")
              ? "Linux"
              : UNKNOWN;

  const name =
    browser === UNKNOWN && os === UNKNOWN
      ? "Unknown device"
      : browser === UNKNOWN
        ? os
        : os === UNKNOWN
          ? browser
          : `${browser} on ${os}`;

  return { name, browser, os };
}

function optional(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export async function deactivateAllDeviceSessions(
  adminId: string,
): Promise<void> {
  const trimmedAdminId = adminId.trim();
  if (trimmedAdminId === "") return;

  await prisma.device.updateMany({
    where: { adminId: trimmedAdminId },
    data: { isActive: false },
  });
}

export async function isSessionRevoked(
  sessionId: string | null,
): Promise<boolean> {
  const trimmedSessionId = sessionId?.trim() ?? "";
  if (trimmedSessionId === "") return false;

  const device = await prisma.device.findUnique({
    where: { sessionId: trimmedSessionId },
    select: { isActive: true },
  });
  return device?.isActive === false;
}

export async function deactivateOtherDeviceLogin(
  adminId: string,
  sessionId: string | null,
): Promise<void> {
  const trimmedAdminId = adminId.trim();
  const trimmedSessionId = sessionId?.trim() ?? "";
  if (trimmedAdminId === "" || trimmedSessionId === "") return;

  await prisma.device.updateMany({
    where: {
      adminId: trimmedAdminId,
      sessionId: { not: trimmedSessionId },
    },
    data: { isActive: false },
  });
}

export async function deactivateDeviceLogin(
  adminId: string,
  sessionId: string | null,
): Promise<boolean> {
  const trimmedAdminId = adminId.trim();
  const trimmedSessionId = sessionId?.trim() ?? "";
  if (trimmedAdminId === "" || trimmedSessionId === "") return false;

  const result = await prisma.device.updateMany({
    where: { adminId: trimmedAdminId, sessionId: trimmedSessionId },
    data: { isActive: false },
  });
  return result.count > 0;
}

export async function recordDeviceLogin(
  input: RecordDeviceLoginInput,
): Promise<void> {
  const sessionId = input.sessionId?.trim() ?? "";
  if (sessionId === "") return;
  if (input.adminId.trim() === "") throw new Error("Admin id required.");
  if (await isSessionRevoked(sessionId)) return;

  const details = deviceDetailsFromUserAgent(input.userAgent);
  const shared = {
    adminId: input.adminId.trim(),
    name: details.name,
    browser: details.browser,
    os: details.os,
    ip: optional(input.ip),
    location: optional(input.location),
    lastLoginAt: new Date(),
    isActive: true,
  };

  await prisma.device.upsert({
    where: { sessionId },
    create: { ...shared, sessionId },
    update: shared,
  });
}
