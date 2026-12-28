"use client";

import { useId } from "react";
import { motion } from "framer-motion";

// TalkMiniForm redesign: mini-form footer "LET'S TALK" sesuai
// docs/design/sectionfooter/full section footer.png — label putih,
// input bergaris #909090, tombol pill putih dengan lingkaran gelap.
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
      className="mt-10 flex flex-col gap-grid-lg lg:absolute lg:top-[calc(2175.5*var(--f))] lg:left-[calc(211*var(--f))] lg:mt-0 lg:w-[calc(1093*var(--f))] lg:gap-0"
    >
      <label
        htmlFor={inputId}
        className="text-sm leading-none font-semibold text-white uppercase lg:text-[calc(52*var(--f))]"
      >
        {labels.talkLabel}{" "}
        <span aria-hidden="true" className="text-[#ff0000]">
          *
        </span>
      </label>
      <div className="relative mt-4 lg:mt-[calc(58*var(--f))] lg:w-full">
        <input
          id={inputId}
          type="text"
          placeholder={labels.talkNamePlaceholder}
          className="w-full border-b border-zinc-600 bg-transparent pt-0 pb-2 pr-10 text-sm text-white placeholder:text-[#878787] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none lg:h-[calc(92.5*var(--f))] lg:border-b-[calc(3*var(--f))] lg:border-[#909090] lg:pr-[calc(60*var(--f))] lg:pb-[calc(37.5*var(--f))] lg:text-[calc(52*var(--f))] lg:leading-none"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 34 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute top-1/2 right-0 h-5 w-7 -translate-y-1/2 text-white lg:top-[calc(14.5*var(--f))] lg:h-[calc(30*var(--f))] lg:w-[calc(42*var(--f))] lg:translate-y-0"
        >
          <rect x="1" y="1" width="32" height="22" rx="2" />
          <path d="m1 3 16 11L33 3" />
        </svg>
      </div>
      <motion.button
        type="submit"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-6 inline-flex items-center justify-between gap-4 self-start rounded-full bg-white py-1.5 pr-1.5 pl-5 text-sm font-normal text-[#444444] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none lg:mt-[calc(84*var(--f))] lg:-ml-[calc(2*var(--f))] lg:h-[calc(135*var(--f))] lg:w-[calc(872*var(--f))] lg:gap-0 lg:py-0 lg:pr-[calc(13.5*var(--f))] lg:pl-[calc(85*var(--f))] lg:text-[calc(52*var(--f))] lg:leading-none"
      >
        <span>{labels.workTogether}</span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#444444] text-white lg:h-[calc(110*var(--f))] lg:w-[calc(110*var(--f))]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 lg:h-[calc(29*var(--f))] lg:w-[calc(43*var(--f))]"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </motion.button>
    </form>
  );
}
