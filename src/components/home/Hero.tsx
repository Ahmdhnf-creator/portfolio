import Image from "next/image";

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
export function Hero({ labels }: { labels: (typeof en)["home"]["hero"] }) {
  return (
    <section id="hero" className="scroll-mt-24 space-section">
      <div className="grid items-center gap-grid-lg lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col items-start gap-grid">
          <h1 className="font-display text-display leading-none font-semibold text-ink uppercase">
            {labels.name.split(" ").map((word) => (
              <span key={word} className="block">
                {word}
              </span>
            ))}
          </h1>
          <p className="text-h3 text-muted">{labels.position}</p>
          <ul
            aria-hidden="true"
            className="flex list-none flex-wrap items-center gap-grid"
          >
            {TOOLS.map((tool) => (
              <li key={tool}>
                <Image
                  src={`/design/tools/${tool}.png`}
                  alt=""
                  aria-hidden="true"
                  width={48}
                  height={48}
                  className="h-10 w-10 object-contain"
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden">
          <Image
            src="/design/hero-portrait.webp"
            alt={labels.portraitAlt}
            fill
            priority
            sizes="(min-width:1024px) 50rem, 100vw"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
