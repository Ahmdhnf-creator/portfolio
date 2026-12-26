import "server-only";

import { cookies } from "next/headers";

import { sessionIdFromAccessToken } from "@/lib/admin-session";
import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { ADMIN_SESSION_COOKIE } from "@/lib/supabase-session";

import { prisma } from "../db";

export type AdminDeviceSession = {
  id: string;
  name: string;
  browser: string;
  os: string;
  ip: string | null;
  location: string | null;
  lastLoginAt: Date;
  isActive: boolean;
  sessionId: string;
  isCurrent: boolean;
};

export async function listAdminDeviceSessions(): Promise<AdminDeviceSession[]> {
  const adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  const sessionToken = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value ?? ""; // server-only.
  const currentSessionId = sessionToken
    ? sessionIdFromAccessToken(sessionToken)
    : null;

  const devices = await prisma.device.findMany({
    where: { adminId },
    orderBy: { lastLoginAt: "desc" },
    select: {
      id: true,
      name: true,
      browser: true,
      os: true,
      ip: true,
      location: true,
      lastLoginAt: true,
      isActive: true,
      sessionId: true, // server-only; never rendered.
    },
  });

  return devices.map((device) => ({
    id: device.id,
    name: device.name,
    browser: device.browser,
    os: device.os,
    ip: device.ip,
    location: device.location,
    lastLoginAt: device.lastLoginAt,
    isActive: device.isActive,
    sessionId: device.sessionId, // server action closure only.
    isCurrent: currentSessionId === device.sessionId,
  }));
}
