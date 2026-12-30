"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { Decoration } from "@/components/Decoration";
import { CtaButton } from "@/components/CtaButton";
import { fadeUp } from "@/lib/motion";

import en from "@/i18n/messages/en.json";

const ARROWS = [
  {
    id: "right",
    mobilePosition: "left-[49.6%] top-[21.24%]",
    desktopPosition: "lg:left-[24.56%]",
    rotation: "",
  },
  {
    id: "down",
    mobilePosition: "left-[75.5%] top-[49.75%]",
    desktopPosition: "lg:left-[49.9%]",
    rotation: "rotate-90 lg:rotate-0",
  },
  {
    id: "left",
    mobilePosition: "left-[49.8%] top-[72.39%]",
    desktopPosition: "lg:left-[75.2%]",
    rotation: "rotate-180 lg:rotate-0",
  },
] as const;

// WorkflowSection redesign: mengikuti docs/design/sectionworkflow/full
// section workflow.png (canvas 5946x3950). Ukuran desktop memakai px desain
// lewat --wf (= 1px desain). Layout mobile memakai token tipografi biasa.
// Motion: entrance reveal ekspresif lewat framer-motion (fadeUp) saat
// elemen masuk viewport.
export function WorkflowSection({
  labels,
}: {
  labels: (typeof en)["home"]["workflow"];
}) {
  const [ctaLead, ...ctaRest] = labels.cta.split(" ");
  const ctaTail = ctaRest.join(" ");

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-title"
      className="relative scroll-mt-24 max-lg:mx-[calc(50%-50vw)] max-lg:w-screen max-lg:max-w-none max-lg:px-[4.43vw] lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--wf:calc(100vw/5946)] lg:pr-[calc(620*var(--wf))] lg:pl-[calc(602*var(--wf))]"
    >
      <Decoration
        name="figma"
        className="-z-10"
        style={{
          left: "71.24vw",
          top: "-40.56vw",
          width: "62.09vw",
          height: "72.80vw",
        }}
      />
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        className="flex flex-col lg:gap-0"
      >
        <div className="grid grid-cols-[1fr_41%] items-start gap-x-5 lg:grid-cols-[1fr_calc(1731*var(--wf))] lg:gap-[calc(69*var(--wf))]">
          <div className="flex flex-col items-start gap-2 lg:gap-0">
            <p className="text-sm leading-none font-normal text-ink uppercase max-lg:text-xs md:text-base">
              {labels.label}
            </p>
            <h2
              id="workflow-title"
              className="font-display text-[6.9vw] leading-[0.96] tracking-[-0.02em] font-semibold text-ink uppercase max-lg:w-[111.2%] max-lg:origin-left max-lg:scale-x-[0.9] lg:mt-[calc(110*var(--wf))] lg:text-[calc(5.963*var(--u))] lg:leading-[calc(369*var(--wf))]"
            >
              {labels.heading}
            </h2>
          </div>

          <div className="relative border border-zinc-200 max-lg:min-h-[27.42vw] max-lg:p-[1.4vw_2.96vw_1.15vw] lg:mt-[calc(95*var(--wf))] lg:pt-[calc(103*var(--wf))] lg:pr-[calc(100*var(--wf))] lg:pb-[calc(51*var(--wf))] lg:pl-[calc(147*var(--wf))]">
            <p className="font-body text-sm leading-none font-semibold tracking-wide text-ink uppercase max-lg:text-[clamp(12px,2.96vw,18px)] max-lg:leading-[1.2] lg:font-display lg:text-[calc(133*var(--wf))]">
              {labels.toolsLabel}
            </p>
            <ul className="mt-2 flex list-none flex-col gap-0 lg:mt-[calc(109*var(--wf))] lg:gap-[calc(16*var(--wf))]">
              {labels.tools.map((tool) => (
                <li
                  key={tool}
                  className="font-body text-xs leading-[1.15] font-normal text-[#b9b9b9] uppercase max-lg:text-[clamp(12px,3.28vw,20px)] max-lg:leading-none lg:font-display lg:text-[calc(131*var(--wf))] lg:leading-none lg:font-normal lg:text-muted"
                >
                  {tool}
                </li>
              ))}
            </ul>
            <Decoration
              name="html"
              mobileOnly
              className="z-10"
              style={{
                right: "10%",
                bottom: "-5.6vw",
                width: "10.8vw",
                height: "10.8vw",
              }}
            />
          </div>
        </div>

        <div className="relative max-lg:mt-[3.94vw] lg:mt-[calc(167*var(--wf))]">
          <ul className="grid list-none grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-[calc(53*var(--wf))]">
            {labels.steps.map((step, index) => (
              <li
                key={step.title}
                className={`flex flex-col gap-[clamp(4px,1vw,6px)] border border-zinc-200 bg-white px-[5.58vw] pt-[8.54vw] pb-[3.8vw] lg:gap-0 lg:p-[calc(110*var(--wf))] max-lg:min-h-[49.26vw] ${
                  index === 2
                    ? "max-lg:order-4 max-lg:pr-[1.5vw]"
                    : index === 3
                      ? "max-lg:order-3"
                      : ""
                }`}
              >
                <h3 className="font-body text-[4.1vw] leading-[1.12] font-normal text-ink uppercase lg:font-display lg:text-[calc(110*var(--wf))] lg:leading-[calc(118*var(--wf))] lg:font-semibold">
                  {step.title}
                </h3>
                <p className="font-body text-[clamp(13px,2.87vw,18px)] leading-[1.27] text-[#313131] lg:mt-[calc(45*var(--wf))] lg:text-[calc(76*var(--wf))] lg:leading-[calc(90*var(--wf))] lg:text-muted">
                  {step.body}
                </p>
              </li>
            ))}
          </ul>
          {ARROWS.map((arrow) => (
            <span
              key={arrow.id}
              aria-hidden="true"
              className={`absolute z-10 block w-[5.7%] -translate-x-1/2 -translate-y-1/2 ${arrow.mobilePosition} ${arrow.rotation} lg:top-[calc(343*var(--wf))] lg:h-[calc(132*var(--wf))] lg:w-[calc(132*var(--wf))] lg:translate-y-0 lg:block ${arrow.desktopPosition}`}
            >
              <Image
                src="/design/arrow.png"
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="h-auto w-full"
              />
            </span>
          ))}
          <Decoration
            name="javascript"
            mobileOnly
            className="z-10 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: "8.4%",
              top: "49.1%",
              width: "12.5vw",
              height: "12.7vw",
            }}
          />
        </div>

        <div className="flex justify-center max-lg:mt-[2.96vw]">
          <CtaButton
            href="#contact"
            compact
            className="lg:mt-[calc(225*var(--wf))]"
          >
            <span>
              {ctaLead}
              {ctaTail ? (
                <span className="max-lg:hidden">{` ${ctaTail}`}</span>
              ) : null}
            </span>
          </CtaButton>
        </div>
      </motion.div>
    </section>
  );
}
