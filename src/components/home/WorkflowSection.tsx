import Image from "next/image";

import { CtaButton } from "@/components/CtaButton";
import en from "@/i18n/messages/en.json";

const ARROW_POSITIONS = ["left-1/4", "left-2/4", "left-3/4"] as const;

// WorkflowSection redesign (Task 4): label + heading (verbatim desain,
// duplikat Featured), kotak tools, 4 kartu langkah dengan panah
// dekoratif antar-kartu (hanya tampil di lg), CTA ke #contact.
export function WorkflowSection({
  labels,
}: {
  labels: (typeof en)["home"]["workflow"];
}) {
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-title"
      className="scroll-mt-24 space-section"
    >
      <div className="flex flex-col gap-grid-lg">
        <div className="grid items-end gap-grid-lg lg:grid-cols-2">
          <div className="flex flex-col items-start gap-grid">
            <p className="text-sm font-semibold tracking-wide text-muted uppercase">
              {labels.label}
            </p>
            <h2
              id="workflow-title"
              className="font-display text-h1 leading-tight font-semibold text-ink uppercase"
            >
              {labels.heading}
            </h2>
          </div>

          <div className="border border-zinc-200 p-5">
            <p className="font-display text-sm font-semibold tracking-wide text-ink uppercase">
              {labels.toolsLabel}
            </p>
            <ul className="mt-3 flex list-none flex-wrap gap-x-4 gap-y-2">
              {labels.tools.map((tool) => (
                <li
                  key={tool}
                  className="font-display text-sm font-medium text-muted uppercase"
                >
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative">
          <ul className="grid list-none gap-grid sm:grid-cols-2 lg:grid-cols-4">
            {labels.steps.map((step) => (
              <li
                key={step.title}
                className="flex flex-col gap-grid border border-zinc-200 p-5"
              >
                <h3 className="font-display text-lg font-semibold text-ink uppercase">
                  {step.title}
                </h3>
                <p className="text-sm leading-6 text-muted">{step.body}</p>
              </li>
            ))}
          </ul>
          {ARROW_POSITIONS.map((position) => (
            <span
              key={position}
              aria-hidden="true"
              className={`absolute top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block ${position}`}
            >
              <Image
                src="/design/arrow.png"
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
              />
            </span>
          ))}
        </div>

        <div className="flex justify-center">
          <CtaButton href="#contact">{labels.cta}</CtaButton>
        </div>
      </div>
    </section>
  );
}
