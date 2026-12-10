"use client";

import Link from "next/link";
import { useState } from "react";

import { requestForgotPassword } from "@/app/[lang]/admin/forgot-password/actions";
import { Button, FormField, Input } from "@/components/ui";

export function ForgotPasswordForm({
  labels,
  lang,
  loginHref,
}: {
  labels: {
    email: string;
    submit: string;
    sent: string;
    backToLogin: string;
    errors: { form: string; emailRequired: string; emailInvalid: string };
  };
  lang: string;
  loginHref: string;
}) {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState("");
  const [emailError, setEmailError] = useState("");

  return (
    <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5 sm:p-6">
      {sent ? (
        <p
          id="forgot-password-status"
          role="status"
          className="text-sm text-muted"
        >
          {labels.sent}
        </p>
      ) : (
        <form
          noValidate
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            const email = String(formData.get("email") ?? "").trim();

            if (email === "") {
              setEmailError(labels.errors.emailRequired);
              setFormError(labels.errors.form);
              return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              setEmailError(labels.errors.emailInvalid);
              setFormError(labels.errors.form);
              return;
            }

            setEmailError("");
            setFormError("");
            await requestForgotPassword(formData, lang); // no test value output.
            setSent(true); // same rendered + no account existence leak.
          }}
          className="flex flex-col gap-5"
        >
          <FormField label={labels.email} error={emailError}>
            <Input
              name="email"
              type="email"
              required
              invalid={Boolean(emailError)}
              autoComplete="email"
              autoFocus
            />
          </FormField>
          {formError ? (
            <p
              id="forgot-password-error"
              role="alert"
              className="text-sm text-red-700"
            >
              {formError}
            </p>
          ) : null}
          <Button type="submit" className="w-full">
            {labels.submit}
          </Button>
        </form>
      )}

      <Link
        href={loginHref}
        className="rounded-sm text-sm font-medium text-ink underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
      >
        {labels.backToLogin}
      </Link>
    </div>
  );
}
