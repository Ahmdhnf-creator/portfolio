"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { Decoration } from "@/components/Decoration";
import { fadeUp, staggerContainer } from "@/lib/motion";

import en from "@/i18n/messages/en.json";

const TOOLS = [
  "figma",
  "inkscape",
  "canva",
  "html",
  "css",
  "javascript",
] as const;

// Hero redesign (Task 3): nama besar dua baris + posisi + logo tools
// dekoratif di kiri, potret pemilik di kanan. Tanpa tombol CTA.
// Komposisi desktop diskalakan mengikuti tinggi layar (--u = 1% lebar hero)
// sehingga selalu muat di layar; gambar menempel ke kanan, teks sejajar
// dengan kontainer navbar.
// Motion: entrance reveal ekspresif lewat framer-motion (fadeUp +
// staggerContainer untuk tools), saat elemen masuk viewport.
export function Hero({ labels }: { labels: (typeof en)["home"]["hero"] }) {
  return (
    <section id="hero" className="scroll-mt-24">
      <div className="relative isolate grid gap-grid-lg lg:mx-[calc(50%-50vw)] lg:h-[calc(var(--hero-w)*0.563)] lg:w-screen lg:max-w-none">
        <Decoration
          name="canva"
          className="-z-10"
          style={{
            left: "26.41vw",
            top: "3.71vw",
            width: "20.96vw",
            height: "14.12vw",
          }}
        />
        <Decoration
          name="canva"
          mobileOnly
          className="-z-10"
          style={{
            left: "35.4vw",
            top: "8.2vw",
            width: "19vw",
            height: "14vw",
          }}
        />
        <div className="relative z-10 col-start-1 row-start-1 flex flex-col items-start gap-3 lg:absolute lg:inset-0 lg:w-full lg:justify-start lg:gap-0 lg:pt-[calc(8.47*var(--u))] lg:pr-[10.25vw] lg:pl-[calc(10.25vw-4px)]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            className="flex flex-col items-start gap-2 lg:gap-grid"
          >
            <h1 className="font-display text-[21.3vw] leading-[0.9] tracking-[-0.03em] font-semibold text-ink uppercase lg:text-[calc(15.1*var(--u))] lg:leading-[0.89]">
              {labels.name.split(" ").map((word) => (
                <span key={word} className="block">
                  {word}
                </span>
              ))}
            </h1>
            <p className="text-base leading-snug text-[#393939] lg:text-[calc(1.45*var(--u))] lg:leading-[1.35] lg:text-muted">
              {labels.position}
            </p>
          </motion.div>

          <motion.ul
            aria-hidden="true"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            className="grid w-fit list-none grid-cols-3 items-center gap-x-3 gap-y-2 lg:mt-[calc(1.27*var(--u))] lg:gap-x-[calc(0.96*var(--u))] lg:gap-y-[calc(2.16*var(--u))]"
          >
            {TOOLS.map((tool) => (
              <motion.li
                key={tool}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
              >
                <Image
                  src={`/design/tools/${tool}.png`}
                  alt=""
                  aria-hidden="true"
                  width={48}
                  height={48}
                  className="h-6 w-6 object-contain lg:h-[calc(2.83*var(--u))] lg:w-[calc(2.83*var(--u))]"
                />
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          className="relative col-start-1 row-start-1 flex w-[60.8vw] flex-col justify-self-end lg:absolute lg:inset-y-0 lg:right-0 lg:w-auto"
        >
          <Image
            src="/design/hero-portrait.webp"
            alt={labels.portraitAlt}
            width={1382}
            height={1363}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-auto w-full -scale-x-100 object-contain lg:h-full lg:w-auto lg:scale-x-100"
          />
          <Decoration
            name="javascript"
            className="z-20"
            style={{
              left: "21%",
              top: "72.11%",
              width: "38.15%",
              height: "51.28%",
            }}
          />
          <Decoration
            name="javascript"
            mobileOnly
            className="z-20"
            style={{
              left: "29.7%",
              top: "79%",
              width: "40.5%",
              height: "41%",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
