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
    <section
      id="hero"
      className="scroll-mt-24 max-lg:mx-[calc(50%-50vw)] max-lg:-mt-[3.78vw] max-lg:w-screen max-lg:max-w-none"
    >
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
            left: "40.27vw",
            top: "8.53vw",
            width: "19.8vw",
            height: "14.8vw",
          }}
        />
        <div className="relative z-10 col-start-1 row-start-1 flex flex-col items-start gap-2 max-lg:pl-[6.57vw] lg:absolute lg:inset-0 lg:w-full lg:justify-start lg:gap-0 lg:pt-[calc(8.47*var(--u))] lg:pr-[10.25vw] lg:pl-[calc(10.25vw-4px)]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            className="flex flex-col items-start gap-0 lg:gap-grid"
          >
            <h1 className="font-display text-[21.3vw] leading-[0.9] tracking-[-0.03em] font-semibold text-ink uppercase max-lg:origin-left max-lg:scale-x-[0.9] lg:text-[calc(15.1*var(--u))] lg:leading-[0.89]">
              {labels.name.split(" ").map((word) => (
                <span key={word} className="block">
                  {word}
                </span>
              ))}
            </h1>
            <p className="text-[13px] leading-snug text-[#393939] max-lg:text-[clamp(11px,2.135vw,13px)] lg:text-[calc(1.45*var(--u))] lg:leading-[1.35] lg:text-muted">
              {labels.position}
            </p>
          </motion.div>

          <motion.ul
            aria-hidden="true"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            className="grid w-fit list-none grid-cols-3 items-center gap-x-1.5 gap-y-4 max-lg:mt-[0.5vw] max-lg:ml-[0.82vw] lg:mt-[calc(1.27*var(--u))] lg:gap-x-[calc(0.96*var(--u))] lg:gap-y-[calc(2.16*var(--u))]"
          >
            {TOOLS.map((tool, index) => (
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
                  className={`${
                    index < 3
                      ? "h-7 w-7 max-lg:mx-auto"
                      : "h-[22px] w-[22px] max-lg:mx-auto"
                  } object-contain lg:h-[calc(2.83*var(--u))] lg:w-[calc(2.83*var(--u))]`}
                />
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          className="relative col-start-1 row-start-1 flex w-[61.5vw] flex-col justify-self-end max-lg:mt-[1vw] max-lg:mr-[4.43vw] lg:absolute lg:inset-y-0 lg:right-0 lg:w-auto"
        >
          <Image
            src="/design/hero-portrait.webp"
            alt={labels.portraitAlt}
            width={1382}
            height={1363}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-auto w-full -scale-x-100 object-contain max-lg:h-[58.5vw] max-lg:object-fill lg:h-full lg:w-auto lg:scale-x-100"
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
              left: "28.8%",
              top: "75.3%",
              width: "43.5%",
              height: "44%",
            }}
          />
          {/* White gradient fade agar tepi bawah potret tidak terlihat
              terpotong keras. Mobile: fade linear hampir sepanjang foto
              (transparan ~8% dari atas, putih penuh ~11% dari bawah) sesuai
              referensi mobile. Desktop: hanya 30% bawah. z-[5]: di atas foto
              tapi di bawah teks (z-10) dan dekorasi js (z-20) supaya keduanya
              tetap tajam. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[92%] bg-[linear-gradient(to_top,#fff_0%,#fff_12%,transparent_100%)] lg:h-[30%] lg:bg-gradient-to-t lg:from-white lg:via-white/60 lg:to-transparent"
          />
        </motion.div>
      </div>
    </section>
  );
}
