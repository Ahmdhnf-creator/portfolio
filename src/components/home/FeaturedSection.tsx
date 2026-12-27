"use client";

import { Decoration } from "@/components/Decoration";
import { CtaButton } from "@/components/CtaButton";
import { ProjectCard } from "@/components/ProjectCard";
import { motion } from "framer-motion";
import type { Locale } from "@/i18n/config";
import type { PublishedProject } from "@/lib/repositories/project-repository";

import { staggerContainer } from "@/lib/motion";

// FeaturedSection redesign: mengikuti docs/design/sectionwork/full section work.png.
// Canvas desain 5956x7205 dengan strip kosong ~228px di kiri, area konten
// sebenarnya 5728 lebar. Semua ukuran desktop memakai px desain lewat --w.
// Motion: daftar kartu muncul staggered (staggerContainer) saat masuk
// viewport, setiap kartu pakai fadeUp (dari ProjectCard sendiri).
export function FeaturedSection({
  locale,
  projects,
  labels,
}: {
  locale: Locale;
  projects: PublishedProject[];
  labels: {
    label: string;
    heading: string;
    cta: string;
    featuredLabel: string;
    closeLabel: string;
  };
}) {
  return (
    <section
      id="works"
      aria-labelledby="works-title"
      className="relative scroll-mt-24 lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--w:calc(100vw/5728)] lg:pr-[calc(610*var(--w))] lg:pl-[calc(610*var(--w))]"
    >
      <Decoration
        name="inkscape"
        className="-z-10"
        style={{
          left: "-11.25vw",
          top: "-8.13vw",
          width: "34.18vw",
          height: "24.65vw",
        }}
      />
      <div className="flex flex-col items-center gap-grid-lg lg:gap-0">
        <div className="flex flex-col items-center gap-grid-lg text-center lg:gap-0">
          <p className="text-sm leading-none font-normal text-ink uppercase md:text-base">
            {labels.label}
          </p>
          <h2
            id="works-title"
            className="font-display text-h1 leading-tight font-semibold text-ink uppercase lg:mt-[calc(41*var(--w))] lg:max-w-[calc(2270*var(--w))] lg:text-[calc(5.963*var(--u))] lg:leading-[calc(354*var(--w))]"
          >
            {labels.heading}
          </h2>
        </div>

        {projects.length > 0 ? (
          <motion.ul
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            className="grid w-full list-none gap-grid-lg sm:grid-cols-2 lg:mt-[calc(208*var(--w))] lg:gap-x-[calc(69*var(--w))] lg:gap-y-[calc(300*var(--w))]"
          >
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectCard
                  project={project}
                  featuredLabel={labels.featuredLabel}
                  closeLabel={labels.closeLabel}
                  variant="featured"
                />
              </li>
            ))}
          </motion.ul>
        ) : null}

        <CtaButton
          href={`/${locale}/works`}
          className="lg:mt-[calc(227*var(--w))]"
        >
          {labels.cta}
        </CtaButton>
      </div>
    </section>
  );
}
