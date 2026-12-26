"use client";

import { useId } from "react";

import { CtaButton } from "@/components/CtaButton";

// TalkMiniForm (Task 2 redesign): mini-form footer "LET'S TALK".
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
      className="flex flex-col gap-grid-lg"
    >
      <label
        htmlFor={inputId}
        className="font-display text-sm font-semibold tracking-wide text-ink uppercase"
      >
        {labels.talkLabel}{" "}
        <span aria-hidden="true" className="text-red-600">
          *
        </span>
      </label>
      <input
        id={inputId}
        type="text"
        placeholder={labels.talkNamePlaceholder}
        className="w-full border-b border-zinc-300 bg-transparent py-2 text-sm text-ink placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
      />
      <CtaButton type="submit">{labels.workTogether}</CtaButton>
    </form>
  );
}
