"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { defaultLocale, hasLocale } from "@/i18n/config";
import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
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
    try {
      await requireAdmin(getAuthenticatedAdminUid);
    } catch {
      /* still clear local session */
    }
    await revokeSupabaseSession(sessionToken).catch(() => false);
  }

  for (const name of LOGOUT_SESSION_COOKIES) cookieStore.delete(name);

  const safeLocale = hasLocale(locale) ? locale : defaultLocale;
  redirect(`/${safeLocale}/admin/login`); // no logout email.
}
