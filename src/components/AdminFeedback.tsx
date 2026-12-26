import type { ToastInput } from "@/components/ui";

export const ADMIN_FEEDBACK_DURATION_MS = 5000;

export type AdminFeedbackMessages = {
  success: string;
  failure: string;
  dismiss: string;
};

export async function runAdminMutation(
  operation: () => unknown | Promise<unknown>,
  show: (toast: ToastInput) => void,
  messages: { success: string; failure: string },
): Promise<boolean> {
  try {
    const result = await operation();
    if (
      result &&
      typeof result === "object" &&
      "ok" in result &&
      result.ok === false
    ) {
      throw new Error("not ok"); // no raw error output.
    }
    show({
      message: messages.success,
      tone: "success",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    });
    return true;
  } catch {
    show({
      message: messages.failure,
      tone: "error",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    });
    return false;
  }
}
