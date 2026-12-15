"use server";

import { type Locale, defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getInquiryRecipient, sendInquiryEmail } from "@/lib/inquiry-email";

// submitInquiryAction (Task 5): validasi server + honeypot, lalu kirim
// email ke akun admin via Resend. Selalu mengembalikan { ok } polos —
// tidak pernah melempar / membocorkan detail error mentah.
export async function submitInquiryAction(
  formData: FormData,
): Promise<{ ok: boolean }> {
  try {
    // (1) Honeypot: bot terisi -> pura-pura sukses, tidak mengirim.
    const website = String(formData.get("website") ?? "").trim();
    if (website !== "") return { ok: true };

    // (2) Locale (fallback default bila tidak valid).
    const localeValue = String(formData.get("locale") ?? "");
    const locale: Locale = hasLocale(localeValue) ? localeValue : defaultLocale;
    const dictionary = await getDictionary(locale);
    const contact = dictionary.home.contact;

    // (3) Nama 2–100 karakter.
    const name = String(formData.get("name") ?? "").trim();
    if (name.length < 2 || name.length > 100) return { ok: false };

    // (4) Email valid, maks 254 karakter.
    const email = String(formData.get("email") ?? "").trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false };
    }

    // (5) Pesan 10–2000 karakter.
    const message = String(formData.get("message") ?? "").trim();
    if (message.length < 10 || message.length > 2000) return { ok: false };

    // (6) Dropdown hanya divalidasi bila daftar opsinya terisi pemilik.
    // (Array JSON kosong ter-infer `never[]`; tipekan sebagai string[].)
    const projectTypes: string[] = contact.projectTypes;
    const budgets: string[] = contact.budgets;
    let projectType = "";
    if (projectTypes.length > 0) {
      projectType = String(formData.get("projectType") ?? "").trim();
      if (!projectTypes.includes(projectType)) return { ok: false };
    }
    let budget = "";
    if (budgets.length > 0) {
      budget = String(formData.get("budget") ?? "").trim();
      if (!budgets.includes(budget)) return { ok: false };
    }

    // (7) Penerima dari DB.
    const to = await getInquiryRecipient();
    if (to === null) return { ok: false };

    // (8) Kirim.
    const detailLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      ...(projectType !== "" ? [`Project type: ${projectType}`] : []),
      ...(budget !== "" ? [`Budget: ${budget}`] : []),
      "",
      message,
    ];
    const sent = await sendInquiryEmail({
      to,
      subject: `New portfolio inquiry from ${name.replace(/[\r\n]+/g, " ").trim()}`,
      text: detailLines.join("\n"),
      replyTo: email,
    });
    return { ok: sent };
  } catch {
    return { ok: false };
  }
}
