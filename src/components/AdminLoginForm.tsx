"use client";

import Link from "next/link";
import { useState } from "react";

import { Button, FormField, Input, Switch } from "@/components/ui";

import { submitAdminLogin } from "@/app/[lang]/admin/login/actions";

type FieldName = "email" | "password";

type ValidationLabels = {
  form: string;
  emailRequired: string;
  emailInvalid: string;
  passwordRequired: string;
};

type LoginLabels = {
  email: string;
  password: string;
  rememberMe: string;
  forgotPassword: string;
  submit: string;
  errors: ValidationLabels;
};

function validate(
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

export function AdminLoginForm({
  labels,
  forgotPasswordHref,
  lang,
}: {
  labels: LoginLabels;
  forgotPasswordHref: string;
  lang: string;
}) {
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldName, string>>
  >({});
  const [formError, setFormError] = useState("");

  return (
    <form
      noValidate
      onSubmit={async (event) => {
        event.preventDefault(); // server session verifier + `requireAdmin`.
        const form = event.currentTarget;
        const formData = new FormData(form);
        const email = String(formData.get("email") ?? "");
        const password = String(formData.get("password") ?? "");
        const errors = validate(email, password, labels.errors);
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) {
          setFormError(labels.errors.form);
          return;
        }

        setFormError("");
        const result = await submitAdminLogin(formData, lang);
        if (result?.ok === false) setFormError(labels.errors.form);
      }}
      className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5 sm:p-6"
    >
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

      {formError ? (
        <p id="admin-login-error" role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="w-full">
        {labels.submit}
      </Button>
    </form>
  );
}
