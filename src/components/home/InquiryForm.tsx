"use client";

import { useId, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { submitInquiryAction } from "@/app/[lang]/contact-inquiry/actions";
import { CtaButton } from "@/components/CtaButton";
import { fadeUp } from "@/lib/motion";
import type { Locale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";

const INPUT_CLASSES =
  "w-full border-b border-zinc-300 bg-transparent py-2 text-sm text-ink placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none";

const LABEL_CLASSES = "text-sm font-semibold tracking-wide text-ink uppercase";

function RequiredMarker() {
  return (
    <span aria-hidden="true" className="text-red-600">
      *
    </span>
  );
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-ink lg:h-[calc(68*var(--c))] lg:w-[calc(68*var(--c))]"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

type Status = "idle" | "sending" | "success" | "error";

// Nilai sentinel untuk opsi "tulis sendiri" pada select.
const OPTION_WRITE = "write";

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

// InquiryForm redesign: mengikuti docs/design/sectioncontact.
// Form kontak fungsional lewat server action Resend, dengan honeypot
// anti-spam. Dropdown hanya tampil bila daftar opsi sudah diisi pemilik.
export function InquiryForm({
  labels,
  locale,
}: {
  labels: (typeof en)["home"]["contact"];
  locale: Locale;
}) {
  const isReducedMotion = useReducedMotion();
  const motionInitial = isReducedMotion ? "visible" : "hidden";
  const [status, setStatus] = useState<Status>("idle");
  const [customType, setCustomType] = useState(false);
  const nameId = useId();
  const emailId = useId();
  const projectTypeId = useId();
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
      setCustomType(false);
    } else {
      setStatus("error");
    }
  }

  return (
    <motion.form
      variants={fadeUp}
      initial={motionInitial}
      whileInView="visible"
      onSubmit={handleSubmit}
      className="grid w-full gap-grid-lg sm:grid-cols-2 lg:mt-[calc(380*var(--c))] lg:gap-x-[calc(535*var(--c))]"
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
        <label htmlFor={nameId} className={LABEL_CLASSES}>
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
        <label htmlFor={emailId} className={LABEL_CLASSES}>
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

      <div className="flex flex-col gap-grid sm:col-span-2">
        <label htmlFor={projectTypeId} className={LABEL_CLASSES}>
          {labels.projectType} <RequiredMarker />
        </label>
        <div className="relative">
          <select
            id={projectTypeId}
            name="projectType"
            required
            defaultValue=""
            disabled={customType}
            onChange={(event) =>
              setCustomType(event.target.value === OPTION_WRITE)
            }
            className={`${INPUT_CLASSES} appearance-none pr-6`}
          >
            <option value="" disabled>
              {labels.projectType}
            </option>
            {labels.projectTypes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
            <option value={OPTION_WRITE}>{labels.projectTypeWriteLabel}</option>
          </select>
          <Chevron />
        </div>
        {customType ? (
          <input
            name="projectType"
            type="text"
            required
            placeholder={labels.projectTypeCustomPlaceholder}
            aria-label={labels.projectTypeCustomPlaceholder}
            className={INPUT_CLASSES}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-grid sm:col-span-2">
        <label htmlFor={messageId} className={LABEL_CLASSES}>
          {labels.message} <RequiredMarker />
        </label>
        <textarea
          id={messageId}
          name="message"
          required
          rows={5}
          placeholder={labels.messagePlaceholder}
          className={`${INPUT_CLASSES} resize-none`}
        />
      </div>

      <div className="flex justify-center sm:col-span-2">
        <CtaButton
          type="submit"
          disabled={status === "sending"}
          className="lg:mt-[calc(211*var(--c))]"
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
    </motion.form>
  );
}
