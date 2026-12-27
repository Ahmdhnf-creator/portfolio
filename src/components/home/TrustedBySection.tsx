"use client";

import { motion } from "framer-motion";

import { Decoration } from "@/components/Decoration";
import { fadeUp } from "@/lib/motion";

import en from "@/i18n/messages/en.json";

// TrustedBySection (section "experience") redesign: mengikuti
// docs/design/sectionexperience/full section experience.png (canvas
// 5952x3774). Ukuran desktop memakai px desain lewat --e.
// Motion: entrance reveal ekspresif lewat framer-motion (fadeUp) saat
// elemen masuk viewport.
export function TrustedBySection({
  labels,
}: {
  labels: (typeof en)["home"]["trusted"];
}) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="relative scroll-mt-24 lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--e:calc(100vw/5952)] lg:px-[calc(611*var(--e))]"
    >
      <Decoration
        name="html"
        className="-z-10"
        style={{
          left: "-30.85vw",
          top: "-34.02vw",
          width: "54.92vw",
          height: "55.04vw",
        }}
      />
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        className="flex flex-col items-center gap-grid-lg lg:gap-0"
      >
        <div className="flex flex-col items-center gap-grid-lg text-center lg:gap-0">
          <p className="text-sm leading-none font-normal text-ink uppercase md:text-base">
            {labels.label}
          </p>
          <h2
            id="experience-title"
            className="max-w-[26rem] font-display text-h1 leading-tight font-semibold text-ink uppercase lg:mt-[calc(55*var(--e))] lg:max-w-[8.76em] lg:text-[calc(5.963*var(--u))] lg:leading-[calc(372*var(--e))]"
          >
            {labels.heading}
          </h2>
        </div>

        <ul className="grid w-full list-none gap-0 sm:grid-cols-2 lg:mt-[calc(170*var(--e))] lg:gap-x-[calc(28*var(--e))] lg:gap-y-[calc(30*var(--e))]">
          {labels.cards.map((card) => (
            <li
              key={card.name}
              className="flex flex-col gap-grid border border-zinc-200 bg-white p-5 lg:min-h-[calc(758*var(--e))] lg:gap-0 lg:pt-[calc(150*var(--e))] lg:pr-[calc(100*var(--e))] lg:pb-[calc(100*var(--e))] lg:pl-[calc(100*var(--e))]"
            >
              <p className="text-lg font-normal text-ink lg:text-[calc(110*var(--e))] lg:leading-none">
                {card.name}
              </p>
              <p className="text-sm leading-6 text-muted lg:mt-[calc(52*var(--e))] lg:text-[calc(76*var(--e))] lg:leading-[calc(80*var(--e))]">
                {card.body}
              </p>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
