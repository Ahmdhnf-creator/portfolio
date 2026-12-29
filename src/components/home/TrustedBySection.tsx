"use client";

import Image from "next/image";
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

        <ul className="grid w-full list-none gap-4 sm:grid-cols-2 lg:mt-[calc(170*var(--e))] lg:gap-x-[calc(28*var(--e))] lg:gap-y-[calc(30*var(--e))]">
          {labels.cards.map((card) => (
            <li
              key={card.name}
              className="relative flex min-h-[160px] overflow-hidden rounded-lg border border-zinc-200 bg-white lg:min-h-[calc(758*var(--e))]"
            >
              {/* Image kiri — tampilkan hanya bagian ilustrasi (kiri gambar) */}
              <div className="relative w-[45%] shrink-0 overflow-hidden">
                <Image
                  src={card.image}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(min-width: 1024px) 45vw, 45vw"
                  className="object-cover object-left"
                />
                {/* Gradient fade di tepi kanan image */}
                <div className="absolute inset-y-0 right-0 w-[40%] bg-gradient-to-r from-transparent to-white" />
              </div>
              {/* Teks kanan — menutupi bagian teks yang ada di dalam gambar */}
              <div className="relative flex flex-1 flex-col justify-center bg-white p-4 lg:p-[calc(80*var(--e))]">
                <p className="text-lg font-semibold text-ink lg:text-[calc(110*var(--e))] lg:leading-none">
                  {card.name}
                </p>
                <p className="mt-2 text-sm leading-6 text-muted lg:mt-[calc(52*var(--e))] lg:text-[calc(76*var(--e))] lg:leading-[calc(80*var(--e))]">
                  {card.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
