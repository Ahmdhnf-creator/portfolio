"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { defaultLocale, hasLocale } from "@/i18n/config";
import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { sessionIdFromAccessToken } from "@/lib/admin-session";
import {
  deactivateDeviceLogin,
  deactivateOtherDeviceLogin,
} from "@/lib/device-tracking";
import {
  ADMIN_SESSION_COOKIE,
  revokeSupabaseSession,
} from "@/lib/supabase-session";

const ADMIN_REFRESH_TOKEN_COOKIE = "sb-admin-refresh-token";
const ADMIN_PENDING_SESSION_COOKIE = "sb-admin-pending-session";
const ADMIN_REMEMBER_ME_COOKIE = "sb-admin-remember-me";
const ADMIN_REMEMBER_ME_UNTIL_COOKIE = "sb-admin-remember-me-until";

const LOGOUT_SESSION_COOKIES = [
  ADMIN_SESSION_COOKIE,
  ADMIN_REFRESH_TOKEN_COOKIE,
  ADMIN_PENDING_SESSION_COOKIE,
  ADMIN_REMEMBER_ME_COOKIE,
  ADMIN_REMEMBER_ME_UNTIL_COOKIE,
] as const;

export async function logoutAdmin(locale: string): Promise<void> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (sessionToken) {
    let adminId: string | null = null;
    try {
      adminId = await requireAdmin(getAuthenticatedAdminUid);
    } catch {
      /* still clear local session */
    }
    await revokeSupabaseSession(sessionToken).catch(() => false);
    if (adminId) {
      await deactivateDeviceLogin(
        adminId,
        sessionIdFromAccessToken(sessionToken),
      ).catch(() => undefined); /* still clear local session + revoke remote */
    }
  }

  for (const name of LOGOUT_SESSION_COOKIES) cookieStore.delete(name);

  const safeLocale = hasLocale(locale) ? locale : defaultLocale;
  redirect(`/${safeLocale}/admin/login`); // no logout email.
}

export async function logoutAdminDevice(
  sessionId: string,
): Promise<{ ok: boolean }> {
  const targetSessionId = typeof sessionId === "string" ? sessionId.trim() : "";
  if (targetSessionId === "") return { ok: false };

  let adminId: string;
  try {
    adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }

  try {
    if (!(await deactivateDeviceLogin(adminId, targetSessionId))) {
      return { ok: false };
    }
    revalidatePath("/[lang]/admin/profile", "page");
    revalidatePath("/[lang]/admin", "page");
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function logoutAdminOtherSessions(): Promise<{ ok: boolean }> {
  const sessionToken = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionToken) return { ok: false };

  const currentSessionId = sessionIdFromAccessToken(sessionToken);
  if (!currentSessionId) return { ok: false };

  let adminId: string;
  try {
    adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }

  let revoked = false;
  try {
    revoked = await revokeSupabaseSession(sessionToken, "others");
  } catch {
    revoked = false;
  }
  if (!revoked) return { ok: false };

  try {
    await deactivateOtherDeviceLogin(adminId, currentSessionId);
    revalidatePath("/[lang]/admin/profile", "page");
    revalidatePath("/[lang]/admin", "page");
  } catch {
    return { ok: false }; // remote revoked; local device sync failed.
  }
  return { ok: true };
}
