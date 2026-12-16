import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AboutSection } from "@/components/home/AboutSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { TrustedBySection } from "@/components/home/TrustedBySection";
import { WorkflowSection } from "@/components/home/WorkflowSection";
import { Hero } from "@/components/home/Hero";
import { InquiryForm } from "@/components/home/InquiryForm";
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

  const featuredProjects = (await listPublishedProjects())
    .filter((project) => project.featured)
    .slice(0, MAX_FEATURED);

  return (
    <div className="flex flex-col gap-section py-8 md:gap-section-lg md:py-12">
      {/* 1. Hero — redesign Task 3 */}
      <Hero labels={dictionary.home.hero} />
      {/* 2. About — redesign Task 3 */}
      <AboutSection labels={dictionary.about} />
      {/* 3. Featured — redesign Task 4 */}
      <FeaturedSection
        locale={lang}
        projects={featuredProjects}
        labels={{
          label: dictionary.home.featured.label,
          heading: dictionary.home.featured.heading,
          cta: dictionary.home.featured.cta,
          featuredLabel: dictionary.home.featuredWorks.featuredLabel,
          closeLabel: dictionary.works.modal.close,
        }}
      />
      {/* 4. Workflow — redesign Task 4 */}
      <WorkflowSection labels={dictionary.home.workflow} />
      {/* 5. Trusted By — redesign Task 4 */}
      <TrustedBySection labels={dictionary.home.trusted} />
      {/* 6. Contact — redesign Task 5: inquiry form */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="scroll-mt-24"
      >
        <div className="flex flex-col items-start gap-8">
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm font-semibold tracking-wide text-muted uppercase">
              {dictionary.home.contact.label}
            </p>
            <h2
              id="contact-title"
              className="font-display text-h1 leading-tight font-semibold text-ink uppercase"
            >
              {dictionary.home.contact.heading}
            </h2>
          </div>
          <InquiryForm labels={dictionary.home.contact} locale={lang} />
        </div>
      </section>
    </div>
  );
}
