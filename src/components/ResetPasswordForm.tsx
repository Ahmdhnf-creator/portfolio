"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { isRedirectError } from "next/dist/client/components/redirect-error";

import { resetPassword } from "@/app/[lang]/admin/reset-password/actions";
import {
  ADMIN_FEEDBACK_DURATION_MS,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { Button, FormField, Input } from "@/components/ui";
import { ToastProvider, useToast } from "@/components/ui";

type RecoveryCredentials = {
  accessToken: string;
  tokenHash: string;
  type: string;
};

export function ResetPasswordForm({
  labels,
  lang,
  loginHref,
  feedback,
}: {
  labels: {
    title: string;
    newPassword: string;
    confirmPassword: string;
    submit: string;
    backToLogin: string;
    invalidLink: string;
    errors: {
      form: string;
      passwordRequired: string;
      passwordMismatch: string;
      invalidLink: string;
    };
  };
  lang: string;
  loginHref: string;
  feedback: AdminFeedbackMessages;
}) {
  const [recovery, setRecovery] = useState<RecoveryCredentials>({
    accessToken: "",
    tokenHash: "",
    type: "recovery",
  });
  const [ready, setReady] = useState(false);
  const [checked, setChecked] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const show = useToast().show;

  function showError() {
    show({
      message: feedback.failure,
      tone: "error",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    });
  }

  useEffect(() => {
    function syncRecoveryCredentials() {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const query = new URLSearchParams(window.location.search);
      const recoveryType = query.get("type") ?? hash.get("type") ?? "recovery";
      const accessToken = hash.get("access_token") ?? "";
      const tokenHash = query.get("token_hash") ?? hash.get("token_hash") ?? "";
      const hasRecoveryCredentials =
        (accessToken !== "" && recoveryType === "recovery") ||
        (tokenHash !== "" && recoveryType === "recovery");

      setRecovery({ accessToken, tokenHash, type: recoveryType });
      setReady(hasRecoveryCredentials);
      setChecked(true);
      window.history.replaceState(null, "", window.location.pathname); // no rendered token + no printed + no test value.
    }

    window.addEventListener("hashchange", syncRecoveryCredentials);
    window.dispatchEvent(new Event("hashchange")); // read initial rendered + no rendered.
    return () =>
      window.removeEventListener("hashchange", syncRecoveryCredentials);
  }, []);

  if (checked && !ready) {
    return (
      <ToastProvider closeLabel={feedback.dismiss}>
        <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5 sm:p-6">
          <p role="alert" className="text-sm text-red-700">
            {labels.invalidLink}
          </p>
          <Link
            href={loginHref}
            className="rounded-sm text-sm font-medium text-ink underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
          >
            {labels.backToLogin}
          </Link>
        </div>
      </ToastProvider>
    );
  }

  return (
    <ToastProvider closeLabel={feedback.dismiss}>
      <form
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (!checked || !ready) {
            setFormError(labels.errors.invalidLink);
            showError();
            return;
          }

          const form = event.currentTarget;
          const formData = new FormData(form);
          const newPassword = String(formData.get("newPassword") ?? "");
          const confirmPassword = String(formData.get("confirmPassword") ?? "");
          const errors: typeof fieldErrors = {};

          if (newPassword === "")
            errors.password = labels.errors.passwordRequired;
          if (confirmPassword === "" || confirmPassword !== newPassword) {
            errors.confirmPassword = labels.errors.passwordMismatch;
          }
          setFieldErrors(errors);
          if (Object.keys(errors).length > 0) {
            setFormError(labels.errors.form);
            showError();
            return;
          }

          formData.set("accessToken", recovery.accessToken);
          formData.set("tokenHash", recovery.tokenHash);
          formData.set("type", recovery.type);

          setFormError("");
          try {
            const result = await resetPassword(formData, lang);
            if (result?.ok === false) {
              setFormError(labels.errors.invalidLink);
              showError();
            }
          } catch (error) {
            if (isRedirectError(error)) {
              show({
                message: feedback.success,
                tone: "success",
                durationMs: ADMIN_FEEDBACK_DURATION_MS,
              });
              throw error;
            }
            setFormError(labels.errors.invalidLink); // no raw error output.
            showError();
          }
        }}
        className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5 sm:p-6"
      >
        <h2 className="text-base font-semibold text-ink">{labels.title}</h2>
        <FormField label={labels.newPassword} error={fieldErrors.password}>
          <Input
            name="newPassword"
            type="password"
            required
            invalid={Boolean(fieldErrors.password)}
            autoComplete="new-password"
            autoFocus
          />
        </FormField>
        <FormField
          label={labels.confirmPassword}
          error={fieldErrors.confirmPassword}
        >
          <Input
            name="confirmPassword"
            type="password"
            required
            invalid={Boolean(fieldErrors.confirmPassword)}
            autoComplete="new-password"
          />
        </FormField>
        {formError ? (
          <p
            id="reset-password-error"
            role="alert"
            className="text-sm text-red-700"
          >
            {formError}
          </p>
        ) : null}
        <Button type="submit" className="w-full">
          {labels.submit}
        </Button>
        <Link
          href={loginHref}
          className="rounded-sm text-sm font-medium text-ink underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
        >
          {labels.backToLogin}
        </Link>
      </form>
    </ToastProvider>
  );
}
