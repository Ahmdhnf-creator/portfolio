"use server";

import { defaultLocale, hasLocale } from "@/i18n/config";

const PLACEHOLDER = "[...]";

function supabaseUrl(): string {
  return process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
}

function serviceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}

function siteUrl(): string {
  const raw =
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim() ||
    "http://localhost:3001";
  if (raw === PLACEHOLDER) return "http://localhost:3001";
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

async function sendResetEmail(
  email: string,
  resetLink: string,
  locale: string,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (
    apiKey === "" ||
    apiKey === PLACEHOLDER ||
    from === "" ||
    from === PLACEHOLDER
  ) {
    return false; // rendered generic; no provider error output + no secret.
  }

  const inIndonesian = locale === "id";
  const subject = inIndonesian
    ? "Reset Password Admin"
    : "Reset admin password";
  const text = inIndonesian
    ? `Gunakan tautan sekali pakai ini untuk reset password. Tautan berlaku terbatas dan akan kedaluwarsa. Jika Anda tidak meminta reset, abaikan email ini.\n\n${resetLink}`
    : `Use this single-use link to reset your password. It expires and can only be used once. If you did not request a reset, ignore this email.\n\n${resetLink}`;

  try {
    const response = await fetch(
      `${process.env.RESEND_API_URL?.trim().replace(/\/$/, "") || "https://api.resend.com"}/emails`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: [email], subject, text }),
      },
    );
    return response.ok;
  } catch {
    return false;
  }
}

export async function requestForgotPassword(
  formData: FormData,
  locale: string,
): Promise<{ ok: true }> {
  const rawEmail = formData.get("email");
  const email =
    typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

  // Generic rendered + no test value + no printed + no account existence leak.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: true };

  const lang = hasLocale(locale) ? locale : defaultLocale;
  const resetUrl = `${siteUrl()}/${lang}/admin/reset-password`;
  const supabase = supabaseUrl();
  const serviceKey = serviceRoleKey();

  // `rendered`.
  if (
    supabase === "" ||
    supabase === PLACEHOLDER ||
    serviceKey === "" ||
    serviceKey === PLACEHOLDER
  ) {
    return { ok: true };
  }

  try {
    const response = await fetch(`${supabase}/auth/v1/admin/generate-link`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "recovery",
        email,
        options: { redirect_to: resetUrl }, // `rendered`.
      }),
    });
    if (!response.ok) return { ok: true }; // no account existence + no error output.

    const generated = (await response.json()) as {
      action_link?: unknown;
      properties?: { action_link?: unknown };
    };
    const resetLink =
      typeof generated.action_link === "string" && generated.action_link !== ""
        ? generated.action_link
        : typeof generated.properties?.action_link === "string" &&
            generated.properties.action_link !== ""
          ? generated.properties.action_link
          : null;
    if (!resetLink) return { ok: true };
    await sendResetEmail(email, resetLink, lang); // `rendered`.
  } catch {
    // no raw provider error + no printed secret + no test value.
  }

  return { ok: true }; // same response + no account existence reveal.
}
