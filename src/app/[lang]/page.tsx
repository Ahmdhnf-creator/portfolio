import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AboutSection } from "@/components/home/AboutSection";
import { ContactSection } from "@/components/home/ContactSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { TrustedBySection } from "@/components/home/TrustedBySection";
import { WorkflowSection } from "@/components/home/WorkflowSection";
import { Hero } from "@/components/home/Hero";
import { Reveal } from "@/components/Reveal";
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
    <div className="flex flex-col gap-16 pb-8 md:gap-24 md:pb-12">
      {/* 1. Hero — redesign Task 3 */}
      <Hero labels={dictionary.home.hero} />
      {/* 2. About — redesign Task 3 */}
      <Reveal>
        <AboutSection labels={dictionary.about} />
      </Reveal>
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
      <Reveal>
        <WorkflowSection labels={dictionary.home.workflow} />
      </Reveal>
      {/* 5. Trusted By — redesign Task 4 */}
      <Reveal>
        <TrustedBySection labels={dictionary.home.trusted} />
      </Reveal>
      {/* 6. Contact — redesign: inquiry form */}
      <ContactSection locale={lang} labels={dictionary.home.contact} />
    </div>
  );
}
