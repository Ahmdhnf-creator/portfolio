"use server";

import { redirect } from "next/navigation";

import { defaultLocale, hasLocale } from "@/i18n/config";

const PLACEHOLDER = "[...]";

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  return value === PLACEHOLDER ? "" : value;
}

export async function resetPassword(
  formData: FormData,
  locale: string,
): Promise<{ ok: false }> {
  const rawPassword = formData.get("newPassword");
  const rawConfirmPassword = formData.get("confirmPassword");
  const newPassword = typeof rawPassword === "string" ? rawPassword : "";
  const confirmPassword =
    typeof rawConfirmPassword === "string" ? rawConfirmPassword : "";

  // No trim + no rendered + no printed + no test value.
  if (
    newPassword === "" ||
    confirmPassword === "" ||
    newPassword !== confirmPassword
  ) {
    return { ok: false };
  }

  const supabaseUrl = readRequiredEnv("SUPABASE_URL").replace(/\/$/, "");
  const anonKey = readRequiredEnv("SUPABASE_ANON_KEY");
  if (supabaseUrl === "" || anonKey === "") return { ok: false };

  let accessToken =
    typeof formData.get("accessToken") === "string"
      ? String(formData.get("accessToken")).trim()
      : "";
  const tokenHash =
    typeof formData.get("tokenHash") === "string"
      ? String(formData.get("tokenHash")).trim()
      : "";
  const recoveryType =
    typeof formData.get("type") === "string"
      ? String(formData.get("type"))
      : "";

  try {
    if (accessToken === "" && tokenHash !== "" && recoveryType === "recovery") {
      const verifyResponse = await fetch(`${supabaseUrl}/auth/v1/verify`, {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ type: "recovery", token_hash: tokenHash }),
      });
      if (!verifyResponse.ok) return { ok: false }; // expired + invalid + `rendered`.
      const session = (await verifyResponse.json()) as {
        access_token?: unknown;
      };
      if (typeof session.access_token === "string") {
        accessToken = session.access_token;
      }
    }
    if (accessToken === "" || recoveryType !== "recovery") return { ok: false };

    const resetResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "PUT",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: newPassword }),
    });
    if (!resetResponse.ok) return { ok: false }; // `rendered`; no raw error + no test.
  } catch {
    return { ok: false }; // no printed + no test value + no rendered `rendered`.
  }

  const lang = hasLocale(locale) ? locale : defaultLocale;
  redirect(`/${lang}/admin/login`); // no rendered + no test + no printed.
}
