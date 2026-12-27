"use client";

import Link from "next/link";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { useState } from "react";

import {
  requestAdminLogin,
  verifyAdminOtp,
} from "@/app/[lang]/admin/login/actions";
import { ADMIN_FEEDBACK_DURATION_MS } from "@/components/AdminFeedback";
import type { AdminFeedbackMessages } from "@/components/AdminFeedback";
import { Button, FormField, Input, Switch } from "@/components/ui";
import { ToastProvider, useToast } from "@/components/ui";

type FieldName = "email" | "password" | "otp";

type ValidationLabels = {
  form: string;
  emailRequired: string;
  emailInvalid: string;
  passwordRequired: string;
  otpRequired: string;
  otpInvalid: string;
};

type LoginLabels = {
  email: string;
  password: string;
  rememberMe: string;
  forgotPassword: string;
  submit: string;
  otp: string;
  otpSent: string;
  otpSubmit: string;
  errors: ValidationLabels;
};

function validateCredentials(
  email: string,
  password: string,
  errors: ValidationLabels,
): Partial<Record<FieldName, string>> {
  const fieldErrors: Partial<Record<FieldName, string>> = {};
  if (email.trim() === "") fieldErrors.email = errors.emailRequired;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    fieldErrors.email = errors.emailInvalid;
  }
  if (password === "") fieldErrors.password = errors.passwordRequired;
  return fieldErrors;
}

export function AdminLoginForm(props: {
  labels: LoginLabels;
  forgotPasswordHref: string;
  lang: string;
  feedback: AdminFeedbackMessages;
}) {
  // Halaman login admin dirender tanpa AdminLayout, jadi provider toast
  // harus berada DI ATAS komponen yang memanggil useToast.
  return (
    <ToastProvider closeLabel={props.feedback.dismiss}>
      <AdminLoginFormInner {...props} />
    </ToastProvider>
  );
}

function AdminLoginFormInner({
  labels,
  forgotPasswordHref,
  lang,
  feedback,
}: {
  labels: LoginLabels;
  forgotPasswordHref: string;
  lang: string;
  feedback: AdminFeedbackMessages;
}) {
  const [stage, setStage] = useState<"credentials" | "otp">("credentials");
  const [challengeId, setChallengeId] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldName, string>>
  >({});
  const [formError, setFormError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const show = useToast().show;

  function failed(message: string) {
    setFormError(message);
    show({
      message: feedback.failure,
      tone: "error",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    });
  }

  function succeeded(message: string) {
    show({
      message,
      tone: "success",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    });
  }

  return (
    <form
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        setFormError("");
        setOtpSent(false);

        if (stage === "credentials") {
          const email = String(formData.get("email") ?? "");
          const password = String(formData.get("password") ?? "");
          const errors = validateCredentials(email, password, labels.errors);
          setFieldErrors(errors);
          if (Object.keys(errors).length > 0) {
            failed(labels.errors.form);
            return;
          }

          try {
            const result = await requestAdminLogin(formData, lang);
            if (result.ok) {
              setChallengeId(result.challengeId);
              setFieldErrors({});
              setStage("otp");
              setOtpSent(true);
              succeeded(labels.otpSent);
            } else {
              failed(labels.errors.form);
            }
          } catch {
            failed(labels.errors.form); // no raw error output.
          }
          return;
        }

        const otp = String(formData.get("otp") ?? "").trim();
        if (otp === "") {
          setFieldErrors({ otp: labels.errors.otpRequired });
          failed(labels.errors.form);
          return;
        }
        if (!/^\d{6}$/.test(otp)) {
          setFieldErrors({ otp: labels.errors.otpInvalid });
          failed(labels.errors.form);
          return;
        }

        setFieldErrors({});
        try {
          const result = await verifyAdminOtp(formData, lang);
          if (result?.ok === false) failed(labels.errors.otpInvalid);
        } catch (error) {
          if (isRedirectError(error)) {
            succeeded(feedback.success);
            throw error;
          }
          failed(labels.errors.otpInvalid); // no raw error output.
        }
      }}
      className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5 sm:p-6"
    >
      {stage === "credentials" ? (
        <>
          <FormField label={labels.email} error={fieldErrors.email}>
            <Input
              name="email"
              type="email"
              required
              invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              autoFocus
            />
          </FormField>

          <FormField label={labels.password} error={fieldErrors.password}>
            <Input
              name="password"
              type="password"
              required
              invalid={Boolean(fieldErrors.password)}
              autoComplete="current-password"
            />
          </FormField>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Switch
              name="rememberMe"
              checked={rememberMe}
              onCheckedChange={setRememberMe}
              label={labels.rememberMe}
            />
            <Link
              href={forgotPasswordHref}
              className="rounded-sm text-sm font-medium text-ink underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
            >
              {labels.forgotPassword}
            </Link>
          </div>
        </>
      ) : (
        <>
          <input type="hidden" name="challengeId" value={challengeId} />
          {rememberMe ? (
            <input type="hidden" name="rememberMe" value="on" />
          ) : null}
          <FormField label={labels.otp} error={fieldErrors.otp}>
            <Input
              name="otp"
              type="text"
              required
              invalid={Boolean(fieldErrors.otp)}
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              autoFocus
            />
          </FormField>
          {otpSent ? (
            <p role="status" className="text-sm text-muted">
              {labels.otpSent}
            </p>
          ) : null}
        </>
      )}

      {formError ? (
        <p id="admin-login-error" role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="w-full">
        {stage === "credentials" ? labels.submit : labels.otpSubmit}
      </Button>
    </form>
  );
}
