"use server";

import { cookies } from "next/headers";

import { logoutAdminOtherSessions } from "@/app/[lang]/admin/logout/actions";
import { hasLocale } from "@/i18n/config";
import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { prisma } from "@/lib/db";
import { ADMIN_SESSION_COOKIE } from "@/lib/supabase-session";

const PLACEHOLDER = "[...]";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type OkResult = { ok: boolean };
type AdminEmailChangeResult = OkResult & { verificationSent?: boolean };
type RevokeOtherSessions = () => Promise<OkResult>;

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  return value === PLACEHOLDER ? "" : value;
}

function supabaseUrl(): string {
  return readRequiredEnv("SUPABASE_URL").replace(/\/$/, "");
}

function siteUrl(): string {
  const raw =
    readRequiredEnv("SITE_URL") ||
    readRequiredEnv("NEXT_PUBLIC_SITE_URL") ||
    readRequiredEnv("VERCEL_PROJECT_PRODUCTION_URL") ||
    readRequiredEnv("VERCEL_URL") ||
    "http://localhost:3001";
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

function normalizedEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}

async function currentSessionToken(): Promise<string> {
  const sessionToken = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value ?? "";
  if (sessionToken.trim() === "") throw new Error("Session required.");
  return sessionToken.trim();
}

async function duplicateEmail(
  email: string,
  adminId: string,
): Promise<boolean> {
  const existing = await prisma.admin.findUnique({
    where: { email },
    select: { id: true },
  });
  return existing !== null && existing.id !== adminId;
}

export async function requestAdminEmailChange(
  formData: FormData,
  locale: string,
): Promise<AdminEmailChangeResult> {
  try {
    if (!(formData instanceof FormData)) return { ok: false };
    const email = normalizedEmail(formData.get("email"));
    if (!validEmail(email)) return { ok: false };

    const adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { email: true },
    });
    if (!admin) return { ok: false };
    if (admin.email.trim().toLowerCase() === email) {
      return { ok: true, verificationSent: false };
    }
    if (await duplicateEmail(email, adminId)) return { ok: false };

    const baseUrl = supabaseUrl();
    const anonKey = readRequiredEnv("SUPABASE_ANON_KEY");
    if (baseUrl === "" || anonKey === "") return { ok: false };

    const sessionToken = await currentSessionToken();
    const lang = hasLocale(locale) ? locale : "en";
    const profileUrl = `${siteUrl()}/${lang}/admin/profile`;
    const response = await fetch(
      `${baseUrl}/auth/v1/user?redirect_to=${encodeURIComponent(profileUrl)}`,
      {
        method: "PUT",
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${sessionToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }), // only email; no other fields.
        cache: "no-store",
      },
    );
    if (!response.ok) return { ok: false };
    return { ok: true, verificationSent: true };
  } catch {
    return { ok: false }; // no raw provider/DB error + no token output.
  }
}

export async function syncAdminEmailFromSupabase(
  revokeOtherSessions: RevokeOtherSessions = logoutAdminOtherSessions,
): Promise<OkResult> {
  try {
    const adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { authUid: true, email: true },
    });
    if (!admin) return { ok: false };

    const baseUrl = supabaseUrl();
    const anonKey = readRequiredEnv("SUPABASE_ANON_KEY");
    if (baseUrl === "" || anonKey === "") return { ok: false };

    const sessionToken = await currentSessionToken();
    const response = await fetch(`${baseUrl}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${sessionToken}` },
      cache: "no-store",
    });
    if (!response.ok) return { ok: false };

    const body = (await response.json()) as {
      id?: unknown;
      email?: unknown;
      user?: { id?: unknown; email?: unknown };
    };
    const verifiedUser = body.user ?? body;
    if (
      typeof verifiedUser.id !== "string" ||
      verifiedUser.id !== admin.authUid
    ) {
      return { ok: false };
    }
    const verifiedEmail = normalizedEmail(verifiedUser.email);
    if (!validEmail(verifiedEmail)) return { ok: false };
    if (admin.email.trim().toLowerCase() === verifiedEmail) return { ok: true };
    if (await duplicateEmail(verifiedEmail, adminId)) return { ok: false };

    await prisma.admin.update({
      where: { id: adminId },
      data: { email: verifiedEmail }, // only verified email.
    });

    // Email change ends other sessions; current session remains logged in.
    return { ok: (await revokeOtherSessions()).ok };
  } catch {
    return { ok: false }; // no raw provider/DB error + no token output.
  }
}
