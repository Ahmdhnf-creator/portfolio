"use client";

import { useId } from "react";

import { CtaButton } from "@/components/CtaButton";

// TalkMiniForm redesign: mini-form footer "LET'S TALK".
// Submit hanya mengarahkan ke section kontak (#contact) — tidak ada
// pengiriman data apa pun dari form ini.
export function TalkMiniForm({
  labels,
}: {
  labels: {
    talkLabel: string;
    talkNamePlaceholder: string;
    workTogether: string;
  };
}) {
  const inputId = useId();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        window.location.hash = "contact";
      }}
      className="flex flex-col gap-grid-lg lg:mt-[calc(1042*var(--f))] lg:gap-0"
    >
      <label
        htmlFor={inputId}
        className="text-sm font-semibold tracking-wide text-ink uppercase"
      >
        {labels.talkLabel}{" "}
        <span aria-hidden="true" className="text-red-600">
          *
        </span>
      </label>
      <div className="relative lg:mt-[calc(100*var(--f))] lg:w-[calc(1581*var(--f))]">
        <input
          id={inputId}
          type="text"
          placeholder={labels.talkNamePlaceholder}
          className="w-full border-b border-zinc-300 bg-transparent py-2 pr-8 text-sm text-ink placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-muted"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      </div>
      <CtaButton
        type="submit"
        className="lg:mt-[calc(175*var(--f))] lg:self-start"
      >
        {labels.workTogether}
      </CtaButton>
    </form>
  );
}
