import { ProjectCard } from "@/components/ProjectCard";
import { CtaButton } from "@/components/CtaButton";
import type { Locale } from "@/i18n/config";
import type { PublishedProject } from "@/lib/repositories/project-repository";

// FeaturedSection redesign (Task 4): label + heading terpusat, grid
// 2 kolom ProjectCard (maks 3, difilter pemanggil), CTA ke /works.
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
      className="scroll-mt-24 space-section"
    >
      <div className="flex flex-col items-center gap-grid-lg">
        <div className="flex flex-col items-center gap-grid text-center">
          <p className="text-sm font-semibold tracking-wide text-muted uppercase">
            {labels.label}
          </p>
          <h2
            id="works-title"
            className="font-display text-h1 leading-tight font-semibold text-ink uppercase"
          >
            {labels.heading}
          </h2>
        </div>

        {projects.length > 0 ? (
          <ul className="grid w-full list-none gap-grid-lg sm:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectCard
                  project={project}
                  featuredLabel={labels.featuredLabel}
                  closeLabel={labels.closeLabel}
                />
              </li>
            ))}
          </ul>
        ) : null}

        <CtaButton href={`/${locale}/works`}>{labels.cta}</CtaButton>
      </div>
    </section>
  );
}
