"use server";

import { cookies } from "next/headers";

import { logoutAdminOtherSessions } from "@/app/[lang]/admin/logout/actions";
import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { prisma } from "@/lib/db";
import {
  ADMIN_SESSION_COOKIE,
  revokeSupabaseSession,
} from "@/lib/supabase-session";

const PLACEHOLDER = "[...]";

type OkResult = { ok: boolean };
type RevokeOtherSessions = () => Promise<OkResult>;
export type ChangePasswordResult =
  | { ok: true }
  | {
      ok: false;
      reason:
        | "required"
        | "mismatch"
        | "currentPassword"
        | "unauthorized"
        | "update"
        | "invalidation";
    };

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  return value === PLACEHOLDER ? "" : value;
}

function invalid(
  reason: Extract<ChangePasswordResult, { ok: false }>["reason"],
): ChangePasswordResult {
  return { ok: false, reason };
}

async function revokeVerificationSession(accessToken: string): Promise<void> {
  if (accessToken.trim() === "") return;
  await revokeSupabaseSession(accessToken, "local").catch(() => false);
}

export async function changeAdminPassword(
  formData: FormData,
  revokeOtherSessions: RevokeOtherSessions = logoutAdminOtherSessions,
): Promise<ChangePasswordResult> {
  if (!(formData instanceof FormData)) return invalid("required");
  const currentPasswordValue = formData.get("currentPassword");
  const newPasswordValue = formData.get("newPassword");
  const confirmPasswordValue = formData.get("confirmPassword");
  if (
    typeof currentPasswordValue !== "string" ||
    typeof newPasswordValue !== "string" ||
    typeof confirmPasswordValue !== "string" ||
    currentPasswordValue === "" ||
    newPasswordValue === "" ||
    confirmPasswordValue === ""
  ) {
    return invalid("required"); // no trim + no print.
  }
  const currentPassword = currentPasswordValue;
  const newPassword = newPasswordValue;
  if (newPassword !== confirmPasswordValue) return invalid("mismatch");

  let adminId: string;
  try {
    adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  } catch {
    return invalid("unauthorized"); // no raw provider/DB error output.
  }

  const admin = await prisma.admin
    .findUnique({
      where: { id: adminId },
      select: { email: true },
    })
    .catch(() => null);
  if (!admin) return invalid("unauthorized");

  const sessionToken = (
    (await cookies()).get(ADMIN_SESSION_COOKIE)?.value ?? ""
  ).trim();
  if (sessionToken === "") return invalid("unauthorized");

  const supabaseUrl = readRequiredEnv("SUPABASE_URL").replace(/\/$/, "");
  const anonKey = readRequiredEnv("SUPABASE_ANON_KEY");
  if (supabaseUrl === "" || anonKey === "") return invalid("update");

  let verificationAccessToken = "";
  try {
    const verifyResponse = await fetch(
      `${supabaseUrl}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          email: admin.email.trim().toLowerCase(),
          password: currentPassword, // verify old password + no print.
        }),
        cache: "no-store",
      },
    );
    if (!verifyResponse.ok) return invalid("currentPassword");
    const verificationSession = (await verifyResponse
      .json()
      .catch(() => null)) as { access_token?: unknown } | null;
    if (typeof verificationSession?.access_token === "string") {
      verificationAccessToken = verificationSession.access_token;
    }
  } catch {
    return invalid("currentPassword"); // no raw provider error output.
  }

  try {
    const updateResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "PUT",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${sessionToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: newPassword }), // only password.
      cache: "no-store",
    });
    if (!updateResponse.ok) {
      await revokeVerificationSession(verificationAccessToken);
      return invalid("update");
    }
  } catch {
    await revokeVerificationSession(verificationAccessToken);
    return invalid("update");
  }

  let revokedOtherSessions = false;
  try {
    revokedOtherSessions = (await revokeOtherSessions()).ok;
  } catch {
    revokedOtherSessions = false; // no raw provider error output.
  }
  if (!revokedOtherSessions) {
    await revokeVerificationSession(verificationAccessToken);
    return invalid("invalidation");
  }

  return { ok: true };
}
