"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { fadeUp } from "@/lib/motion";

import en from "@/i18n/messages/en.json";

// AboutSection redesign: mengikuti docs/design/sectionabout/full section about.png
// (canvas 5223x3962). Semua ukuran desktop memakai px desain dikali --s
// (= 1px desain), sehingga proporsi identik dengan referensi di lebar apa pun.
// Layout mobile memakai token tipografi biasa.
// Motion: entrance reveal ekspresif lewat framer-motion (fadeUp) saat
// elemen masuk viewport.
export function AboutSection({ labels }: { labels: (typeof en)["about"] }) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-24 lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--s:calc(100vw/5223)] lg:pr-[calc(536*var(--s))] lg:pl-[calc(615*var(--s))]"
    >
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        className="flex flex-col gap-grid-lg lg:grid lg:grid-cols-[calc(2090*var(--s))_calc(1795*var(--s))] lg:items-start lg:justify-between lg:gap-0"
      >
        {/* Kolom kiri: label + headline + foto bergaris */}
        <div className="flex flex-col items-start gap-grid-lg lg:relative lg:min-h-[calc(2775*var(--s))] lg:w-full lg:gap-0">
          <p className="text-sm leading-none font-normal text-ink uppercase md:text-base">
            {labels.title}
          </p>
          <h2
            id="about-title"
            className="font-display text-h1 leading-tight font-semibold text-ink uppercase lg:mt-[calc(96*var(--s))] lg:w-[9.5em] lg:text-[calc(5.963*var(--u))] lg:leading-[calc(312*var(--s))]"
          >
            {labels.headline}
          </h2>

          <div className="relative w-full overflow-hidden lg:absolute lg:top-[calc(922*var(--s))] lg:left-0 lg:w-[calc(2090*var(--s))]">
            <Image
              src="/design/about-portrait.webp"
              alt={labels.portrait.alt}
              width={2091}
              height={1854}
              sizes="(min-width:1024px) 40vw, 100vw"
              className="block h-auto w-full"
            />
            {/* dua pita putih pemotong foto, posisi sesuai desain */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-[32.7%] h-[0.92%] bg-white lg:top-[calc(606*var(--s))] lg:h-[calc(17*var(--s))]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-[66.32%] h-[0.97%] bg-white lg:top-[calc(1229*var(--s))] lg:h-[calc(18*var(--s))]"
            />
          </div>
        </div>

        {/* Kolom kanan: bio + bahasa */}
        <div className="flex flex-col gap-grid-lg lg:gap-0 lg:pt-[calc(915*var(--s))]">
          <div className="flex flex-col gap-grid-lg lg:gap-0">
            <p className="font-display text-sm leading-none font-semibold text-ink uppercase lg:text-[calc(3.809*var(--u))]">
              {labels.personalIntroduction.title}
            </p>
            <p className="text-lead text-muted lg:mt-[calc(60*var(--s))] lg:text-[calc(92*var(--s))] lg:leading-[calc(107/92)]">
              {labels.personalIntroduction.body}
            </p>
          </div>

          <div className="flex flex-col gap-grid-lg lg:mt-[calc(155*var(--s))] lg:gap-0">
            <p className="flex items-center gap-3 text-sm font-semibold tracking-wide text-ink uppercase lg:gap-[calc(40*var(--s))] lg:text-[calc(87*var(--s))] lg:font-normal lg:tracking-normal lg:normal-case">
              <Image
                src="/design/language-icon.png"
                alt=""
                aria-hidden="true"
                width={135}
                height={135}
                className="h-5 w-5 object-contain lg:h-[calc(112*var(--s))] lg:w-[calc(112*var(--s))]"
              />
              {labels.languages.label}
            </p>
            <ul className="flex list-none flex-col gap-grid-lg lg:mt-[calc(68*var(--s))] lg:max-w-[calc(1744*var(--s))] lg:gap-[calc(43*var(--s))]">
              {labels.languages.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center gap-3 text-ink lg:gap-[calc(20*var(--s))] lg:text-[calc(95*var(--s))]"
                >
                  <span className="shrink-0 text-muted">{item.name}</span>
                  <span
                    aria-hidden="true"
                    className="flex-1 border-t border-zinc-300"
                  />
                  <span className="shrink-0 text-muted">{item.percent}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
