import "server-only";

import { prisma } from "@/lib/db";

// Inquiry email (Task 5): penerima = email akun admin dari DB;
// pengiriman mengikuti pola env-gated Resend yang sama dengan
// security-notifications.ts (tanpa env lengkap -> false, tanpa bocoran).

const PLACEHOLDER = "[...]";

export async function getInquiryRecipient(): Promise<string | null> {
  try {
    const admin = await prisma.admin.findFirst({
      select: { email: true },
    });
    const email = admin?.email?.trim() ?? "";
    return email === "" || email === PLACEHOLDER ? null : email;
  } catch {
    return null;
  }
}

export async function sendInquiryEmail(input: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  const to = input.to.trim().toLowerCase();
  if (
    to === "" ||
    apiKey === "" ||
    apiKey === PLACEHOLDER ||
    from === "" ||
    from === PLACEHOLDER
  ) {
    return false;
  }

  try {
    const response = await fetch(
      `${process.env.RESEND_API_URL?.trim().replace(/\/$/, "") || "https://api.resend.com"}/emails`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: input.subject,
          text: input.text,
          ...(input.replyTo?.trim() ? { reply_to: input.replyTo.trim() } : {}),
        }),
      },
    );
    return response.ok;
  } catch {
    return false;
  }
}
