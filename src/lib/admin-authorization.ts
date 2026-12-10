import "server-only";

import { cookies } from "next/headers";

import { prisma } from "./db";
import {
  ADMIN_SESSION_COOKIE,
  verifySupabaseAccessToken,
} from "./supabase-session";

// Server-side authorization repository boundary (task 039 + task059;
// PRD §12.2 + §7.5). `getAuthenticatedAdminUid` verifies Supabase Auth
// server-side; **client tidak pernah memasok `authUid`, `isAdmin`,
// `role`, `session`, token**.
//
// `getAuthenticatedAdminUid()` return `null` kalau session tidak valid;
// return `authUid` hanya setelah Supabase Auth session terverifikasi
// server-side. `requireAdmin` checks one Admin app profile `authUid`.
// No secret/token leaks.
export type GetAuthenticatedAdminUid = () => Promise<string | null>;

export class AdminAuthorizationError extends Error {
  constructor(message = "Admin server authorization required.") {
    super(message);
    this.name = "AdminAuthorizationError";
  }
}

export async function requireAdmin(
  getAuthenticatedAdminUid: GetAuthenticatedAdminUid,
): Promise<void> {
  if (typeof getAuthenticatedAdminUid !== "function") {
    throw new TypeError("getAuthenticatedAdminUid wajib server verifier.");
  }

  const authUid = await getAuthenticatedAdminUid();
  if (!authUid || typeof authUid !== "string" || authUid.trim() === "") {
    throw new AdminAuthorizationError();
  }

  const admin = await prisma.admin.findUnique({
    where: { authUid: authUid.trim() },
    select: { id: true },
  });
  if (!admin) throw new AdminAuthorizationError();
}

export async function getAuthenticatedAdminUid(): Promise<string | null> {
  const sessionToken = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionToken) return null;
  return verifySupabaseAccessToken(sessionToken);
}

export async function requireAdminSession(): Promise<void> {
  await requireAdmin(getAuthenticatedAdminUid);
}
