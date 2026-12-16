"use client";

import { useId, useState, type FormEvent } from "react";

import { submitInquiryAction } from "@/app/[lang]/contact-inquiry/actions";
import { CtaButton } from "@/components/CtaButton";
import type { Locale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";

const INPUT_CLASSES =
  "w-full border-b border-zinc-300 bg-transparent py-2 text-sm text-ink placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none";

function RequiredMarker() {
  return (
    <span aria-hidden="true" className="text-red-600">
      *
    </span>
  );
}

type Status = "idle" | "sending" | "success" | "error";

// Transport failures (network/RSC) must not wedge the form in
// "sending": any throw from submit becomes a plain `false`.
export async function runInquirySubmit(
  formData: FormData,
  submit: (formData: FormData) => Promise<{ ok: boolean }>,
): Promise<boolean> {
  try {
    return (await submit(formData)).ok;
  } catch {
    return false;
  }
}

// InquiryForm redesign (Task 5): form kontak fungsional lewat server
// action Resend, dengan honeypot anti-spam. Dropdown hanya tampil
// bila daftar opsi sudah diisi pemilik.
export function InquiryForm({
  labels,
  locale,
}: {
  labels: (typeof en)["home"]["contact"];
  locale: Locale;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const nameId = useId();
  const emailId = useId();
  const projectTypeId = useId();
  const budgetId = useId();
  const messageId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    setStatus("sending");
    const ok = await runInquirySubmit(new FormData(form), submitInquiryAction);
    if (ok) {
      setStatus("success");
      form.reset();
    } else {
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid w-full gap-grid-lg sm:grid-cols-2"
    >
      <input type="hidden" name="locale" value={locale} />

      <div aria-hidden="true" className="sr-only">
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div className="flex flex-col gap-grid">
        <label
          htmlFor={nameId}
          className="text-sm font-semibold tracking-wide text-ink uppercase"
        >
          {labels.fullName} <RequiredMarker />
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          required
          placeholder={labels.fullNamePlaceholder}
          className={INPUT_CLASSES}
        />
      </div>

      <div className="flex flex-col gap-grid">
        <label
          htmlFor={emailId}
          className="text-sm font-semibold tracking-wide text-ink uppercase"
        >
          {labels.email} <RequiredMarker />
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          placeholder={labels.emailPlaceholder}
          className={INPUT_CLASSES}
        />
      </div>

      {labels.projectTypes.length > 0 ? (
        <div className="flex flex-col gap-grid">
          <label
            htmlFor={projectTypeId}
            className="text-sm font-semibold tracking-wide text-ink uppercase"
          >
            {labels.projectType} <RequiredMarker />
          </label>
          <select
            id={projectTypeId}
            name="projectType"
            required
            defaultValue=""
            className={INPUT_CLASSES}
          >
            <option value="" disabled>
              {labels.projectType}
            </option>
            {labels.projectTypes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {labels.budgets.length > 0 ? (
        <div className="flex flex-col gap-grid">
          <label
            htmlFor={budgetId}
            className="text-sm font-semibold tracking-wide text-ink uppercase"
          >
            {labels.budget} <RequiredMarker />
          </label>
          <select
            id={budgetId}
            name="budget"
            required
            defaultValue=""
            className={INPUT_CLASSES}
          >
            <option value="" disabled>
              {labels.budgetPlaceholder}
            </option>
            {labels.budgets.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="flex flex-col gap-grid sm:col-span-2">
        <label
          htmlFor={messageId}
          className="text-sm font-semibold tracking-wide text-ink uppercase"
        >
          {labels.message} <RequiredMarker />
        </label>
        <textarea
          id={messageId}
          name="message"
          required
          rows={5}
          placeholder={labels.messagePlaceholder}
          className={INPUT_CLASSES}
        />
      </div>

      <div className="sm:col-span-2">
        <CtaButton
          type="submit"
          disabled={status === "sending"}
          className="w-full"
        >
          {labels.submit}
        </CtaButton>
      </div>

      <p aria-live="polite" className="text-sm text-muted sm:col-span-2">
        {status === "success"
          ? labels.success
          : status === "error"
            ? labels.error
            : ""}
      </p>
    </form>
  );
}
