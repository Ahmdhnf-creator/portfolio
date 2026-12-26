"use client";

import { setAdminLanguage } from "@/app/[lang]/admin/language-actions";
import {
  ADMIN_FEEDBACK_DURATION_MS,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useToast } from "@/components/ui";

import type { Locale } from "@/i18n/config";

export function AdminLanguageSwitch({
  locale,
  feedback,
}: {
  locale: Locale;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
}) {
  const show = useToast().show;

  async function selectLanguage(target: Locale): Promise<void> {
    try {
      await setAdminLanguage(target);
      show({
        message: feedback.success,
        tone: "success",
        durationMs: ADMIN_FEEDBACK_DURATION_MS,
      });
    } catch {
      show({
        message: feedback.failure,
        tone: "error",
        durationMs: ADMIN_FEEDBACK_DURATION_MS,
      });
      throw new Error("Language preference failed."); // no raw error output.
    }
  }

  return <LanguageSwitch locale={locale} onSelect={selectLanguage} />;
}
