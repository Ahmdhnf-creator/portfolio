import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectCard } from "@/components/ProjectCard";
import { AboutSection } from "@/components/home/AboutSection";
import { Hero } from "@/components/home/Hero";
import { SocialLinks } from "@/components/SocialLinks";
import { buttonClasses } from "@/components/ui";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";
import { MAX_FEATURED } from "@/lib/project-featured";
import { listPublishedProjects } from "@/lib/repositories/project-repository";

// Home redesign satu halaman panjang (Task 3-5): Hero -> About ->
// Featured -> Workflow -> Trusted By -> Contact. Featured + Contact
// lama dipertahankan pada Task 3, diganti bertahap Task 4-5.

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const dictionary = await getDictionary(lang);
  return createPageMetadata({
    locale: lang,
    title: dictionary.meta.title,
    description: dictionary.meta.description,
    path: `/${lang}`,
  });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  // Locale di luar id/en → 404 (pola resmi i18n Next 16).
  if (!hasLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);

  return (
    <div className="flex flex-col gap-16 py-8 md:gap-24 md:py-12">
      {/* 1. Hero — redesign Task 3 */}
      <Hero labels={dictionary.home.hero} />
      {/* 2. About — redesign Task 3 */}
      <AboutSection labels={dictionary.about} />
      {/* 4. Featured Works — task 047. maksimal tiga Featured + ordering +
          Featured label + rendered Featured + category + subcategory +
          thumbnail + responsive. Reuse `ProjectCard`; modal task054 +
          Featured rendered + revalidate + query + ordering + rendered. */}
      <section
        id="featured-works"
        aria-labelledby="featured-works-title"
        className="scroll-mt-24"
      >
        <div className="flex flex-col gap-8">
          <h2
            id="featured-works-title"
            className="text-h2 font-semibold text-ink"
          >
            {dictionary.home.sections.featuredWorks}
          </h2>
          <ul className="grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(await listPublishedProjects())
              .filter((project) => project.featured)
              .slice(0, MAX_FEATURED)
              .map((project) => (
                <li key={project.id}>
                  <ProjectCard
                    project={project}
                    featuredLabel={dictionary.home.featuredWorks.featuredLabel}
                    closeLabel={dictionary.works.modal.close}
                  />
                </li>
              ))}
          </ul>
        </div>
      </section>
      {/* 5. Contact — task 048. Kontak + sosial + Contact + no form;
          Contact + social `[...]` pending pemilik task007. */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="scroll-mt-24"
      >
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 id="contact-title" className="text-h2 font-semibold text-ink">
              {dictionary.home.sections.contact}
            </h2>
            <p className="max-w-2xl text-lead text-muted">
              {dictionary.home.contact.intro}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/${lang}/contact`}
              className={buttonClasses("primary", "md")}
            >
              {dictionary.nav.contact}
            </Link>
            <SocialLinks
              label={dictionary.footer.socialLabel}
              labels={{
                email: dictionary.footer.email,
                whatsapp: dictionary.footer.whatsapp,
                instagram: dictionary.footer.instagram,
                github: dictionary.footer.github,
                linkedin: dictionary.footer.linkedin,
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
