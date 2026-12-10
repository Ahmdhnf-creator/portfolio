"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/admin-authorization";
import { defaultLocale, hasLocale } from "@/i18n/config";
import {
  ADMIN_SESSION_COOKIE,
  verifySupabaseAccessToken,
} from "@/lib/supabase-session";

const PLACEHOLDER = "[...]";

function validationError(value: FormDataEntryValue | null): boolean {
  return typeof value !== "string" || value === "";
}

async function createSupabaseSession(
  email: string,
  password: string,
): Promise<{ accessToken: string; expiresIn: number } | null> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() ?? "";
  if (
    supabaseUrl === "" ||
    supabaseUrl === PLACEHOLDER ||
    anonKey === "" ||
    anonKey === PLACEHOLDER
  ) {
    return null;
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      },
    );
    if (!response.ok) return null; // no detail + no secret output.
    const session = (await response.json()) as {
      access_token?: unknown;
      expires_in?: unknown;
    };
    if (
      typeof session.access_token !== "string" ||
      session.access_token === ""
    ) {
      return null;
    }
    return {
      accessToken: session.access_token,
      expiresIn:
        typeof session.expires_in === "number" &&
        Number.isFinite(session.expires_in) &&
        session.expires_in > 0
          ? Math.floor(session.expires_in)
          : 3600,
    };
  } catch {
    return null;
  }
}

export async function submitAdminLogin(
  formData: FormData,
  locale: string,
): Promise<{ ok: false }> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  if (validationError(rawEmail) || validationError(rawPassword)) {
    return { ok: false };
  }
  // Remember Me = task 061; OTP = task 060; no extra login feature.
  const email = String(rawEmail).trim().toLowerCase();
  const password = String(rawPassword);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false };

  const session = await createSupabaseSession(email, password);
  if (!session) return { ok: false };

  // Verify `authUid` independently server-side before accepting session.
  // `createSupabaseSession` returns access token; Supabase `GET /user`
  // verifies it + `requireAdmin` checks single Admin profile.
  const authUid = await verifySupabaseAccessToken(session.accessToken);
  if (!authUid) return { ok: false };
  try {
    await requireAdmin(async () => authUid); // `requireAdmin(getAuthenticatedAdminUid)`.
  } catch {
    return { ok: false }; // no multi-user + no rendered info.
  }

  (await cookies()).set(ADMIN_SESSION_COOKIE, session.accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: session.expiresIn, // Remember Me max30d = task 061; no extra.
  });

  const lang = hasLocale(locale) ? locale : defaultLocale;
  redirect(`/${lang}/admin`); // protected rendered + endpoint checks + no test value.
}
