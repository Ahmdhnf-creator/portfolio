"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { Decoration } from "@/components/Decoration";
import { CtaButton } from "@/components/CtaButton";
import { fadeUp } from "@/lib/motion";

import en from "@/i18n/messages/en.json";

const ARROW_POSITIONS = [
  "left-[24.56%]",
  "left-[49.9%]",
  "left-[75.2%]",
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
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-title"
      className="relative scroll-mt-24 lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--wf:calc(100vw/5946)] lg:pr-[calc(620*var(--wf))] lg:pl-[calc(602*var(--wf))]"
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
        className="flex flex-col gap-grid-lg lg:gap-0"
      >
        <div className="grid items-end gap-grid-lg lg:grid-cols-[1fr_calc(1731*var(--wf))] lg:items-start lg:gap-[calc(69*var(--wf))]">
          <div className="flex flex-col items-start gap-grid-lg lg:gap-0">
            <p className="text-sm leading-none font-normal text-ink uppercase md:text-base">
              {labels.label}
            </p>
            <h2
              id="workflow-title"
              className="font-display text-h1 leading-tight font-semibold text-ink uppercase lg:mt-[calc(110*var(--wf))] lg:text-[calc(5.963*var(--u))] lg:leading-[calc(369*var(--wf))]"
            >
              {labels.heading}
            </h2>
          </div>

          <div className="border border-zinc-200 p-5 lg:mt-[calc(95*var(--wf))] lg:pt-[calc(103*var(--wf))] lg:pr-[calc(100*var(--wf))] lg:pb-[calc(51*var(--wf))] lg:pl-[calc(147*var(--wf))]">
            <p className="font-display text-sm font-semibold tracking-wide text-ink uppercase lg:text-[calc(133*var(--wf))] lg:leading-none">
              {labels.toolsLabel}
            </p>
            <ul className="mt-3 flex list-none flex-col gap-1 lg:mt-[calc(109*var(--wf))] lg:gap-[calc(16*var(--wf))]">
              {labels.tools.map((tool) => (
                <li
                  key={tool}
                  className="font-display text-sm font-medium text-muted uppercase lg:text-[calc(131*var(--wf))] lg:leading-none lg:font-normal"
                >
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative lg:mt-[calc(167*var(--wf))]">
          <ul className="grid list-none gap-grid sm:grid-cols-2 lg:grid-cols-4 lg:gap-[calc(53*var(--wf))]">
            {labels.steps.map((step) => (
              <li
                key={step.title}
                className="flex flex-col gap-grid-lg border border-zinc-200 bg-white p-5 lg:gap-0 lg:p-[calc(110*var(--wf))]"
              >
                <h3 className="font-display text-lg font-semibold text-ink uppercase lg:text-[calc(110*var(--wf))] lg:leading-[calc(118*var(--wf))]">
                  {step.title}
                </h3>
                <p className="text-sm leading-6 text-muted lg:mt-[calc(45*var(--wf))] lg:text-[calc(76*var(--wf))] lg:leading-[calc(90*var(--wf))]">
                  {step.body}
                </p>
              </li>
            ))}
          </ul>
          {ARROW_POSITIONS.map((position) => (
            <span
              key={position}
              aria-hidden="true"
              className={`absolute top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:top-[calc(343*var(--wf))] lg:block lg:h-[calc(132*var(--wf))] lg:w-[calc(132*var(--wf))] lg:translate-y-0 ${position}`}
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
        </div>

        <div className="flex justify-center">
          <CtaButton href="#contact" className="lg:mt-[calc(225*var(--wf))]">
            {labels.cta}
          </CtaButton>
        </div>
      </motion.div>
    </section>
  );
}
