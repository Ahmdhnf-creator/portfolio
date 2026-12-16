import Image from "next/image";

import en from "@/i18n/messages/en.json";

const BAND_POSITIONS = [
  "object-[center_top]",
  "object-[center_center]",
  "object-[center_bottom]",
] as const;

// AboutSection redesign (Task 3): label + headline, foto dalam 3 pita
// horizontal (atas/tengah/bawah), kolom kanan berisi bio + bahasa.
export function AboutSection({ labels }: { labels: (typeof en)["about"] }) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-24 space-section"
    >
      <div className="flex flex-col gap-grid-lg">
        <div className="flex flex-col items-start gap-grid">
          <p className="text-sm font-semibold tracking-wide text-muted uppercase">
            {labels.title}
          </p>
          <h2
            id="about-title"
            className="font-display text-h1 leading-tight font-semibold text-ink uppercase"
          >
            {labels.headline}
          </h2>
        </div>

        <div className="grid items-start gap-grid-lg lg:grid-cols-2">
          <div className="flex flex-col gap-grid">
            {BAND_POSITIONS.map((position, index) => (
              <div
                key={position}
                className="relative h-44 overflow-hidden md:h-56"
              >
                <Image
                  src="/design/about-portrait.webp"
                  alt={index === 0 ? labels.portrait.alt : ""}
                  aria-hidden={index === 0 ? undefined : "true"}
                  fill
                  sizes="(min-width:1024px) 50vw, 100vw"
                  className={`object-cover ${position}`}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-grid-lg">
            <div className="flex flex-col gap-grid">
              <p className="text-sm font-semibold tracking-wide text-ink uppercase">
                {labels.personalIntroduction.title}
              </p>
              <p className="text-lead text-muted">
                {labels.personalIntroduction.body}
              </p>
            </div>

            <div className="flex flex-col gap-grid">
              <p className="text-sm font-semibold tracking-wide text-ink uppercase">
                {labels.languages.label}
              </p>
              <ul className="flex list-none flex-col gap-grid">
                {labels.languages.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline gap-3 text-ink"
                  >
                    <span>{item.name}</span>
                    <span
                      aria-hidden="true"
                      className="flex-1 border-b border-dotted border-zinc-300"
                    />
                    <span className="text-muted">{item.percent}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
